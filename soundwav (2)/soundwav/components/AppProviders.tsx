"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Profile, Track } from "@/lib/types";

type AppContextType = {
  user: User | null;
  profile: Profile | null;
  authLoading: boolean;
  refreshProfile: () => Promise<void>;
  activeTrack: Track | null;
  recentTracks: Track[];
  playTrack: (track: Track) => void;
  clearTrack: () => void;
  pendingAudioFile: File | null;
  setPendingAudioFile: (file: File | null) => void;
};

const AppContext = createContext<AppContextType | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);
  const [recentTracks, setRecentTracks] = useState<Track[]>([]);
  const [pendingAudioFile, setPendingAudioFile] = useState<File | null>(null);

  const refreshProfile = async () => {
    if (!supabase || !user) return;
    const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
    setProfile((data as Profile | null) ?? null);
  };

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("soundwav-recent-tracks");
      if (saved) setRecentTracks(JSON.parse(saved) as Track[]);
    } catch {
      window.localStorage.removeItem("soundwav-recent-tracks");
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session?.user) setProfile(null);
      setAuthLoading(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!supabase || !user) { setProfile(null); return; }
      const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
      if (!cancelled) setProfile((data as Profile | null) ?? null);
    };
    load();
    return () => { cancelled = true; };
  }, [user]);

  const value = useMemo<AppContextType>(() => ({
    user, profile, authLoading, refreshProfile,
    activeTrack, recentTracks, pendingAudioFile, setPendingAudioFile,
    playTrack: (track) => {
      setActiveTrack(track);
      setRecentTracks((current) => {
        const next = [track, ...current.filter((item) => item.id !== track.id)].slice(0, 8);
        try { window.localStorage.setItem("soundwav-recent-tracks", JSON.stringify(next)); } catch { /* storage may be disabled */ }
        return next;
      });
    },
    clearTrack: () => setActiveTrack(null),
  }), [user, profile, authLoading, activeTrack, recentTracks, pendingAudioFile]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProviders");
  return context;
}
