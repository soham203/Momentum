# Momentum

A quiet habit tracker. Check off your habits each day, keep your streaks, and see whether you're actually improving.

**[Open Momentum](https://momentum-nine-sigma.vercel.app)**

<p>
  <img src="public/landing/app-today.webp" width="300" alt="The Today screen: a progress ring, habits still to do, and habits already done">
  <img src="public/landing/app-habit.webp" width="300" alt="A habit's page: its streaks and totals above a calendar of completed days">
</p>

## Features

- **Today:** see what's left to do and check it off with one tap.
- **Fair streaks:** daily habits count days in a row. Habits with a weekly target count weeks, so rest days don't break a streak.
- **Habit pages:** streaks, totals and a calendar for each habit, where you can fix past days.
- **Goals:** link a goal to your habits and it updates itself, or track it by hand.
- **Insights:** your consistency over 12, 26 or 52 weeks, and which habits need attention.
- **Daily reminder:** one notification a day, only if you still have habits to do.
- **Make it yours:** light and dark mode, 30 icons, 8 colours, and any order you like.
- **Install it** on your phone's home screen or your computer.

## Built with

- **App:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, Recharts
- **Backend:** [Supabase](https://supabase.com) for the database, accounts and reminders
- **Hosting:** [Vercel](https://vercel.com)

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or later and a free Supabase project.

1. Get the code:

   ```bash
   git clone https://github.com/soham203/Momentum.git
   cd Momentum
   npm install
   ```

2. Set up the database. In your Supabase project, open the **SQL Editor**, paste in [`supabase/schema.sql`](supabase/schema.sql) and run it.

3. Add your project's details:

   ```bash
   cp .env.example .env.local
   ```

   Open `.env.local` and fill in the values from the table below.

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open http://localhost:5173 and create an account.

### Settings

| Name | Required | What it does |
|---|---|---|
| `VITE_SUPABASE_URL` | Yes | Your Supabase project's address |
| `VITE_SUPABASE_ANON_KEY` | Yes | Your project's public (anon) key |
| `VITE_VAPID_PUBLIC_KEY` | No | Turns on daily reminders. See [docs/REMINDERS.md](docs/REMINDERS.md) |

Anything starting with `VITE_` is visible to everyone who visits the site, so never put a private key in one. The anon key is meant to be public: Row Level Security in the database keeps each person's data to themselves.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app for development |
| `npm run build` | Checks types and builds for production |
| `npm run preview` | Serves the production build on your computer |
| `npm run lint` | Checks the code with oxlint |

## Project structure

```
src/
  pages/                One file per screen
  components/           Shared interface pieces
  hooks/                Loading and changing data
  context/              Login, dialogs and other shared state
  lib/                  Plain helper functions: dates, streaks, theme, sound
public/                 Icons, images, sounds and the notification worker
supabase/
  schema.sql            The whole database, for new projects
  migrations/           Updates for databases that already exist
  functions/            The function that sends reminders
docs/                   Reminder setup, and how the images and sounds were made
vercel.json             Routing and security headers
```

## Put it online

1. Import the repository into Vercel and add the settings above as environment variables.
2. In Supabase, open **Authentication > URL Configuration**. Set the **Site URL** to your site's address, and add its `/dashboard` and `/reset-password` pages to **Redirect URLs**.
3. Set Supabase's minimum password length to 8, to match the sign-up form.
4. For Google sign-in, turn on the Google provider in Supabase, and add Supabase's callback URL to your Google OAuth client.
5. For daily reminders, follow [docs/REMINDERS.md](docs/REMINDERS.md).

The Content-Security-Policy in `vercel.json` only allows `*.supabase.co`. Update it if you use a custom Supabase domain.

### Updating an existing copy

Check [CHANGELOG.md](CHANGELOG.md) first. If a release comes with a file in `supabase/migrations/`, run it in the SQL Editor before you deploy.

## Releases

See [CHANGELOG.md](CHANGELOG.md) for what changed in each version.

## Contributing

Bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). To report a security problem, see [SECURITY.md](SECURITY.md).

## License and credits

The code is released under the [MIT License](LICENSE). The sound effects in `public/sounds/` aren't covered by it.

The fonts are [Fraunces](https://fonts.google.com/specimen/Fraunces) and [Inter](https://fonts.google.com/specimen/Inter), both under the SIL Open Font License. Icons are from [Lucide](https://lucide.dev). The landing page photos were made with an image generator.
