export type SocialLinks = { website?: string; instagram?: string; tiktok?: string; youtube?: string; x?: string; };
export type Profile = {
  id: string; username: string; display_name: string | null; bio: string | null;
  avatar_url: string | null; banner_url: string | null; city?: string | null; country?: string | null;
  social_links?: SocialLinks; created_at: string;
};
export type WavUser = { id: string; email: string | null; displayName: string | null; };
export type Track = {
  id: string; user_id: string; title: string; description: string | null; genre: string | null;
  tags: string[] | null; audio_url: string; artwork_url: string | null; duration: number | null;
  plays: number; likes: number; visibility: "public" | "private"; created_at: string; profiles?: Profile | null;
};
