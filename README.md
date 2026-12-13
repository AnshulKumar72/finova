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
- Set `WEB_ORIGINS` to the exact browser origins you use.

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

Production requires `JWT_ACCESS_SECRET`, `MONGODB_URI`, and an appropriate `WEB_ORIGINS` configuration. The Express server serves the built frontend and API. Put it behind HTTPS and a reverse proxy; set `API_HOST=0.0.0.0` only when the deployment needs network binding, and firewall the API appropriately.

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
