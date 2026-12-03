import {
  Cake,
  DoorOpen,
  Gem,
  Gift,
  Sparkles,
  Star,
} from 'lucide-react';
import { BadgeIconKey, MeowMood } from '../types';

interface IconProps {
  className?: string;
}

export function SvgHeart({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

export function SvgStar({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2.4l2.86 5.8 6.4.93-4.63 4.51 1.09 6.38L12 17l-5.72 3.02 1.09-6.38L2.74 9.13l6.4-.93L12 2.4z" />
    </svg>
  );
}

export function SvgSparkle({ className = 'w-4 h-4' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 1.5L14.55 9.45L22.5 12L14.55 14.55L12 22.5L9.45 14.55L1.5 12L9.45 9.45L12 1.5Z" />
    </svg>
  );
}

export function SvgFacetedGem({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      shapeRendering="geometricPrecision"
      className={`${className} drop-shadow-[0_0_8px_rgba(255,224,138,0.55)]`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="facetedGemBody" x1="12%" y1="10%" x2="88%" y2="90%">
          <stop offset="0%" stopColor="#E0F7FF" />
          <stop offset="38%" stopColor="#7DD3FC" />
          <stop offset="72%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <linearGradient id="facetedGemGoldRim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7CC" />
          <stop offset="50%" stopColor="#FFE08A" />
          <stop offset="100%" stopColor="#E0A52E" />
        </linearGradient>
      </defs>

      {/* Outer diamond silhouette */}
      <polygon
        points="8.5,6.5 23.5,6.5 29,13.5 16,28 3,13.5"
        fill="url(#facetedGemBody)"
        stroke="url(#facetedGemGoldRim)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Top crown facet */}
      <polygon points="8.5,6.5 23.5,6.5 20.8,13.5 11.2,13.5" fill="#F0F9FF" opacity="0.72" />
      {/* Left crown facet */}
      <polygon points="8.5,6.5 11.2,13.5 3,13.5" fill="#BAE6FD" opacity="0.82" />
      {/* Right crown facet */}
      <polygon points="23.5,6.5 29,13.5 20.8,13.5" fill="#7DD3FC" opacity="0.68" />
      {/* Center pavilion facet */}
      <polygon points="11.2,13.5 20.8,13.5 16,28" fill="#38BDF8" opacity="0.55" />
      {/* Left lower pavilion */}
      <polygon points="3,13.5 11.2,13.5 16,28" fill="#7DD3FC" opacity="0.42" />
      {/* Right lower shadow pavilion */}
      <polygon points="20.8,13.5 29,13.5 16,28" fill="#0369A1" opacity="0.35" />
      {/* Internal facet edge lines */}
      <path
        d="M3 13.5H29M8.5 6.5L11.2 13.5L16 28L20.8 13.5L23.5 6.5"
        fill="none"
        stroke="#FFFFFF"
        strokeOpacity="0.48"
        strokeWidth="0.7"
        strokeLinejoin="round"
      />
      {/* Gentle twinkling sparkle glint at top-right */}
      <path
        d="M26 2.5L26.8 5.2L29.5 6L26.8 6.8L26 9.5L25.2 6.8L22.5 6L25.2 5.2Z"
        fill="#FFE08A"
        className="animate-gem-sparkle"
        style={{ transformOrigin: '26px 6px' }}
      />
    </svg>
  );
}

export function SvgButterfly({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 30"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="10.5" cy="10.5" rx="8.5" ry="7" fill="#F472B6" opacity="0.92" />
      <ellipse cx="25.5" cy="10.5" rx="8.5" ry="7" fill="#F472B6" opacity="0.92" />
      <ellipse cx="12" cy="20" rx="6" ry="5" fill="#FDE68A" opacity="0.9" />
      <ellipse cx="24" cy="20" rx="6" ry="5" fill="#FDE68A" opacity="0.9" />
      <rect x="17" y="7" width="2" height="16" rx="1" fill="#FFF7FA" />
      <path d="M17.5 7 Q15 3 12.5 3.8" stroke="#FFF7FA" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M18.5 7 Q21 3 23.5 3.8" stroke="#FFF7FA" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SvgBalloon({ className = 'w-4 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 30"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="12" cy="11" rx="8.5" ry="10" fill="currentColor" opacity="0.92" />
      <ellipse cx="9" cy="7.5" rx="2" ry="3.2" fill="#FFFFFF" opacity="0.45" transform="rotate(-18 9 7.5)" />
      <polygon points="10.5,21 13.5,21 12,23" fill="currentColor" />
      <path d="M12 23 Q10 26 12.5 29" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SvgCatPaw({ className = 'w-5 h-5' }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <ellipse cx="6" cy="9.5" rx="2.1" ry="2.7" transform="rotate(-18 6 9.5)" />
      <ellipse cx="10" cy="6.2" rx="2.1" ry="2.8" transform="rotate(-6 10 6.2)" />
      <ellipse cx="14.5" cy="6.2" rx="2.1" ry="2.8" transform="rotate(6 14.5 6.2)" />
      <ellipse cx="18.2" cy="9.5" rx="2.1" ry="2.7" transform="rotate(18 18.2 9.5)" />
      <path d="M12 11.2c-3.1 0-5.8 2.5-5.8 5.2 0 1.8 1.4 3.1 3.1 3.1 1 0 1.9-.4 2.7-.4.8 0 1.7.4 2.7.4 1.7 0 3.1-1.3 3.1-3.1 0-2.7-2.7-5.2-5.8-5.2z" />
    </svg>
  );
}

export function SvgCrescentMoon({ className = 'w-8 h-8' }: IconProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="crescentMoonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FEF3C7" />
          <stop offset="55%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
      </defs>
      <path
        d="M24.8 23.2A11.5 11.5 0 0 1 13.6 5.6a11.8 11.8 0 1 0 15.1 15.7 11.5 11.5 0 0 1-3.9 1.9Z"
        fill="url(#crescentMoonGrad)"
        stroke="#FEF9C3"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path d="M27 7.5L27.9 9.6L30 10.5L27.9 11.4L27 13.5L26.1 11.4L24 10.5L26.1 9.6Z" fill="#FEF3C7" />
    </svg>
  );
}

export function SvgMoonKitty({ className = 'w-9 h-9' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="moonKittyGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE08A" />
          <stop offset="100%" stopColor="#F5B942" />
        </linearGradient>
      </defs>
      <path
        d="M27.5 29.5A13.5 13.5 0 0 1 13 6.5a14 14 0 1 0 18.5 19.6 13.4 13.4 0 0 1-4 3.4Z"
        fill="url(#moonKittyGold)"
        opacity="0.9"
      />
      {/* Cute glowing kitty perched on moon */}
      <polygon points="18,17 19.5,11 23,14.5" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.1" strokeLinejoin="round" />
      <polygon points="31,17 29.5,11 26,14.5" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.1" strokeLinejoin="round" />
      <ellipse cx="24.5" cy="21" rx="8" ry="6.6" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.1" />
      <path d="M20.2 20.5 Q21.6 18.8 23 20.5" stroke="#4C1D95" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <path d="M26 20.5 Q27.4 18.8 28.8 20.5" stroke="#4C1D95" strokeWidth="1.3" fill="none" strokeLinecap="round" />
      <circle cx="19.5" cy="22.4" r="1.3" fill="#FDA4AF" opacity="0.75" />
      <circle cx="29.5" cy="22.4" r="1.3" fill="#FDA4AF" opacity="0.75" />
      <path d="M23 23.2 Q24.5 24.5 26 23.2" stroke="#6B21A8" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function SvgWaxEnvelope({ className = 'w-10 h-10' }: IconProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="9"
        width="32"
        height="22"
        rx="4"
        fill="#FFF5F8"
        fillOpacity="0.16"
        stroke="#FDE68A"
        strokeWidth="2"
      />
      <path
        d="M5.5 11.5L20 22.5L34.5 11.5"
        fill="none"
        stroke="#FDE68A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 27.2l-1-0.9C16.2 23.8 14.5 22.3 14.5 20.4a2.8 2.8 0 0 1 5.5-.8 2.8 2.8 0 0 1 5.5.8c0 1.9-1.7 3.4-4.5 5.9l-1 .9Z"
        fill="#FDE68A"
      />
    </svg>
  );
}

export function BadgeSvgIcon({
  icon,
  className = 'w-5 h-5',
}: {
  icon: BadgeIconKey;
  className?: string;
}) {
  switch (icon) {
    case 'door':
      return <DoorOpen className={`${className} text-amber-200`} aria-hidden="true" />;
    case 'gift':
      return <Gift className={`${className} text-pink-200`} aria-hidden="true" />;
    case 'butterfly':
      return <SvgButterfly className={className} />;
    case 'balloon':
      return <SvgBalloon className={`${className} text-pink-300`} />;
    case 'star':
      return <Star className={`${className} text-amber-200 fill-amber-200`} aria-hidden="true" />;
    case 'gem':
      return <Gem className={`${className} text-cyan-200`} aria-hidden="true" />;
    case 'cake':
      return <Cake className={`${className} text-rose-200`} aria-hidden="true" />;
    case 'paw':
      return <SvgCatPaw className={`${className} text-pink-200`} />;
    case 'moon':
      return <SvgCrescentMoon className={className} />;
    default:
      return <Sparkles className={`${className} text-amber-200`} aria-hidden="true" />;
  }
}

export function MoodFaceIcon({
  mood,
  className = 'w-4 h-4',
}: {
  mood: MeowMood;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      shapeRendering="geometricPrecision"
      className={className}
      aria-hidden="true"
    >
      {/* Tiny anime cat face silhouette */}
      <polygon points="4.5,10 6,4 10,7.5" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.2" strokeLinejoin="round" />
      <polygon points="19.5,10 18,4 14,7.5" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.2" strokeLinejoin="round" />
      <ellipse cx="12" cy="13.5" rx="7.8" ry="6.4" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.2" />

      {mood === 'happy' && (
        <>
          <circle cx="9.2" cy="12.8" r="1.15" fill="#2E1065" />
          <circle cx="14.8" cy="12.8" r="1.15" fill="#2E1065" />
          <path d="M9.6 15.6 Q12 17.5 14.4 15.6" stroke="#581C87" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </>
      )}

      {mood === 'excited' && (
        <>
          <path d="M9.2 11L9.8 12.3L11.1 12.8L9.8 13.3L9.2 14.6L8.6 13.3L7.3 12.8L8.6 12.3Z" fill="#D97706" />
          <path d="M14.8 11L15.4 12.3L16.7 12.8L15.4 13.3L14.8 14.6L14.2 13.3L12.9 12.8L14.2 12.3Z" fill="#D97706" />
          <path d="M9.8 15.5 Q12 17.8 14.2 15.5" stroke="#581C87" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        </>
      )}

      {mood === 'wink' && (
        <>
          <path d="M8 12.2L10.3 13L8 13.8" stroke="#2E1065" strokeWidth="1.25" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="14.8" cy="13" r="1.15" fill="#2E1065" />
          <path d="M9.8 15.6 Q12 17.3 14.2 15.6" stroke="#581C87" strokeWidth="1.25" fill="none" strokeLinecap="round" />
        </>
      )}

      {mood === 'sparkle' && (
        <>
          <path d="M12 8.2L13 11.4L16.2 12.4L13 13.4L12 16.6L11 13.4L7.8 12.4L11 11.4Z" fill="#0284C7" />
          <circle cx="7.4" cy="15.2" r="1" fill="#F59E0B" />
          <circle cx="16.6" cy="15.2" r="1" fill="#F59E0B" />
        </>
      )}

      {mood === 'cozy' && (
        <>
          <path d="M8 13.2 Q9.3 11.6 10.6 13.2" stroke="#2E1065" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <path d="M13.4 13.2 Q14.7 11.6 16 13.2" stroke="#2E1065" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          <circle cx="7.3" cy="14.9" r="1.2" fill="#FB7185" opacity="0.65" />
          <circle cx="16.7" cy="14.9" r="1.2" fill="#FB7185" opacity="0.65" />
          <path d="M10.2 15.7 Q12 17 13.8 15.7" stroke="#581C87" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
