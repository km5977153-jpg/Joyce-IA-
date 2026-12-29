import "dotenv/config";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, "data");
const CONFIG_FILE = path.join(DATA_DIR, "config.json");
const HISTORY_FILE = path.join(DATA_DIR, "history.json");

if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32) {
  console.error("SESSION_SECRET must contain at least 32 characters. Copy .env.example to .env and configure it.");
  process.exit(1);
}
if (!process.env.ADMIN_PASSWORD_HASH) {
  console.error("ADMIN_PASSWORD_HASH is missing. Generate it with: npm run hash-admin -- \"your-password\"");
  process.exit(1);
}

const defaultConfig = {
  brandName: "Joyce IA",
  subtitle: "L’intelligence partenaire",
  welcome: "Bonjour, je suis Joyce.",
  helper: "Comment puis-je vous aider aujourd’hui ?",
  suggestions: ["Explique-moi un sujet", "Aide-moi à rédiger", "Fais une recherche"],
  theme: {
    background: "#fbf8f6", surface: "#ffffff", text: "#302a28",
    muted: "#827874", primary: "#b66c59", accent: "#e7a18b",
    userBubble: "#f0d9d1", aiBubble: "#ffffff", plusButton: "#292524",
    border: "#eadfda"
  },
  voice: { enabled: true, autoRead: false, profile: "female", rate: 1, pitch: 1, volume: 1 },
  modules: { suggestions: true, liveVoice: true },
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  generation: { temperature: 0.7, maxOutputTokens: 2048 },
  maintenance: false
};

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, "utf8")); }
  catch { return fallback; }
}
async function writeJson(file, value) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const temp = `${file}.tmp`;
  await fs.writeFile(temp, JSON.stringify(value, null, 2), { mode: 0o600 });
  await fs.rename(temp, file);
}
let config = { ...defaultConfig, ...(await readJson(CONFIG_FILE, {})) };
config.theme = { ...defaultConfig.theme, ...(config.theme || {}) };
config.voice = { ...defaultConfig.voice, ...(config.voice || {}) };
config.modules = { ...defaultConfig.modules, ...(config.modules || {}) };
let history = await readJson(HISTORY_FILE, []);
let configVersions = await readJson(path.join(DATA_DIR, "config-versions.json"), []);

app.disable("x-powered-by");
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "8mb" }));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false });
const chatLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false });

const sessions = new Map();
function sessionToken() { return randomBytes(32).toString("hex"); }
function setSessionCookie(res, token) {
  const secure = process.env.COOKIE_SECURE === "true";
  res.setHeader("Set-Cookie", `joyce_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=3600${secure ? "; Secure" : ""}`);
}
function adminOnly(req, res, next) {
  const token = (req.headers.cookie || "").split(";").map(x => x.trim()).find(x => x.startsWith("joyce_admin="))?.slice("joyce_admin=".length);
  const expires = token ? sessions.get(token) : null;
  if (!expires || expires < Date.now()) {
    if (token) sessions.delete(token);
    return res.status(401).json({ error: "Session administrateur expirée." });
  }
  next();
}
function verifyPassword(password) {
  const [saltHex, hashHex] = String(process.env.ADMIN_PASSWORD_HASH).split(":");
  if (!saltHex || !hashHex) return false;
  const salt = Buffer.from(saltHex, "hex");
  const expected = Buffer.from(hashHex, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
function publicConfig(c) {
  const copy = structuredClone(c);
  return copy;
}

app.get("/api/health", (_req, res) => res.json({ ok: true, app: "Joyce IA" }));
app.get("/api/config", (_req, res) => res.json(publicConfig(config)));

app.post("/api/admin/login", loginLimiter, (req, res) => {
  const password = String(req.body?.password || "");
  if (!verifyPassword(password)) return res.status(401).json({ error: "Code administrateur incorrect." });
  const token = sessionToken();
  sessions.set(token, Date.now() + 60 * 60 * 1000);
  setSessionCookie(res, token);
  res.json({ ok: true });
});
app.post("/api/admin/logout", adminOnly, (req, res) => {
  const token = (req.headers.cookie || "").split(";").map(x => x.trim()).find(x => x.startsWith("joyce_admin="))?.slice("joyce_admin=".length);
  if (token) sessions.delete(token);
  res.setHeader("Set-Cookie", "joyce_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0");
  res.json({ ok: true });
});
app.get("/api/admin/config", adminOnly, (_req, res) => res.json(config));
app.put("/api/admin/config", adminOnly, async (req, res) => {
  const incoming = req.body || {};
  // Only allow known, safe configuration fields. Secrets cannot be changed/read here.
  const next = {
    ...config,
    brandName: cleanText(incoming.brandName, 60, config.brandName),
    subtitle: cleanText(incoming.subtitle, 100, config.subtitle),
    welcome: cleanText(incoming.welcome, 180, config.welcome),
    helper: cleanText(incoming.helper, 180, config.helper),
    suggestions: Array.isArray(incoming.suggestions) ? incoming.suggestions.slice(0, 5).map(x => cleanText(x, 80, "")).filter(Boolean) : config.suggestions,
    theme: { ...config.theme, ...safeTheme(incoming.theme) },
    voice: { ...config.voice, ...safeVoice(incoming.voice) },
    modules: { ...config.modules, ...safeModules(incoming.modules) },
    model: cleanText(incoming.model, 100, config.model),
    generation: { ...config.generation, ...safeGeneration(incoming.generation) },
    maintenance: typeof incoming.maintenance === "boolean" ? incoming.maintenance : config.maintenance
  };
  configVersions.unshift({ at: new Date().toISOString(), config: config });
  configVersions = configVersions.slice(0, 10);
  await writeJson(path.join(DATA_DIR, "config-versions.json"), configVersions);
  config = next;
  await writeJson(CONFIG_FILE, config);
  res.json({ ok: true, config });
});
app.get("/api/admin/versions", adminOnly, (_req, res) => res.json(configVersions.map((v, i) => ({ index: i, at: v.at }))));
app.post("/api/admin/rollback/:index", adminOnly, async (req, res) => {
  const index = Number(req.params.index);
  if (!Number.isInteger(index) || !configVersions[index]) return res.status(404).json({ error: "Version introuvable." });
  const previous = config;
  configVersions.unshift({ at: new Date().toISOString(), config: previous });
  config = configVersions[index].config;
  configVersions = configVersions.slice(0, 10);
  await writeJson(CONFIG_FILE, config);
  await writeJson(path.join(DATA_DIR, "config-versions.json"), configVersions);
  res.json({ ok: true, config });
});

app.get("/api/history", (req, res) => {
  const userId = safeUserId(req.query.userId);
  res.json(history.filter(x => x.userId === userId).slice(-100).reverse());
});
app.post("/api/history", async (req, res) => {
  const userId = safeUserId(req.body?.userId);
  const item = req.body?.item;
  if (!item || typeof item !== "object") return res.status(400).json({ error: "Conversation invalide." });
  history = history.filter(x => !(x.id === item.id && x.userId === userId));
  history.push({ ...item, userId, updatedAt: new Date().toISOString() });
  history = history.slice(-2000);
  await writeJson(HISTORY_FILE, history);
  res.json({ ok: true });
});

app.post("/api/chat", chatLimiter, async (req, res) => {
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: "Gemini n’est pas configuré. Ajoutez GEMINI_API_KEY dans .env côté serveur." });
  if (config.maintenance) return res.status(503).json({ error: "Joyce IA est momentanément en maintenance." });
  const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-20) : [];
  if (!messages.length) return res.status(400).json({ error: "Message manquant." });
  const contents = messages.map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.text || "").slice(0, 12000) }]
  })).filter(m => m.parts[0].text);
  if (!contents.length) return res.status(400).json({ error: "Message vide." });
  try {
    const model = encodeURIComponent(config.model || "gemini-2.5-flash");
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`;
    const upstream = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: Number(config.generation.temperature ?? 0.7),
          maxOutputTokens: Number(config.generation.maxOutputTokens ?? 2048)
        }
      }),
      signal: AbortSignal.timeout(60000)
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(502).json({ error: data?.error?.message || "Erreur du service IA." });
    const answer = data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "Je n’ai pas pu produire de réponse.";
    res.json({ text: answer });
  } catch (err) {
    res.status(502).json({ error: "Impossible de joindre le service IA. Vérifiez la connexion puis réessayez." });
  }
});

function cleanText(value, max, fallback) {
  return typeof value === "string" ? value.trim().slice(0, max) : fallback;
}
function safeTheme(obj = {}) {
  const out = {};
  for (const key of ["background","surface","text","muted","primary","accent","userBubble","aiBubble","plusButton","border"]) {
    if (typeof obj[key] === "string" && /^#[0-9a-fA-F]{6}$/.test(obj[key])) out[key] = obj[key];
  }
  return out;
}
function safeVoice(obj = {}) {
  const out = {};
  if (typeof obj.enabled === "boolean") out.enabled = obj.enabled;
  if (typeof obj.autoRead === "boolean") out.autoRead = obj.autoRead;
  if (["male","female"].includes(obj.profile)) out.profile = obj.profile;
  for (const k of ["rate","pitch","volume"]) if (Number.isFinite(Number(obj[k]))) out[k] = Math.max(0.5, Math.min(2, Number(obj[k])));
  return out;
}
function safeModules(obj = {}) {
  const out = {};
  for (const k of ["suggestions","liveVoice"]) if (typeof obj[k] === "boolean") out[k] = obj[k];
  return out;
}
function safeGeneration(obj = {}) {
  const out = {};
  if (Number.isFinite(Number(obj.temperature))) out.temperature = Math.max(0, Math.min(2, Number(obj.temperature)));
  if (Number.isFinite(Number(obj.maxOutputTokens))) out.maxOutputTokens = Math.max(128, Math.min(8192, Number(obj.maxOutputTokens)));
  return out;
}
function safeUserId(value) {
  const id = String(value || "guest").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
  return id || "guest";
}

app.listen(PORT, () => console.log(`Joyce IA disponible sur le port ${PORT}`));
