# MERN LMS (MongoDB · Express · React · Node)

Production-minded learning-management skeleton with **JWT authentication**, **RBAC** (ADMIN / INSTRUCTOR / LEARNER), **no public registration**, and a **seeded static admin**.

## Prerequisites

- Node.js 18+
- MongoDB 6+ (local or Atlas)

## 1. MongoDB

Start MongoDB locally (example):

```bash
mongod --dbpath <your-data-directory>
```

Or use a connection string from MongoDB Atlas.

## 2. Backend

```bash
cd backend
copy .env.example .env
```

Edit `.env` — set `MONGODB_URI`, `JWT_SECRET`, and optional `ADMIN_*` overrides.

**Email (Gmail) for invitations + password reset:** set `GMAIL_EMAIL` and `GMAIL_PASSWORD` to a [Google App Password](https://support.google.com/accounts/answer/185833) (not your normal Gmail password). Set `CLIENT_ORIGIN` to the exact URL of the React app (e.g. `http://localhost:5173`) so links in emails are correct. Do not commit real credentials; keep them only in your local `.env` (gitignored).

**Chapter attachments:** uploaded files are stored under `uploads/chapters/<chapterId>/` (see `UPLOAD_DIR`). Default **max size per file is 1 GB** (`MAX_UPLOAD_BYTES`; override in `.env`). Behind a reverse proxy (e.g. nginx), raise `client_max_body_size` to match. Supported kinds: **PDF**, **DOC/DOCX**, **video** (mp4, webm, mov, mkv), **SCORM** (`.zip`). Learners and staff download via authenticated `GET /api/chapters/:chapterId/files/:fileId/download`.

**API docs:** Swagger UI at `http://localhost:<PORT>/api-docs` lists all REST routes (auth, users, courses, chapters—including multipart uploads—and enrollments).

**Auth rate limits:** `POST /api/auth/forgot-password` is limited per IP (default 5/hour). `POST /api/auth/login` applies a **15-minute lockout** per IP after **3** failed attempts (see `LOGIN_FAILURE_THRESHOLD`, `LOGIN_LOCKOUT_MS` in `.env`). Set `TRUST_PROXY=1` when the app runs behind a reverse proxy so the real client IP is used.

Install and seed the bootstrap **ADMIN** (one-time per database):

```bash
npm install
npm run seed
npm run dev
```

API base URL: `http://localhost:5000`  
Health: `GET http://localhost:5000/health`  
Swagger UI: `http://localhost:5000/api-docs`

### Default admin (from `.env.example`)

- Email: `admin@lms.local`
- Password: `Admin@123456`

Change these in `.env` before `npm run seed` in real deployments.

## 3. Frontend (Vite + React)

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

Set `VITE_API_URL` in `.env` if the API is not at `http://localhost:5000/api`.

Open `http://localhost:5173`, sign in with the admin account, then create **Instructor** and **Learner** users from **Users**. You can leave the password empty: the API emails a **set password** link (same page as **Forgot password** / `POST /api/auth/reset-password`).

**Public pages:** `/forgot-password`, `/reset-password?token=...` (token is in the email link).

## Role overview

| Role        | Capabilities (summary) |
|------------|-------------------------|
| **ADMIN**  | CRUD users (instructor/learner), full course lifecycle, approve courses, activate/deactivate, chapters, enrollments |
| **INSTRUCTOR** | Own courses (pending approval), chapters, enroll learners, view progress |
| **LEARNER** | View enrolled **approved + active** courses, read chapters, update per-chapter progress |

## Project layout

```
backend/          Express API (MVC), Joi validation, JWT, pagination
frontend/       Vite React SPA, Context auth, Axios, React Router
```

## Scripts

| Location   | Command        | Purpose                |
|-----------|----------------|------------------------|
| `backend` | `npm run dev`  | Nodemon API            |
| `backend` | `npm start`    | Production-style start |
| `backend` | `npm run seed` | Create ADMIN user      |
| `frontend`| `npm run dev`  | Vite dev server        |
| `frontend`| `npm run build`| Production bundle      |

## Security notes

- Passwords hashed with bcrypt (cost 12).
- JWT stored in `localStorage` on the client (acceptable for demos; consider httpOnly cookies for hardened production).
- Helmet, CORS, mongo sanitization, and centralized error responses are enabled on the API.
