"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LibraryBig } from "lucide-react";
import TrackCard from "@/components/TrackCard";
import { useApp } from "@/components/AppProviders";
import { supabase } from "@/lib/supabase";
import type { Track } from "@/lib/types";

export default function LibraryPage() {
  const { user } = useApp();
  const [tracks, setTracks] = useState<Track[]>([]);
  useEffect(() => { if (user) supabase?.from("tracks").select("*, profiles(username, display_name, avatar_url)").eq("user_id", user.id).order("created_at", { ascending: false }).then(({ data }) => setTracks((data as Track[]) || [])); else setTracks([]); }, [user]);
  return <div className="page-column"><div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">YOUR SOUND</span></div><div className="page-title-row"><div><span className="eyebrow"><LibraryBig size={13} /> LIBRARY</span><h1>Your uploads.</h1><p>All the tracks you’ve shared on Soundwav.</p></div><Link href="/upload" className="button-primary">Upload music</Link></div>{!user ? <div className="empty-state"><h3>Sign in to open your library.</h3><p>Your uploads are saved to your artist account.</p><Link href="/login" className="button-primary">Sign in</Link></div> : tracks.length ? <div className="feed-list">{tracks.map((track) => <TrackCard key={track.id} track={track} />)}</div> : <div className="empty-state"><h3>Your library is waiting.</h3><p>Upload your first track and it will live here.</p><Link href="/upload" className="button-primary">Upload your first track</Link></div>}</div>;
}
