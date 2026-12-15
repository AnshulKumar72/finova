# Finova

Finova is a full-stack personal finance app with:

- React + Vite frontend
- Express + MongoDB backend
- JWT authentication with HTTP-only cookies
- Transactions, budgets, goals, reports, notifications, and email alerts
- Separate Netlify and Render deployments

## Project structure

```text
Fin/
├── frontend/       React application
├── backend/        Express API
├── netlify.toml    Netlify frontend configuration
└── render.yaml     Render backend Blueprint
```

## Local development

Requirements:

- Node.js 20.19+
- MongoDB 7+

```powershell
npm install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
npm run dev
```

Set `MONGODB_URI` and `JWT_ACCESS_SECRET` in `backend/.env`. The frontend uses the local `/api` proxy and does not need `VITE_API_URL`.

## Validation

```powershell
npm run lint
npm run build
```

## Deploy backend on Render

1. Push this repository to GitHub.
2. Open Render Dashboard → **Blueprints**.
3. Select the repository and use [`render.yaml`](./render.yaml).
4. Enter:
   - `MONGODB_URI`: MongoDB Atlas connection string
   - `WEB_ORIGINS`: exact Netlify URL
   - `APP_BASE_URL`: exact Netlify URL
   - SMTP variables if email is required
5. Deploy and verify:

```text
https://YOUR-RENDER-SERVICE.onrender.com/api/health
```

The expected database status is `connected`.

## Deploy frontend on Netlify

1. Open Netlify → **Add new site** → **Import an existing project**.
2. Select the GitHub repository.
3. Use:

```text
Base directory: blank
Build command: npm --prefix frontend run build
Publish directory: frontend/dist
```

4. Deploy. [`netlify.toml`](./netlify.toml) proxies `/api/*` to the Render service and handles React routes.
5. Copy the Netlify URL and add it to Render's `WEB_ORIGINS` and `APP_BASE_URL`.

No frontend environment variable is required for this deployment.

## Security

- Never commit `backend/.env` or `frontend/.env`.
- Rotate any credentials that have been shared publicly.
- Use a unique JWT secret of at least 32 characters.
- Keep SMTP credentials only in Render environment variables.
