import { LevelId, MeowMood } from '../types';

interface FloatingDecorationsProps {
  level: LevelId;
  mood?: MeowMood;
}

interface MoodAuroraTheme {
  topPrimary: string;
  topSecondary: string;
  bottomPrimary: string;
  bottomSecondary: string;
  starColor: string;
  heartColors: [string, string, string];
  auroraOpacity: number;
}

const MOOD_AURORA_THEMES: Record<MeowMood, MoodAuroraTheme> = {
  happy: {
    topPrimary: 'rgba(244, 114, 182, 0.22)',
    topSecondary: 'rgba(167, 139, 250, 0.10)',
    bottomPrimary: 'rgba(192, 132, 252, 0.22)',
    bottomSecondary: 'rgba(251, 191, 36, 0.10)',
    starColor: '#FDE68A',
    heartColors: ['#F9A8D4', '#FDA4AF', '#DDD6FE'],
    auroraOpacity: 1,
  },
  excited: {
    topPrimary: 'rgba(251, 191, 36, 0.26)',
    topSecondary: 'rgba(244, 114, 182, 0.14)',
    bottomPrimary: 'rgba(244, 114, 182, 0.26)',
    bottomSecondary: 'rgba(251, 113, 133, 0.12)',
    starColor: '#FBBF24',
    heartColors: ['#FDE68A', '#F472B6', '#FB7185'],
    auroraOpacity: 1,
  },
  wink: {
    topPrimary: 'rgba(232, 121, 249, 0.24)',
    topSecondary: 'rgba(103, 232, 249, 0.10)',
    bottomPrimary: 'rgba(168, 85, 247, 0.24)',
    bottomSecondary: 'rgba(244, 114, 182, 0.12)',
    starColor: '#F0ABFC',
    heartColors: ['#E879F9', '#67E8F9', '#F472B6'],
    auroraOpacity: 1,
  },
  sparkle: {
    topPrimary: 'rgba(103, 232, 249, 0.24)',
    topSecondary: 'rgba(196, 181, 253, 0.12)',
    bottomPrimary: 'rgba(167, 139, 250, 0.24)',
    bottomSecondary: 'rgba(165, 243, 252, 0.14)',
    starColor: '#A5F3FC',
    heartColors: ['#A5F3FC', '#DDD6FE', '#FDE68A'],
    auroraOpacity: 1,
  },
  cozy: {
    topPrimary: 'rgba(253, 164, 175, 0.20)',
    topSecondary: 'rgba(254, 205, 211, 0.08)',
    bottomPrimary: 'rgba(221, 214, 254, 0.18)',
    bottomSecondary: 'rgba(253, 230, 138, 0.09)',
    starColor: '#FECDD3',
    heartColors: ['#FECDD3', '#FBCFE8', '#FDE68A'],
    auroraOpacity: 0.85,
  },
};

const DECOR_STARS = [
  { top: '12%', left: '8%', delay: '0s', size: 14 },
  { top: '20%', left: '88%', delay: '0.8s', size: 16 },
  { top: '38%', left: '6%', delay: '1.5s', size: 11 },
  { top: '65%', left: '92%', delay: '0.4s', size: 15 },
  { top: '80%', left: '15%', delay: '1.2s', size: 12 },
  { top: '16%', left: '54%', delay: '1.9s', size: 10 },
];

const DECOR_HEARTS = [
  { top: '26%', left: '92%', delay: '0.3s' },
  { top: '54%', left: '5%', delay: '1.4s' },
  { top: '76%', left: '86%', delay: '0.9s' },
];

export function FloatingDecorations({ level, mood = 'happy' }: FloatingDecorationsProps) {
  const showButterflies = level === 1 || level === 11;
  const showBalloons = level === 1 || level === 11;
  const theme = MOOD_AURORA_THEMES[mood];

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      {/* Aurora soft ribbons - viewport-scaled blurred layers with smooth 1s color transitions */}
      <div
        className="animate-aurora absolute -top-[16vh] -left-[12vw] h-[48vh] w-[52vw] min-h-[20rem] min-w-[24rem] transition-opacity duration-1000"
        style={{ opacity: theme.auroraOpacity }}
      >
        <div
          className="absolute inset-0 rounded-full transition-colors duration-1000 ease-in-out"
          style={{
            backgroundColor: theme.topPrimary,
            filter: 'blur(clamp(75px, 7vw, 175px))',
          }}
        />
        <div
          className="absolute top-[12%] left-[18%] h-[72%] w-[70%] rounded-full transition-colors duration-1000 ease-in-out"
          style={{
            backgroundColor: theme.topSecondary,
            filter: 'blur(clamp(65px, 6vw, 155px))',
          }}
        />
      </div>

      <div
        className="animate-aurora absolute -bottom-[16vh] -right-[12vw] h-[52vh] w-[54vw] min-h-[22rem] min-w-[26rem] transition-opacity duration-1000"
        style={{ animationDelay: '3s', opacity: theme.auroraOpacity }}
      >
        <div
          className="absolute inset-0 rounded-full transition-colors duration-1000 ease-in-out"
          style={{
            backgroundColor: theme.bottomPrimary,
            filter: 'blur(clamp(80px, 7.5vw, 180px))',
          }}
        />
        <div
          className="absolute bottom-[12%] right-[16%] h-[70%] w-[68%] rounded-full transition-colors duration-1000 ease-in-out"
          style={{
            backgroundColor: theme.bottomSecondary,
            filter: 'blur(clamp(70px, 6.5vw, 165px))',
          }}
        />
      </div>

      {/* Twinkling stars */}
      {DECOR_STARS.map((s, idx) => (
        <svg
          key={`star-${idx}`}
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="animate-twinkle absolute opacity-80 transition-colors duration-1000"
          style={{
            top: s.top,
            left: s.left,
            width: `${s.size / 16}rem`,
            height: `${s.size / 16}rem`,
            animationDelay: s.delay,
            color: theme.starColor,
          }}
        >
          <path
            fill="currentColor"
            d="M12 2L14.3 9.2L21.5 11.5L14.3 13.8L12 21L9.7 13.8L2.5 11.5L9.7 9.2L12 2Z"
          />
        </svg>
      ))}

      {/* Soft floating hearts */}
      {DECOR_HEARTS.map((h, idx) => (
        <svg
          key={`heart-${idx}`}
          viewBox="0 0 24 24"
          shapeRendering="geometricPrecision"
          className="animate-float-gentle absolute opacity-45 transition-colors duration-1000 w-[1.125rem] h-[1.125rem]"
          style={{
            top: h.top,
            left: h.left,
            animationDelay: h.delay,
            color: theme.heartColors[idx % theme.heartColors.length],
          }}
        >
          <path
            fill="currentColor"
            d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          />
        </svg>
      ))}

      {/* Ambient decorative butterflies on Welcome and Finale */}
      {showButterflies && (
        <>
          <div className="animate-float-slow absolute top-[18%] left-[12%] opacity-65">
            <svg viewBox="0 0 40 34" shapeRendering="geometricPrecision" className="animate-wing w-9 h-[1.875rem]">
              <ellipse cx="12" cy="12" rx="10" ry="9" fill="#F472B6" opacity="0.85" />
              <ellipse cx="28" cy="12" rx="10" ry="9" fill="#F9A8D4" opacity="0.85" />
              <ellipse cx="14" cy="23" rx="7" ry="6" fill="#C084FC" opacity="0.8" />
              <ellipse cx="26" cy="23" rx="7" ry="6" fill="#DDD6FE" opacity="0.8" />
              <rect x="19" y="8" width="2" height="18" rx="1" fill="#FFF" />
            </svg>
          </div>
          <div
            className="animate-float-gentle absolute top-[28%] right-[11%] opacity-65"
            style={{ animationDelay: '1.6s' }}
          >
            <svg viewBox="0 0 40 34" shapeRendering="geometricPrecision" className="animate-wing w-[2.125rem] h-7">
              <ellipse cx="12" cy="12" rx="10" ry="9" fill="#A78BFA" opacity="0.85" />
              <ellipse cx="28" cy="12" rx="10" ry="9" fill="#FDE68A" opacity="0.85" />
              <ellipse cx="14" cy="23" rx="7" ry="6" fill="#F472B6" opacity="0.8" />
              <ellipse cx="26" cy="23" rx="7" ry="6" fill="#FBCFE8" opacity="0.8" />
              <rect x="19" y="8" width="2" height="18" rx="1" fill="#FFF" />
            </svg>
          </div>
        </>
      )}

      {/* Ambient translucent balloons on Welcome & Finale */}
      {showBalloons && (
        <>
          <div
            className="animate-float-slow hidden sm:block absolute bottom-[18%] right-[6%] opacity-40"
            style={{ animationDelay: '0.6s' }}
          >
            <svg viewBox="0 0 46 72" shapeRendering="geometricPrecision" className="w-[2.875rem] h-[4.5rem]">
              <defs>
                <radialGradient id="b1" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#FBCFE8" />
                  <stop offset="100%" stopColor="#EC4899" />
                </radialGradient>
              </defs>
              <ellipse cx="23" cy="24" rx="18" ry="22" fill="url(#b1)" />
              <path d="M23 46 Q20 56 24 68" stroke="rgba(255,255,255,0.5)" strokeWidth="1.4" fill="none" />
            </svg>
          </div>
          <div
            className="animate-float-gentle hidden sm:block absolute top-[52%] left-[4%] opacity-35"
            style={{ animationDelay: '2.1s' }}
          >
            <svg viewBox="0 0 46 72" shapeRendering="geometricPrecision" className="w-[2.625rem] h-[4.25rem]">
              <defs>
                <radialGradient id="b2" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#EDE9FE" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </radialGradient>
              </defs>
              <ellipse cx="23" cy="24" rx="17" ry="21" fill="url(#b2)" />
              <path d="M23 45 Q26 56 22 66" stroke="rgba(255,255,255,0.5)" strokeWidth="1.4" fill="none" />
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
