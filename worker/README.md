# eye-yoga-auth (Cloudflare Worker)

Lets the tracker (`docs/`) offer 「用 GitHub 登入」 instead of pasting a personal access token.
It only does what needs a client secret: OAuth code → token exchange, and token refresh.
Nothing secret is in this repo.

Live: https://eye-yoga-auth.kelvin30708.workers.dev

| Route | What |
|---|---|
| `GET /status` | `{configured: bool}` (CORS: only https://kelvin30708.github.io). The page shows the login button only when true. |
| `GET /login?state=…` | redirects to GitHub's authorize URL |
| `GET /callback` | exchanges the code, redirects to the page with tokens in the URL **fragment** |
| `POST /refresh` | `{refresh_token}` → new tokens (Origin must be the GitHub Pages origin) |
| `GET /setup?key=…` | one-time: GitHub App manifest flow; disabled (410) once configured |
| `GET /setup-callback` | one-time: converts the manifest code and stores client id/secret in KV (never displayed) |

## Config
- Credentials live in KV namespace `eye-yoga-auth-config` (binding `CONFIG`: `client_id`, `client_secret`, `slug`) or, if you prefer, Worker secrets `GH_CLIENT_ID` / `GH_CLIENT_SECRET` (secrets win).
- `SETUP_KEY` is a Worker secret used only to open `/setup`.

## GitHub App (registered by the manifest flow, or by hand)
`github-app-manifest.json` is what `/setup` submits. To register by hand at https://github.com/settings/apps/new:

- Name: `Eye Yoga Sync kelvin30708` (max 34 chars, globally unique)
- Homepage URL: https://kelvin30708.github.io/eye-yoga-notes/
- Callback URL: https://eye-yoga-auth.kelvin30708.workers.dev/callback
- Expire user authorization tokens: **checked** (default)
- Request user authorization (OAuth) during installation: unchecked
- Setup URL: https://kelvin30708.github.io/eye-yoga-notes/
- Webhook: **Active unchecked**
- Repository permissions: **Contents: Read and write** (Metadata: Read-only is automatic). Nothing else.
- Where can this app be installed: **Only on this account**
- After creating: generate a client secret, then store it:
  `wrangler kv key put --binding CONFIG client_id …` / `client_secret …` / `slug …`
- Install the app (https://github.com/apps/<slug>/installations/new) → **Only select repositories** → `eye-yoga-data` only.
