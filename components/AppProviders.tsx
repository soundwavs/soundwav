"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { account } from "@/lib/appwrite";
import { getProfileById } from "@/lib/data";
import type { Profile, Track, WavUser } from "@/lib/types";

type AppContextType = {
  user: WavUser | null;
  profile: Profile | null;
  authLoading: boolean;
  refreshProfile: () => Promise<void>;
  signOutUser: () => Promise<void>;
  activeTrack: Track | null;
  recentTracks: Track[];
  playTrack: (track: Track) => void;
  clearTrack: () => void;
  pendingAudioFile: File | null;
  setPendingAudioFile: (file: File | null) => void;
};
const AppContext = createContext<AppContextType | null>(null);

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<WavUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTrack, setActiveTrack] = useState<Track | null>(null);
  const [recentTracks, setRecentTracks] = useState<Track[]>([]);
  const [pendingAudioFile, setPendingAudioFile] = useState<File | null>(null);

  const loadUser = async () => {
    if (!account) {
      setUser(null);
      setProfile(null);
      setAuthLoading(false);
      return;
    }
    try {
      const current = await account.get();
      setUser({ id: current.$id, email: current.email || null, displayName: current.name || null });
      setProfile(await getProfileById(current.$id));
    } catch {
      setUser(null);
      setProfile(null);
    } finally {
      setAuthLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (!user) return;
    setProfile(await getProfileById(user.id));
  };

  const signOutUser = async () => {
    if (account) await account.deleteSession({ sessionId: "current" });
    setUser(null);
    setProfile(null);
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
    let active = true;
    const sync = async () => { if (active) await loadUser(); };
    void sync();
    window.addEventListener("soundwav-auth-changed", sync);
    window.addEventListener("soundwav-profile-changed", sync);
    return () => {
      active = false;
      window.removeEventListener("soundwav-auth-changed", sync);
      window.removeEventListener("soundwav-profile-changed", sync);
    };
  }, []);

  const value = useMemo<AppContextType>(() => ({
    user, profile, authLoading, refreshProfile, signOutUser,
    activeTrack, recentTracks, pendingAudioFile, setPendingAudioFile,
    playTrack: (track) => {
      setActiveTrack(track);
      setRecentTracks((current) => {
        const next = [track, ...current.filter((item) => item.id !== track.id)].slice(0, 8);
        try { window.localStorage.setItem("soundwav-recent-tracks", JSON.stringify(next)); } catch { /* optional history */ }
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
