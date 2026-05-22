# Sistem Inventari

Inventory management system with React (frontend), Node.js + Express (backend), and MongoDB Atlas (database).

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster

## MongoDB Atlas setup

1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. **Database Access** → create a database user (username + password).
3. **Network Access** → add your IP (or `0.0.0.0/0` for development only).
4. **Database** → **Connect** → **Drivers** → copy the connection string.
5. Replace `<password>` with your user password and set a database name (e.g. `sistem_inventari`).

## Installation

```bash
# Backend
cd server
npm install
copy .env.example .env
# Edit .env and set MONGODB_URI

# Frontend
cd ../client
npm install
copy .env.example .env
```

## Run

**Terminal 1 – API**

```bash
cd server
npm run dev
```

**Terminal 2 – React**

```bash
cd client
npm run dev
```

- Frontend: http://localhost:5173
- API: http://localhost:5000
- Health check: http://localhost:5000/api/health

## Project structure

```
Sistem_Inventari/
├── client/          # React + Vite
├── server/          # Express + Mongoose
└── README.md
```
