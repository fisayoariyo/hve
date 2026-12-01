# Nectrr Hive

Hey Brother, so this is Nectrr Hive, a community app for creators and their fans. Visitors can discover communities; fans can follow creators and use their community spaces; creators have a dashboard to manage their work. The app is being built from the interactive HTML prototype, which is the reference for the layout, wording, and behavior.

## Getting started

Use Node.js 20.9 or newer. From this folder:

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000). The visitor experience is at `/welcome`.

For account and other database features, you'll need a PostgreSQL development database URL and an auth secret. Ask me for these and I'll share them privately. Put them in your local `.env` file as `DATABASE_URL` and `AUTH_SECRET`, and don't add that file to the repo. If you're working on Google sign-in or the AI feature, ask me for those settings too. Before running any seed command, check that `DATABASE_URL` points to a development database.

Useful checks:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Where things live

| Folder | What you'll find |
| --- | --- |
| `app/(public)` | Landing, visitor discovery, and public creator pages |
| `app/(auth)` | Registration, login, and account continuation |
| `app/(fan)` | Fan home, communities, profile, events, store, and related screens |
| `app/(dashboard)` | Creator dashboard and management screens |
| `app/(admin)` | Admin screens |
| `app/api` | Server endpoints |
| `components/hive` and `components/nav` | Shared app UI and navigation |
| `references` | Internal HTML design and interaction guide; not served to users |
| `prisma` | Database schema and local development data |

## What's in place

- Public landing and discovery pages, with visitor navigation and the account prompt modal.
- Fan screens for home, community details, profile, library, events, live, store, and wallet.
- Creator dashboard screens for releases, analytics, members, memberships, events, store, inbox, marketing, live, settings, and more.
- Admin pages for reports, disputes, payouts, and verification.
- Responsive layouts, theme styling, shared components, and API routes for the app's data and account flows.

The converted React routes are the user-facing app. The HTML guide is for development reference only and must not be placed in `public` or served to users.

## Working on the UI

The source of truth is [`references/hive-demo.html`](./references/hive-demo.html). Check the relevant guide screen and interaction before changing a page. Match both desktop and mobile where the guide provides them; fan screens are primarily mobile, while creator and admin work is desktop focused. Keep the Nectrr Hive branding in the app. The guide is not a user-facing route.

For a change, run the relevant checks and try the actual interaction in the browser. The development server may compile a route on its first visit, so compare behavior after it has loaded. Keep comments short and explain a decision only when the code itself does not make it clear.

If you need anything else or you are unsure, let me know brother. 
