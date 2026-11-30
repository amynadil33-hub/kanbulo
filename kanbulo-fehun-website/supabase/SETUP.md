# Supabase production setup

1. Create a Supabase project.
2. Open **SQL Editor**, paste `migrations/0001_init.sql`, and run it once. Do not run `seed.sql` unless you want the demonstration catalogue.
3. Open **Authentication → Users → Add user** and create the admin account. Use an email listed in the `ADMIN_EMAILS` Vercel variable.
4. In **Project Settings → API**, copy the project URL, publishable key, and secret key into Vercel.
5. Add all variables shown in `.env.example`, then redeploy.

On the approved user's first successful sign-in, the server creates their `admin_users` row with the `owner` role. Public registration is not exposed by the website.
