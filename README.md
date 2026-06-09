# Job Portal — Admin Portal

Full-stack job portal admin system built with **React**, **Redux Toolkit**, **Node.js/Express**, and **PostgreSQL**.

---

## Stack

| Layer     | Technology                                         |
|-----------|----------------------------------------------------|
| Frontend  | React 18, Redux Toolkit, React Router v6, Tailwind CSS |
| Forms     | React Hook Form + Yup validation                   |
| Backend   | Node.js, Express.js                                |
| Database  | PostgreSQL                                         |
| Auth      | JWT (access + refresh token rotation)              |

---


## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm 9+

---

## Setup Instructions

### 1. Clone & install

```bash
git clone <repo-url>
cd job-portal
```

### Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` with your PostgreSQL credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=job_portal
DB_USER=postgres
DB_PASSWORD=your_password
JWT_ACCESS_SECRET=replace_with_random_32+_char_string
JWT_REFRESH_SECRET=replace_with_another_random_32+_char_string
```

### Create the database

```bash
psql -U postgres -c "CREATE DATABASE job_portal;"
```

###  Run migrations + seed

```bash
npm run setup
# or separately:
npm run migrate
npm run seed
```

**Default admin credentials (after seed):**
```
Email:    admin@jobportal.com
Password: Admin@123
```

###  Start backend

```bash
npm run dev   # development with nodemon
# or
npm start     # production
```

Backend runs at: `http://localhost:5000`

---

### Frontend setup

```bash
cd ../frontend
npm install
cp .env.example .env
```

`.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

```bash
npm start
```

Frontend runs at: `http://localhost:3000`

---
