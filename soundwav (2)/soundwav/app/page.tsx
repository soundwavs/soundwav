"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Headphones, Music2, Sparkles, TrendingUp, UploadCloud } from "lucide-react";
import { useSearchParams } from "next/navigation";
import TrackCard from "@/components/TrackCard";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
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
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase) { setLoading(false); return; }
      let trackQuery = supabase.from("tracks").select("*, profiles(username, display_name, avatar_url)").eq("visibility", "public").order("created_at", { ascending: false }).limit(24);
      if (query) trackQuery = trackQuery.ilike("title", `%${query}%`);
      const [{ data: trackData }, { data: artistData }] = await Promise.all([
        trackQuery,
        supabase.from("profiles").select("*").order("created_at", { ascending: false }).limit(12),
      ]);
      if (!active) return;
      setTracks((trackData as Track[]) || []);
      setArtists((artistData as Profile[]) || []);
      setLoading(false);
    };
    load();
    return () => { active = false; };
  }, [query]);

  return (
    <div className="home-layout">
      <div className="home-content">
        {query ? <div className="section-heading search-heading"><div><span className="eyebrow">SEARCH</span><h1>Results for “{query}”</h1></div><Link href="/">Clear search</Link></div> : <section className="welcome-banner"><div><span className="eyebrow"><Sparkles size={13} /> YOUR NEXT FAVORITE SOUND</span><h1>Discover what’s<br /><em>moving music forward.</em></h1><p>Find independent artists, unreleased gems, and sounds worth keeping.</p><div className="welcome-actions"><Link href="/feed" className="button-primary">Explore the feed <ArrowRight size={16} /></Link><Link href="/upload" className="button-quiet"><UploadCloud size={16} /> Upload a track</Link></div></div><div className="welcome-graphic"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-disc"><div className="hero-disc-center"><span>SW</span></div></div><div className="floating-note note-one">♪</div><div className="floating-note note-two">♫</div></div></section>}

        {!query && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">FIND YOUR FREQUENCY</span><h2>Explore sounds</h2></div><span className="section-subtitle">A little of everything, all in one place.</span></div><div className="genre-grid">{genres.map((genre) => <Link key={genre.name} href={`/?q=${encodeURIComponent(genre.name)}`} className={`genre-tile ${genre.style}`}><span>{genre.tag}</span><strong>{genre.name}</strong><ArrowRight size={17} /></Link>)}</div></section>}

        {!query && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">THE PEOPLE BEHIND THE SOUND</span><h2>Artists to discover</h2></div><span className="section-subtitle">New voices joining Soundwav.</span></div>{artists.length ? <div className="artist-shelf">{artists.map((artist) => <Link href={`/${artist.username}`} className="artist-card" key={artist.id}><div className="artist-avatar">{artist.avatar_url ? <img src={artist.avatar_url} alt="" /> : <span>{(artist.display_name || artist.username).slice(0, 1).toUpperCase()}</span>}</div><strong>{artist.display_name || artist.username}</strong><span>@{artist.username}</span></Link>)}</div> : <div className="artist-empty"><Headphones size={18} /><span>Artists will appear here as the community grows.</span></div>}</section>}

        {!query && <section className="section-block"><div className="section-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Recently played</h2></div></div>{recentTracks.length ? <div className="recent-track-shelf">{recentTracks.slice(0, 5).map((track) => <TrackCard key={track.id} track={track} compact />)}</div> : <div className="artist-empty"><Headphones size={18} /><span>Tracks you play will show up here.</span></div>}</section>}

        <section className="section-block"><div className="section-heading"><div><span className="eyebrow">{query ? "MATCHING UPLOADS" : "FRESH FROM THE COMMUNITY"}</span><h2>{query ? "Tracks" : "Recently uploaded"}</h2></div><Link href="/feed" className="text-link">See all <ArrowRight size={15} /></Link></div>
          {loading ? <div className="loading-line">Loading the latest sounds...</div> : tracks.length ? <div className="track-grid">{tracks.slice(0, 12).map((track) => <TrackCard key={track.id} track={track} />)}</div> : <div className="empty-state"><div className="empty-icon"><Music2 size={23} /></div><h3>{isSupabaseConfigured ? "The next track could be yours." : "Connect Soundwav to get started"}</h3><p>{isSupabaseConfigured ? "No public tracks have been uploaded yet. Be the first to share something." : "Add your Supabase project keys to enable accounts, music uploads, and live profiles."}</p><Link href={isSupabaseConfigured ? "/upload" : "/login"} className="button-primary">{isSupabaseConfigured ? "Upload your first track" : "Open sign in"} <ArrowRight size={16} /></Link></div>}
        </section>
      </div>
      <aside className="right-rail"><div className="rail-card stats-card"><span className="eyebrow">SOUNDWAV COMMUNITY</span><h3>Independent music starts here.</h3><p>A place to put your sound out there and find the artists doing the same.</p><div className="rail-stat-row"><span><Music2 size={15} /> New releases</span><strong>Every day</strong></div><div className="rail-stat-row"><span><TrendingUp size={15} /> Discovery</span><strong>Always on</strong></div></div><div className="rail-card upload-card"><div className="upload-card-icon"><UploadCloud size={21} /></div><h3>Got something to share?</h3><p>Upload a track and give your sound a home.</p><Link href="/upload" className="button-primary button-full">Upload music <ArrowRight size={15} /></Link></div><div className="rail-footer">SOUNDWAV <span>Independent sound. Open ears.</span><small>© 2026 Soundwav</small></div></aside>
    </div>
  );
}


export default function HomePage() {
  return <Suspense fallback={<div className="loading-line">Loading Soundwav...</div>}><HomeContent /></Suspense>;
}
