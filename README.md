# HackTeam

**Find your hackathon dream team. Build together. Win together.**

HackTeam is a platform where students discover hackathons and find teammates with complementary skills.

## Features

- Browse online and offline hackathons
- Create teams and define the roles you need
- Send and receive join requests
- Get teammate suggestions based on skills, roles and college
- Notifications, team chat and tasks

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, TanStack Query |
| Backend | Node.js, Express 5, MongoDB with Mongoose |
| Real time | Socket.IO |
| Auth | JWT access and refresh tokens |

## Getting started

You need Node.js (a current LTS release) and a MongoDB database, either local or on MongoDB Atlas.

```bash
git clone https://github.com/Karangosavi29/hackteam.git
cd hackteam
```

### Backend

Create `backend/.env`:

```env
MONGO_URI=mongodb://localhost:27017/hackteam
JWT_SECRET=replace-with-a-long-random-string
JWT_REFRESH_SECRET=replace-with-a-different-long-random-string
CLIENT_URL=http://localhost:5173
PORT=5000
```

Then start the server:

```bash
cd backend
npm install
npm run dev
```

### Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. In development, Vite forwards `/api` and `/socket.io` to port 5000.

## Deployment

- Set the four required variables on the backend host: `MONGO_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET` and `CLIENT_URL`. Also set `NODE_ENV=production`.
- If the frontend and backend are on different domains, set `VITE_API_URL` to the backend address (without `/api`) before building the frontend.
- Build the frontend with `npm run build`. The output is in `frontend/dist`.

## API

All routes start with `/api`: `auth`, `users`, `hackathons`, `teams`, `requests`, `match`, `notifications` and `tasks`.

## Project structure

```
hackteam/
├── backend/src/
│   ├── index.js          # server entry point
│   ├── config/           # environment and database setup
│   ├── routes/           # API endpoints
│   ├── controllers/      # request and response handling
│   ├── services/         # business logic
│   ├── models/           # user, team, hackathon, request, task, message, notification
│   ├── middlewares/      # authentication and error handling
│   └── sockets/          # real-time chat and events
└── frontend/src/
    ├── main.tsx          # app entry point
    ├── App.tsx           # routes
    ├── index.css         # theme and animations
    ├── api/              # backend API calls
    ├── pages/            # auth, hackathons, teams, match, requests, profile
    ├── components/       # auth, chat, home, layout, requests, tasks, ui
    ├── store/            # logged-in user state
    ├── lib/              # socket and helpers
    ├── types/            # shared TypeScript types
    └── assets/           # static files
```

## How it works

The React app calls the Express API under `/api`. A route passes each request to a controller, which uses a service to read or write MongoDB. Socket.IO handles live updates over the same server.

## Author

[Karan Gosavi](https://github.com/Karangosavi29)
