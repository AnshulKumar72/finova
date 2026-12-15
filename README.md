# Finova

Personal finance dashboard for tracking INR income, expenses, budgets, goals, and reports.

The repository is split into independently deployable packages:

- [`frontend/`](./frontend) - React + Vite browser application.
- [`backend/`](./backend) - Express + MongoDB API.

## Run locally

Requirements: Node.js 20.19+ and MongoDB 7+ (local or hosted).

```powershell
npm install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Edit `backend/.env` before first start:

- Set `JWT_ACCESS_SECRET` to a new random value of at least 32 characters. PowerShell can generate one with:
  `[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))`
- Set `MONGODB_URI` to your MongoDB connection string.
- Set `WEB_ORIGINS` to the exact browser origins you use.
- For actual email, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and a verified `SMTP_FROM`.

Leave `frontend/.env`'s `VITE_API_URL` empty for local development. The Vite server proxies `/api` to the API on port 4000.

```powershell
npm run dev
```

The API connects to MongoDB at startup. In development only, if no `JWT_ACCESS_SECRET` is present, the API generates an ephemeral secret; all sessions expire when that process restarts. Configure a persistent secret for normal use.

## Build and validate

```powershell
npm run lint
npm run build
```

The frontend build is written to `frontend/dist`; the backend build is written to `backend/dist`.

## Deploy separately

### Frontend

Deploy the `frontend` directory to Netlify or another static host:

```powershell
cd frontend
npm install
npm run build
```

Publish `frontend/dist`. Set `VITE_API_URL` to the public backend origin, without `/api`.

### Netlify

1. Open Netlify Dashboard → **Add new site** → **Import an existing project**.
2. Connect the GitHub repository `AnshulKumar72/finova`.
3. Configure:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node version: `20.19` or newer
4. Do not add `VITE_API_URL` for the Netlify deployment. The included `netlify.toml` proxies `/api/*` to the Render backend.
5. Deploy the site. The included `netlify.toml` provides API proxying and SPA fallback routing.
6. Copy the generated Netlify URL, for example `https://finova-app.netlify.app`.
7. Update the Render environment variable `WEB_ORIGINS` to the exact Netlify URL and redeploy Render. This remains useful for direct API access and health checks.

If the Render service URL changes, update the `/api/*` proxy target in `netlify.toml`. The frontend adds `/api` automatically.

### Cloudflare Pages

1. Push the repository to GitHub.
2. Open Cloudflare Dashboard → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
3. Select the repository and configure:
   - Framework preset: **Vite**
   - Root directory: `frontend`
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Node.js version: `20.19` or newer
4. Add the production environment variable:
   - `VITE_API_URL=https://YOUR-SERVICE.onrender.com`
5. Deploy. The included `frontend/public/_redirects` file provides SPA fallback behavior.

Cloudflare Pages must use HTTPS and the URL must not end with `/api`.

### Cloudflare Workers

If the Cloudflare setup screen displays **Configure your Worker project**, use the included [`frontend/wrangler.jsonc`](./frontend/wrangler.jsonc) and configure:

- Root directory: `frontend`
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`
- Build output directory: `dist`

Do not run `npx wrangler deploy` from the repository root. The root is a workspace containing both frontend and backend, so Wrangler cannot detect a single application there.

### Backend

Deploy the `backend` directory to Render or another Node.js host:

```powershell
cd backend
npm install
npm run build
npm start
```

Set these backend environment variables:

- `NODE_ENV=production`
- `JWT_ACCESS_SECRET` (at least 32 characters)
- `MONGODB_URI`
- `WEB_ORIGINS` with the exact frontend origin(s)
- `APP_BASE_URL` with the public frontend origin for password-reset links
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` if email delivery is needed

### Render

1. Push the repository to GitHub.
2. Open Render Dashboard → **New** → **Web Service** and connect the repository.
3. Configure:
   - Runtime: **Node**
   - Root directory: `backend`
   - Build command: `npm install && npm run build`
   - Start command: `npm start`
   - Health check path: `/api/health`
   - Instance: any plan that remains running; the scheduled email worker does not run while the service sleeps
4. Add the environment variables listed above. Set `WEB_ORIGINS` to the exact Cloudflare Pages URL, for example:
   `https://finova.pages.dev`
5. Deploy and verify `https://YOUR-SERVICE.onrender.com/api/health` returns `200` with `"database":"connected"`.

For MongoDB, create a database in MongoDB Atlas and use its connection string as `MONGODB_URI`. Allow Render's outbound network in Atlas, or use Atlas's supported network-access option for the deployment.

### Final connection check

1. Open the Cloudflare Pages URL.
2. Register a new account.
3. Confirm the browser receives `finova_access` and `finova_refresh` cookies from the Render domain.
4. Confirm data is saved and reload keeps the session.
5. If login fails, verify `VITE_API_URL`, `WEB_ORIGINS`, HTTPS on both sites, and that the Render service is healthy.

The host supplies `PORT`; the API binds to `0.0.0.0`. `/api/health` reports database connectivity.

Authentication cookies are HTTP-only and use `SameSite=None; Secure` in production for cross-site frontend-to-backend requests. Use HTTPS for both deployments.

## Account and mail behavior

- Registration uses bcrypt password hashing, access JWTs in HTTP-only cookies, and rotating opaque refresh tokens stored hashed in MongoDB.
- Financial records are queried using the authenticated user's ID and monetary amounts are stored as integer paise.
- SMTP is optional for local development. Without it, email preferences remain saveable but email delivery is reported as unavailable. Use **Settings → Email alerts & reports → Send test email** after SMTP is configured.
- Expense receipts, newly reached budget alert thresholds, and data-grounded recommendation emails are sent only when their per-account preferences are enabled. Monthly reports are sent on the configured day and time. Daily and weekly reports can also be enabled.
- The scheduled report worker runs in the API process. Keep that process running; use a single worker or distributed scheduler/lock in multi-instance deployments.
- Recommendation text is based on saved transaction records. It is not financial advice, and email delivery never initiates financial transactions.
- Password reset links require SMTP and expire after 30 minutes.
- Demo mode is kept separate from server-backed accounts and stores its sample records in the current browser.

