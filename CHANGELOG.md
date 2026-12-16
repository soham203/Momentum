# Changelog

Every release of Momentum, newest first. Version numbers follow [Semantic Versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

- **MAJOR** changes when something works differently, or an existing database has to be updated first.
- **MINOR** changes when a feature is added and nothing else breaks.
- **PATCH** changes for bug fixes only.

## [2.0.0] - 2026-12-17

A redesign built for phones first, with dark mode, a page for every habit and daily reminders.

### Before you update

If your database was created for 1.0.0, run these in the Supabase SQL Editor **before** deploying, in this order:

1. [`001_hardening.sql`](supabase/migrations/001_hardening.sql)
2. [`002_personalisation_and_reminders.sql`](supabase/migrations/002_personalisation_and_reminders.sql)

Then add your site's `/reset-password` page to the Supabase redirect URLs, and set the minimum password length to 8.

### Added

- **Dark mode:** follow your device, or choose light or dark.
- **Habit pages:** streaks, totals and a calendar for each habit, where you can fix past days.
- **Daily reminder:** one notification a day, only if you still have habits to do. Needs a [one-time setup](docs/REMINDERS.md).
- **Custom order:** drag habits into the order you want, or use the keyboard.
- **More choice:** 30 icons and 8 colours.
- **Starter habits** for new accounts.
- **Home-screen install** on phones and computers.
- **Password reset** by email.
- **Settings page** for appearance, sound and reminders.

### Changed

- New phone layout, with navigation at the bottom of the screen and larger buttons.
- Today is split into To do and Done, and celebrates when everything is finished.
- Habits with a weekly target count their streak in weeks, so planned rest days don't break it.
- Green now means progress. Red is kept for actions and warnings.
- The landing page shows the real app.

### Fixed

- Accounts with more than 1,000 check-offs now load their whole history.
- Deleting a habit no longer blocks edits to the goals linked to it.

### Security

- A Content-Security-Policy limits which scripts and servers the site can use.
- The database limits the length of names and titles.

## [1.0.0] - 2026-08-21

The first release.

### Added

- **Habits:** daily check-offs, streaks and weekly targets.
- **Goals:** track progress by hand, or link habits and let it update itself.
- **Calendar and insights:** see your consistency over time.
- **Accounts:** sign up with email or Google.
- **Search** across habits and goals.
- **Notifications menu** and sound effects.
- **Landing page** for visitors.

[2.0.0]: https://github.com/soham203/Momentum/releases/tag/v2.0.0
[1.0.0]: https://github.com/soham203/Momentum/releases/tag/v1.0.0
