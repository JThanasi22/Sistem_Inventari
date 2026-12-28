# Sistem Inventari

Sistem Inventari is a web application for industrial inventory and light production tracking. Staff sign in, manage stock articles, define finished products with bills of materials and process steps, record production, and export inventory data.

The user interface is bilingual. Albanian is the default language, and English can be selected from the sidebar.

## Features

- Email and password login with JWT sessions
- Role-based access for `admin` and `manager` users
- Inventory list with search, type filters, pagination, and stock value
- Create and edit articles: SKU, name, type, unit, quantity, minimum stock, and average unit cost
- Article types: Raw, Semi-Finished, Finished, and Scrap
- Units of measure: MT, KG, LM, SQM, and PCS
- Dashboard totals for stock value, item count, and articles below minimum stock
- Low-stock alerts for articles whose quantity is below the configured minimum
- Production definitions with components, quantities, output amount, and ordered process steps
- Production runs that consume component stock and increase finished-goods stock when quantities are sufficient
- CSV and Excel export of current stock or zero-stock articles
- Spreadsheet preview and editing with Fortune Sheet
- CSV and Excel file parsing with column mapping for import preparation
- Profile updates for name, surname, email, and password
- Admin user management: create users, change roles, and activate or deactivate accounts
- Admin-only API shutdown from the sidebar

Import currently parses `.csv` and `.xlsx` files and maps columns. It does not write imported rows to the database.

## Tech stack

**Frontend**

- React 19
- React Router 7
- Vite 8
- Tailwind CSS 3
- Fortune Sheet (`@fortune-sheet/react`)
- SheetJS (`xlsx`)

**Backend**

- Node.js
- Express 5
- MongoDB with Mongoose 9
- JSON Web Tokens (`jsonwebtoken`)
- bcrypt
- CORS and dotenv

**Database**

- MongoDB Atlas (or any MongoDB deployment reachable through `MONGODB_URI`)

## Architecture

The repository is a two-package app:

1. `client/` is a React single-page application. It stores the JWT in `localStorage` and calls the REST API.
2. `server/` is an Express API. It authenticates requests, reads and writes MongoDB collections, and applies production stock changes.

Main collections:

- `users` — account, role, status, and password hash
- `articles` — inventory items and stock levels
- `products` — production definitions, components, and process steps

Request flow:

1. The browser loads the React app.
2. Login posts credentials to `/api/auth/login` and receives a JWT.
3. Protected pages send `Authorization: Bearer <token>`.
4. The API validates the token, checks that the account is active, and returns JSON.

CORS allows `CLIENT_URL`, optional extra origins in `CLIENT_URLS`, and local Vite ports `5173`–`5180`.

## How to run locally

### Prerequisites

- Node.js 20 or later
- npm
- A MongoDB database and connection string

### 1. Configure the API

```bash
cd server
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Edit `server/.env` and set:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port. Default in the example file is `5000`. |
| `CLIENT_URL` | Allowed frontend origin. Default in the example file is `http://localhost:5173`. |
| `CLIENT_URLS` | Optional comma-separated extra origins. |
| `MONGODB_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret used to sign login tokens. |
| `ADMIN_PASSWORD` | Password for the seeded admin account. |

The server does not start listening until MongoDB connects.

### 2. Install and seed the API

```bash
cd server
npm install
npm run seed
npm run seed:articles
npm run dev
```

- `npm run seed` creates the first admin user when the users collection is empty.
- `npm run seed:articles` inserts sample articles when those SKUs do not already exist.
- `npm run dev` starts the API with file watching.
- `npm start` starts the API without watching.

Health check: [http://localhost:5000/api/health](http://localhost:5000/api/health)

### 3. Install and start the client

```bash
cd client
npm install
npm run dev
```

The Vite dev server defaults to [http://localhost:5173](http://localhost:5173).

Optional client variable:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | API origin. If unset, the client uses `http://localhost:5000`. |

Example:

```bash
VITE_API_URL=http://localhost:5000 npm run dev
```

### 4. Production build of the client

```bash
cd client
npm run build
npm run preview
```

`client/vercel.json` rewrites all routes to `index.html` for static hosting.

## Project structure

```
Sistem_Inventari/
├── client/                      # React + Vite frontend
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/          # Layout, Excel editor, production UI
│   │   ├── context/             # Auth and Excel editor state
│   │   ├── i18n/                # Albanian and English locale files
│   │   ├── pages/               # Route screens
│   │   ├── services/api.js      # REST client
│   │   └── utils/               # Import, export, and spreadsheet helpers
│   ├── vercel.json
│   └── vite.config.js
├── server/                      # Express API
│   ├── scripts/                 # Admin and article seed scripts
│   ├── src/
│   │   ├── config/db.js         # MongoDB connection
│   │   ├── middleware/auth.js   # JWT authentication and admin checks
│   │   ├── models/              # User, Article, Product
│   │   ├── routes/              # Auth, users, articles, products, system
│   │   └── index.js
│   └── .env.example
└── README.md
```

## API overview

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API and database status |
| `POST` | `/api/auth/login` | Public | Sign in |
| `GET` | `/api/users/me` | Authenticated | Current user |
| `PATCH` | `/api/users/me` | Authenticated | Update own profile |
| `GET` | `/api/users` | Admin | List users |
| `POST` | `/api/users` | Admin | Create user |
| `PATCH` | `/api/users/:id` | Admin | Update user |
| `GET` | `/api/articles` | Authenticated | List articles |
| `GET` | `/api/articles/:id` | Authenticated | Get article |
| `POST` | `/api/articles` | Authenticated | Create article |
| `PUT` | `/api/articles/:id` | Authenticated | Update article |
| `GET` | `/api/products` | Authenticated | List production definitions |
| `GET` | `/api/products/:id` | Authenticated | Get production definition |
| `POST` | `/api/products` | Authenticated | Create production definition |
| `PUT` | `/api/products/:id` | Authenticated | Update production definition |
| `POST` | `/api/products/:id/produce` | Authenticated | Run production and update stock |
| `DELETE` | `/api/products/:id` | Authenticated | Delete production definition |
| `POST` | `/api/system/shutdown` | Admin | Stop the API process |
