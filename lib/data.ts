"use client";
import {
  DATABASE_ID, MEDIA_BUCKET_ID, PROFILES_TABLE_ID, TRACKS_TABLE_ID,
  ID, Permission, Query, Role, storage, tablesDB,
} from "@/lib/appwrite";
import type { Profile, Track } from "@/lib/types";

function db() {
  if (!tablesDB) throw new Error("Wav's Appwrite database is not connected yet. Follow the one-time setup in README.md.");
  return tablesDB;
}
function bucket() {
  if (!storage) throw new Error("Wav file storage is not connected yet. Finish the one-time setup in README.md.");
  return storage;
}
type Row = Record<string, unknown> & { $id: string; $createdAt?: string };

function profileFromRow(row: Row): Profile {
  return {
    id: row.$id,
    username: String(row.username || ""),
    display_name: String(row.display_name || ""),
    bio: String(row.bio || ""),
    avatar_url: row.avatar_url ? String(row.avatar_url) : null,
    banner_url: row.banner_url ? String(row.banner_url) : null,
    city: String(row.city || ""),
    country: String(row.country || ""),
    social_links: {
      website: String(row.website || ""),
      instagram: String(row.instagram || ""),
      tiktok: String(row.tiktok || ""),
      youtube: String(row.youtube || ""),
      x: String(row.x || ""),
    },
    created_at: String(row.$createdAt || new Date().toISOString()),
  };
}
function trackFromRow(row: Row): Track {
  return {
    id: row.$id,
    user_id: String(row.user_id || ""),
    title: String(row.title || ""),
    description: String(row.description || ""),
    genre: String(row.genre || ""),
    tags: String(row.tags || "").split(",").map((tag) => tag.trim()).filter(Boolean),
    audio_url: String(row.audio_url || ""),
    artwork_url: row.artwork_url ? String(row.artwork_url) : null,
    duration: Number(row.duration || 0) || null,
    plays: Number(row.plays || 0),
    likes: Number(row.likes || 0),
    visibility: row.visibility === "private" ? "private" : "public",
    created_at: String(row.$createdAt || new Date().toISOString()),
  };
}
async function attachArtists(tracks: Track[]) {
  if (!tracks.length) return tracks;
  const response = await db().listRows({
    databaseId: DATABASE_ID,
    tableId: PROFILES_TABLE_ID,
    queries: [Query.limit(100)],
  });
  const profiles = new Map(response.rows.map((row) => {
    const profile = profileFromRow(row as unknown as Row);
    return [profile.id, profile] as const;
  }));
  return tracks.map((track) => ({ ...track, profiles: profiles.get(track.user_id) || null }));
}

export async function getProfileById(userId: string): Promise<Profile | null> {
  try {
    const row = await db().getRow({ databaseId: DATABASE_ID, tableId: PROFILES_TABLE_ID, rowId: userId });
    return profileFromRow(row as unknown as Row);
  } catch (error) {
    if ((error as { code?: number }).code === 404) return null;
    throw error;
  }
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const key = username.trim().replace(/^@/, "").toLowerCase();
  const response = await db().listRows({
    databaseId: DATABASE_ID,
    tableId: PROFILES_TABLE_ID,
    queries: [Query.equal("username", key), Query.limit(1)],
  });
  return response.rows.length ? profileFromRow(response.rows[0] as unknown as Row) : null;
}

export async function getAllArtists(maximum = 100): Promise<Profile[]> {
  const response = await db().listRows({
    databaseId: DATABASE_ID,
    tableId: PROFILES_TABLE_ID,
    queries: [Query.limit(Math.min(maximum, 100))],
  });
  return response.rows.map((row) => profileFromRow(row as unknown as Row))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
}

export async function getPublicTracks(maximum = 60): Promise<Track[]> {
  const response = await db().listRows({
    databaseId: DATABASE_ID,
    tableId: TRACKS_TABLE_ID,
    queries: [Query.equal("visibility", "public"), Query.limit(Math.min(maximum, 100))],
  });
  const tracks = response.rows.map((row) => trackFromRow(row as unknown as Row))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return attachArtists(tracks);
}

export async function getTracksForUser(userId: string, includePrivate = false): Promise<Track[]> {
  const response = await db().listRows({
    databaseId: DATABASE_ID,
    tableId: TRACKS_TABLE_ID,
    queries: [Query.equal("user_id", userId), Query.limit(100)],
  });
  const tracks = response.rows.map((row) => trackFromRow(row as unknown as Row))
    .filter((track) => includePrivate || track.visibility === "public")
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return attachArtists(tracks);
}

export async function searchWav(termInput: string): Promise<{ artists: Profile[]; tracks: Track[] }> {
  const term = termInput.trim().replace(/^@/, "").toLowerCase();
  if (!term) return { artists: [], tracks: [] };
  const [allArtists, publicTracks] = await Promise.all([getAllArtists(100), getPublicTracks(100)]);
  const artists = allArtists.filter((artist) =>
    [artist.username, artist.display_name, artist.city, artist.country]
      .some((value) => String(value || "").toLowerCase().includes(term))
  );
  const matchedArtistIds = new Set(artists.map((artist) => artist.id));
  const tracks = publicTracks.filter((track) =>
    matchedArtistIds.has(track.user_id) ||
    [track.title, track.description, track.genre, ...(track.tags || [])]
      .some((value) => String(value || "").toLowerCase().includes(term))
  );
  return { artists, tracks };
}

export async function uploadUserFile(userId: string, file: File): Promise<string> {
  const uploaded = await bucket().createFile({
    bucketId: MEDIA_BUCKET_ID,
    fileId: ID.unique(),
    file,
    permissions: [
      Permission.read(Role.any()),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });
  return bucket().getFileView({ bucketId: MEDIA_BUCKET_ID, fileId: uploaded.$id }).toString();
}

export async function createProfile(userId: string, username: string) {
  await db().createRow({
    databaseId: DATABASE_ID,
    tableId: PROFILES_TABLE_ID,
    rowId: userId,
    data: {
      username: username.toLowerCase(),
      display_name: username,
      bio: "",
      avatar_url: "",
      banner_url: "",
      city: "",
      country: "",
      website: "",
      instagram: "",
      tiktok: "",
      youtube: "",
      x: "",
    },
    permissions: [
      Permission.read(Role.any()),
      Permission.update(Role.user(userId)),
      Permission.delete(Role.user(userId)),
    ],
  });
}

export async function saveProfile(userId: string, changes: Partial<Profile>) {
  const data: Record<string, unknown> = {};
  if (changes.display_name !== undefined) data.display_name = changes.display_name || "";
  if (changes.bio !== undefined) data.bio = changes.bio || "";
  if (changes.city !== undefined) data.city = changes.city || "";
  if (changes.country !== undefined) data.country = changes.country || "";
  if (changes.avatar_url !== undefined) data.avatar_url = changes.avatar_url || "";
  if (changes.banner_url !== undefined) data.banner_url = changes.banner_url || "";
  if (changes.social_links !== undefined) {
    data.website = changes.social_links.website || "";
    data.instagram = changes.social_links.instagram || "";
    data.tiktok = changes.social_links.tiktok || "";
    data.youtube = changes.social_links.youtube || "";
    data.x = changes.social_links.x || "";
  }
  await db().updateRow({ databaseId: DATABASE_ID, tableId: PROFILES_TABLE_ID, rowId: userId, data });
}

export async function createTrack(input: Omit<Track, "id" | "profiles">) {
  const permissions = [
    ...(input.visibility === "public" ? [Permission.read(Role.any())] : []),
    Permission.update(Role.user(input.user_id)),
    Permission.delete(Role.user(input.user_id)),
  ];
  const row = await db().createRow({
    databaseId: DATABASE_ID,
    tableId: TRACKS_TABLE_ID,
    rowId: ID.unique(),
    data: {
      user_id: input.user_id,
      title: input.title,
      description: input.description || "",
      genre: input.genre || "",
      tags: (input.tags || []).join(","),
      audio_url: input.audio_url,
      artwork_url: input.artwork_url || "",
      duration: Math.round(Number(input.duration || 0)),
      plays: 0,
      likes: 0,
      visibility: input.visibility || "public",
    },
    permissions,
  });
  return row.$id;
}
