"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ImagePlus, Save } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const { user, profile, refreshProfile } = useApp();
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState<File | null>(null);
  const [banner, setBanner] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();
  useEffect(() => { setDisplayName(profile?.display_name || ""); setBio(profile?.bio || ""); }, [profile]);

  const uploadImage = async (file: File, bucket: string) => {
    if (!supabase || !user) throw new Error("Sign in first");
    const path = `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!supabase || !user) return;
    setBusy(true); setMessage("");
    try {
      const updates: Record<string, string | null> = { display_name: displayName.trim() || profile?.username || "Artist", bio: bio.trim() };
      if (avatar) updates.avatar_url = await uploadImage(avatar, "profile-media");
      if (banner) updates.banner_url = await uploadImage(banner, "profile-media");
      const { error } = await supabase.from("profiles").update(updates).eq("id", user.id);
      if (error) throw error;
      await refreshProfile();
      setMessage("Profile saved.");
    } catch (err) { setMessage(err instanceof Error ? err.message : "Could not save profile."); }
    setBusy(false);
  };

  if (!user) return <div className="page-column"><div className="empty-state"><h2>Sign in to edit your profile.</h2><Link href="/login" className="button-primary">Sign in</Link></div></div>;
  return <div className="page-column settings-page"><div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">ARTIST STUDIO</span></div><div className="page-title-row"><div><span className="eyebrow">YOUR PROFILE</span><h1>Make it yours.</h1><p>Update how listeners see you on Soundwav.</p></div></div><form className="panel-card settings-form" onSubmit={save}><label>Artist name<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} placeholder="Artist name" /></label><label>Bio<textarea rows={4} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={500} placeholder="A few words about your music..." /></label><div className="form-two-col"><label>Profile picture<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setAvatar(e.target.files?.[0] || null)} /></label><label>Header image<input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setBanner(e.target.files?.[0] || null)} /></label></div><div className="settings-note"><ImagePlus size={17} /> Profile photos are shown as a circle; header images fill the wide banner area.</div><button className="button-primary" disabled={busy}>{busy ? "Saving..." : "Save profile"} <Save size={15} /></button>{message && <p className="form-message">{message}</p>}</form>{profile?.username && <Link href={`/${profile.username}`} className="text-link">View your public profile →</Link>}</div>;
}
