# TaskTrack — Smart Project & Task Management System

TaskTrack is a full-stack MERN (MongoDB, Express, React, Node.js) web application for managing multiple projects, tracking task deadlines, visualizing workflow analytics, and organizing work on an interactive Kanban board.

## Tech Stack

- **Frontend:** React 19 (Vite), React Router DOM, Axios, Tailwind CSS v4, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`
- **Testing:** Jest, Supertest, `mongodb-memory-server`

## Features

- **JWT Authentication & Security:** Register, login, logout, hashed passwords (`bcryptjs`), protected API routes, and strict user ownership checks.
- **Live Analytics Dashboard:** Real-time statistics computed directly from MongoDB records (total projects, task breakdowns, overdue tasks, completion rate, priority chart, project progress, recent activities).
- **Project Management (CRUD):** Create, filter, search, inspect, edit, and cascade-delete projects with start/due dates, priority, and status.
- **Task Management (CRUD):** Create, edit, delete, search, filter by project/status/priority, sort by due date, and detect overdue items.
- **Interactive Kanban Board:** Drag-and-drop tasks across **Pending**, **In Progress**, and **Completed** columns with instant API persistence.
- **Responsive UI:** Collapsible sidebar navigation, top bar, modal forms, toast notifications, loading spinners, and empty states.

## Project Structure

```text
tasktrack/
├── backend/
│   ├── config/          # MongoDB connection
│   ├── controllers/     # Business logic (auth, projects, tasks, dashboard)
│   ├── middleware/      # JWT auth guard, request validation, error handler
│   ├── models/          # Mongoose schemas (User, Project, Task)
│   ├── routes/          # Express route definitions
│   ├── validators/      # Input validation rules
│   ├── utils/           # ApiError, asyncHandler, generateToken
│   ├── tests/           # Jest + Supertest integration tests
│   ├── app.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB (local instance or MongoDB Atlas URI)

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Update `backend/.env` with your MongoDB connection string and a strong `JWT_SECRET`, then start the server:

```bash
npm run dev
```

The API runs on `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` (with `/api` proxied or configured via `VITE_API_URL`, defaulting to `http://localhost:5000/api`).

### 3. Running Backend Tests

Backend tests use `mongodb-memory-server` so they run independently without requiring an external MongoDB process:

```bash
cd backend
npm test
```

## REST API Endpoints

### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Authenticate and receive JWT
- `GET /api/auth/me` — Get current user profile (Protected)
- `PUT /api/auth/me` — Update profile / password (Protected)

### Projects (Protected)
- `GET /api/projects` — List user's projects with task completion stats
- `GET /api/projects/:id` — Get project details and its tasks
- `POST /api/projects` — Create a project
- `PUT /api/projects/:id` — Update a project
- `DELETE /api/projects/:id` — Delete a project and its tasks

### Tasks (Protected)
- `GET /api/tasks` — List user's tasks (supports `search`, `project`, `status`, `priority`, `sortBy`, `order`)
- `GET /api/tasks/:id` — Get single task
- `POST /api/tasks` — Create a task
- `PUT /api/tasks/:id` — Update a task
- `PATCH /api/tasks/:id/status` — Update task status
- `DELETE /api/tasks/:id` — Delete a task

### Dashboard (Protected)
- `GET /api/dashboard` — Aggregated project/task analytics and recent activities
