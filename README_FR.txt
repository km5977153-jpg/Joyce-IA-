JOYCE IA — VERSION 1.0
=====================

CONTENU DU ZIP
- server.js              Serveur Node.js, API Gemini, administration et historique
- public/index.html      Interface web mobile-first
- package.json           Dépendances et commandes
- .env.example           Modèle de configuration (à copier en .env)
- scripts/hash-admin.js  Générateur de hash du mot de passe administrateur
- .gitignore             Empêche l'envoi des secrets et données au dépôt Git

PRÉREQUIS
- Node.js 20 ou plus récent
- Un hébergement qui accepte une application Node.js (Render, Railway ou VPS)
- Une clé Gemini obtenue depuis Google AI Studio

INSTALLATION
1. Décompressez le ZIP.
2. Dans le dossier du projet, copiez .env.example vers .env.
3. Ouvrez .env et renseignez GEMINI_API_KEY.
4. Créez le mot de passe administrateur (12 caractères minimum), puis exécutez :
   npm install
   npm run hash-admin -- "VotreMotDePasseLong"
5. Copiez le résultat salt:hash dans ADMIN_PASSWORD_HASH dans .env.
6. Remplacez SESSION_SECRET par une longue valeur aléatoire (32 caractères minimum).
7. En local : npm start
8. Ouvrez http://localhost:3000

ACCÈS ADMINISTRATEUR
- Sur l’écran d’accueil, cliquez 10 fois rapidement sur le petit carré/orbe portant la lettre J.
- La fenêtre de connexion administrateur apparaît.
- Entrez le mot de passe que vous avez choisi à l’étape 4.
- Le mot de passe n’est pas écrit dans le code source et n’est pas livré dans le ZIP.
- Pour changer le mot de passe : générez un nouveau hash avec la commande ci-dessus, puis remplacez ADMIN_PASSWORD_HASH dans les variables d’environnement de l’hébergement et redémarrez le service.
- Si le mot de passe fuit, faites immédiatement cette rotation et changez SESSION_SECRET.

DÉPLOIEMENT TYPE SUR RENDER
1. Créez un nouveau Web Service et reliez le dépôt contenant les fichiers.
2. Build Command : npm install
3. Start Command : npm start
4. Ajoutez les variables d’environnement de .env dans le tableau Environment de Render.
5. Déployez. Ne téléversez jamais le fichier .env dans un dépôt public.
6. Activez COOKIE_SECURE=true lorsque le site est servi en HTTPS.

CONFIGURATION GEMINI
- GEMINI_API_KEY reste côté serveur. Elle n’est jamais envoyée au navigateur.
- Le modèle se règle initialement avec GEMINI_MODEL et ensuite depuis la console admin.
- Vérifiez dans Google AI Studio les modèles actuellement disponibles pour votre compte.

IMPORTANT — LIMITES DE CETTE V1
- Le chat Gemini et la configuration sont câblés côté serveur.
- Les modifications de configuration sont relues par les clients toutes les 5 secondes (polling), pas par WebSocket.
- L’historique est stocké dans un fichier JSON sur le disque du serveur. Pour un hébergement avec disque éphémère ou plusieurs instances, configurez un disque persistant ou migrez vers PostgreSQL/Supabase avant la production.
- L'identifiant utilisateur est créé dans le navigateur : ce prototype ne remplace pas une vraie inscription/connexion. Ne l'utilisez pas pour des données sensibles.
- La dictée dépend de la prise en charge du navigateur.
- Le bouton Live Voice est un raccourci vocal expérimental, pas une conversation audio bidirectionnelle en temps réel.
- Les actions Drive, génération d’images, musique, Canvas et recherche approfondie sont des emplacements d’intégration, pas des fonctions déjà connectées.
- Les pièces jointes ne sont pas encore envoyées au modèle.
- Pour une vraie application publique, ajoutez authentification utilisateur, base de données, sauvegardes, contrôle d’accès par compte, CSRF/origine stricte, journal d’audit complet, tests de sécurité et stockage objet.
- N’utilisez pas le serveur de développement comme solution de production sans durcissement et supervision.

SÉCURITÉ
- Ne partagez jamais GEMINI_API_KEY, ADMIN_PASSWORD_HASH ou SESSION_SECRET.
- N’ajoutez jamais .env au dépôt Git.
- Configurez des variables secrètes dans l’hébergeur.
- Le déclencheur 10 clics n’est qu’une discrétion d’interface : la protection réelle est la vérification serveur, le hash scrypt et la limitation des tentatives.
