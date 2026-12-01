# CASA

CASA is a family home-base app for shared chores, shopping, plans, and house notes.

A sample household loads automatically so you can try the flow immediately. Changes are saved in the browser; use **Reset sample** to restore the starter data.

## Features

- **Home** — glance at open chores, counts, and house notes
- **Chores** — assign and complete household tasks
- **Shop** — shared grocery list with aisles
- **Plans** — upcoming family events and notes
- **People** — household members and open-chore counts

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3847](http://localhost:3847).

## Stack

Next.js, TypeScript, Tailwind CSS, and shadcn-style UI primitives. Data persists in `localStorage` for this first slice (no account or database required).
