"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Radio } from "lucide-react";
import TrackCard from "@/components/TrackCard";
import { supabase } from "@/lib/supabase";
import type { Track } from "@/lib/types";

export default function FeedPage() {
  const [tracks, setTracks] = useState<Track[]>([]);
  useEffect(() => { supabase?.from("tracks").select("*, profiles(username, display_name, avatar_url)").eq("visibility", "public").order("created_at", { ascending: false }).limit(60).then(({ data }) => setTracks((data as Track[]) || [])); }, []);
  return <div className="page-column"><div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">SOUNDWAV</span></div><div className="page-title-row"><div><span className="eyebrow"><Radio size={13} /> COMMUNITY FEED</span><h1>Fresh sounds.</h1><p>New music uploaded by artists on Soundwav.</p></div></div>{tracks.length ? <div className="feed-list">{tracks.map((track) => <TrackCard key={track.id} track={track} />)}</div> : <div className="empty-state"><h3>Your feed is warming up.</h3><p>Once artists upload tracks, the newest releases will appear here.</p><Link href="/upload" className="button-primary">Upload a track</Link></div>}</div>;
}
