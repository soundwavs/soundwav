# Soundwav

A Next.js + Supabase music-sharing app.

## Deploy to Vercel

1. Open [Vercel New Project](https://vercel.com/new) and import this GitHub repository: [soundwavs/soundwav](https://github.com/soundwavs/soundwav).
2. Set **Root Directory** to `soundwav (2)/soundwav`.
3. Keep **Framework Preset** as **Next.js** and leave the default install/build/output settings in place.
4. Add these environment variables in Vercel for Production, Preview, and Development:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Deploy the project.
6. In Supabase Authentication → URL Configuration, set the Site URL to your Vercel production URL and add your production and preview URLs to the allowed Redirect URLs.
7. Run the SQL in `soundwav (2)/soundwav/supabase/schema.sql` in the Supabase SQL Editor to create the tables, row-level security policies, and storage buckets.

**Note:** GitHub stores the app code. User audio and image uploads are stored in Supabase Storage. Do not commit real credentials or uploaded audio to GitHub.

## Full setup guide

See [the complete README and troubleshooting guide](soundwav%20%282%29/soundwav/README.md) for local development, Supabase configuration, project structure, and launch notes.
