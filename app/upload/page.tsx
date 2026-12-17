"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, FileAudio, ImagePlus, UploadCloud, X } from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { createTrack, uploadUserFile } from "@/lib/data";
import { storage } from "@/lib/appwrite";

const AUDIO_EXTENSIONS = /\.(mp3|wav|flac|m4a|aac|ogg|oga|opus|webm)$/i;
const MAX_AUDIO_SIZE = 50 * 1024 * 1024;

function fileProblem(file: File) {
  if (!file.type.startsWith("audio/") && !AUDIO_EXTENSIONS.test(file.name)) return "Choose an audio file such as MP3, WAV, FLAC, M4A, or OGG.";
  if (file.size > MAX_AUDIO_SIZE) return "Choose a file under 50 MB to stay within the Appwrite Free storage limit.";
  return "";
}
function filenameTitle(name: string) { return name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").trim(); }

export default function UploadPage() {
  const { user, profile, pendingAudioFile, setPendingAudioFile } = useApp();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [genre, setGenre] = useState("Hip-hop & Rap");
  const [tags, setTags] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [artFile, setArtFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const audioInput = useRef<HTMLInputElement>(null);
  const artInput = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const selectAudio = useCallback((file: File | null) => {
    if (!file) return;
    const issue = fileProblem(file);
    if (issue) { setError(issue); setAudioFile(null); setTitle(""); return; }
    setError("");
    setAudioFile(file);
    setTitle(filenameTitle(file.name));
  }, []);

  useEffect(() => {
    if (!pendingAudioFile) return;
    selectAudio(pendingAudioFile);
    setPendingAudioFile(null);
  }, [pendingAudioFile, selectAudio, setPendingAudioFile]);

  useEffect(() => {
    if (!audioFile) { setPreview(""); return; }
    const url = URL.createObjectURL(audioFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [audioFile]);

  const publish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (!user || !storage) { setError("Sign in and finish the one-time Appwrite Storage setup before uploading."); return; }
    if (!audioFile) { setError("Choose or drop an audio file first."); return; }
    if (!title.trim()) { setError("Add a track title."); return; }
    setBusy(true);
    try {
      const audioUrl = await uploadUserFile(user.id, audioFile);
      const artworkUrl = artFile ? await uploadUserFile(user.id, artFile) : null;
      await createTrack({
        user_id: user.id,
        title: title.trim(),
        description: description.trim(),
        genre,
        tags: tags.split(",").map((tag) => tag.trim()).filter(Boolean),
        audio_url: audioUrl,
        artwork_url: artworkUrl,
        duration: null,
        plays: 0,
        likes: 0,
        visibility: "public",
        created_at: new Date().toISOString(),
      });
      router.push(profile?.username ? "/" + profile.username : "/library");
      router.refresh();
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Your track couldn't be uploaded. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return <div className="page-column upload-page">
    <div className="page-topline"><Link href="/" className="back-link"><ArrowLeft size={15} /> Home</Link><span className="eyebrow">ARTIST STUDIO</span></div>
    <div className="page-title-row"><div><span className="eyebrow"><UploadCloud size={13} /> SHARE YOUR SOUND</span><h1>Upload a track.</h1><p>Drop an audio file anywhere on Wav, or choose one below. Add details and publish it to your profile.</p></div></div>
    {!user ? <div className="empty-state"><h3>Sign in before you upload.</h3><p>Your music will be connected to your artist profile.</p><Link href="/login" className="button-primary">Sign in or create an account</Link></div>
    : !storage ? <div className="notice-box">Finish the one-time Appwrite Storage setup in README.md to enable uploads.</div>
    : <form onSubmit={publish} className="upload-form">
      <div className="upload-main-column">
        <div className="panel-card"><div className="panel-heading"><div><h2>Track details</h2><p>Give listeners a little context.</p></div><span className="step-number">01</span></div>
          <label>Track title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Name your track" /></label>
          <label>Description<textarea rows={4} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What should listeners know about this one?" /></label>
          <div className="form-two-col"><label>Genre<select value={genre} onChange={(e) => setGenre(e.target.value)}>{["Hip-hop & Rap","Alternative","Electronic","R&B","Rock","Pop","Ambient","Other"].map((item) => <option key={item}>{item}</option>)}</select></label><label>Tags <span className="muted-label">(comma separated)</span><input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="underground, new, demo" /></label></div>
        </div>
        <div className="panel-card"><div className="panel-heading"><div><h2>Audio file</h2><p>MP3, WAV, FLAC, M4A, OGG · max 50 MB</p></div><span className="step-number">02</span></div>
          <input ref={audioInput} type="file" accept="audio/*,.mp3,.wav,.flac,.m4a,.aac,.ogg,.oga,.opus,.webm" hidden onChange={(e) => { selectAudio(e.currentTarget.files?.[0] || null); e.currentTarget.value = ""; }} />
          <button type="button" className={"drop-zone " + (audioFile ? "drop-zone-selected " : "") + (dragActive ? "drop-zone-active" : "")} onClick={() => audioInput.current?.click()} onDragOver={(e) => { e.preventDefault(); setDragActive(true); }} onDragLeave={() => setDragActive(false)} onDrop={(e) => { e.preventDefault(); setDragActive(false); const file = Array.from(e.dataTransfer.files).find((item) => item.type.startsWith("audio/") || AUDIO_EXTENSIONS.test(item.name)); if (file) selectAudio(file); else setError("Drop an audio file here."); }} aria-label="Drop an audio file or browse">
            <span className="drop-zone-icon"><UploadCloud size={28} /></span><strong>{audioFile ? audioFile.name : "Drag and drop your audio file"}</strong><span>{audioFile ? (audioFile.size / 1048576).toFixed(1) + " MB · ready to upload" : "or click to browse · MP3, WAV, FLAC, M4A, OGG · max 50 MB"}</span><span className="drop-zone-browse">Choose audio file</span>
          </button>
          {audioFile && preview && <div className="audio-preview-card"><div className="audio-preview-heading"><div className="audio-preview-file-icon"><FileAudio size={19} /></div><div className="audio-preview-copy"><strong>{audioFile.name}</strong><span>{(audioFile.size / 1048576).toFixed(1)} MB · preview before publishing</span></div><button type="button" className="audio-remove-button" onClick={() => { setAudioFile(null); setTitle(""); }} aria-label="Remove audio"><X size={17} /></button></div><audio className="audio-preview-player" controls preload="metadata" src={preview}>Audio preview is not supported.</audio></div>}
        </div>
        <div className="panel-card"><div className="panel-heading"><div><h2>Artwork</h2><p>A square image looks best on track cards.</p></div><span className="step-number">03</span></div>
          <input ref={artInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => setArtFile(e.target.files?.[0] || null)} />
          <button type="button" className="artwork-picker" onClick={() => artInput.current?.click()}><div className="artwork-preview">{artFile ? <img src={URL.createObjectURL(artFile)} alt="Selected artwork" /> : <ImagePlus size={25} />}</div><span><strong>{artFile ? artFile.name : "Add track artwork"}</strong><small>PNG, JPG, or WEBP · optional</small></span><span className="button-secondary">Browse</span></button>
        </div>
      </div>
      <aside className="upload-side-column"><div className="panel-card publish-card"><span className="eyebrow">READY WHEN YOU ARE</span><h2>Publish your track</h2><p>Your upload will appear on your artist page and in the Wav feed.</p><div className="public-upload-note"><strong>PUBLIC RELEASE</strong><span>Uploads are public and can be played by anyone on Wav.</span></div><button className="button-primary button-full" type="submit" disabled={busy || !audioFile}>{busy ? "Uploading your track..." : "Publish track"} <UploadCloud size={16} /></button>{busy && <p className="upload-progress-message"><CheckCircle2 size={14} /> Uploading. Keep this page open.</p>}{error && <p className="form-error" role="alert">{error}</p>}<small className="fine-print">Only upload music you created or have permission to distribute.</small></div></aside>
    </form>}
  </div>;
}
