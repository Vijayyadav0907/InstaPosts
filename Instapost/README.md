# Instapost frontend

React + Vite photo collection connected to the Express API in `../instaproject`.

## Run locally

Start the backend in a terminal:

```powershell
cd instaproject
npm run dev
```

Start the frontend in another terminal from the workspace root:

```powershell
cd Instapost
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).
The Vite development proxy forwards `/api` to `http://localhost:300`, matching the current backend port. Set `API_PROXY_TARGET` before starting Vite if your backend port changes.

## Features

- Load posts, search captions, and sort by creation date.
- Upload JPG, PNG, or WEBP images up to 5 MB, with preview and drag and drop.
- Edit posts with a replacement image and caption (both required by the current API).
- Delete posts after confirmation.
- Responsive layout, loading placeholders, empty states, and API error messages.

## Production

Frontend: https://my-project-myproject.vercel.app/

Backend: https://instaposts-zhxs.onrender.com

Run `npm run build` to create `dist/`. The tracked `.env.production` sets `VITE_API_BASE_URL=https://instaposts-zhxs.onrender.com/api/v1` for production builds. Local development continues to use the Vite proxy on port 300. If Vercel already defines `VITE_API_BASE_URL`, update it to this same value because deployment environment variables override this file. Redeploy both services after pushing these changes. Keep ImageKit and database credentials on the backend only.

