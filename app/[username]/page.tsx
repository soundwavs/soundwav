"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarDays, Headphones, Heart, Pencil, Play, Share2, UserRound, MapPin, Globe2, Instagram, Youtube, Music2 } from "lucide-react";
import TrackCard from "@/components/TrackCard";
import { useApp } from "@/components/AppProviders";
import { getProfileByUsername, getTracksForUser } from "@/lib/data";
import type { Profile, Track } from "@/lib/types";

function socialUrl(value: string, type: string) {
  const raw = value.trim();
  if (!raw) return "";
  if (/^https?:\/\//i.test(raw)) return raw;
  const handle = raw.replace(/^@/, "");
  const prefixes: Record<string, string> = {
    website: "https://",
    instagram: "https://instagram.com/",
    tiktok: "https://www.tiktok.com/@",
    youtube: "https://youtube.com/@",
    x: "https://x.com/",
  };
  return (prefixes[type] || "https://") + handle;
}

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
      setLoading(true);
      try {
        const found = await getProfileByUsername(params.username);
        if (!active) return;
        setArtist(found);
        if (found) {
          const ownPage = Boolean(user && user.id === found.id);
          const items = await getTracksForUser(found.id, ownPage);
          if (active) setTracks(items);
        }
      } catch (error) {
        console.error("Could not load artist profile:", error);
        if (active) setArtist(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, [params.username, user?.id]);

  const visibleTracks = tab === "Popular tracks" ? [...tracks].sort((a,b) => (b.plays || 0) - (a.plays || 0)) : tracks;
  const totalPlays = tracks.reduce((sum, track) => sum + Number(track.plays || 0), 0);
  const totalLikes = tracks.reduce((sum, track) => sum + Number(track.likes || 0), 0);
  const links = artist?.social_links || {};
  const socials = [
    { key: "website", label: "Website", value: links.website, icon: Globe2 },
    { key: "instagram", label: "Instagram", value: links.instagram, icon: Instagram },
    { key: "tiktok", label: "TikTok", value: links.tiktok, icon: Music2 },
    { key: "youtube", label: "YouTube", value: links.youtube, icon: Youtube },
    { key: "x", label: "X", value: links.x, icon: Share2 },
  ].filter((item) => Boolean(item.value));

  if (loading) return <div className="page-column loading-line">Loading artist profile...</div>;
  if (!artist) return <div className="page-column"><div className="empty-state"><h2>Artist not found.</h2><p>This Wav profile may not exist.</p><Link href="/" className="button-primary">Back home</Link></div></div>;

  const location = [artist.city, artist.country].filter(Boolean).join(", ");

  return <div className="profile-page soundcloud-profile">
    <section className="profile-banner" style={artist.banner_url ? { backgroundImage: "linear-gradient(90deg,rgba(5,24,48,.84),rgba(5,24,48,.14)),url(" + artist.banner_url + ")" } : undefined}>
      <div className="profile-banner-glow" />
      <div className="profile-identity">
        <div className="profile-avatar">{artist.avatar_url ? <img src={artist.avatar_url} alt={(artist.display_name || artist.username) + " profile"} /> : <span>{(artist.display_name || artist.username).slice(0,1).toUpperCase()}</span>}</div>
        <div className="profile-name-wrap"><span className="profile-name-tag">{artist.display_name || artist.username}</span><span className="profile-handle">@{artist.username}</span>{location && <span className="profile-location"><MapPin size={13} /> {location}</span>}</div>
      </div>
      {isOwner && <Link href="/settings" className="profile-edit-button"><Pencil size={14} /> Edit profile</Link>}
    </section>
    <div className="profile-nav">
      <div className="profile-tabs">{["All", "Popular tracks", "Tracks"].map((item) => <button className={tab === item ? "active" : ""} onClick={() => setTab(item)} key={item}>{item}</button>)}</div>
      <div className="profile-actions"><button className="profile-action" onClick={() => navigator.clipboard?.writeText(window.location.href)}><Share2 size={15} /> Share</button>{isOwner && <Link href="/upload" className="profile-action"><Play size={14} /> Add track</Link>}</div>
    </div>
    <div className="profile-body">
      <div className="profile-main-column">
        {artist.bio && <div className="artist-about-panel"><span className="eyebrow">ABOUT {artist.display_name || artist.username}</span><p>{artist.bio}</p></div>}
        <div className="profile-section-title"><div><span className="eyebrow">{tab.toUpperCase()}</span><h2>{tab === "All" ? "Spotlight & tracks" : tab}</h2></div></div>
        {visibleTracks.length ? <div className="profile-track-list">{visibleTracks.map((track) => <TrackCard key={track.id} track={track} />)}</div> : <div className="empty-state compact-empty"><h3>{isOwner ? "Your page is ready for its first release." : "No public tracks yet."}</h3><p>{isOwner ? "Upload a track and it will show up here." : "Check back when this artist shares a track."}</p>{isOwner && <Link href="/upload" className="button-primary">Upload a track</Link>}</div>}
      </div>
      <aside className="profile-sidebar">
        <div className="profile-stats"><span className="eyebrow">ARTIST STATS</span>
          <div className="profile-stat"><Headphones size={17} /><div><strong>{totalPlays.toLocaleString()}</strong><span>Total plays</span></div></div>
          <div className="profile-stat"><Heart size={17} /><div><strong>{totalLikes.toLocaleString()}</strong><span>Total likes</span></div></div>
          <div className="profile-stat"><CalendarDays size={17} /><div><strong>{new Date(artist.created_at).toLocaleDateString(undefined,{month:"short",year:"numeric"})}</strong><span>Joined Wav</span></div></div>
          <div className="profile-stat"><UserRound size={17} /><div><strong>{tracks.length}</strong><span>Tracks uploaded</span></div></div>
        </div>
        {location && <div className="profile-bio"><span className="eyebrow">BASED IN</span><p className="profile-location-line"><MapPin size={14} /> {location}</p></div>}
        {socials.length > 0 && <div className="profile-bio profile-social-card"><span className="eyebrow">FIND ME ELSEWHERE</span>{socials.map((item) => { const Icon = item.icon; return <a key={item.key} href={socialUrl(item.value || "", item.key)} target="_blank" rel="noreferrer"><Icon size={15} /> {item.label}<span>↗</span></a>; })}</div>}
      </aside>
    </div>
  </div>;
}
