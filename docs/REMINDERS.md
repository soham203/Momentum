# Daily reminders

Reminders are optional. Until `VITE_VAPID_PUBLIC_KEY` is set, the app hides
the setting and everything else works normally.

How it works: the browser registers a push address with Supabase. Every five
minutes a scheduled job calls the `send-reminders` Edge Function, which asks
the database who is due and pings their devices. Nobody is reminded once
their habits for the day are done.

## Setup (once)

1. **Database.** Run `supabase/migrations/002_personalisation_and_reminders.sql`
   in the SQL Editor, if you haven't already.

2. **Keys.** Run this and keep the output somewhere safe. The private key is a
   secret: don't commit it or put it in a `VITE_` variable.

   ```bash
   npx web-push generate-vapid-keys
   ```

3. **App.** Add `VITE_VAPID_PUBLIC_KEY` (the public key) to `.env.local` and to
   Vercel's environment variables, then redeploy.

4. **Function secrets.** In Supabase, go to Edge Functions → Secrets and add:

   | Name | Value |
   |---|---|
   | `VAPID_PUBLIC_KEY` | the public key |
   | `VAPID_PRIVATE_KEY` | the private key |
   | `VAPID_SUBJECT` | `mailto:` followed by a contact address you own |
   | `CRON_SECRET` | a long random string you make up |

5. **Deploy the function.** `--no-verify-jwt` is needed because the job signs in
   with `CRON_SECRET` instead.

   ```bash
   npx supabase login
   npx supabase functions deploy send-reminders --no-verify-jwt --project-ref YOUR_PROJECT_REF
   ```

6. **Schedule it.** In the SQL Editor, replace the two placeholders and run:

   ```sql
   create extension if not exists pg_cron;
   create extension if not exists pg_net;

   select vault.create_secret('https://YOUR_PROJECT_REF.supabase.co/functions/v1/send-reminders', 'reminders_url');
   select vault.create_secret('YOUR_CRON_SECRET', 'reminders_cron_secret');

   select cron.schedule('send-reminders', '*/5 * * * *', $$
     select net.http_post(
       url := (select decrypted_secret from vault.decrypted_secrets where name = 'reminders_url'),
       headers := jsonb_build_object(
         'Content-Type', 'application/json',
         'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'reminders_cron_secret')
       ),
       body := '{}'::jsonb
     );
   $$);
   ```

## Checking it works

Turn on the reminder in Settings, set it a few minutes ahead, leave one habit
unfinished and wait. Each account gets at most one reminder a day, so to test
again, clear the marker first:

```sql
update public.reminder_settings set last_sent_on = null;
```

If nothing arrives, look at Edge Functions → send-reminders → Logs.

- A `403` means the two copies of `CRON_SECRET` differ.
- `"sent": 0` means nobody was due.

On iPhone and iPad, notifications only work after adding the app to the home
screen (iOS 16.4 or later).

To stop all reminders: `select cron.unschedule('send-reminders');`
