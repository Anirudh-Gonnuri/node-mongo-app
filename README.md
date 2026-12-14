# node-mongo-app

A small notes web app (Node.js 20, Express, MongoDB) used to practise Git, GitHub Actions,
Docker and Docker Compose.

| | |
| --- | --- |
| Repository | https://github.com/Anirudh-Gonnuri/node-mongo-app |
| CI workflow | [.github/workflows/ci.yml](.github/workflows/ci.yml): runs on every push and on PRs to `main`: `npm ci`, `npm run build`, `npm test`, `docker build` |
| Docker Hub | https://hub.docker.com/r/anirudh68/node-mongo-app (tags `1.0.0`, `latest`) |

## Endpoints

| Method | Path | |
| --- | --- | --- |
| GET | `/` | HTML page: list notes and add a note |
| GET / POST | `/api/notes` | list notes / create `{"text": "..."}` |
| GET | `/health` | `{"status":"ok","db":"up"}`; 503 when MongoDB is unreachable |

## Run locally

```bash
npm ci
npm run build      # syntax-check and load every module
npm test           # node:test suite, no database needed
```

## Docker

```bash
docker build -t anirudh68/node-mongo-app:1.0.0 -t anirudh68/node-mongo-app:latest .
docker push anirudh68/node-mongo-app:1.0.0
docker push anirudh68/node-mongo-app:latest
```

## Docker Compose (app + MongoDB)

```bash
docker compose up -d          # app on http://localhost:3050
docker compose ps
docker compose down           # keeps the mongo-data volume; add -v to delete the data
```

- Network: both services join the `backend` bridge network; the app reaches MongoDB by its
  service name (`mongodb://mongo:27017/notes`). MongoDB is not published to the host.
- Storage: MongoDB's `/data/db` is the named volume `mongo-data`, so notes survive
  `docker compose down` / `up`.
- Start-up order: `depends_on: condition: service_healthy` waits for MongoDB's ping health check.
