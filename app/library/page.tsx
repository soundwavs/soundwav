"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, LibraryBig } from "lucide-react";
import TrackCard from "@/components/TrackCard";
import { useApp } from "@/components/AppProviders";
import { getTracksForUser } from "@/lib/data";
import type { Track } from "@/lib/types";

export default function LibraryPage() {
  const { user } = useApp();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    let active = true;
    if (!user) { setTracks([]); return; }
    setLoading(true);
    getTracksForUser(user.id, true)
      .then((items) => { if (active) setTracks(items); })
      .catch((error) => console.error("Could not load library:", error))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);
  return <div className="page-column">
    <div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">YOUR SOUND</span></div>
    <div className="page-title-row"><div><span className="eyebrow"><LibraryBig size={13} /> LIBRARY</span><h1>Your uploads.</h1><p>All the tracks you’ve shared on Wav.</p></div><Link href="/upload" className="button-primary">Upload music</Link></div>
    {!user ? <div className="empty-state"><h3>Sign in to open your library.</h3><p>Your uploads are saved to your artist account.</p><Link href="/login" className="button-primary">Sign in</Link></div>
      : loading ? <div className="loading-line">Loading your tracks...</div>
      : tracks.length ? <div className="feed-list">{tracks.map((track) => <TrackCard key={track.id} track={track} />)}</div>
      : <div className="empty-state"><h3>Your library is waiting.</h3><p>Upload your first track and it will live here.</p><Link href="/upload" className="button-primary">Upload your first track</Link></div>}
  </div>;
}
