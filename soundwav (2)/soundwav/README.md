# Soundwav

Soundwav is an independent music-sharing web app starter built with Next.js, React, and Supabase. Its layout takes inspiration from the supplied music-platform screenshots while using original Soundwav branding and styling.

## What is included

- Dark discovery home with genre shelves, recently uploaded tracks, and artist discovery.
- Artist profiles with a wide banner, circular avatar, tabs, track list, and play/like statistics.
- Account creation and sign-in with email/password.
- Upload form for audio, cover artwork, genre, tags, and description. Tracks publish publicly in this MVP.
- Artist profile editor for display name, bio, avatar, and banner.
- Persistent bottom audio player.
- A Supabase SQL setup file with tables, row-level security, profile creation trigger, play counter, storage buckets, and storage policies.

## Important: GitHub vs. music storage

GitHub stores the app's source code. It should **not** store listeners' uploaded MP3/WAV files. Soundwav stores the audio and image files in Supabase Storage, and stores track/profile information in Supabase Postgres.

## Run Soundwav locally

1. Install Node.js 20.9 or newer.
2. Create a free Supabase project at https://supabase.com.
3. In Supabase, open **SQL Editor**, paste all of `supabase/schema.sql`, and run it.
4. In Supabase **Project Settings → API**, copy the Project URL and anon/public key.
5. Copy `.env.example` to `.env.local` and fill in:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
   ```

6. In the project folder, run:

   ```bash
   npm install
   npm run dev
   ```

7. Open http://localhost:3000, create an account, then visit **Upload**.

The SQL creates the `audio`, `artwork`, and `profile-media` public buckets and limits audio uploads to 100 MB per file. This starter publishes tracks publicly; do not treat hidden/unlisted URLs as private media. Increase the storage limits in Supabase if your project plan supports larger files.

## Put it on GitHub

1. Create a new empty repository named `soundwav` on https://github.com.
2. Open a terminal in this project folder and run:

   ```bash
   git init
   git add .
   git commit -m "Build Soundwav music sharing app"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/soundwav.git
   git push -u origin main
   ```

3. In Vercel, choose **Add New → Project**, import your `soundwav` GitHub repository, and deploy it.
4. In Vercel project settings, add the same `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` environment variables, then redeploy.
5. In Supabase **Authentication → URL Configuration**, set your Site URL to your deployed Vercel URL and add the local/deployed URLs to the Redirect URLs list.

## Notes before launching publicly

- This is an MVP starter, not a fully moderated commercial streaming service.
- Add an artist support/contact flow, copyright reporting process, privacy policy, terms, abuse reporting, and moderation before opening it to the public.
- Set sensible upload limits and review allowed file types in Supabase Storage.
- Only upload or distribute audio you own or have permission to share.
- The profile `Popular tracks`, `Tracks`, and `All` tabs are backed by uploaded tracks. Albums, playlists, and reposts are visual navigation placeholders for a future release.
- Likes are displayed as a field, but a complete like/unlike system is not included in this first MVP.
