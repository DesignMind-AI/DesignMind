# DesignMind Backend — OTP Authentication

Express + MongoDB Atlas + Mongoose + JWT. Authentication is passwordless: users request a one-time email code to sign up or log in.

## Requirements

- Node.js 20+
- MongoDB Atlas database
- For real email delivery: a transactional email provider with an approved/verified sender

## Setup

```bash
npm install
cp .env.example .env
```

Set `MONGODB_URI`, `JWT_SECRET`, and `OTP_SECRET` in `.env`. Generate the two secrets independently:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

For local development, leave `EMAIL_PROVIDER=console`. Requesting an OTP prints it in the backend terminal. This mode is intentionally blocked in production.

For Brevo, set:

```env
EMAIL_PROVIDER=brevo
BREVO_API_KEY=your_brevo_api_key
BREVO_SENDER_EMAIL=your_verified_sender_email
BREVO_SENDER_NAME=DesignMind
```

Brevo's current API documentation requires a registered/verified sender and instructs users to configure a sending domain and sender. Do not assume that a Gmail address or an unverified sender will be accepted. You must satisfy the provider's current sender-verification requirements before relying on it for OTP delivery.

Start the server:

```bash
npm run dev
```

## API endpoints

Base URL: `/api/v1`

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/signup/request-otp` | Request signup OTP; body: `{ "name", "email" }` |
| POST | `/auth/signup/verify-otp` | Verify signup OTP and create user; body: `{ "name", "email", "otp" }` |
| POST | `/auth/login/request-otp` | Request login OTP; body: `{ "email" }` |
| POST | `/auth/login/verify-otp` | Verify login OTP; body: `{ "email", "otp" }` |
| POST | `/auth/logout` | Clear auth cookie |
| GET | `/auth/me` | Return current authenticated user |
| GET | `/health` | Health check |

Successful signup/login sets an HttpOnly JWT cookie. In development only, the response also includes the token to make API testing easier. The backend accepts the cookie or an `Authorization: Bearer <token>` header.

## Frontend integration

When calling the API from the browser, include credentials:

```js
const response = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/auth/login/verify-otp`, {
  method: 'POST',
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, otp }),
});
```

Set `FRONTEND_ORIGINS` to the exact frontend origin, without a trailing slash, for example:

```env
FRONTEND_ORIGINS=http://localhost:5173,https://your-app.vercel.app
```

For separate Vercel and Render domains, production cookies use `SameSite=None; Secure` by default. Some browsers/privacy settings restrict third-party cookies across unrelated domains. A custom domain placing the frontend and API under the same site is the more reliable long-term arrangement.

## Security notes

- OTPs are six digits, expire after ten minutes by default, and are HMAC-hashed before storage.
- OTP verification attempts and resend requests are rate-limited.
- OTPs are single-use. A new OTP replaces the previous challenge.
- MongoDB TTL cleanup is asynchronous; the verification query checks expiry itself.
- Express rate-limit's default memory store is per process. Use a shared Redis-backed store before scaling to multiple backend instances.
- JWT logout clears the browser cookie; a copied JWT remains valid until expiry. Add refresh-token rotation or token revocation if your threat model requires immediate server-side logout.
- For production, also add monitoring, email-provider webhooks, and stronger abuse controls (for example, per-email and per-IP OTP throttling).
