"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Headphones, Music2, Sparkles, TrendingUp, UploadCloud } from "lucide-react";
import { useSearchParams } from "next/navigation";
import TrackCard from "@/components/TrackCard";
import { isAppwriteConfigured } from "@/lib/appwrite";
import { getAllArtists, getPublicTracks, searchWav } from "@/lib/data";
import type { Profile, Track } from "@/lib/types";
import { useApp } from "@/components/AppProviders";

const genres = [
  { name: "Hip-hop & Rap", tag: "RAP", style: "genre-rap" },
  { name: "Electronic", tag: "ELECTRONIC", style: "genre-electronic" },
  { name: "Alternative", tag: "ALT", style: "genre-alt" },
  { name: "R&B", tag: "R&B", style: "genre-rnb" },
  { name: "Rock", tag: "ROCK", style: "genre-rock" },
];

function HomeContent() {
  const { recentTracks } = useApp();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [artists, setArtists] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const params = useSearchParams();
  const term = (params.get("q") || "").trim();

  useEffect(() => {
    let active = true;
    setLoading(true);
    const load = async () => {
      try {
        if (term) {
          const result = await searchWav(term);
          if (active) { setTracks(result.tracks); setArtists(result.artists); }
        } else {
          const [newTracks, newArtists] = await Promise.all([getPublicTracks(24), getAllArtists(12)]);
          if (active) { setTracks(newTracks); setArtists(newArtists); }
        }
      } catch (error) {
        console.error("Wav discovery failed:", error);
        if (active) { setTracks([]); setArtists([]); }
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [term]);

  return <div className="home-layout">
    <div className="home-content">
      {term ? <div className="section-heading search-heading"><div><span className="eyebrow">SEARCH WAV</span><h1>Results for “{term}”</h1></div><Link href="/">Clear search</Link></div>
      : <section className="welcome-banner"><div><span className="eyebrow"><Sparkles size={13} /> YOUR NEXT FAVORITE SOUND</span><h1>Discover what’s<br /><em>moving music forward.</em></h1><p>Find independent artists, unreleased gems, and sounds worth keeping.</p><div className="welcome-actions"><Link href="/feed" className="button-primary">Explore the feed <ArrowRight size={16} /></Link><Link href="/upload" className="button-quiet"><UploadCloud size={16} /> Upload a track</Link></div></div><div className="welcome-graphic"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-disc"><div className="hero-disc-center"><span>WAV</span></div></div><div className="floating-note note-one">♪</div><div className="floating-note note-two">♫</div></div></section>}

      {!term && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">FIND YOUR FREQUENCY</span><h2>Explore sounds</h2></div><span className="section-subtitle">A little of everything, all in one place.</span></div><div className="genre-grid">{genres.map((genre) => <Link key={genre.name} href={"/?q=" + encodeURIComponent(genre.name)} className={"genre-tile " + genre.style}><span>{genre.tag}</span><strong>{genre.name}</strong><ArrowRight size={17} /></Link>)}</div></section>}

      {term && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">PEOPLE ON WAV</span><h2>Artists</h2></div>{!loading && <span className="section-subtitle">{artists.length} found</span>}</div>{loading ? <div className="loading-line">Searching artists...</div> : artists.length ? <div className="artist-shelf">{artists.map((artist) => <Link href={"/" + artist.username} className="artist-card" key={artist.id}><div className="artist-avatar">{artist.avatar_url ? <img src={artist.avatar_url} alt="" /> : <span>{(artist.display_name || artist.username).slice(0,1).toUpperCase()}</span>}</div><strong>{artist.display_name || artist.username}</strong><span>@{artist.username}</span></Link>)}</div> : <div className="artist-empty"><Headphones size={18} /><span>No artists matched “{term}”.</span></div>}</section>}

      {!term && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">THE PEOPLE BEHIND THE SOUND</span><h2>Artists to discover</h2></div><span className="section-subtitle">New voices joining Wav.</span></div>{artists.length ? <div className="artist-shelf">{artists.map((artist) => <Link href={"/" + artist.username} className="artist-card" key={artist.id}><div className="artist-avatar">{artist.avatar_url ? <img src={artist.avatar_url} alt="" /> : <span>{(artist.display_name || artist.username).slice(0,1).toUpperCase()}</span>}</div><strong>{artist.display_name || artist.username}</strong><span>@{artist.username}</span></Link>)}</div> : <div className="artist-empty"><Headphones size={18} /><span>Artists will appear here as the community grows.</span></div>}</section>}

      {!term && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Recently played</h2></div></div>{recentTracks.length ? <div className="recent-track-shelf">{recentTracks.slice(0,5).map((track) => <TrackCard key={track.id} track={track} compact />)}</div> : <div className="artist-empty"><Headphones size={18} /><span>Tracks you play will show up here.</span></div>}</section>}

      <section className="section-block"><div className="section-heading"><div><span className="eyebrow">{term ? "MATCHING MUSIC" : "FRESH FROM THE COMMUNITY"}</span><h2>{term ? "Tracks" : "Recently uploaded"}</h2></div>{!term && <Link href="/feed" className="text-link">See all <ArrowRight size={15} /></Link>}{term && !loading && <span className="section-subtitle">{tracks.length} found</span>}</div>{loading ? <div className="loading-line">Loading tracks...</div> : tracks.length ? <div className="track-grid">{tracks.slice(0,24).map((track) => <TrackCard key={track.id} track={track} />)}</div> : <div className="empty-state"><div className="empty-icon"><Music2 size={23} /></div><h3>{term ? "No matching tracks." : isAppwriteConfigured ? "The next track could be yours." : "Wav is getting ready"}</h3><p>{term ? "Try a song title, artist name, username, genre, or tag." : isAppwriteConfigured ? "No public tracks have been uploaded yet. Be the first to share something." : "The site owner needs to finish the one-time Appwrite connection before uploads are available."}</p>{!term && <Link href={isAppwriteConfigured ? "/upload" : "/login"} className="button-primary">{isAppwriteConfigured ? "Upload your first track" : "Open sign in"} <ArrowRight size={16} /></Link>}</div>}</section>
    </div>
    <aside className="right-rail"><div className="rail-card stats-card"><span className="eyebrow">WAV COMMUNITY</span><h3>Independent music starts here.</h3><p>A place to put your sound out there and find the artists doing the same.</p><div className="rail-stat-row"><span><Music2 size={15} /> New releases</span><strong>Every day</strong></div><div className="rail-stat-row"><span><TrendingUp size={15} /> Discovery</span><strong>Always on</strong></div></div><div className="rail-card upload-card"><div className="upload-card-icon"><UploadCloud size={21} /></div><h3>Got something to share?</h3><p>Upload a track and give your sound a home.</p><Link href="/upload" className="button-primary button-full">Upload music <ArrowRight size={15} /></Link></div><div className="rail-footer">WAV <span>Independent sound. Open ears.</span><small>© 2026 Wav</small></div></aside>
  </div>;
}
export default function HomePage() {
  return <Suspense fallback={<div className="loading-line">Loading Wav...</div>}><HomeContent /></Suspense>;
}
