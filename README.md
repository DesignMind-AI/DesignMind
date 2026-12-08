# DesignMind

DesignMind is a full-stack AI visual-thinking application with a React/Vite frontend and an Express/MongoDB backend. It currently includes passwordless sign-up and login using email-delivered one-time passwords (OTP), plus an HttpOnly JWT session.

## Repository structure

```text
.
├── backend/   Express API, MongoDB models, OTP authentication, and email delivery
├── frontend/  React + TypeScript + Vite landing page and authentication UI
└── test-flow.local  Local testing notes or environment-specific flow file
```

## Features

- Landing page and authentication flows
- Passwordless sign-up and login
- Six-digit, short-lived OTPs
- HMAC-hashed OTP storage
- HttpOnly JWT authentication cookie
- Cookie and bearer-token backend authentication support
- Console email delivery for local development
- Brevo email delivery for configured deployments
- CORS, Helmet, rate limiting, and request validation

## Prerequisites

- Node.js 20 or newer
- pnpm (recommended for the frontend)
- MongoDB Atlas or a reachable MongoDB deployment
- A Brevo account and verified sender for production OTP email delivery

## Local setup

### 1. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

Create a MongoDB connection string and two independent secrets:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

Set at least `MONGODB_URI`, `JWT_SECRET`, and `OTP_SECRET` in `backend/.env`. Keep `EMAIL_PROVIDER=console` for local development.

### 2. Configure and start the frontend

```bash
cd ../frontend
pnpm install
pnpm dev
```

The frontend is configured for port `8443` by default. For a normal Vite setup on port `5173`, update or export `PORT=5173` when starting Vite and add that exact origin to `FRONTEND_ORIGINS`.

To use a backend at a URL other than the frontend's `/api/v1` proxy or local same-origin path, create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

### 3. Start the backend

In a separate terminal:

```bash
cd backend
npm run dev
```

Then open the frontend and sign up or log in. In console email mode, the OTP is printed by the backend process.

## Useful URLs

- Frontend: `http://localhost:8443` (default for this workspace) or `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/api/v1/health`

## Commands

### Backend

```bash
cd backend
npm run dev
npm start
npm run check
```

### Frontend

```bash
cd frontend
pnpm dev
pnpm build
pnpm preview
pnpm format
```

## Environment and security

- Use separate, strong `JWT_SECRET` and `OTP_SECRET` values.
- Add every exact frontend origin to `FRONTEND_ORIGINS`.
- `EMAIL_PROVIDER=console` is rejected in production.
- The production frontend and API should ideally share a custom domain or the SameSite/cookie constraints of third-party browser cookies must be handled explicitly.

## Documentation

- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
