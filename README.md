# Wav

Wav is an independent music-sharing site built with Next.js and Appwrite. It is designed to run on **Appwrite Sites** from this GitHub repository. Visitors do not need a Vercel or Appwrite account to browse Wav or create Wav accounts.

## 1. Create the free Appwrite project (one-time owner setup)

1. Open [Appwrite Cloud](https://cloud.appwrite.io/) and create a free account.
2. Create a project named **Wav**.
3. Open **Overview → Add platform → Web**. Add `localhost` for local development and the public Appwrite Sites hostname after the site is created.
4. Open **Auth → Settings** and enable **Email / Password**. Email verification can stay off for the simple signup flow.

## 2. Create the database tables

Open **Databases → Create database** and set database ID to `wav`.

Create a `profiles` table with Row security enabled and these columns:

| Column | Type | Required |
| --- | --- | --- |
| username | String (24) | Yes |
| display_name | String (60) | Yes |
| bio | String (600) | No |
| avatar_url | String (2048) | No |
| banner_url | String (2048) | No |
| city | String (80) | No |
| country | String (80) | No |
| website | String (300) | No |
| instagram | String (300) | No |
| tiktok | String (300) | No |
| youtube | String (300) | No |
| x | String (300) | No |

Add a **unique index** on `username`. In table permissions, grant **Any → Read** and **Users → Create**. Keep Row security enabled; row-level permissions in the app restrict profile updates/deletes to each profile owner. All profile fields on a public artist page are visible to visitors.

Create a `tracks` table with Row security enabled and these columns:

| Column | Type | Required |
| --- | --- | --- |
| user_id | String (36) | Yes |
| title | String (120) | Yes |
| description | String (1000) | No |
| genre | String (60) | No |
| tags | String (500) | No |
| audio_url | String (2048) | Yes |
| artwork_url | String (2048) | No |
| duration | Integer | No |
| plays | Integer | Yes, default 0 |
| likes | Integer | Yes, default 0 |
| visibility | String (16) | Yes, default public |

In the tracks table permissions, grant **Any → Read** and **Users → Create**. Keep Row security enabled. Track uploads from this version are public; row-level permissions restrict edits/deletes to the artist who uploaded each track.

## 3. Create the free media bucket

Open **Storage → Create bucket**. Set the bucket ID to `wav-media`, enable **File Security**, and set the maximum file size to **50 MB**. Allow MP3, WAV, FLAC, M4A, AAC, OGG, PNG, JPG, and WEBP. Under bucket permissions, allow **Users → Create**. The app gives uploaded media public read and owner-only update/delete permissions.

## 4. Deploy this exact GitHub repository to Appwrite Sites

1. Open **Sites → Create site → Connect a repository**.
2. Connect GitHub and choose **soundwavs/soundwav**.
3. Select branch `main`, root directory `./`, and framework **Next.js**.
4. Use install command `npm install`, build command `npm run build`, and output directory `./.next`.
5. Add these environment variables under the Site's Settings → Environment variables:

| Name | Value |
| --- | --- |
| NEXT_PUBLIC_APPWRITE_ENDPOINT | Your Appwrite API endpoint (e.g. `https://fra.cloud.appwrite.io/v1`) |
| NEXT_PUBLIC_APPWRITE_PROJECT_ID | Your Appwrite project ID |
| NEXT_PUBLIC_APPWRITE_DATABASE_ID | `wav` |
| NEXT_PUBLIC_APPWRITE_PROFILES_TABLE_ID | `profiles` |
| NEXT_PUBLIC_APPWRITE_TRACKS_TABLE_ID | `tracks` |
| NEXT_PUBLIC_APPWRITE_MEDIA_BUCKET_ID | `wav-media` |

6. Save and deploy. When the deployment succeeds, Appwrite shows **Visit site** and the public production URL. Add that hostname to your Appwrite Web platform in step 1.
7. Connect the GitHub production branch `main` for automatic deploys on each push.

## Public access (no Vercel login)

Share the Appwrite site's primary production domain shown by **Visit site**. Do not share branch-preview URLs; Appwrite documents previews as organization-member-only. The production site is the public one for normal visitors.

## Local development

Use Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in the Appwrite values in `.env.local`.

## Free plan limits

Appwrite's Free plan currently costs $0 and includes hosted Sites, one TablesDB and one storage bucket per project, 75K monthly active users, 500K database reads, 250K writes, 2 GB storage, and 5 GB bandwidth. Free projects pause after one week of inactivity. Audio streaming can use bandwidth quickly, so keep an eye on usage. See [Appwrite pricing](https://appwrite.io/pricing).

## Existing Supabase data

This code no longer uses Supabase or Vercel. Existing Supabase users, tracks, and uploaded files are not automatically moved. Existing users will need to create new Wav accounts and audio must be re-uploaded unless the old data is exported and migrated separately. Only the site owner needs an Appwrite account to create and deploy the Appwrite project; normal visitors do not need any Appwrite or Vercel login.
