import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv.slice(2).join(" ");
if (!password || password.length < 12) {
  console.error('Usage: npm run hash-admin -- "A-strong-password-at-least-12-chars"');
  process.exit(1);
}
const salt = randomBytes(16);
const derived = scryptSync(password, salt, 64);
console.log(`${salt.toString("hex")}:${derived.toString("hex")}`);
