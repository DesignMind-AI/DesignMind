# DesignMind Backend

The DesignMind backend is a Node.js/Express API with MongoDB persistence and passwordless email OTP authentication.

## Technology

- Node.js 20+
- Express 4
- MongoDB with Mongoose 8
- JWT authentication
- Zod request validation
- Helmet, CORS, Morgan, and Express Rate Limit
- Brevo or console email delivery

## Installation

```bash
cd backend
npm install
cp .env.example .env
```

Generate independent secrets:

```bash
openssl rand -hex 32
openssl rand -hex 32
```

Set `MONGODB_URI`, `JWT_SECRET`, and `OTP_SECRET` in `.env`. `JWT_SECRET` and `OTP_SECRET` must each contain at least 32 characters.

## Environment variables

| Variable                      |                             Default | Description                                           |
| ----------------------------- | ----------------------------------: | ----------------------------------------------------- |
| `NODE_ENV`                    |                       `development` | Runtime environment                                   |
| `PORT`                        |                              `5000` | HTTP port                                             |
| `MONGODB_URI`                 |                            required | MongoDB or MongoDB Atlas connection string            |
| `JWT_SECRET`                  |                            required | Secret used to sign JWTs; at least 32 characters      |
| `OTP_SECRET`                  |                            required | Secret used to HMAC-hash OTPs; at least 32 characters |
| `JWT_TTL_SECONDS`             |                            `604800` | JWT lifetime in seconds                               |
| `FRONTEND_ORIGINS`            |             `http://localhost:5173` | Exact comma-separated CORS origins                    |
| `EMAIL_PROVIDER`              |                           `console` | `console` or `brevo`                                  |
| `BREVO_API_KEY`               |                                   — | Required for Brevo                                    |
| `BREVO_SENDER_EMAIL`          |                                   — | Required verified sender for Brevo                    |
| `BREVO_SENDER_NAME`           |                        `DesignMind` | Sender display name                                   |
| `OTP_TTL_MINUTES`             |                                `10` | OTP validity period                                   |
| `OTP_MAX_ATTEMPTS`            |                                 `5` | Maximum verification attempts                         |
| `OTP_RESEND_COOLDOWN_SECONDS` |                                `60` | Resend cooldown                                       |
| `COOKIE_SAME_SITE`            | `lax` locally, `none` in production | Cookie SameSite setting                               |
| `LLM_PROVIDER`                |                            `openai` | OpenAI-compatible provider name                       |
| `LLM_API_KEY`                 |                            required | OpenAI-compatible provider API key                    |
| `LLM_MODEL`                   |                            required | Model identifier                                      |
| `LLM_BASE_URL`                |         `https://api.openai.com/v1` | OpenAI-compatible API base URL                        |
| `LLM_TIMEOUT_MS`              |                             `90000` | LLM request timeout                                   |
| `LLM_MAX_TOKENS`              |                              `4000` | Maximum generated response tokens                     |

## Running locally

Use the console provider for local development:

```env
NODE_ENV=development
PORT=5000
EMAIL_PROVIDER=console
FRONTEND_ORIGINS=http://localhost:5173,http://localhost:8443
```

Start the API:

```bash
npm run dev
```

The API and health check are available at:

- `http://localhost:5000/api/v1`
- `http://localhost:5000/api/v1/health`

## API

Base path: `/api/v1`

| Method | Endpoint                   | Request body                                                     |
| ------ | -------------------------- | ---------------------------------------------------------------- |
| `POST` | `/auth/signup/request-otp` | `{ "name": "Ada", "email": "ada@example.com" }`                  |
| `POST` | `/auth/signup/verify-otp`  | `{ "name": "Ada", "email": "ada@example.com", "otp": "123456" }` |
| `POST` | `/auth/login/request-otp`  | `{ "email": "ada@example.com" }`                                 |
| `POST` | `/auth/login/verify-otp`   | `{ "email": "ada@example.com", "otp": "123456" }`                |
| `POST` | `/auth/logout`             | Empty body                                                       |
| `GET`  | `/auth/me`                 | No body                                                          |
| `POST` | `/diagrams/generate`       | `{ "prompt": "Create a user authentication flow" }`              |
| `GET`  | `/health`                  | No body                                                          |

Successful signup or login sets the HttpOnly `designmind_access_token` cookie. The API also accepts `Authorization: Bearer <token>` requests. In non-production environments, successful verification may include a token in the JSON response for API testing.

## Browser integration

Browser requests must include credentials:

```js
await fetch("http://localhost:5000/api/v1/auth/login/request-otp", {
  method: "POST",
  credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "ada@example.com" }),
});
```

Set `FRONTEND_ORIGINS` to each exact frontend origin, without trailing slashes.

## Email providers

### Console

This is the default for local development. A requested OTP is printed in the backend terminal.

```env
EMAIL_PROVIDER=console
```

The console provider is rejected by the environment validation when `NODE_ENV=production`.

### Brevo

Use a registered and approved/verified Brevo sender:

```env
EMAIL_PROVIDER=brevo
BREVO_API_KEY=your_api_key
BREVO_SENDER_EMAIL=verified@example.com
BREVO_SENDER_NAME=DesignMind
```

The sender, sender identity, and account must satisfy Brevo's current verification requirements.

## Scripts

| Command         | Purpose                     |
| --------------- | --------------------------- |
| `npm run dev`   | Run with Node's watch mode  |
| `npm start`     | Start the server            |
| `npm run check` | Parse-check `src/server.js` |

## Security behavior

- OTPs are six digits and expire after the configured TTL.
- OTP values are HMAC-hashed before database storage.
- Challenges are single-use and replaced when a new OTP is issued.
- Verification attempts and resend operations are rate-limited.
- MongoDB TTL cleanup is asynchronous; expiry is also checked during verification.
- JWT logout clears the cookie, but any copied unexpired JWT remains usable until expiry.
- The in-memory rate limiter is process-local; use a shared store before horizontal scaling.

## Deployment notes

For separate frontend and API domains, configure HTTPS, exact CORS origins, and production cookie settings. Cross-site browser cookies require `SameSite=None; Secure`. A shared parent domain or custom domain is the more reliable arrangement where supported.

## Diagram generation

API documentation and sequence diagrams are generated from the source using [Mermaid](https://mermaid-js.github.io/mermaid/#/).

### Sequence diagrams

Sequence diagrams visualize the flow of requests and events. To generate and view the diagrams:

1. Install [Mermaid CLI](https://mermaid-js.github.io/mermaid-cli/) globally:

   ```bash
   npm install -g @mermaid-js/mermaid-cli
   ```

2. Generate the diagrams as SVG files:

   ```bash
   mmdc -i src/diagrams/sequence.mmd -o public/diagrams/sequence.svg
   ```

3. Open the generated SVG files in a browser or SVG viewer.

### API documentation

API documentation is generated from JSDoc comments in the source code. To generate the documentation:

1. Install [jsdoc](https://jsdoc.app/) globally:

   ```bash
   npm install -g jsdoc
   ```

2. Generate the documentation in the `docs` directory:

   ```bash
   jsdoc -c jsdoc.json
   ```

3. Open `docs/index.html` in a browser to view the documentation.

### Notes

- Keep the Mermaid and JSDoc configurations in sync with the source code.
- Include only the necessary diagrams and documentation in the production build.
