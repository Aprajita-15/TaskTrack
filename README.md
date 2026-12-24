# TaskTrack — Smart Project & Task Management System

**TaskTrack** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application designed to help individuals and teams manage multiple projects, prioritize tasks, monitor deadlines, and track progress through live analytics and an interactive Kanban board.

---

## Features & Functionality

- **Secure JWT Authentication:**
  - User registration, login, logout, and profile/password updates.
  - Password hashing with `bcryptjs` and stateless authentication via JSON Web Tokens (`jsonwebtoken`).
  - Protected frontend routes (`ProtectedRoute`) and protected backend APIs with strict per-user ownership verification so users only access their own projects and tasks.
- **Live Analytics Dashboard:**
  - Real-time metrics computed directly from MongoDB records: total projects, total tasks, pending, in-progress, completed, and overdue tasks.
  - Visual task completion donut chart, priority breakdown bar chart, project progress overview bars, and a recent activity feed.
- **Project Management (Full CRUD):**
  - Create, view, search, filter (by status and priority), edit, and delete projects.
  - Project detail view displaying timeline dates (`startDate`, `dueDate`), completion percentage, and linked tasks.
  - Deleting a project safely cascades to remove its associated tasks.
- **Task Management (Full CRUD):**
  - Create, edit, delete, and update tasks with title, description, project link, priority (`Low`, `Medium`, `High`), status (`Pending`, `In Progress`, `Completed`), and due date.
  - Search by keyword, filter by project/status/priority, sort by due date, and highlight overdue tasks automatically.
- **Interactive Kanban Board:**
  - Three-column workflow (**Pending**, **In Progress**, **Completed**) with HTML5 drag-and-drop.
  - Optimistic UI updates backed by `PATCH /api/tasks/:id/status` persistence in MongoDB (with automatic rollback on failure).
- **Modern Responsive UI:**
  - Collapsible mobile/desktop sidebar, top navigation bar, modal forms, confirmation dialogs, loading spinners, empty states, and toast notifications.

---

## Technologies Used

### Frontend
- **React 19** + **Vite 6**
- **React Router DOM v7** (client-side routing & protected routes)
- **Axios** (centralized HTTP client with request/response interceptors)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** (icons)

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose** (ODM, schemas, validation, indexes, aggregation)
- **JSON Web Tokens (`jsonwebtoken`)** & **`bcryptjs`** (authentication & password hashing)
- **`dotenv`** & **`cors`**

### Testing
- **Jest**
- **Supertest** (HTTP integration testing)
- **`mongodb-memory-server`** (isolated in-memory MongoDB for tests)

---

## Application Architecture

TaskTrack follows a clean separation of concerns between a React single-page application and a layered RESTful Node/Express backend:

```text
React Frontend (Vite + Tailwind + Axios)
  ├── Pages & Reusable Components (Dashboard, Projects, Tasks, Kanban, Profile)
  ├── Context & Hooks (AuthContext, ToastContext, useAuth, useToast, useDebounce)
  └── Centralized API Service (src/services/api.js -> JWT Interceptor)
           │
           ▼  HTTP / JSON (REST API)
Express Backend (Node.js + Mongoose)
  ├── Routes (authRoutes, projectRoutes, taskRoutes, dashboardRoutes)
  ├── Middleware (protect JWT guard, validateRequest, validateObjectId, errorHandler)
  ├── Validators (authValidator, projectValidator, taskValidator)
  ├── Controllers (business logic & ownership enforcement)
  └── Models (User, Project, Task -> MongoDB)
```

### Folder Structure

```text
tasktrack/
├── backend/
│   ├── config/          # MongoDB connection setup (db.js)
│   ├── controllers/     # authController, projectController, taskController, dashboardController
│   ├── middleware/      # authMiddleware, validateMiddleware, errorMiddleware
│   ├── models/          # Mongoose schemas: User, Project, Task
│   ├── routes/          # Express route definitions
│   ├── validators/      # Field-level validation rules
│   ├── utils/           # ApiError, asyncHandler, generateToken
│   ├── tests/           # Jest + Supertest suites (auth, project, task)
│   ├── app.js           # Express app configuration
│   ├── server.js        # Server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── assets/      # Brand SVG logo
│   │   ├── components/  # Reusable UI, layout, dashboard, project, and task components
│   │   ├── context/     # AuthContext, ToastContext
│   │   ├── hooks/       # useAuth, useToast, useDebounce
│   │   ├── layouts/     # AuthLayout, DashboardLayout
│   │   ├── pages/       # 9 pages (Login, Register, Dashboard, Projects, ProjectDetails, Tasks, Kanban, Profile, NotFound)
│   │   ├── services/    # Axios instance, API services, date/status formatters
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── .gitignore
└── README.md
```

---

## Setup & Installation Instructions

### Prerequisites
- **Node.js** `>= 18` and **npm**
- **MongoDB** (local MongoDB Community Server or a MongoDB Atlas connection URI)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/tasktrack.git
cd tasktrack
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` based on `backend/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/tasktrack
JWT_SECRET=replace_with_a_strong_random_secret_key_min_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 3. Frontend Setup

```bash
cd ../frontend
npm install
```

*(Optional)* If your backend runs on a different host/port, create `frontend/.env` with:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## Instructions to Run the Application

### Run Backend Server (Development)
```bash
cd backend
npm run dev
```
The API server starts on `http://localhost:5000` (health check: `GET /api/health`).

### Run Frontend Application (Development)
```bash
cd frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

### Build Frontend for Production
```bash
cd frontend
npm run build
```

### Run Backend Automated Tests
The test suite uses `mongodb-memory-server`, so it runs without requiring a separate MongoDB instance:
```bash
cd backend
npm test
```
Verified test coverage includes:
- `tests/auth.test.js` — User registration, duplicate email `409`, weak password/invalid email `400`, login, incorrect credentials `401`, and `GET /api/auth/me` guard.
- `tests/project.test.js` — Authenticated project creation, date validation, cross-user ownership (`403 Forbidden`), and invalid ObjectId (`400 Bad Request`).
- `tests/task.test.js` — Task creation, `PATCH /api/tasks/:id/status`, and live `GET /api/dashboard` aggregation verification.

---

## REST API Overview

| Group | Endpoints |
| :--- | :--- |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/me` |
| **Projects** | `GET /api/projects`, `GET /api/projects/:id`, `POST /api/projects`, `PUT /api/projects/:id`, `DELETE /api/projects/:id` |
| **Tasks** | `GET /api/tasks`, `GET /api/tasks/:id`, `POST /api/tasks`, `PUT /api/tasks/:id`, `PATCH /api/tasks/:id/status`, `DELETE /api/tasks/:id` |
| **Dashboard** | `GET /api/dashboard` |

---

## Screenshots & Short Demonstration

> Add screenshots from your running local instance (`http://localhost:5173`) into a `docs/screenshots/` folder before pushing to GitHub:

| Screen | Description | Preview |
| :--- | :--- | :--- |
| **Dashboard** | KPI stat cards, completion donut chart, priority bars, project progress, and recent activities | `![Dashboard](./docs/screenshots/dashboard.png)` |
| **Projects & Details** | Filterable project grid with progress bars and per-project task management | `![Projects](./docs/screenshots/projects.png)` |
| **Tasks Table** | Search, project/status/priority filters, due-date sorting, and inline status updates | `![Tasks](./docs/screenshots/tasks.png)` |
| **Kanban Board** | Three-column drag-and-drop workflow persisted to MongoDB | `![Kanban](./docs/screenshots/kanban.png)` |

### Quick Walkthrough Demo Flow
1. Register a new account at `/register` (automatically signs in and redirects to `/dashboard`).
2. Create a project from the **Projects** page or navbar **New Project** button.
3. Open the project details page or **Tasks** page to add tasks with priorities and due dates.
4. Drag tasks across **Pending**, **In Progress**, and **Completed** on `/kanban` and refresh to confirm persistence.
5. Return to `/dashboard` to inspect updated MongoDB-backed completion rates and activity logs.

---

## AI Development Experience (Code0)

Using **Code0** throughout the TaskTrack build accelerated both architectural setup and full-stack feature iteration while keeping the codebase clean, modular, and interview-ready. Instead of spending time on repetitive boilerplate, I used Code0 as an interactive engineering partner to enforce consistent error formats, ownership checks, and reusable React component patterns across all layers of the MERN stack.

### Specific Tasks Completed with Code0

1. **Layered Backend Architecture & Validation Rules:**
   Used Code0 to scaffold the Express folder structure (`config/`, `controllers/`, `middleware/`, `models/`, `routes/`, `validators/`, `utils/`) and write consistent Mongoose schemas and request validators (`authValidator.js`, `projectValidator.js`, `taskValidator.js`) with uniform `{ success, message, errors }` JSON responses.
2. **JWT Authentication & Ownership Enforcement:**
   Used Code0 to implement `bcryptjs` password hashing in `User.js`, JWT verification in `authMiddleware.js`, and per-user ownership checks in `projectController.js` and `taskController.js` so users receive `403 Forbidden` when attempting to access another user's resources.
3. **MongoDB Dashboard Analytics & SVG Charts:**
   Used Code0 to design the `/api/dashboard` aggregation logic in `dashboardController.js` (computing pending, in-progress, completed, overdue counts, project progress, and recent activities from live MongoDB records) alongside the lightweight SVG/Tailwind `StatsChart.jsx` component.
4. **Interactive Drag-and-Drop Kanban Board:**
   Used Code0 to build `KanbanBoardPage.jsx` with HTML5 drag-and-drop across **Pending**, **In Progress**, and **Completed** columns, optimistic UI state updates, rollback on API error, and persistence via `PATCH /api/tasks/:id/status`.
5. **Automated Integration Testing & Troubleshooting:**
   Used Code0 to write Jest + Supertest integration tests (`auth.test.js`, `project.test.js`, `task.test.js`) backed by `mongodb-memory-server`, and to diagnose and fix a Windows `testMatch` path issue in `jest.config.js` so all 3 suites (12 tests) pass cleanly.
