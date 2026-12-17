"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Headphones } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setMessage("");
    if (!supabase) { setMessage("Add your Supabase URL and anon key to .env.local first."); return; }
    setBusy(true);
    if (mode === "signup") {
      const { error } = await supabase.auth.signUp({ email, password, options: { data: { username: username.toLowerCase().replace(/[^a-z0-9_]/g, ""), display_name: displayName || username } } });
      if (error) setMessage(error.message);
      else setMessage("Account created. Check your email if confirmation is enabled, then sign in.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message); else router.push("/");
    }
    setBusy(false);
  };

  return <div className="auth-page"><Link href="/" className="back-link"><ArrowLeft size={15} /> Back to Soundwav</Link><div className="auth-card"><div className="auth-mark"><Headphones size={25} /></div><span className="eyebrow">YOUR MUSIC. YOUR SPACE.</span><h1>{mode === "signup" ? "Make some noise." : "Welcome back."}</h1><p>{mode === "signup" ? "Create your artist account and start sharing your sound." : "Sign in to get back to your Soundwav library."}</p>{!isSupabaseConfigured && <div className="notice-box">Connect a Supabase project using the setup guide before creating an account.</div>}<form onSubmit={submit} className="form-stack">{mode === "signup" && <><label>Artist name<input value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your artist name" /></label><label>Username<input required minLength={3} maxLength={24} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="your_artist_name" /></label></>}<label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></label><label>Password<input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" /></label><button className="button-primary button-full" disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Create account" : "Sign in"}</button></form>{message && <p className="form-message">{message}</p>}<div className="auth-switch">{mode === "signup" ? "Already have an account?" : "New to Soundwav?"} <button onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setMessage(""); }}>{mode === "signup" ? "Sign in" : "Create an account"}</button></div></div></div>;
}
