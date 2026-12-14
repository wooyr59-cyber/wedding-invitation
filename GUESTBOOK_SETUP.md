# Guestbook database setup

1. In the Vercel SQL Editor (Neon PostgreSQL), run `app/api/guestbook/schema.sql`.
2. Install the Neon serverless driver in the Next.js project:

   ```bash
   npm install @neondatabase/serverless
   ```

3. Add the following variables in Vercel Project Settings > Environment Variables, then redeploy:
   - `DATABASE_URL`: the Neon connection string for the same database where the SQL schema was run.
   - `NEXT_PUBLIC_SITE_URL`: the exact current public invitation URL, with no trailing slash.
   - `NEXT_PUBLIC_KAKAO_JS_KEY`: Kakao Developers JavaScript key.
4. In Kakao Developers, register the exact current domain as a Web platform and make sure the Kakao SDK / Kakao Navi APIs are enabled for the app.

Guestbook passwords are stored as PBKDF2-SHA256 hashes. The API checks the password on the server for both edits and deletions. The public list endpoint never returns password hashes.

The guestbook API supports GET (list), POST (create), PATCH (edit), and DELETE (delete). Message content allows up to 5,000 characters.
