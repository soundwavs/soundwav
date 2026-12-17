"use client";

import Navbar from "@/components/Navbar";
import PlayerBar from "@/components/PlayerBar";
import { AppProviders } from "@/components/AppProviders";

export default function Shell({ children }: { children: React.ReactNode }) {
  return <AppProviders><Navbar /><main className="site-main">{children}</main><PlayerBar /></AppProviders>;
}
