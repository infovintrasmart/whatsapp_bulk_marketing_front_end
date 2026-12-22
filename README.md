# WhatsApp Bulk Marketing Frontend

This is the React/Vite frontend from the standalone marketing-only project. Extract the archive into a dedicated frontend folder or repository.

## Windows local setup
Start the separate backend first (usually http://127.0.0.1:8000).

```powershell
Copy-Item .env.example .env
npm ci
npm run dev
```

Edit .env to set VITE_BRAND_NAME and BACKEND_URL before running Vite. Open the local frontend URL, normally http://localhost:5173.

## Deployment
Set VITE_BRAND_NAME in your new Vercel project's build environment. From this directory, run:

```powershell
node scripts/configure-vercel.mjs https://YOUR-NEW-BACKEND-HOST
```

Commit the generated vercel.json. It proxies /api to the new brand's backend. Do not put Meta or database credentials in the frontend.

See FULL_SETUP_GUIDE.md for backend configuration, deployment and testing notes. The Docker Compose instructions in that guide refer to the original combined archive, not this separate frontend ZIP.
