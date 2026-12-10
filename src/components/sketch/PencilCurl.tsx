import { useId } from "react";

const GRAPHITE = "#3a3530";

/**
 * A page corner lifted and folded back, drawn in pencil like the rest of the
 * book: the sheet underneath is shaded with hatching, and the folded flap has
 * a wobbly two-pass outline. Drawn for the lower-right corner; `flip` mirrors it
 * for the lower-left. Fills its box, so CSS can grow it.
 */
export function PencilCurl({ flip = false, className }: { flip?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  // The fold runs from (0,40) to (40,0); the flap curls back toward the top-left.
  const flap = "M0.5 39.5 C12 27 26 13 39.5 0.5 C30 3.5 16 5 7.5 7.5 C5 15 3 27 0.5 39.5 Z";
  const flap2 = "M1.4 38.2 C12.6 26.4 25.8 13.6 38.4 1.6 C29 4.4 16.6 6 8.4 8.2 C6 15.6 3.8 26.6 1.4 38.2";
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
      overflow="visible"
    >
      <defs>
        <filter id={`curl-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="2" seed="11" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="1.6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <clipPath id={`under-${id}`}>
          <path d="M40 0 L40 40 L0 40 Z" />
        </clipPath>
      </defs>
      <g filter={`url(#curl-${id})`}>
        {/* The page underneath, in the shadow of the lifted corner. */}
        <path d="M40 0 L40 40 L0 40 Z" fill="#ebe4d4" />
        <g clipPath={`url(#under-${id})`} stroke={GRAPHITE} strokeWidth="0.7" opacity="0.32" vectorEffect="non-scaling-stroke" strokeLinecap="round">
          {[6, 12, 18, 24, 30, 36, 42, 48].map((d) => (
            <path key={d} d={`M${d + 4} 40.5 L${d + 22} 22.5`} />
          ))}
        </g>
        {/* The folded flap: the back of this page. */}
        <path d={flap} fill="#f6f2e9" />
        {/* A little hatching where the flap rolls over. */}
        <g stroke={GRAPHITE} strokeWidth="0.6" opacity="0.28" vectorEffect="non-scaling-stroke" strokeLinecap="round">
          <path d="M6 33 L10 31.6" />
          <path d="M11 27.6 L15.4 26" />
          <path d="M16.4 22.2 L21 20.4" />
          <path d="M21.8 16.8 L26.4 15" />
          <path d="M27.4 11.4 L31.6 9.8" />
        </g>
        <path d={flap} fill="none" stroke={GRAPHITE} strokeWidth="1.3" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        <path d={flap2} fill="none" stroke={GRAPHITE} strokeWidth="0.7" opacity="0.4" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
