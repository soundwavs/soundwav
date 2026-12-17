import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="Wav home">
      <img
        src="/wav-brand.svg"
        alt="Soundwav"
        width={300}
        height={70}
        decoding="async"
        style={{ display: "block", width: compact ? 142 : 176, height: "auto", objectFit: "contain" }}
      />
    </Link>
  );
}
