"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import PlayerBar from "@/components/PlayerBar";
import { AppProviders, useApp } from "@/components/AppProviders";

function isAudioFile(file: File) {
  return file.type.startsWith("audio/") || /\.(mp3|wav|flac|m4a|aac|ogg|oga|opus|webm)$/i.test(file.name);
}

function SiteFrame({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { setPendingAudioFile } = useApp();
  const [isDraggingAudio, setIsDraggingAudio] = useState(false);

  useEffect(() => {
    let dragDepth = 0;
    const hasFiles = (event: DragEvent) => Array.from(event.dataTransfer?.types ?? []).includes("Files");

    const handleDragEnter = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      dragDepth += 1;
      setIsDraggingAudio(true);
    };
    const handleDragOver = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    };
    const handleDragLeave = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) setIsDraggingAudio(false);
    };
    const handleDrop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      dragDepth = 0;
      setIsDraggingAudio(false);
      const droppedAudio = Array.from(event.dataTransfer?.files ?? []).find(isAudioFile);
      if (!droppedAudio) return;
      setPendingAudioFile(droppedAudio);
      router.push("/upload");
    };
    const resetDrag = () => {
      dragDepth = 0;
      setIsDraggingAudio(false);
    };

    window.addEventListener("dragenter", handleDragEnter);
    window.addEventListener("dragover", handleDragOver);
    window.addEventListener("dragleave", handleDragLeave);
    window.addEventListener("drop", handleDrop);
    window.addEventListener("dragend", resetDrag);
    return () => {
      window.removeEventListener("dragenter", handleDragEnter);
      window.removeEventListener("dragover", handleDragOver);
      window.removeEventListener("dragleave", handleDragLeave);
      window.removeEventListener("drop", handleDrop);
      window.removeEventListener("dragend", resetDrag);
    };
  }, [router, setPendingAudioFile]);

  return (
    <>
      <Navbar />
      <main className="site-main">{children}</main>
      <PlayerBar />
      {isDraggingAudio && (
        <div className="audio-drop-overlay" role="status" aria-live="polite">
          <div className="audio-drop-overlay-card">
            <span className="audio-drop-overlay-icon">♫</span>
            <strong>Drop your track to upload</strong>
            <span>MP3, WAV, FLAC, M4A, OGG, and more</span>
          </div>
        </div>
      )}
    </>
  );
}

export default function Shell({ children }: { children: React.ReactNode }) {
  return <AppProviders><SiteFrame>{children}</SiteFrame></AppProviders>;
}
