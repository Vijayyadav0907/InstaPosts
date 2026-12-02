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

Run `npm run build` to create `dist/`. Set the Vercel project Root Directory to `Instapost`, use the Vite framework preset, build command `npm run build`, and output directory `dist`.

The frontend requests `/api/v1` on its own origin. The tracked `vercel.json` forwards `/api/*` requests (including uploads, updates, and deletes) to `https://instaposts-zhxs.onrender.com/api/*`. This avoids cross-origin browser requests and does not require `VITE_API_BASE_URL`; that variable is no longer used. Local development continues to use the Vite proxy on port 300.

Push the frontend changes and redeploy Vercel to activate the proxy. Verify `https://my-project-myproject.vercel.app/api/v1/get-posts` returns JSON. The backend must also be running with its MongoDB and ImageKit environment variables configured on Render. Keep these credentials on the backend only.

