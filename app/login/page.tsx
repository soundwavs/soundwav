"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Headphones } from "lucide-react";
import { account, ID, isAppwriteConfigured } from "@/lib/appwrite";
import { createProfile, getProfileByUsername } from "@/lib/data";

const USERNAME_PATTERN = /^[a-z0-9_]{3,24}$/;

function friendlyError(error: unknown) {
  const issue = error as { code?: number; message?: string };
  if (issue.code === 409) return "That email or username is already taken. Try signing in or choose another username.";
  if (issue.code === 400) return issue.message || "Check your details and try again.";
  if (issue.code === 429) return "Too many attempts. Wait a moment and try again.";
  if (String(issue.message || "").toLowerCase().includes("network")) return "Connection problem. Check your internet and try again.";
  return issue.message || "Could not create your Wav account. Please try again.";
}

export default function LoginPage() {
  const [mode, setMode] = useState<"signup" | "signin">("signup");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    if (!account || !isAppwriteConfigured) {
      setMessage("The Wav owner needs to finish the one-time Appwrite connection. Visitors do not need an Appwrite or Vercel account.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const safeUsername = username.trim().toLowerCase();
    if (mode === "signup" && !USERNAME_PATTERN.test(safeUsername)) {
      setMessage("Use a username with 3–24 letters, numbers, or underscores.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "signup") {
        const existing = await getProfileByUsername(safeUsername);
        if (existing) throw new Error("That username is already taken. Choose another one.");

        const created = await account.create({
          userId: ID.unique(),
          email: normalizedEmail,
          password,
          name: safeUsername,
        });
        await account.createEmailPasswordSession({ email: normalizedEmail, password });

        try {
          await createProfile(created.$id, safeUsername);
        } catch (profileError) {
          const issue = profileError as { code?: number; message?: string };
          if (issue.code === 409) {
            throw new Error("That username was just claimed by someone else. Sign in and choose a different username in your profile settings.");
          }
          throw new Error("Your login was created but your artist page could not be saved. Ask the site owner to check Appwrite Table permissions.");
        }
      } else {
        await account.createEmailPasswordSession({ email: normalizedEmail, password });
      }

      window.dispatchEvent(new Event("soundwav-auth-changed"));
      router.replace("/");
      router.refresh();
    } catch (error) {
      setMessage(friendlyError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <Link href="/" className="back-link"><ArrowLeft size={15} /> Back to Wav</Link>
      <div className="auth-card">
        <div className="auth-mark"><Headphones size={25} /></div>
        <span className="eyebrow">YOUR MUSIC. YOUR SPACE.</span>
        <h1>{mode === "signup" ? "Join Wav." : "Welcome back."}</h1>
        <p>{mode === "signup" ? "Create your free artist account in less than a minute." : "Sign in and get back to your music."}</p>
        {!isAppwriteConfigured && (
          <div className="notice-box" role="alert">
            Wav is being connected to its new account service. The site owner will finish this one-time step; visitors will never need Vercel or Appwrite accounts.
          </div>
        )}
        <form onSubmit={submit} className="form-stack">
          {mode === "signup" && (
            <label>Username
              <input required minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]{3,24}" value={username}
                onChange={(event) => setUsername(event.target.value.replace(/[^a-zA-Z0-9_]/g, "").slice(0, 24))}
                autoComplete="username" autoCapitalize="none" spellCheck={false} placeholder="choose_a_username" />
            </label>
          )}
          <label>Email
            <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="you@example.com" />
          </label>
          <label>Password
            <input type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)}
              autoComplete={mode === "signup" ? "new-password" : "current-password"} placeholder="At least 8 characters" />
          </label>
          <button className="button-primary button-full" type="submit" disabled={busy || !isAppwriteConfigured}>
            {busy ? "Please wait..." : mode === "signup" ? "Create free account" : "Sign in"}
          </button>
        </form>
        {message && <p className="form-error" role="alert" aria-live="polite">{message}</p>}
        <div className="auth-switch">
          {mode === "signup" ? "Already on Wav?" : "New to Wav?"}{" "}
          <button type="button" onClick={() => { setMode(mode === "signup" ? "signin" : "signup"); setMessage(""); }}>
            {mode === "signup" ? "Sign in" : "Create an account"}
          </button>
        </div>
      </div>
    </div>
  );
}
