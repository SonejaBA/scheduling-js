# Staff schedule

A React web app for building staff schedules in a 30-minute grid. Staff members appear as columns, and each row represents a time slot. The app stores staff and saved schedules in Supabase.

## Features

- Assign station and status colors to staff and time slots.
- Move between schedule dates and save changes for the selected date.
- Add, rename, delete, and reorder staff members.
- Keep staff assignments attached to each staff member when the list is reordered.

See [the MVP specification](docs/mvp-spec.md) for the product requirements and assignment rules.

## Requirements

- Node.js 20.19 or later on the 20.x line, or 22.12 or later.
- npm.
- A Supabase project with the `staff` and `schedule_days` tables used by the app.

## Setup

1. Install dependencies:

   ```sh
   npm ci
   ```

2. Copy `.env.example` to `.env.local` in the project root, then replace the placeholders with your Supabase project URL and publishable key:

   ```dotenv
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
   ```

   `.env.local` is ignored by Git; keep credentials out of tracked files.

3. Start the development server:

   ```sh
   npm run dev
   ```

Vite prints the local address in the terminal. Open that address in a browser.

## Supabase data

The app reads and writes the `staff` and `schedule_days` tables. The staff repository uses `id`, `name`, and `sort_order` fields. The schedule repository uses `schedule_date` and `schedule` fields, with one schedule record per date. Configure the project tables and access policies before using the app; the repository does not include a database migration yet.

Staff members previously stored in browser local storage can be imported when the Supabase `staff` table is empty.

## Useful commands

```sh
npm run dev    # start the Vite development server
npm test       # run the Node.js test suite
npm run build  # create the production build in dist/
```
