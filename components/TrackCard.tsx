"use client";
import Link from "next/link";
import { Headphones, Heart, Play } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import type { Track } from "@/lib/types";

export default function TrackCard({ track, compact = false }: { track: Track; compact?: boolean }) {
  const { playTrack } = useApp();
  return <article className={"track-card " + (compact ? "track-card-compact" : "")}>
    <button className="track-artwork" onClick={() => playTrack(track)} aria-label={"Play " + track.title}>
      {track.artwork_url ? <img src={track.artwork_url} alt={track.title + " artwork"} /> : <span className="artwork-placeholder">WAV</span>}
      <span className="artwork-play"><Play size={21} fill="currentColor" /></span>
    </button>
    <div className="track-card-info">
      <button className="track-title" onClick={() => playTrack(track)}>{track.title}</button>
      {track.profiles?.username
        ? <Link className="track-artist" href={"/" + track.profiles.username}>{track.profiles.display_name || track.profiles.username}</Link>
        : <span className="track-artist">Wav artist</span>}
      <div className="track-meta">
        <span><Headphones size={13} /> {Number(track.plays || 0).toLocaleString()}</span>
        <span><Heart size={13} /> {Number(track.likes || 0).toLocaleString()}</span>
        {track.genre && <span className="genre-pill">{track.genre}</span>}
      </div>
    </div>
  </article>;
}
