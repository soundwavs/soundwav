"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarDays, Headphones, Heart, Pencil, Play, Share2, UserRound } from "lucide-react";
import TrackCard from "@/components/TrackCard";
import { useApp } from "@/components/AppProviders";
import { supabase } from "@/lib/supabase";
import type { Profile, Track } from "@/lib/types";

export default function ArtistProfilePage() {
  const params = useParams<{ username: string }>();
  const { user } = useApp();
  const [artist, setArtist] = useState<Profile | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [tab, setTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const isOwner = Boolean(user && artist && user.id === artist.id);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase) { setLoading(false); return; }
      const { data: profile } = await supabase.from("profiles").select("*").eq("username", params.username).maybeSingle();
      if (!active) return;
      if (profile) {
        setArtist(profile as Profile);
        const { data } = await supabase.from("tracks").select("*, profiles(username, display_name, avatar_url)").eq("user_id", profile.id).order("created_at", { ascending: false });
        if (active) setTracks((data as Track[]) || []);
      }
      setLoading(false);
    };
    load();
    return () => { active = false; };
  }, [params.username]);

  const comingSoon = ["Albums", "Playlists", "Reposts"].includes(tab);
  const visibleTracks = tab === "Popular tracks" ? [...tracks].sort((a, b) => (b.plays || 0) - (a.plays || 0)) : tracks;
  const totalPlays = tracks.reduce((sum, track) => sum + Number(track.plays || 0), 0);
  const totalLikes = tracks.reduce((sum, track) => sum + Number(track.likes || 0), 0);

  if (loading) return <div className="page-column loading-line">Loading artist profile...</div>;
  if (!artist) return <div className="page-column"><div className="empty-state"><h2>Artist not found.</h2><p>This Soundwav profile may not exist.</p><Link href="/" className="button-primary">Back home</Link></div></div>;

  return <div className="profile-page">
    <section className="profile-banner" style={artist.banner_url ? { backgroundImage: `linear-gradient(90deg, rgba(10,10,12,.48), rgba(10,10,12,.08)), url(${artist.banner_url})` } : undefined}>
      <div className="profile-identity"><div className="profile-avatar">{artist.avatar_url ? <img src={artist.avatar_url} alt={`${artist.display_name || artist.username} profile`} /> : <span>{(artist.display_name || artist.username).slice(0, 1).toUpperCase()}</span>}</div><div className="profile-name-wrap"><span className="profile-name-tag">{artist.display_name || artist.username}</span><span className="profile-handle">@{artist.username}</span></div></div>
      {isOwner && <Link href="/settings" className="profile-edit-button"><Pencil size={14} /> Edit profile</Link>}
    </section>
    <div className="profile-nav"><div className="profile-tabs">{["All", "Popular tracks", "Tracks", "Albums", "Playlists", "Reposts"].map((item) => <button className={tab === item ? "active" : ""} onClick={() => setTab(item)} key={item}>{item}</button>)}</div><div className="profile-actions"><button className="profile-action" onClick={() => navigator.clipboard?.writeText(window.location.href)}><Share2 size={15} /> Share</button>{isOwner && <Link href="/upload" className="profile-action"><Play size={14} /> Add track</Link>}</div></div>
    <div className="profile-body"><div className="profile-main-column"><div className="profile-section-title"><div><span className="eyebrow">{tab.toUpperCase()}</span><h2>{tab === "All" ? "Spotlight & tracks" : tab}</h2></div></div>{comingSoon ? <div className="empty-state compact-empty"><h3>{tab} are coming later.</h3><p>This first Soundwav version focuses on artist profiles and track uploads.</p></div> : visibleTracks.length ? <div className="profile-track-list">{visibleTracks.map((track) => <TrackCard key={track.id} track={track} />)}</div> : <div className="empty-state compact-empty"><h3>{isOwner ? "Your profile is ready for its first release." : "No public tracks yet."}</h3><p>{isOwner ? "Upload a track and it will show up here." : "Check back when this artist shares a track."}</p>{isOwner && <Link href="/upload" className="button-primary">Upload a track</Link>}</div>}</div>
      <aside className="profile-sidebar"><div className="profile-stats"><span className="eyebrow">ARTIST STATS</span><div className="profile-stat"><Headphones size={17} /><div><strong>{totalPlays.toLocaleString()}</strong><span>Total plays</span></div></div><div className="profile-stat"><Heart size={17} /><div><strong>{totalLikes.toLocaleString()}</strong><span>Total likes</span></div></div><div className="profile-stat"><CalendarDays size={17} /><div><strong>{new Date(artist.created_at).toLocaleDateString(undefined, { month: "short", year: "numeric" })}</strong><span>Joined Soundwav</span></div></div><div className="profile-stat"><UserRound size={17} /><div><strong>{tracks.length}</strong><span>Tracks uploaded</span></div></div></div>{artist.bio && <div className="profile-bio"><span className="eyebrow">ABOUT</span><p>{artist.bio}</p></div>}</aside></div>
  </div>;
}
