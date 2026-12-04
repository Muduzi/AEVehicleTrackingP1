# AEVehicleTrackingUI

Expo Router frontend for the AE Vehicle Tracking application.

## Local development

Install dependencies and run the Expo development server:

```bash
npm ci
npx expo start
```

Continue using the normal Expo workflow while developing. The Docker image is
for serving the production web build; it does not replace the native
Android/iOS development workflow.

## Production web deployment with Docker

The multi-stage `Dockerfile` exports the Expo web app and serves its static
files with Nginx. `docker-compose.yml` runs the frontend container on port
`8080`.

```bash
docker compose up --build --force-recreate -d
```

Visit `http://localhost:8080`. Check status and logs with:

```bash
docker compose ps
docker compose logs -f web
```

The web server makes browsers revalidate HTML and static assets, so rebuilt
frontend changes are picked up without relying on a long-lived cached bundle.

To stop the frontend:

```bash
docker compose down
```

Put a TLS-enabled reverse proxy (for example, Caddy, Traefik, or a host Nginx)
in front of port `8080` for a public server deployment. The FastAPI backend
remains a separate service/project and is not included in this Compose stack.

### Backend URL limitation

The app currently hard-codes `http://localhost:8000` as its API origin in
`src/components/api.tsx`, `src/components/carDetailsScreen.tsx`, and
`src/components/carImagesScreen.tsx`. In a deployed browser, `localhost` means
the visitor's own device, not the server. Therefore the Dockerized frontend can
be deployed now, but authenticated/API-backed features will not work for remote
visitors until those references are made configurable and set to the
browser-reachable FastAPI URL. The app source has intentionally not been
changed.

For a separate frontend/backend deployment, also configure FastAPI CORS to
allow the frontend's HTTPS origin. Do not use `localhost` as the deployed API
URL.

The current working tree's `package.json` and `package-lock.json` are out of
sync, so the Docker build runs `npm install` to reconcile them inside the
temporary build image. Before deployment, synchronize and commit the lockfile
with `npm install` for repeatable builds. The container build does not require
the FastAPI project or change the Android/iOS app build.
