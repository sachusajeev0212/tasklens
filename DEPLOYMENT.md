# Run and deploy TaskLens

## Run locally

1. Create a MongoDB database (MongoDB Atlas works) and copy its connection URI.
2. In `TaskLens-se`, copy `.env.example` to `.env` and set `MONGO_URI`.
3. Run `npm install` and `npm start` in `TaskLens-se` (API: `http://localhost:5000`).
4. In `TaskLens-fe`, copy `.env.example` to `.env`, run `npm install` and `npm run dev` (UI: `http://localhost:5174`).

## Deploy on Render

1. Push the `TaskLens` folder to a GitHub repository, keeping `TaskLens-fe`, `TaskLens-se`, and `render.yaml` at the repository root.
2. In Render, choose **New → Blueprint** and connect that repository. Render will create the API and static frontend.
3. Set the API service's `MONGO_URI` to your MongoDB Atlas connection URI. In Atlas, allow connections from Render (or use `0.0.0.0/0` if you accept that exposure) and create a database user.
4. The blueprint configures the frontend API URL and the API's frontend origin. If Render assigns a different UI hostname, update `FRONTEND_URL` on `tasklens-api` to the exact `https://...` UI URL and redeploy.
5. Open the `tasklens-ui` URL. The API health check is available at the `tasklens-api` URL.

Do not commit `.env` files or MongoDB credentials. Render's free web services may sleep while idle; the first request after inactivity can take longer.
