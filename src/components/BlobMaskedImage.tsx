export type BlobAccent = "yellow" | "cyan" | "mint" | "orange" | "pink";

interface BlobMaskedImageProps {
  src: string;
  alt: string;
  variant?: 0 | 1 | 2 | 3;
  accent?: BlobAccent;
  stripeColor?: BlobAccent;
  bubbleText?: string;
  bubbleShadow?: BlobAccent;
  aspect?: "4/3" | "1/1";
  className?: string;
}

const ACCENT_VAR: Record<BlobAccent, string> = {
  yellow: "var(--yellow)",
  cyan: "var(--cyan)",
  mint: "var(--mint)",
  orange: "var(--orange)",
  pink: "var(--pink)",
};

export function BlobMaskedImage({
  src,
  alt,
  bubbleText,
  bubbleShadow = "yellow",
  aspect = "4/3",
  className = "",
}: BlobMaskedImageProps) {
  const badgeBg = ACCENT_VAR[bubbleShadow];

  return (
    <div
      className={`blob-mask-wrap ${className}`.trim()}
      style={{ aspectRatio: aspect === "1/1" ? "1 / 1" : "4 / 3" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img decoding="async" src={src} alt={alt} className="blob-flat-img" />
      {bubbleText && (
        <span
          className="blob-flat-badge"
          style={{
            background: badgeBg,
            color: "#FFFFFF",
          }}
        >
          {bubbleText}
        </span>
      )}
    </div>
  );
}
