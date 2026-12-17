"use client";

import { Headphones, Heart, Play } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import type { Track } from "@/lib/types";
import { supabase } from "@/lib/supabase";

export default function TrackCard({ track, compact = false }: { track: Track; compact?: boolean }) {
  const { playTrack } = useApp();
  const play = async () => {
    playTrack(track);
    await supabase?.rpc("increment_track_play", { track_id_input: track.id });
  };
  return (
    <article className={`track-card ${compact ? "track-card-compact" : ""}`}>
      <button className="track-artwork" onClick={play} aria-label={`Play ${track.title}`}>
        {track.artwork_url ? <img src={track.artwork_url} alt={`${track.title} artwork`} /> : <span className="artwork-placeholder">SOUND<br />WAV</span>}
        <span className="artwork-play"><Play size={21} fill="currentColor" /></span>
      </button>
      <div className="track-card-info">
        <button className="track-title" onClick={play}>{track.title}</button>
        <span className="track-artist">{track.profiles?.display_name || track.profiles?.username || "Soundwav artist"}</span>
        <div className="track-meta"><span><Headphones size={13} /> {Number(track.plays || 0).toLocaleString()}</span><span><Heart size={13} /> {Number(track.likes || 0).toLocaleString()}</span>{track.genre && <span className="genre-pill">{track.genre}</span>}</div>
      </div>
    </article>
  );
}
