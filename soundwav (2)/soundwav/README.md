# Soundwav

Soundwav is a music-sharing platform built with Next.js, React, TypeScript, and Supabase. Users create an account, publish tracks, discover independent artists, and listen through a persistent player.

## Deploy to Vercel

The Next.js app lives in **`soundwav (2)/soundwav`** inside this repository.

1. Open [Vercel](https://vercel.com/new) and import **`soundwavs/soundwav`** from GitHub.
2. In the project configuration, set **Root Directory** to `soundwav (2)/soundwav`. This is important because the Next.js app is nested in the repository.
3. Keep **Framework Preset** set to **Next.js**. Use the defaults for the build and output settings:
   - Install command: `npm install`
   - Build command: `npm run build`
   - Output directory: leave blank (Vercel detects Next.js automatically).
4. Add the environment variables below for **Production**, **Preview**, and **Development**.
5. Deploy. Vercel will build the app and provide a `.vercel.app` URL.
6. Configure the Supabase authentication URLs as described below, then redeploy if you changed any environment variables.

After the first import, Vercel automatically creates Preview Deployments for pull requests and deploys the connected production branch (normally `main`) when it receives new commits.

### Required Vercel environment variables

Copy the names from `.env.example` and enter the values from your Supabase project:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |

These are public client-side Supabase credentials. **Never put a Supabase service-role key in a `NEXT_PUBLIC_*` variable or commit secret keys to GitHub.**

### Supabase configuration

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the complete `supabase/schema.sql` file from this project directory.
3. Open **Project Settings → API** and copy the Project URL and anon/public key into Vercel.
4. In **Authentication → URL Configuration**, set the Site URL to your Vercel production URL (for example, `https://your-project.vercel.app`).
5. Add your local and deployed URLs to the Redirect URLs allowlist, such as:
   - `http://localhost:3000/**`
   - `https://your-project.vercel.app/**`
   - Any custom production domain you attach to Vercel.

The SQL setup creates the `audio`, `artwork`, and `profile-media` Storage buckets and the database policies used by the app. Audio and image files live in Supabase Storage, not in GitHub or Vercel's deployment bundle.

## Run locally

Requirements: Node.js 20.9 or newer.

From the app directory:

```bash
cd "soundwav (2)/soundwav"
npm install
cp .env.example .env.local
```

Fill in the two Supabase values in `.env.local`, then run:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## GitHub Actions

The repository includes a CI workflow that installs dependencies, runs TypeScript checking, and builds the Next.js app on pushes and pull requests. It uses placeholder-safe build settings; real Supabase credentials belong in Vercel and local environment files, not in GitHub source.

## Project layout

```
soundwav (2)/soundwav/
  app/                 Next.js pages and styles
  components/          Shared navigation, player, and track UI
  lib/                 Supabase client and TypeScript types
  public/               Brand assets
  supabase/schema.sql   Database, RLS, and storage setup
  .env.example          Required environment variable names
  vercel.json           Vercel framework/build configuration
```

## Before launching publicly

This is an actively developed MVP. Before opening it to a large public audience, complete and test all account, track ownership, likes, moderation, privacy, copyright/takedown, and abuse-reporting flows. Only upload music you own or have permission to distribute. Set storage size limits appropriate for your Supabase plan and audience.

## Moving the project to another GitHub repository

The app is portable: import the repository into Vercel and select the app directory as the Root Directory. To move the app to a new repository, preserve the contents of `soundwav (2)/soundwav`, then import that repository into Vercel with its project Root Directory set to `.` if those files are at the new repository root.
