# HireTrack - Smart Job & Placement Tracker

A MERN stack app (MongoDB, Express, React, Node) to track job applications and placement preparation.

## Folder structure

```
HireTrack/
├── server/                    Express + MongoDB backend (API)
│   ├── server.js              starts the app, connects the database, mounts routes
│   ├── models/                what data looks like (User, Application, Task)
│   ├── routes/                the API endpoints
│   ├── middleware/auth.js     "protect": blocks requests without a valid login token
│   └── utils/handleError.js   turns errors into clean JSON messages
└── client/                    React (Vite) frontend
    └── src/
        ├── api/axios.js       API helper, attaches the login token automatically
        ├── context/           AuthContext: who is logged in
        ├── components/        Layout (sidebar), ProtectedRoute, AuthShell
        └── pages/             Login, Register, Dashboard, Applications, Planner
```

## Run it (two terminals)

### 1. Backend
```
cd server
npm install
```
Create a file named `.env` in `server/` (copy `.env.example`) and fill in:
```
MONGO_URI=your Atlas connection string (with /hiretrack before the ?)
JWT_SECRET=a long random string
PORT=5000
CLIENT_URL=http://localhost:5173
```
Make a JWT secret with:
```
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
Then:
```
npm run dev
```
You should see `MongoDB connected` and `Server running on port 5000`.

### 2. Frontend
```
cd client
npm install
npm run dev
```
Open the link Vite prints (usually http://localhost:5173), create an account and start adding data.

## API

All routes except register and login need the header `Authorization: Bearer <token>`.

| Method | URL | What it does |
|---|---|---|
| POST | /api/auth/register | Create account, returns token |
| POST | /api/auth/login | Log in, returns token |
| GET | /api/auth/me | Current user |
| GET | /api/applications?status=&search= | List my applications (filter and search) |
| POST | /api/applications | Add application |
| PUT | /api/applications/:id | Edit application or change status |
| DELETE | /api/applications/:id | Delete application |
| GET | /api/tasks?category= | List my prep tasks |
| POST | /api/tasks | Add task |
| PUT | /api/tasks/:id | Edit task or toggle `completed` |
| DELETE | /api/tasks/:id | Delete task |
| GET | /api/analytics/summary | Dashboard numbers |

## How the key ideas work

- **Passwords**: hashed with bcrypt before saving. The real password is never stored.
- **Login**: the server returns a JWT (a signed token). The browser saves it and sends it with every request.
- **Privacy**: every Application and Task has a `user` field, and every query filters by the logged-in user's id, so students only ever see their own data.
- **Protected routes**: on the server, the `protect` middleware rejects requests without a valid token. On the client, `ProtectedRoute` redirects to /login.
- **Analytics**: calculated on request from your applications and tasks, so there is no extra collection.
  - Interviews reached = applications currently at Interview or Offer.
  - Conversion rate = interviews reached / total applications.
  - Weekly study completion = tasks due this week (Mon to Sun) that are done / tasks due this week.

## Good first improvements
- Add a "Forgot password" flow
- Email or browser reminders for deadlines
- A Kanban board view for applications
- Deploy: backend on Render, frontend on Vercel (set VITE_API_URL and CLIENT_URL)
