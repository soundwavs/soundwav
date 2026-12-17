export type Profile = {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  banner_url: string | null;
  created_at: string;
};

export type Track = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  genre: string | null;
  tags: string[] | null;
  audio_url: string;
  artwork_url: string | null;
  duration: number | null;
  plays: number;
  likes: number;
  created_at: string;
  profiles?: Profile | null;
};
