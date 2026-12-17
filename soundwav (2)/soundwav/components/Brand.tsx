import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className={`brand ${compact ? "brand-compact" : ""}`} aria-label="Soundwav home">
      <span className="brand-mark" aria-hidden="true">
        <i /><i /><i /><i /><i /><i /><i />
      </span>
      {!compact && <span className="brand-word">sound<span>wav</span></span>}
    </Link>
  );
}
