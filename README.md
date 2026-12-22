# TaskFlow – Full Stack Task Manager

A full-stack task management application built with React, TypeScript, Node.js, Express, MySQL and Prisma.

## Features
- Create, view, update and delete tasks
- Search tasks and filter by status
- Set task priority (Low, Medium, High)
- Responsive dashboard with task counts
- REST API with request validation

## Project structure
- `client/` – React + TypeScript + Vite frontend
- `server/` – Node.js + Express + TypeScript API
- MySQL database managed with Prisma ORM

## Run locally

### 1. Backend
```bash
cd server
npm install
cp .env.example .env
```
Create a MySQL database named `taskflow`, then update `DATABASE_URL` in `.env`.

```bash
npx prisma generate
npx prisma db push
npm run dev
```
The API runs at `http://localhost:5000`.

### 2. Frontend
In a second terminal:
```bash
cd client
npm install
npm run dev
```
Open the Vite URL shown in the terminal (usually `http://localhost:5173`).

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List tasks; optional `?status=TODO&q=...` |
| GET | `/api/tasks/:id` | Get one task |
| POST | `/api/tasks` | Create task |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/health` | Health check |

## Stack
React, TypeScript, Vite, Node.js, Express, MySQL, Prisma, Zod.

## Notes
This is a learning/portfolio starter. Add authentication, automated tests, Docker and CI before using it as a production service.


---

## Additional Full-Stack Portfolio Projects

This repository also contains two independent learning projects under \`projects/\`:

### 1. CareerTrack — Job Application Tracker
- React + TypeScript frontend
- Node.js + Express REST API
- MySQL + Prisma data model
- Track company, role, location, job link, notes and application stage
- Search and filter applications

**Folder:** \`projects/job-application-tracker/\`

### 2. PocketLedger — Expense Tracker
- React + TypeScript frontend
- Node.js + Express REST API
- MySQL + Prisma data model
- Record income and expenses with categories
- Summary totals, transaction search and filters

**Folder:** \`projects/expense-tracker/\`

Each project has its own README and setup instructions. These are portfolio starters; run and test them locally before presenting them as production-ready.
