# DesignMind Frontend

The DesignMind frontend is a React 19, TypeScript, Vite, and Tailwind CSS application. It includes a marketing landing page and passwordless sign-up/login screens.

## Technology

- React 19
- TypeScript 5.7
- Vite 8
- Tailwind CSS 4
- Native Fetch API
- Figma Make/Vite integration configuration

## Installation

```bash
cd frontend
pnpm install
```

npm may also be used, but `pnpm-lock.yaml` is the repository lockfile.

## Running locally

The default workspace configuration serves the frontend on port `8443`:

```bash
pnpm dev
```

Open `http://localhost:8443`.

To use the standard Vite port instead:

```bash
PORT=5173 pnpm dev
```

Open `http://localhost:5173` and add this origin to the backend's `FRONTEND_ORIGINS` setting.

## API configuration

The frontend defaults to `/api/v1`, as used by same-origin deployments.

For a separately hosted backend, create `frontend/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Do not include a trailing slash. The client appends routes such as `/auth/login/request-otp`.

Browser requests include `credentials: "include"`, so the backend must allow the frontend origin and support credentialed CORS requests.

## Scripts

| Command        | Purpose                              |
| -------------- | ------------------------------------ |
| `pnpm dev`     | Start the Vite development server    |
| `pnpm build`   | Create a production build in `dist/` |
| `pnpm preview` | Preview the production build locally |
| `pnpm format`  | Format source files with oxfmt       |

## Source layout

```text
src/
├── App.tsx       Landing page and sign-up/login UI
├── authApi.ts    Backend authentication API client
├── index.css     Global styles and Tailwind import
├── main.tsx      React entry point
└── vite-env.d.ts TypeScript/Vite environment declarations
```

`src/main.tsx` mounts `src/App.tsx`. Authentication behavior is primarily implemented in `src/App.tsx` and `src/authApi.ts`.

## Authentication UI

The frontend supports:

- Login or sign-up mode selection
- OTP request and verification steps
- Session checks on load
- Logout
- API error display
- Loading and pending states

The browser stores no OTP or JWT directly; authentication depends on the backend's HttpOnly session cookie.

## Styling conventions

- Tailwind CSS 4 is loaded through the Vite plugin.
- Tailwind utilities can be used directly in JSX.
- Global styles and theme customization belong in `src/index.css`.
- The project intentionally does not require a separate Tailwind configuration or PostCSS setup.

## Build and deployment

```bash
pnpm build
```

Deploy the generated `dist/` directory to a static host or configure it for the Figma Make deployment environment. Set `VITE_API_BASE_URL` at build time for a separate backend.

For production, ensure:

- The frontend origin is listed exactly in `FRONTEND_ORIGINS` on the backend.
- HTTPS is used for secure cross-site cookies.
- The API URL is set before building.
