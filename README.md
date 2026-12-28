# CampusLink

CampusLink is a full-stack MERN placement management portal built to streamline campus hiring across **Students**, **Recruiters**, and **Admins** (TPOs). It combines role-based placement workflows, recruiter evaluation and interview scheduling, student application tracking, and a campus social feed in one application.

## Features

### Student Portal
- JWT-authenticated student access and profile verification workflows
- Browse active campus placement drives and apply to open roles
- Application tracker (`Tracker.jsx`) displaying evaluation metrics, progress, and offer stages
- Participate in the campus social feed

### Recruiter Portal
- Manage hiring evaluations with candidate scoring and feedback
- Schedule interviews across application stages
- Review applicants linked to placement drives

### Admin Portal
- Role-gated admin routes for overseeing users, verification workflows, and placement drives

### Platform & Security
- Role-based JWT authentication (`student`, `recruiter`, `admin`) passed via `Authorization: Bearer` headers (`localStorage` key: `campuslink_token`)
- Configurable CORS allowlist via `CLIENT_URL` (supports comma-separated origins and strips trailing slashes)
- Environment-based API targeting with `VITE_API_URL` on the client and `dotenv` on the server
- Isolated `campuslink` database support on MongoDB Atlas with a dedicated seed script (`server/seed.js`)

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React, Vite, Tailwind CSS, Axios |
| **Backend** | Node.js, Express (ES Modules), dotenv, CORS |
| **Database** | MongoDB Atlas (Mongoose) |
| **Authentication** | JSON Web Tokens (JWT) |

## Project Structure

```text
campuslink/
├── .gitignore
├── client/
│   ├── .env.example
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js        # Axios instance with VITE_API_URL & JWT interceptor
│   │   └── ...                 # Pages & components (including Tracker.jsx)
│   └── package.json
└── server/
    ├── .env.example
    ├── config/
    │   └── db.js               # MongoDB Atlas connection setup
    ├── controllers/            # Route handlers (including userController.js)
    ├── models/                 # Mongoose schemas (including User.js)
    ├── routes/
    │   ├── authRoutes.js
    │   ├── adminRoutes.js
    │   ├── driveRoutes.js
    │   ├── applicationRoutes.js
    │   ├── postRoutes.js
    │   └── userRoutes.js
    ├── seed.js                 # Rich demo data seeder
    ├── server.js               # Express entry point & CORS config
    └── package.json
```

## API Overview

Base URL (local): `http://localhost:5000`

| Route Prefix | Description |
| :--- | :--- |
| `GET /` | Health check (`{ "message": "CampusLink API is running" }`) |
| `/api/auth` | Authentication & role-based login routes |
| `/api/admin` | Admin management & verification routes |
| `/api/drives` | Placement drive routes |
| `/api/applications` | Student applications, recruiter evaluations & interview scheduling |
| `/api/posts` | Campus social feed routes |
| `/api/users` | User profile routes |

## Getting Started

### Prerequisites
- Node.js and npm
- A MongoDB Atlas cluster (or local MongoDB instance)

### 1. Clone the Repository

```bash
git clone [https://github.com/AbhiDevp151/campuslink.git](https://github.com/AbhiDevp151/campuslink.git)
cd campuslink
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `server/.env` file based on `server/.env.example`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-host>/campuslink?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

> **Note:** Keep `/campuslink` before `?` in `MONGO_URI` so CampusLink uses its own database if sharing an Atlas cluster with other apps. If your database password contains special URI characters (such as `@`, `:`, `/`, `?`, `#`, `[`, `]`, or `$`), percent-encode them (e.g., `@` → `%40`).

### 3. Seed Demo Data

From inside `server/`:

```bash
node seed.js
```

This connects to MongoDB and populates the `campuslink` database with demo records across collections (`users`, `drives`, `applications`, and `posts`).

### 4. Start the Backend

```bash
npm start
```

The API starts at `http://localhost:5000`.

### 5. Frontend Setup

Open a second terminal from the repository root:

```bash
cd client
npm install
```

Optionally create `client/.env` based on `client/.env.example` (if omitted locally, `client/src/api/axios.js` defaults to `http://localhost:5000/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
```

To build for production (outputs to `client/dist/`):

```bash
npm run build
```

## Demo Accounts

After running `node seed.js`, you can test the portals with these seeded accounts:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Recruiter** | `riya@microsoft.com` | `password123` |
| **Student** | `abhishek@campuslink.edu` | `password123` |

## Deployment Configuration

When deploying the backend and frontend separately:

- **Backend environment variables:**
  - `PORT` — server port (usually injected by the host)
  - `MONGO_URI` — MongoDB Atlas URI targeting `/campuslink`
  - `JWT_SECRET` — strong random signing secret
  - `CLIENT_URL` — deployed frontend origin (comma-separated if allowing multiple origins, e.g., `http://localhost:5173,https://your-frontend-domain.com`)
- **Frontend environment variables:**
  - `VITE_API_URL` — deployed backend base URL ending with `/api`
- **Frontend build output:** `client/dist` (`npm run build`)

## Author

**Abhishek Singh Tomar**  
MCA Student, National Institute of Technology (NIT) Agartala  
- GitHub: [@AbhiDevp151](https://github.com/AbhiDevp151)
- LinkedIn: [abhishek-singh-tomar-817548349](https://www.linkedin.com/in/abhishek-singh-tomar-817548349)