# Supabase Guestbook setup

## 1. Install the Supabase client

Run in the Next.js project folder:

```bash
npm install @supabase/supabase-js
```

## 2. Supabase environment variables

In Supabase Dashboard > Project Settings > API, copy the Project URL and the server-side `service_role` key. Add these to Vercel Project Settings > Environment Variables:

- `NEXT_PUBLIC_SUPABASE_URL`: Supabase Project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase `service_role` secret key. Server-side only; never prefix it with `NEXT_PUBLIC_` and never expose it in client code.

For local development, add the same variables to `app/.env.local` (the Next.js app directory in this project):

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_SECRET
```

After changing Vercel environment variables, redeploy the project.

## 3. Database table

The existing `public.wedding_messages` table must contain:

- `id` BIGINT identity primary key
- `name` VARCHAR(50)
- `content` TEXT
- `delete_password` VARCHAR(255)
- `created_at` TIMESTAMPTZ
- `updated_at` TIMESTAMPTZ

If needed, run `app/api/guestbook/schema.sql` in Supabase SQL Editor. It enables Row Level Security; the server API uses the service role key and therefore does not need a public table policy.

## 4. API

The existing client calls remain unchanged:

- GET `/api/guestbook`: newest 200 messages
- POST `/api/guestbook`: create `{ name, content, password }`
- PATCH `/api/guestbook`: edit `{ id, name, content, password }`
- DELETE `/api/guestbook`: delete `{ id, password }`

Passwords are stored as PBKDF2-SHA256 hashes. The API verifies the password on the server for edits and deletions, and never returns password hashes in the public list.

`NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_KAKAO_JS_KEY` are separate Kakao sharing settings; they are not needed by the guestbook API.
