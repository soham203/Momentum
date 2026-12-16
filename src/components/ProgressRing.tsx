import type { ReactNode } from "react";

interface ProgressRingProps {
  value: number; // 0-100
  size: number;
  stroke: number;
  children: ReactNode;
}

export function ProgressRing({ value, size, stroke, children }: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const circle = { cx: size / 2, cy: size / 2, r: radius, fill: "none", strokeWidth: stroke };

  return (
    <div className="relative flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="absolute -rotate-90" aria-hidden="true">
        <circle {...circle} stroke="var(--color-hairline)" />
        <circle
          {...circle}
          stroke="var(--color-good)"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - value / 100)}
          // A round cap would draw a dot at 0%.
          strokeLinecap={value > 0 ? "round" : "butt"}
          className="transition-all duration-700 ease-out"
        />
      </svg>
      {children}
    </div>
  );
}
