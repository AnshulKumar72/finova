# Finova

Personal finance dashboard for tracking INR income, expenses, budgets, goals, and reports.

## Run locally

Requirements: Node.js 20.19+ and MongoDB 7+ (local or hosted).

```powershell
npm install
Copy-Item .env.example .env
```

Edit `.env` before first start:

- Set `JWT_ACCESS_SECRET` to a new random value of at least 32 characters. PowerShell can generate one with:
  `[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))`
- Set `MONGODB_URI` to your MongoDB connection string.
- For actual email, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and a verified `SMTP_FROM`. These credentials are server-only.
- Set `WEB_ORIGINS` to the exact browser origins you use. The defaults in `.env.example` include the production Netlify origin and local Vite origin.
- Set `VITE_API_URL` only when the frontend should call a remote API directly. Leave it empty for local development to use the Vite `/api` proxy.

Then run:

```powershell
npm run dev
```

The Vite frontend is served on port 5173 and proxies `/api` to the Express API on port 4000. The API connects to MongoDB at startup. In development only, if no `JWT_ACCESS_SECRET` is present, the API generates an ephemeral secret; all sessions expire when that process restarts. Configure a persistent secret for normal use.

## Production

```powershell
npm run build
$env:NODE_ENV = "production"
npm start
```

For the Netlify + Render deployment, set these Render environment variables:

- `NODE_ENV=production`
- `JWT_ACCESS_SECRET` (at least 32 characters), `MONGODB_URI`, and `WEB_ORIGINS=https://finovaaaaaa.netlify.app,https://finovaiii.netlify.app,http://localhost:5173`
- `APP_BASE_URL=https://finovaaaaaa.netlify.app` for password-reset links
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, and `SMTP_FROM` if email delivery is needed

Render supplies `PORT`; the API binds to `0.0.0.0`. Use `npm run build` as the build command and `npm start` as the start command. The API connects to MongoDB before listening and `/api/health` reports database connectivity. Set `VITE_API_URL=https://finova-tio2.onrender.com` in Netlify's build environment, then build with `npm run build` and publish `dist`. Do not add `/api` to `VITE_API_URL`.

Authentication cookies are HTTP-only and use `SameSite=None; Secure` in production for cross-site Netlify-to-Render requests. The browser API client sends credentials on every request. Use HTTPS for both deployments.

## Account and mail behavior

- Registration uses bcrypt password hashing, access JWTs in HTTP-only cookies, and rotating opaque refresh tokens stored hashed in MongoDB.
- Financial records are queried using the authenticated user's ID and monetary amounts are stored as integer paise.
- SMTP is optional for local development. Without it, email preferences remain saveable but email delivery is reported as unavailable. Use **Settings → Email alerts & reports → Send test email** after SMTP is configured.
- Expense receipts, newly reached budget alert thresholds, and data-grounded recommendation emails are sent only when their per-account preferences are enabled. Monthly reports are sent on the configured day and time. Daily and weekly reports can also be enabled.
- The scheduled report worker runs in the API process. Keep that process running; use a single worker or distributed scheduler/lock in multi-instance deployments.
- Recommendation text is based on saved transaction records. It is not financial advice, and email delivery never initiates financial transactions.
- Password reset links require SMTP and expire after 30 minutes.
- Demo mode is kept separate from server-backed accounts and stores its sample records in the current browser.

## Validation

```powershell
npm run lint
npm run build
```
