# Wav

Wav is an independent music-sharing platform built with Next.js, React, TypeScript, and Supabase. Anyone with an account can publish tracks, discover artists, and listen through a persistent player.

## Deploy to Vercel

This repository now contains the Next.js application at the **repository root**. This avoids nested folder paths and makes the project straightforward to import into Vercel.

1. Open [Vercel New Project](https://vercel.com/new) and import [soundwavs/soundwav](https://github.com/soundwavs/soundwav).
2. In **Project Settings → Build and Deployment**, set **Framework Preset** to **Next.js**.
3. Set **Root Directory** to the repository root: clear the Root Directory field / leave it blank. Do not use the old `soundwav (2)/soundwav` path.
4. Leave **Install Command**, **Build Command**, and **Output Directory** on their Next.js defaults. The root `package.json` includes `build` and `typecheck` scripts.
5. Add the two Supabase environment variables below for Production, Preview, and Development.
6. Trigger a new deployment (or let the new GitHub commit start one automatically).

### Required environment variables

Copy the names from `.env.example` and enter the values from your Supabase project:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |

Never commit real credentials or put a Supabase service-role key in a `NEXT_PUBLIC_*` variable.

## Supabase setup

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the complete `supabase/schema.sql` file.
3. In **Project Settings → API**, copy the Project URL and anon/public key into Vercel.
4. In **Authentication → URL Configuration**, set the Site URL to your deployed Vercel URL.
5. Add local, production, and preview deployment URLs to the allowed Redirect URLs list.

The SQL creates the `audio`, `artwork`, and `profile-media` Storage buckets and the related database policies. Uploaded audio and images are stored in Supabase Storage, not in GitHub.

## Run locally

Requirements: Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in the Supabase values in `.env.local`, then open [http://localhost:3000](http://localhost:3000).

To run the same checks as GitHub Actions:

```bash
npm run typecheck
npm run build
```

## Project structure

```
app/                  Next.js pages and styles
components/           Navigation, persistent player, track UI
lib/                  Supabase client and TypeScript types
public/               Wav logo and brand assets
supabase/schema.sql   Database, RLS, and Storage setup
.env.example          Required environment variable names
vercel.json           Vercel framework configuration
```

## Before opening publicly

This is an MVP. Complete and test all account, track ownership, like/unlike, moderation, privacy, copyright/takedown, and abuse-reporting flows before a broad public launch. Only upload audio you own or have permission to distribute. Set storage limits appropriate for your audience and Supabase plan.

## Moving to another repository

The app files are already at this repository's root. To transfer Wav, push or import this repository elsewhere, then import the new repository into Vercel with the Root Directory left blank.
