# Chat Mistral (minimal)

App web minimale avec une interface de chat, servie par un petit serveur Node.js/TypeScript qui appelle l'API Mistral avec le SDK TypeScript officiel (`@mistralai/mistralai`), modèle `mistral-small-latest`.

La clé `MISTRAL_API_KEY` reste strictement côté serveur : elle est lue uniquement par `src/server.ts` depuis la variable d'environnement / le fichier `.env` (jamais versionné, voir `.gitignore`). Le navigateur ne parle qu'à notre propre endpoint `POST /api/chat`.

## Prérequis

- Node.js >= 22 et npm
- Une clé API Mistral (https://console.mistral.ai)

## Installation et exécution locale

```bash
npm install
cp .env.example .env   # puis éditer .env et renseigner MISTRAL_API_KEY
npm run dev            # avec rechargement à chaque modification
# ou, sans rechargement :
npm start
```

Puis ouvrir http://localhost:3000

## Vérification du typage

```bash
npm run typecheck
```

## Structure

- `src/server.ts` : serveur Express — sert `public/` et expose `POST /api/chat` (appelle `client.chat.complete` avec `mistral-small-latest`)
- `public/` : interface de chat statique (HTML/CSS/JS vanilla, aucun build)
- `.env.example` : modèle de configuration locale
