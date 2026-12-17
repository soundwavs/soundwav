"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Headphones } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

type MessageTone = "error" | "success" | null;
const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;

export default function LoginPage() {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<MessageTone>(null);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const showMessage = (text: string, tone: Exclude<MessageTone, null>) => {
    setMessage(text);
    setMessageTone(tone);
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setMessageTone(null);

    if (!supabase || !isSupabaseConfigured) {
      showMessage("Wav accounts are not connected. Check that NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in Vercel, then redeploy.", "error");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedUsername = username.trim().toLowerCase();

    if (mode === "signup" && !USERNAME_PATTERN.test(normalizedUsername)) {
      showMessage("Choose a username with 3–24 characters. Use lowercase letters, numbers, and underscores only.", "error");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const { data: existingProfile, error: usernameCheckError } = await supabase
          .from("profiles")
          .select("id")
          .eq("username", normalizedUsername)
          .maybeSingle();

        if (usernameCheckError) {
          throw new Error("Wav's profile database is not ready. Run the updated supabase/schema.sql file in your Supabase SQL Editor. Details: " + usernameCheckError.message);
        }
        if (existingProfile) {
          showMessage("That username is already taken. Please choose another one.", "error");
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              username: normalizedUsername,
              display_name: displayName.trim() || normalizedUsername,
            },
          },
        });

        if (error) throw error;
        if (!data.user) throw new Error("Supabase did not return a new account. Please try again.");
        if (data.user.identities && data.user.identities.length === 0) {
          showMessage("An account may already exist with this email. Try signing in instead.", "error");
          return;
        }

        if (data.session) {
          showMessage("Your Wav account is ready. Welcome!", "success");
          router.replace("/");
          router.refresh();
          return;
        }

        showMessage(
          "Your account was created. Check " + normalizedEmail +
          " for a confirmation email, then click its link to finish signing in. Check your spam folder too.",
          "success"
        );
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: normalizedEmail,
          password,
        });
        if (error) throw error;
        if (!data.session) throw new Error("You are not signed in yet. Please confirm your email, then sign in again.");
        router.replace("/");
        router.refresh();
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Something went wrong. Please try again.";
      if (detail.toLowerCase().includes("database error saving new user") ||
          detail.toLowerCase().includes("create_profile_for_new_user")) {
        showMessage("Wav's signup database trigger is missing or outdated. Run the updated supabase/schema.sql file in Supabase SQL Editor, then try again.", "error");
      } else {
        showMessage(detail, "error");
      }
    } finally {
      setBusy(false);
    }
  };

  const switchMode = () => {
    setMode((current) => current === "signup" ? "signin" : "signup");
    setMessage("");
    setMessageTone(null);
  };

  return (
    <div className="auth-page">
      <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to Wav</Link>
      <div className="auth-card">
        <div className="auth-mark"><Headphones size={25} /></div>
        <span className="eyebrow">YOUR MUSIC. YOUR SPACE.</span>
        <h1>{mode === "signup" ? "Make some noise." : "Welcome back."}</h1>
        <p>{mode === "signup" ? "Create your free account, choose a username, and start sharing your sound." : "Sign in to get back to your Wav library."}</p>

        {!isSupabaseConfigured && (
          <div className="notice-box" role="alert">
            Account creation is not connected yet. Add your Supabase project URL and anon key to Vercel, then redeploy.
          </div>
        )}

        <form onSubmit={submit} className="form-stack">
          {mode === "signup" && (
            <>
              <label>Artist name
                <input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={60} autoComplete="nickname" placeholder="Your artist name (optional)" />
              </label>
              <label>Username
                <input
                  required
                  minLength={3}
                  maxLength={24}
                  pattern="[a-zA-Z0-9_]{3,24}"
                  value={username}
                  onChange={(event) => setUsername(event.target.value.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 24))}
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="your_artist_name"
                />
                <span className="muted-label">3–24 characters: letters, numbers, and underscores.</span>
              </label>
            </>
          )}
          <label>Email
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" />
          </label>
          <label>Password
            <input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="At least 6 characters" />
          </label>
          <button className="button-primary button-full" type="submit" disabled={busy}>
            {busy ? "Please wait..." : mode === "signup" ? "Create free account" : "Sign in"}
          </button>
        </form>

        {message && (
          <p className={messageTone === "error" ? "form-error" : "form-message"} role={messageTone === "error" ? "alert" : "status"} aria-live="polite">
            {message}
          </p>
        )}

        <div className="auth-switch">
          {mode === "signup" ? "Already have an account?" : "New to Wav?"}{" "}
          <button type="button" onClick={switchMode}>{mode === "signup" ? "Sign in" : "Create an account"}</button>
        </div>
      </div>
    </div>
  );
}
