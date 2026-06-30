# Airbnb Clone

Full-stack Airbnb clone with a React + Vite frontend, Express API, and MongoDB.

## Local Setup

### Prerequisites

- Node.js 20+
- npm
- MongoDB Community Server running locally

### MongoDB

The local development connection string is:

```text
mongodb://127.0.0.1:27017/airbnb-clone
```

Quick verification commands on Windows PowerShell:

```powershell
Get-Service MongoDB
"C:\Users\godfr\AppData\Local\Programs\mongosh\mongosh.exe" "mongodb://127.0.0.1:27017/airbnb-clone"
```

### Backend

```powershell
cd server
npm install
npm run dev
```

The API runs on `http://localhost:5000`.

Health check:

```text
http://localhost:5000/health
```

### Frontend

```powershell
cd client
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

The frontend runs on `http://127.0.0.1:5173`.

## Seed Demo Data

The server package already exposes a seed command. It now creates one demo host and four published listings for local development.

```powershell
cd server
npm run seed
```

Seed behavior:

- creates or reuses `demo.host@airbnbclone.local`
- removes old demo listings for that host
- inserts fresh published listings for the homepage and listing detail pages

## Current Status

- MongoDB local service is installed and verified
- Backend connects to MongoDB and reports database health
- Frontend loads successfully and reaches the listings API
- Demo data can be seeded to populate the UI
