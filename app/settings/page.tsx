"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ImagePlus, Save, Instagram, Youtube, Music2, Globe2 } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { saveProfile, uploadUserFile } from "@/lib/data";
import { storage } from "@/lib/appwrite";
import type { Profile, SocialLinks } from "@/lib/types";

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useApp();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [website, setWebsite] = useState("");
  const [instagram, setInstagram] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [youtube, setYoutube] = useState("");
  const [x, setX] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setDisplayName(profile?.display_name || "");
    setBio(profile?.bio || "");
    setCity(profile?.city || "");
    setCountry(profile?.country || "");
    setWebsite(profile?.social_links?.website || "");
    setInstagram(profile?.social_links?.instagram || "");
    setTiktok(profile?.social_links?.tiktok || "");
    setYoutube(profile?.social_links?.youtube || "");
    setX(profile?.social_links?.x || "");
  }, [profile]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;
    setBusy(true);
    setMessage("");
    try {
      const socialLinks: SocialLinks = {
        website: website.trim(),
        instagram: instagram.trim(),
        tiktok: tiktok.trim(),
        youtube: youtube.trim(),
        x: x.trim(),
      };
      const changes: Partial<Profile> = {
        display_name: displayName.trim() || profile?.username || "Artist",
        bio: bio.trim(),
        city: city.trim(),
        country: country.trim(),
        social_links: socialLinks,
      };
      if ((avatar || banner) && !storage) throw new Error("Wav image storage is not connected yet.");
      if (avatar) changes.avatar_url = await uploadUserFile(user.id, avatar);
      if (banner) changes.banner_url = await uploadUserFile(user.id, banner);
      await saveProfile(user.id, changes);
      await refreshProfile();
      setAvatar(null);
      setBanner(null);
      window.dispatchEvent(new Event("soundwav-profile-changed"));
      setMessage("Your artist profile has been saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save your profile. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!user) return <div className="page-column"><div className="empty-state"><h2>Sign in to edit your profile.</h2><Link href="/login" className="button-primary">Sign in</Link></div></div>;

  return <div className="page-column settings-page">
    <div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">ARTIST STUDIO</span></div>
    <div className="page-title-row"><div><span className="eyebrow">YOUR ARTIST PAGE</span><h1>Make it yours.</h1><p>Build a profile listeners can recognize and find around the web.</p></div></div>
    <form className="panel-card settings-form profile-editor" onSubmit={save}>
      <div className="profile-editor-heading"><div><span className="eyebrow">01 · IDENTITY</span><h2>Your artist identity</h2><p>This is how your page appears to the Wav community.</p></div><div className="profile-editor-icon"><Music2 size={21} /></div></div>
      <label>Artist name<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} placeholder="Your name or artist name" /></label>
      <div className="form-two-col">
        <label>City<input value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} placeholder="e.g. Philadelphia" /></label>
        <label>Country<input value={country} onChange={(e) => setCountry(e.target.value)} maxLength={80} placeholder="e.g. United States" /></label>
      </div>
      <label>Bio<textarea rows={5} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={600} placeholder="Tell listeners who you are, what you make, and what inspires you..." /></label>
      <div className="profile-editor-divider" />
      <div className="profile-editor-heading"><div><span className="eyebrow">02 · IMAGES</span><h2>Your photos</h2><p>Add a profile picture and a wide header image.</p></div><div className="profile-editor-icon"><ImagePlus size={21} /></div></div>
      <div className="form-two-col">
        <label>Profile picture<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setAvatar(e.target.files?.[0] || null)} /></label>
        <label>Header image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setBanner(e.target.files?.[0] || null)} /></label>
      </div>
      <div className="settings-note"><ImagePlus size={17} /> Profile photos are round; the header image fills the blue artist banner.</div>
      <div className="profile-editor-divider" />
      <div className="profile-editor-heading"><div><span className="eyebrow">03 · YOUR LINKS</span><h2>Socials & websites</h2><p>Paste a URL or enter your social handle.</p></div><div className="profile-editor-icon"><Globe2 size={21} /></div></div>
      <label><span><Globe2 size={14} /> Website</span><input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="yourwebsite.com" /></label>
      <div className="form-two-col">
        <label><span><Instagram size={14} /> Instagram</span><input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@yourhandle or profile URL" /></label>
        <label><span><Music2 size={14} /> TikTok</span><input value={tiktok} onChange={(e) => setTiktok(e.target.value)} placeholder="@yourhandle or profile URL" /></label>
        <label><span><Youtube size={14} /> YouTube</span><input value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="Channel URL" /></label>
        <label><span>𝕏 X / Twitter</span><input value={x} onChange={(e) => setX(e.target.value)} placeholder="@yourhandle or profile URL" /></label>
      </div>
      <button className="button-primary settings-save" disabled={busy} type="submit">{busy ? "Saving your profile..." : "Save profile"} <Save size={15} /></button>
      {message && <p className={message.includes("saved") ? "form-message" : "form-error"} role="status">{message}</p>}
    </form>
    {profile?.username && <Link href={"/" + profile.username} className="text-link settings-view-link">View your public artist page →</Link>}
  </div>;
}
