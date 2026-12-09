# Course Management Dashboard

A React data-router dashboard using TanStack Query, React Hook Form and Zod. Course data and sessions come from the separate [mock backend](https://github.com/vunt286/reactjs-learning-backend-api).

## Run locally

1. Run the backend on port 3000 using its README (Node.js 20+).
2. Run `npm install`, then `npm run dev`. Open the Vite URL (normally `http://localhost:5173`).
3. If necessary, set `VITE_API_URL` to the backend origin and configure the backend's `CORS_ORIGINS` for the frontend origin. The API requests include cookies.

The demo password is `Password123!`. Accounts: `admin@demo.com`, `teacher1@demo.com`, `teacher2@demo.com`, and `student@demo.com`.

Run `npm test`, `npm run lint`, and `npm run build`. The production build generates separate new, edit, detail and admin route chunks. Configure your production static host to serve `index.html` for client routes.

## Security

The backend stores session records in memory and issues short-lived access and rotating refresh **HttpOnly cookies**; the browser does not store tokens in JavaScript storage. XSS cannot read those cookies directly, but can still make authenticated requests and read or change data as the user. For production, use HTTPS and Secure cookies, a strict CSP, robust XSS and CSRF defenses, durable/revocable sessions, rate limits, and server-side authorization on every request. Frontend permissions are only a user-experience aid.

### Backend authorization verification and limitation

With the supplied backend, a direct request bypassing the UI was tested after logging in as `student@demo.com`: `POST /courses` and `DELETE /courses/1` both returned **403**. Another instructor's private course is returned as 404 by the backend.

**Known upstream defect:** at backend revision `0cae1e3a628836b7443ff80717396c8671a0d07b`, `can()` returns true for admins before checking the published-course deletion restriction. A direct `DELETE /courses/1` as admin returned **204** even though the course was published. The frontend disables this action, but that is not a security boundary. Fix the separate backend's permission check to reject published-course deletion for all roles before deploying or relying on this rule.
