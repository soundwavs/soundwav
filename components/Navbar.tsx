"use client";

import Link from "next/link";
import { useState } from "react";
import { Search, Upload, UserRound, LogOut, Menu, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { Brand } from "@/components/Brand";
import { useApp } from "@/components/AppProviders";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const { user, profile } = useApp();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const username = profile?.username;

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(query.trim() ? `/?q=${encodeURIComponent(query.trim())}` : "/");
    setMobileOpen(false);
  };

  const signOut = async () => {
    await supabase?.auth.signOut();
    router.push("/");
  };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Brand />
        <nav className={`main-nav ${mobileOpen ? "mobile-open" : ""}`}>
          <Link href="/" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link href="/feed" onClick={() => setMobileOpen(false)}>Feed</Link>
          <Link href="/library" onClick={() => setMobileOpen(false)}>Library</Link>
        </nav>
        <form className="search-form" onSubmit={submitSearch}>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tracks & artists..." aria-label="Search tracks and artists" />
          <button type="submit" aria-label="Search"><Search size={18} /></button>
        </form>
        <div className="top-actions">
          <Link href="/upload" className="upload-link"><Upload size={16} /> Upload</Link>
          {user ? (
            <div className="account-menu">
              <Link href={username ? `/${username}` : "/settings"} className="account-avatar">
                {profile?.avatar_url ? <img src={profile.avatar_url} alt="" /> : <UserRound size={18} />}
              </Link>
              <button className="text-icon-button" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button>
            </div>
          ) : <Link className="sign-in-link" href="/login">Sign in</Link>}
        </div>
        <button className="mobile-menu-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X /> : <Menu />}</button>
      </div>
    </header>
  );
}
