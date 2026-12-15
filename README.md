# Finova

Full-stack personal finance application with a React frontend and Express/MongoDB backend.

## Project structure

```text
Fin/
├── frontend/       React + Vite application
├── backend/        Express API
└── render.yaml     Single-service Render Blueprint
```

## Local development

Requirements:

- Node.js 20.19+
- MongoDB 7+

```powershell
npm install
Copy-Item backend/.env.example backend/.env
npm run dev
```

Set `MONGODB_URI` and `JWT_ACCESS_SECRET` in `backend/.env`. The frontend uses the Vite proxy to `http://127.0.0.1:4000`.

## Validate

```powershell
npm run lint
npm run build
```

## Deploy the complete app on Render

1. Push the repository to GitHub.
2. Open Render Dashboard → **Blueprints**.
3. Select `AnshulKumar72/finova`.
4. Render reads [`render.yaml`](./render.yaml) and creates one Web Service named `finova`.
5. Enter:
   - `MONGODB_URI`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `SMTP_FROM`
6. Apply the Blueprint.

The Render build runs both frontend and backend builds. The backend serves `frontend/dist`, and the browser calls the same-origin `/api` routes.

## Verify

Open:

```text
https://finova.onrender.com/api/health
```

The response should contain:

```json
{
  "ok": true,
  "database": "connected"
}
```

Then open:

```text
https://finova.onrender.com
```

Register an account, add a transaction, reload the page, and verify that the session remains active.

## Security

- Never commit `backend/.env` or `frontend/.env`.
- Rotate credentials that were shared publicly.
- Keep MongoDB and SMTP credentials in Render environment variables.
- Use a unique `JWT_ACCESS_SECRET` of at least 32 characters.
