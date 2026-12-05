# Supercarstars dashboard

The admin website staff use to run the business: bookings, cars, calendar, drivers, payments, offers, customers, reports and settings. Built with React 19 and Vite. Live at `https://admin.supercarstars.com`.

The full project guide (all four parts, business rules, deployment) is `README.md` in the `supercarstarz_backend` repository. This page covers only the dashboard.

## Run it

You need the server running first (see the backend guide), then:

```powershell
copy .env.example .env
npm install
npm run dev
```

Open http://localhost:5173 and sign in with a staff account.

| Command | What it does |
|---|---|
| `npm run dev` | Development server with live reload |
| `npm run build` | Type-checks, then builds the site into `dist/` |
| `npm run preview` | Serves the built `dist/` locally |

## Settings

| Variable | What it's for |
|---|---|
| `VITE_API_URL` | The server's address. It is fixed when the site is built, so changing it means building again |

## Where things are

```
src/
  main.tsx, App.tsx   Start-up, sign-in check and page switching
  styles.css          All styling; colours are at the top
  components/         Shared pieces: forms, tables, dialogs, side menu (Shell.tsx)
  features/           One folder per page (bookings, vehicles, payments, settings, ...)
  lib/                api.ts (every call to the server), format.ts (money, dates), nav.ts (page addresses)
public/               Logo and icons, copied as-is
nginx.conf            Web server for the live site, including security headers
Dockerfile            How the live site is built and served
```

## Making changes

- Every call to the server goes through `api()` in `src/lib/api.ts`. The dashboard never works out prices or payment status itself; it shows what the server says.
- To add a page: make a folder in `src/features/`, add it to the menu in `src/App.tsx`.
- After changing anything, run `npm run build` to check it still compiles.
- Pushing to `main` deploys the live dashboard through Coolify.
