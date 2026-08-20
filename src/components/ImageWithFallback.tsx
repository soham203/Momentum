import { useState } from "react";

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
}

export function ImageWithFallback({ src, alt, className = "" }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-[repeating-linear-gradient(135deg,var(--color-hairline)_0px,var(--color-hairline)_1px,transparent_1px,transparent_12px)] bg-accent-soft/30 ${className}`}
      >
        <span className="px-6 text-center font-serif text-sm text-ink-soft">Momentum</span>
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}
