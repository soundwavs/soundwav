"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, SkipBack, SkipForward, Volume2, X } from "lucide-react";
import { useApp } from "@/components/AppProviders";

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export default function PlayerBar() {
  const { activeTrack, clearTrack } = useApp();
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeTrack) return;
    audio.src = activeTrack.audio_url;
    audio.load();
    audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    setCurrent(0);
  }, [activeTrack]);

  if (!activeTrack) return null;

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) { await audio.play(); setPlaying(true); }
    else { audio.pause(); setPlaying(false); }
  };

  return (
    <div className="player-bar">
      <audio ref={audioRef} onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)} onEnded={() => setPlaying(false)} />
      <div className="player-track">
        <div className="player-art">{activeTrack.artwork_url ? <img src={activeTrack.artwork_url} alt="" /> : <span>SW</span>}</div>
        <div className="player-track-copy"><strong>{activeTrack.title}</strong><span>{activeTrack.profiles?.display_name || activeTrack.profiles?.username || "Unknown artist"}</span></div>
      </div>
      <div className="player-controls">
        <button className="player-small" aria-label="Previous track" disabled><SkipBack size={17} /></button>
        <button className="player-play" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>{playing ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}</button>
        <button className="player-small" aria-label="Next track" disabled><SkipForward size={17} /></button>
        <div className="timeline"><span>{formatTime(current)}</span><input aria-label="Track progress" type="range" min="0" max={duration || 1} value={Math.min(current, duration || 1)} onChange={(e) => { const value = Number(e.target.value); if (audioRef.current) audioRef.current.currentTime = value; setCurrent(value); }} /><span>{formatTime(duration)}</span></div>
      </div>
      <div className="player-volume"><Volume2 size={17} /><span>Soundwav player</span><button className="text-icon-button" onClick={() => { audioRef.current?.pause(); clearTrack(); }} aria-label="Close player"><X size={17} /></button></div>
    </div>
  );
}
