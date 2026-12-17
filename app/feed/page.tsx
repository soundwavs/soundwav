"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Radio } from "lucide-react";
import TrackCard from "@/components/TrackCard";
import { getPublicTracks } from "@/lib/data";
import type { Track } from "@/lib/types";

export default function FeedPage() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    getPublicTracks(60)
      .then((items) => { if (active) setTracks(items); })
      .catch((error) => console.error("Could not load feed:", error))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  return <div className="page-column">
    <div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">WAV</span></div>
    <div className="page-title-row"><div><span className="eyebrow"><Radio size={13} /> COMMUNITY FEED</span><h1>Fresh sounds.</h1><p>New music uploaded by artists on Wav.</p></div></div>
    {loading ? <div className="loading-line">Loading new music...</div> : tracks.length
      ? <div className="feed-list">{tracks.map((track) => <TrackCard key={track.id} track={track} />)}</div>
      : <div className="empty-state"><h3>Your feed is warming up.</h3><p>Once artists upload tracks, the newest releases will appear here.</p><Link href="/upload" className="button-primary">Upload a track</Link></div>}
  </div>;
}
