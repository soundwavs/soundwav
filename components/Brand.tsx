import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="Soundwav home">
      <img
        src="/wav-logo.webp"
        alt="Wav logo"
        width={300}
        height={71}
        style={{ display: "block", width: compact ? 142 : 176, height: "auto", objectFit: "contain" }}
      />
    </Link>
  );
}
