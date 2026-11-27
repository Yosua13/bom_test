# Bill of Material - Engineer Test Case

A small full-stack exercise. The folder structure is ready. The feature code is not.
You will build a Create / Read / Update / Delete flow for a **Bill of Material formula**,
from the Angular screen down to a local MongoDB.

Start here, then read `docs/ENGINEER_TASK.md` for the steps you must complete.

## Folder structure

```
TEST_CASE/
  README.md                      this guide
  docker-compose.yml             optional local MongoDB
  docs/
    ENGINEER_TASK.md             your assignment, step by step
    API_CONTRACT.md              request and response of every endpoint
  backend/                       Node.js + Express + Mongoose
    app.js                       express app (ready)
    app.local.js                 server start (ready, needs step B1)
    config/db.js                 MongoDB connection (you write)
    Core/index.js                registers routers (you complete)
    Core/routes/                 URL -> controller (you write)
    Core/controllers/            validate input, send response (you write)
    Core/functions/              business logic and queries (you write)
    Core/models/formula.js       Mongoose model (you write)
  frontend/                      Angular 15 + Angular Material
    src/app/main-config.service.ts          app settings (you complete)
    src/app/app-routing.module.ts           root routes (you complete)
    src/app/OMS/bill-of-material/           the feature (you write)
```

Every file you must write contains only comments that tell you what goes inside.
Files marked "ready" already work.

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| Node.js | 18 or newer (22 was used to prepare this) | `node -v` |
| npm | 9 or newer | `npm -v` |
| MongoDB | 6 or newer, running locally on port 27017 | see below |
| Browser | Chrome or Edge | |

### MongoDB, choose one

**Option A: Docker**

```
docker compose up -d
```

Run it inside `TEST_CASE/`. MongoDB listens on `mongodb://127.0.0.1:27017`.

**Option B: installed MongoDB**

Install MongoDB Community Server, start the service, and confirm it answers:

```
mongosh --eval "db.runCommand({ ping: 1 })"
```

A GUI such as MongoDB Compass helps you see the saved data.

## Run the backend

```
cd backend
copy .env.example .env
npm install
npm run dev
```

On macOS or Linux use `cp .env.example .env`.

Check it in the browser: http://localhost:3000/status

Expected JSON: `statusCode: 1` and `mongo: "disconnected"`. After you finish step B1
`mongo` must read `"connected"`.

## Run the frontend

```
cd frontend
npm install
npm start
```

Open http://localhost:4200. At first you see only the top bar. The page appears after
you finish steps C1 to C5.

`npm install` for Angular takes a few minutes.

## How to work

1. Read `docs/ENGINEER_TASK.md` fully before you write code.
2. Do the backend first (B1 to B5) and test each endpoint with Postman, Insomnia or curl
   using `docs/API_CONTRACT.md`.
3. Then do the frontend (C1 to C5) against the working backend.
4. Finish with the end-to-end scenario in the task document.

## Project conventions you must follow

- Backend layers: `routes` -> `controllers` -> `functions` -> `models`.
- Every endpoint is `POST /core/bill-of-material/<action>`.
- Every response uses the envelope `{ statusCode, message, data }`.
  `statusCode` is `1` for success and `0` for error. It is not the HTTP status.
- The frontend never calls `HttpClient` from a component. It goes through the service.
- Keep code comments short and only explain the "why".
- File names: backend `snake_case`, Angular `kebab-case`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| `mongo: "disconnected"` after step B1 | MongoDB is not running, or `MONGO_URI` in `backend/.env` is wrong |
| Port 3000 or 4200 already in use | Change `PORT` in `backend/.env` (and `API_URL` in `main-config.service.ts`), or stop the other process |
| Browser shows a CORS error | The backend must be running, and `API_URL` must match its port |
| `ng` build error about a missing module | The file is still comment-only. Finish the matching step |
| Duplicate key error on create | The formula number generator returned an existing number |
