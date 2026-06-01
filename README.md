# Demo Frontend

React/Vite/TypeScript frontend for the sample CRUD application. The UI lists items and supports create, update, and delete operations against the Spring Boot backend.

## Stack

- React
- TypeScript
- Vite
- Zod
- Vitest
- Testing Library
- Nginx for Docker runtime
- Docker

## Prerequisites

Verify Node and npm:

```powershell
node -v
npm -v
```

If Node is installed but not on PATH, use this for the current PowerShell session:

```powershell
$env:Path = "C:\Program Files\nodejs;$env:Path"
```

If PowerShell blocks `npm` with an execution policy error, use `npm.cmd`:

```powershell
npm.cmd install
npm.cmd run dev
```

## Install

```powershell
cd "C:\Users\hamik\Downloads\frontend"
npm.cmd install
```

## Run Locally

Start the backend first, then run:

```powershell
npm.cmd run dev
```

The frontend runs on port `5173`.

Local Vite dev server proxies API calls from:

```text
/api
```

to:

```text
http://localhost:8080
```

## Available Scripts

```powershell
npm.cmd run dev
npm.cmd run build
npm.cmd test
npm.cmd run test:watch
npm.cmd run preview
```

## Tests

Run all frontend tests:

```powershell
npm.cmd test
```

Current test coverage includes:

- List items from API
- Create item
- Update selected item
- Delete selected item

## Docker

Build and run the frontend container:

```powershell
cd "C:\Users\hamik\Downloads\frontend"
docker compose up --build
```

Run in detached mode:

```powershell
docker compose up --build -d
```

Stop:

```powershell
docker compose down
```

## Running With Backend Docker Compose

The backend and frontend use separate compose files. Create the shared Docker network once:

```powershell
docker network create demo-network
```

If the network already exists, ignore the message.

Start backend first from:

```text
C:\Users\hamik\Downloads\demo (1)\demo
```

Then start frontend from this folder:

```powershell
docker compose up --build -d
```

Open:

```text
http://localhost:5173
```

In Docker, Nginx serves the frontend and proxies `/api` requests to the backend container.

## Deployment Template

This repo includes a service-level `kitt.yml` template with:

- Docker image metadata
- Min/max pod counts
- Routing metadata
- Frontend upstream metadata
- Readiness/liveness health checks
- Global deployment placeholders

The exact KITT keys may need to be adjusted to match the target platform schema.

## Troubleshooting

If port `5173` is busy:

```powershell
Get-NetTCPConnection -LocalPort 5173 -State Listen
```

Stop a stale frontend container:

```powershell
docker rm -f demo-frontend
```

If Docker starts but API calls fail, verify backend is running:

```powershell
docker ps
docker logs demo-backend
docker logs demo-frontend
```
