# Contributing to Momentum

Thanks for helping out. To get the app running, follow the steps in the [README](README.md#run-it-on-your-computer).

## Reporting a bug

Open an issue with:

- what you did, what you expected, and what happened instead
- your browser, and whether you were on a phone or a computer
- any error from the browser console

Remove passwords, keys and email addresses before you paste anything. For security problems, follow [SECURITY.md](SECURITY.md) instead of opening an issue.

## Suggesting a feature

Open an issue before you start building, so we can agree on the idea first. Describe the problem you run into, not only the solution.

## Sending a pull request

1. Create a branch from `main`.
2. Keep each pull request to one change.
3. Run `npm run lint` and `npm run build`. Lint currently reports only `only-export-components` warnings. Don't add other kinds.
4. There are no automated tests yet, so say how you checked your change. Include a screenshot if it changes a screen, and check it at phone width and in dark mode too.

Never commit `.env` files. If you add a setting, document it in `.env.example` and the README.

### Changing the database

Add a new numbered file to `supabase/migrations/`, and make the same change in `supabase/schema.sql`, which new projects start from. Don't edit a migration that has already been released. Every table needs Row Level Security, so people can only reach their own data.

## Releases

Momentum uses [Semantic Versioning](https://semver.org). Releases are tags on `main`, and there are no release branches, because the website only ever runs the latest version.

To release:

1. Pick the number: `MAJOR` when something works differently or existing databases need updating first, `MINOR` for a new feature, `PATCH` for fixes only.
2. Set it with `npm version 2.1.0 --no-git-tag-version`. The Settings page picks it up from `package.json`.
3. Add a section for it at the top of [CHANGELOG.md](CHANGELOG.md), including any migration to run before deploying.
4. Commit, then tag and push: `git tag -a v2.1.0 -m "Momentum 2.1.0"` and `git push origin main v2.1.0`.
5. On GitHub, open **Releases > Draft a new release**, choose the tag, and paste its changelog section.

By contributing, you agree that your work is released under the [MIT License](LICENSE).
