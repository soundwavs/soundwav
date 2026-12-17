"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileAudio, ImagePlus, UploadCloud, X } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const MAX_AUDIO_SIZE = 100 * 1024 * 1024;
const AUDIO_EXTENSIONS = /\\.(mp3|wav|flac|m4a|aac|ogg|oga|opus|webm)$/i;

function audioFileProblem(file: File) {
  if (!file.type.startsWith("audio/") && !AUDIO_EXTENSIONS.test(file.name)) return "Choose an audio file such as MP3, WAV, FLAC, M4A, or OGG.";
  if (file.size > MAX_AUDIO_SIZE) return "This starter supports audio files up to 100 MB. Increase your Supabase Storage limit for larger files.";
  return "";
}

function filenameAsTitle(filename: string) {
  return filename.replace(/\\.[^.]+$/, "").replace(/[_-]+/g, " ").trim();
}

function audioContentType(file: File) {
  if (file.type.startsWith("audio/")) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();
  const types: Record<string, string> = { mp3: "audio/mpeg", wav: "audio/wav", flac: "audio/flac", m4a: "audio/mp4", aac: "audio/aac", ogg: "audio/ogg", oga: "audio/ogg", opus: "audio/ogg", webm: "audio/webm" };
  return types[extension || ""] || "application/octet-stream";
}

export default function UploadPage() {
  const { user, profile, pendingAudioFile, setPendingAudioFile } = useApp();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("Hip-hop & Rap");
  const [tags, setTags] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [artFile, setArtFile] = useState<File | null>(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const audioInput = useRef<HTMLInputElement>(null);
  const artInput = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const selectAudioFile = useCallback((file: File | null) => {
    if (!file) return;
    const problem = audioFileProblem(file);
    if (problem) { setError(problem); setAudioFile(null); setTitle(""); return; }
    setError("");
    setAudioFile(file);
    setTitle(filenameAsTitle(file.name));
  }, []);

  useEffect(() => {
    if (!pendingAudioFile) return;
    selectAudioFile(pendingAudioFile);
    setPendingAudioFile(null);
  }, [pendingAudioFile, selectAudioFile, setPendingAudioFile]);

  useEffect(() => {
    if (!audioFile) { setAudioPreviewUrl(""); return; }
    const previewUrl = URL.createObjectURL(audioFile);
    setAudioPreviewUrl(previewUrl);
    return () => URL.revokeObjectURL(previewUrl);
  }, [audioFile]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError("");
    if (!user || !supabase) { setError("Sign in and connect Supabase before uploading."); return; }
    if (!audioFile) { setError("Choose or drop an audio file first."); return; }
    if (!title.trim()) { setError("Add a title for your track."); return; }
    setBusy(true);
    const safeName = (file: File) => `${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
    const audioPath = `${user.id}/${safeName(audioFile)}`;
    const { error: audioError } = await supabase.storage.from("audio").upload(audioPath, audioFile, { contentType: audioContentType(audioFile), upsert: false });
    if (audioError) { setError(audioError.message); setBusy(false); return; }
    const audioUrl = supabase.storage.from("audio").getPublicUrl(audioPath).data.publicUrl;
    let artworkUrl: string | null = null;
    if (artFile) {
      const artPath = `${user.id}/${safeName(artFile)}`;
      const { error: artError } = await supabase.storage.from("artwork").upload(artPath, artFile, { contentType: artFile.type, upsert: false });
      if (artError) { setError(`Audio uploaded, but artwork failed: ${artError.message}`); setBusy(false); return; }
      artworkUrl = supabase.storage.from("artwork").getPublicUrl(artPath).data.publicUrl;
    }
    const { error: insertError } = await supabase.from("tracks").insert({ user_id: user.id, title: title.trim(), description: description.trim(), genre, tags: tags.split(",").map((t) => t.trim()).filter(Boolean), audio_url: audioUrl, artwork_url: artworkUrl, visibility: "public" });
    if (insertError) { setError(insertError.message); setBusy(false); return; }
    router.push(profile?.username ? `/${profile.username}` : "/library");
    router.refresh();
    setBusy(false);
  };

  return <div className="page-column upload-page"><div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">ARTIST STUDIO</span></div><div className="page-title-row"><div><span className="eyebrow"><UploadCloud size={13} /> SHARE YOUR SOUND</span><h1>Upload a track.</h1><p>Drop an audio file anywhere on Wav, or choose one below. Add details and publish it to your profile.</p></div></div>{!user ? <div className="empty-state"><h3>Sign in before you upload.</h3><p>Your music will be connected to your artist profile.</p><Link href="/login" className="button-primary">Sign in or create an account</Link></div> : !isSupabaseConfigured ? <div className="notice-box">Connect Supabase first. Follow the README setup steps to turn on uploads.</div> : <form onSubmit={submit} className="upload-form"><div className="upload-main-column"><div className="panel-card"><div className="panel-heading"><div><h2>Track details</h2><p>Give listeners a little context.</p></div><span className="step-number">01</span></div><label>Track title<input required maxLength={100} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name your track" /></label><label>Description<textarea rows={4} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What should listeners know about this one?" /></label><div className="form-two-col"><label>Genre<select value={genre} onChange={(e) => setGenre(e.target.value)}>{["Hip-hop & Rap", "Alternative", "Electronic", "R&B", "Rock", "Pop", "Ambient", "Other"].map((g) => <option key={g}>{g}</option>)}</select></label><label>Tags <span className="muted-label">(comma separated)</span><input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="underground, new, demo" /></label></div></div><div className="panel-card"><div className="panel-heading"><div><h2>Audio file</h2><p>MP3, WAV, M4A, or another supported audio file.</p></div><span className="step-number">02</span></div><input ref={audioInput} type="file" accept="audio/*,.mp3,.wav,.flac,.m4a,.aac,.ogg,.oga,.opus,.webm" hidden onChange={(e) => { selectAudioFile(e.currentTarget.files?.[0] || null); e.currentTarget.value = ""; }} /><button type="button" className={`drop-zone ${audioFile ? "drop-zone-selected" : ""} ${dragActive ? "drop-zone-active" : ""}`} onClick={() => audioInput.current?.click()} onDragOver={(e) => { e.preventDefault(); setDragActive(true); }} onDragLeave={() => setDragActive(false)} onDrop={(e) => { e.preventDefault(); setDragActive(false); const file = Array.from(e.dataTransfer.files).find((candidate) => candidate.type.startsWith("audio/") || AUDIO_EXTENSIONS.test(candidate.name)); if (file) selectAudioFile(file); else setError("Drop an audio file here to add it to your upload."); }} aria-label="Drop an audio file here or browse files"><span className="drop-zone-icon"><UploadCloud size={28} /></span><strong>{audioFile ? audioFile.name : "Drag and drop your audio file"}</strong><span>{audioFile ? `${(audioFile.size / (1024 * 1024)).toFixed(1)} MB · ready to upload` : "or click to browse · MP3, WAV, FLAC, M4A, OGG · max 100 MB"}</span><span className="drop-zone-browse">Choose audio file</span></button>{audioFile && audioPreviewUrl && <div className="audio-preview-card"><div className="audio-preview-heading"><div className="audio-preview-file-icon"><FileAudio size={19} /></div><div className="audio-preview-copy"><strong>{audioFile.name}</strong><span>{(audioFile.size / (1024 * 1024)).toFixed(1)} MB · preview before publishing</span></div><button type="button" className="audio-remove-button" onClick={() => { setAudioFile(null); setTitle(""); }} aria-label="Remove selected audio"><X size={17} /></button></div><audio className="audio-preview-player" controls preload="metadata" src={audioPreviewUrl}>Your browser does not support audio previews.</audio></div>}</div><div className="panel-card"><div className="panel-heading"><div><h2>Artwork</h2><p>A square image looks best on track cards.</p></div><span className="step-number">03</span></div><input ref={artInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => setArtFile(e.target.files?.[0] || null)} /><button type="button" className="artwork-picker" onClick={() => artInput.current?.click()}><div className="artwork-preview">{artFile ? <img src={URL.createObjectURL(artFile)} alt="Selected artwork" /> : <ImagePlus size={25} />}</div><span><strong>{artFile ? artFile.name : "Add track artwork"}</strong><small>PNG, JPG, or WEBP</small></span><span className="button-secondary">Browse</span></button></div></div><aside className="upload-side-column"><div className="panel-card publish-card"><span className="eyebrow">READY WHEN YOU ARE</span><h2>Publish your track</h2><p>Your upload will appear on your artist page and in the Soundwav feed.</p><div className="public-upload-note"><strong>PUBLIC RELEASE</strong><span>Uploads are public and can be played by anyone on Soundwav.</span></div><button className="button-primary button-full" type="submit" disabled={busy || !audioFile}>{busy ? "Uploading your track..." : "Publish track"} <UploadCloud size={16} /></button>{busy && <p className="upload-progress-message"><CheckCircle2 size={14} /> Your track is being uploaded. Keep this page open.</p>}{error && <p className="form-error" role="alert">{error}</p>}<small className="fine-print">Only upload music you created or have permission to distribute.</small></div><div className="tip-card"><strong>QUICK TIP</strong><p>Use clear artwork and a title listeners can remember. You can update your profile details later in settings.</p></div></aside></form>}</div>;
}
