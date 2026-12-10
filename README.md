# InterviewPro (MockInterview)

The React frontend for **InterviewPro**, an AI mock-interview app. Pick an interview type, answer
out loud or by typing, and get a score, feedback and a model answer for every question.

The API lives in [Mock_Interview_Backend](https://github.com/PrahladMehta/Mock_Interview_Backend).

## Features

- **Four interview types**: general, behavioral, technical and coding (with a code editor).
  Choose any role, experience level, difficulty, number of questions and time per question.
- **Tailored questions** from a pasted job description or resume.
- **Voice or text answers**: speech-to-text in Chrome and Edge, with an editable transcript;
  typing works in every browser. Questions can be read aloud.
- **Adaptive follow-ups**: the interviewer may ask a follow-up based on what you said.
- **Answers save as you go**: leave and resume an unfinished interview later.
- **Results**: overall score, strengths, areas to improve, speaking pace, filler words, and
  per-question feedback with model answers. Download as PDF or text.
- **Dashboard**: score trend, averages by type, history with filters and CSV export.
- **Accounts**: sign up, email verification, password reset, profile, change password. Light
  and dark themes.

## Stack

React 19, Vite 6, React Router 7, axios, react-hot-toast, lucide-react. Tests use Vitest and
Testing Library.

## Getting started

Start the backend first (see its README), then:

```bash
npm install
cp .env.example .env
npm run dev        # http://localhost:5173
```

In development the app calls `/api` on its own origin and Vite forwards it to the backend
(`VITE_API_PROXY_TARGET`, default `http://localhost:5000`). This keeps the refresh-token cookie
first-party.

### Environment variables

| Variable                | Description                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `VITE_BASE_URL`         | API base URL. `/api` (default) when the API is proxied; otherwise the full URL, e.g. `https://api.example.com/api` |
| `VITE_API_PROXY_TARGET` | Where the dev server forwards `/api` (development only)                                                            |

### Scripts

| Command                             | What it does                                              |
| ----------------------------------- | --------------------------------------------------------- |
| `npm run dev`                       | Dev server with hot reload                                |
| `npm run build` / `npm run preview` | Production build / serve it locally                       |
| `npm test`                          | Run the Vitest suite once (`npm run test:watch` to watch) |
| `npm run lint` / `npm run format`   | ESLint / Prettier                                         |

## How sign-in works

The access token lives only in memory. A long-lived refresh token is an httpOnly cookie set by
the API, so nothing sensitive is in `localStorage`. On page load the app calls
`/api/auth/refresh` to restore the session, and `src/api/client.js` refreshes the token
automatically when a request gets a 401.

## Project structure

```
src/
  api/          axios client with token refresh, and one module per API area
  components/   layout, header, route guards, modal, charts, code editor
  constants/    interview types, roles, experience levels, tips
  context/      AuthProvider and useAuth
  hooks/        speech recognition, speech synthesis, timer, theme
  pages/        setup, live session, results, dashboard, profile, sign-in pages
  styles/       stylesheets by area (App.css holds the shared base styles)
  utils/        formatting, scores, transcript metrics, exports
```

## Deploying

The build is a static site (`npm run build` produces `dist/`). It needs:

1. **A fallback to `index.html`** for client-side routes. `vercel.json` (Vercel) and
   `public/_redirects` (Netlify) already do this.
2. **A way to reach the API.** The simplest is to proxy `/api` on the same domain, which keeps
   cookies first-party. On Vercel, add this rewrite **before** the existing one in `vercel.json`:

   ```json
   { "source": "/api/:path*", "destination": "https://YOUR-API-HOST/api/:path*" }
   ```

   Alternatively set `VITE_BASE_URL=https://YOUR-API-HOST/api` at build time and configure the
   API with `CLIENT_URL=<this site's URL>`, `COOKIE_SAMESITE=none` and `COOKIE_SECURE=true`.

### Docker

The `Dockerfile` builds the app and serves it with nginx, which forwards `/api` to
`API_UPSTREAM` (default `http://api:5000`). The backend repository's `docker-compose.yml` runs
everything together.
