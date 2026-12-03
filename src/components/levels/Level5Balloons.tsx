import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { BALLOON_COMPLIMENTS, BIRTHDAY_PERSON } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';
import { toBanglaNumber } from '../../utils/formatBangla';

interface Level5BalloonsProps {
  onUnlockBadge: (id: string) => void;
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

interface BalloonItem {
  id: number;
  x: number;
  y: number;
  colorTop: string;
  colorBottom: string;
  speed: number;
  swayOffset: number;
  scale: number;
}

const BALLOON_COLORS = [
  ['#FBCFE8', '#EC4899'],
  ['#DDD6FE', '#8B5CF6'],
  ['#FDE68A', '#F59E0B'],
  ['#A5F3FC', '#06B6D4'],
  ['#FECDD3', '#F43F5E'],
  ['#A7F3D0', '#10B981'],
];

const TARGET_POPS = 10;

function makeBalloon(id: number, startY?: number): BalloonItem {
  const palette = BALLOON_COLORS[id % BALLOON_COLORS.length];
  return {
    id,
    x: 10 + Math.random() * 80,
    y: startY ?? 95 + Math.random() * 20,
    colorTop: palette[0],
    colorBottom: palette[1],
    speed: 0.45 + Math.random() * 0.45,
    swayOffset: Math.random() * Math.PI * 2,
    scale: 0.9 + Math.random() * 0.25,
  };
}

export function Level5Balloons({
  onUnlockBadge,
  onMeowSpeak,
  onNext,
}: Level5BalloonsProps) {
  const [balloons, setBalloons] = useState<BalloonItem[]>(() =>
    Array.from({ length: 8 }, (_, i) => makeBalloon(i + 1, 20 + i * 10))
  );
  const [poppedCount, setPoppedCount] = useState(0);
  const [compliment, setCompliment] = useState<string | null>(null);
  const [nextId, setNextId] = useState(9);

  useEffect(() => {
    let tick = 0;
    const interval = window.setInterval(() => {
      tick += 0.08;
      setBalloons((prev) =>
        prev.map((b) => {
          const nextY = b.y - b.speed;
          const nextX = Math.max(8, Math.min(92, b.x + Math.sin(tick + b.swayOffset) * 0.25));
          if (nextY < -14) {
            return { ...b, y: 108, x: 10 + Math.random() * 80 };
          }
          return { ...b, y: nextY, x: nextX };
        })
      );
    }, 36);
    return () => window.clearInterval(interval);
  }, []);

  const handlePop = (balloon: BalloonItem) => {
    audioEngine.playPop();
    const nextPopped = poppedCount + 1;
    setPoppedCount(nextPopped);
    const line = BALLOON_COMPLIMENTS[(nextPopped - 1) % BALLOON_COMPLIMENTS.length];
    setCompliment(line);

    const newId = nextId;
    setNextId((n) => n + 1);
    setBalloons((prev) => prev.map((b) => (b.id === balloon.id ? makeBalloon(newId, 106) : b)));

    if (nextPopped === TARGET_POPS) {
      audioEngine.playFanfare();
      onUnlockBadge('balloon_dreamer');
      onMeowSpeak(
        `পপ, পপ, হুররে! ওই balloon-গুলোর প্রতিটা সুন্দর কথাই তোমার জন্য সত্যি, ${BIRTHDAY_PERSON.shortName}!`
      );
    }
  };

  const completed = poppedCount >= TARGET_POPS;

  return (
    <section className="w-full h-full max-w-5xl mx-auto flex flex-col min-h-0 px-1 sm:px-4">
      <div className="shrink-0 text-center mb-1.5 sm:mb-3">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1">
          Level 5 · Balloon Sky
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
          Pop the Compliment Balloons
        </h2>
        <p lang="bn" className="font-bangla text-[11px] sm:text-base text-purple-200/85 mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-none">
          আকাশে ভেসে থাকা প্রতিটা রঙিন balloon-এ তোমার ১৭তম জন্মদিনের জন্য সুন্দর একটা কথা লুকানো আছে।
        </p>
        <div className="mt-1 sm:mt-2 text-xs sm:text-sm font-semibold text-amber-200 tabular-nums">
          Popped: {poppedCount} / {TARGET_POPS}
        </div>
      </div>

      {/* Compliment Toast Card */}
      <AnimatePresence mode="wait">
        {compliment && (
          <motion.div
            key={compliment + poppedCount}
            initial={{ opacity: 0, scale: 0.9, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="shrink-0 mb-1.5 sm:mb-3 w-full max-w-md mx-auto rounded-2xl glass-panel px-4 py-1.5 sm:px-5 sm:py-3 text-center"
          >
            <p lang="bn" className="font-bangla text-sm sm:text-xl font-bold text-amber-100 leading-snug">
              {compliment}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Balloon Sky Playfield */}
      <div className="relative flex-1 min-h-[9.5rem] w-full rounded-3xl glass-panel overflow-hidden">
        {balloons.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => handlePop(b)}
            aria-label="Pop floating birthday balloon"
            className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center touch-manipulation cursor-pointer transition-transform hover:scale-110 active:scale-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 rounded-full p-1"
            style={{
              left: `${b.x}%`,
              top: `${b.y}%`,
              transform: `translate3d(-50%, -50%, 0) scale(${b.scale})`,
            }}
          >
            <svg viewBox="0 0 58 84" shapeRendering="geometricPrecision" className="w-[3rem] h-[4.4rem] sm:w-[3.625rem] sm:h-[5.25rem] drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]">
              <defs>
                <radialGradient id={`bal-${b.id}`} cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor={b.colorTop} />
                  <stop offset="100%" stopColor={b.colorBottom} />
                </radialGradient>
              </defs>
              <ellipse cx="29" cy="28" rx="22" ry="26" fill={`url(#bal-${b.id})`} />
              <ellipse cx="21" cy="18" rx="4.5" ry="7" fill="rgba(255,255,255,0.45)" transform="rotate(-18 21 18)" />
              <polygon points="26,54 32,54 29,58" fill={b.colorBottom} />
              <path d="M29 58 Q25 68 31 76 Q27 81 29 84" stroke="rgba(255,255,255,0.65)" strokeWidth="1.5" fill="none" />
            </svg>
          </button>
        ))}
      </div>

      <div className="shrink-0 pt-2 sm:pt-4 text-center">
        {completed ? (
          <motion.button
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            type="button"
            onClick={() => {
              audioEngine.playChime();
              onNext();
            }}
            className="min-h-[44px] touch-manipulation inline-flex items-center gap-2 px-6 py-2.5 sm:px-8 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-105 shadow-xl transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Continue to Starlight Sky</span>
            <Star className="w-4 h-4 fill-current" />
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <p lang="bn" className="font-bangla text-[11px] sm:text-xs text-purple-200/80">
            আরও {toBanglaNumber(TARGET_POPS - poppedCount)}টা balloon ফাটাও, তাহলেই পরের ধাপে যাবে!
          </p>
        )}
      </div>
    </section>
  );
}
