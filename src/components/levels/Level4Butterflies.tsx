import { MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BIRTHDAY_PERSON, BUTTERFLY_MESSAGES } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';
import { toBanglaNumber } from '../../utils/formatBangla';
import { SvgBalloon, SvgButterfly } from '../VectorIcons';

interface Level4ButterfliesProps {
  onUnlockBadge: (id: string) => void;
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

interface ActiveButterfly {
  id: number;
  x: number;
  y: number;
  wingA: string;
  wingB: string;
  scale: number;
  duration: number;
}

interface ArenaRocket {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  targetX: number;
  targetY: number;
  framesLeft: number;
  color: string;
}

interface ArenaSpark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  size: number;
  isTrail?: boolean;
}

const BUTTERFLY_PALETTES = [
  ['#F472B6', '#FDE68A'],
  ['#C084FC', '#F9A8D4'],
  ['#67E8F9', '#A78BFA'],
  ['#FB7185', '#FBCFE8'],
  ['#FBBF24', '#F472B6'],
];

// Pink, purple, gold, and cyan firework palette
const FIREWORK_COLORS = [
  '#F472B6', // pink
  '#F9A8D4', // soft pink
  '#C084FC', // purple
  '#A78BFA', // lavender purple
  '#FDE68A', // gold
  '#FBBF24', // warm gold
  '#67E8F9', // cyan
  '#22D3EE', // bright cyan
];

const TARGET_CATCHES = 8;

function createButterfly(id: number): ActiveButterfly {
  const palette = BUTTERFLY_PALETTES[id % BUTTERFLY_PALETTES.length];
  return {
    id,
    x: 10 + Math.random() * 78,
    y: 14 + Math.random() * 68,
    wingA: palette[0],
    wingB: palette[1],
    scale: 0.9 + Math.random() * 0.35,
    duration: 2.2 + Math.random() * 1.4,
  };
}

export function Level4Butterflies({
  onUnlockBadge,
  onMeowSpeak,
  onNext,
}: Level4ButterfliesProps) {
  const [butterflies, setButterflies] = useState<ActiveButterfly[]>(() =>
    Array.from({ length: 5 }, (_, i) => createButterfly(i + 1))
  );
  const [score, setScore] = useState(0);
  const [latestMessage, setLatestMessage] = useState<string | null>(null);

  const nextIdRef = useRef(6);
  const scoreRef = useRef(0);
  const caughtIdsRef = useRef<Set<number>>(new Set());

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rocketsRef = useRef<ArenaRocket[]>([]);
  const sparksRef = useRef<ArenaSpark[]>([]);
  const rafIdRef = useRef<number | null>(null);

  // Sync canvas dimensions cleanly with arena size (DPR-capped at 3 for crisp Retina/4K mobile & desktop)
  const syncCanvasSize = useCallback(() => {
    const arena = arenaRef.current;
    const canvas = canvasRef.current;
    if (!arena || !canvas) return;
    const rect = arena.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
  }, []);

  useEffect(() => {
    syncCanvasSize();
    let orientationTimer: number | null = null;
    const handleOrientation = () => {
      syncCanvasSize();
      if (orientationTimer !== null) window.clearTimeout(orientationTimer);
      orientationTimer = window.setTimeout(syncCanvasSize, 120);
    };

    window.addEventListener('resize', syncCanvasSize);
    window.addEventListener('orientationchange', handleOrientation);

    const observer =
      typeof ResizeObserver !== 'undefined' && arenaRef.current
        ? new ResizeObserver(() => syncCanvasSize())
        : null;
    if (observer && arenaRef.current) {
      observer.observe(arenaRef.current);
    }

    return () => {
      if (orientationTimer !== null) window.clearTimeout(orientationTimer);
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('orientationchange', handleOrientation);
      observer?.disconnect();
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [syncCanvasSize]);

  const spawnBurstAt = useCallback((cx: number, cy: number) => {
    const count = 24 + Math.floor(Math.random() * 6); // 24-29 sparkling particles
    // Soft pool cap so rapid multi-taps stay lag-free
    if (sparksRef.current.length > 340) {
      sparksRef.current.splice(0, sparksRef.current.length - 280);
    }

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.28;
      const speed = 1.8 + Math.random() * 3.4;
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      sparksRef.current.push({
        x: cx,
        y: cy,
        px: cx,
        py: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        alpha: 1,
        decay: 0.017 + Math.random() * 0.012,
        size: 1.9 + Math.random() * 1.9,
      });
    }
    audioEngine.playButterflyFireworkPop();
  }, []);

  const ensureAnimationLoop = useCallback(() => {
    if (rafIdRef.current !== null) return;

    const tick = () => {
      const canvas = canvasRef.current;
      const arena = arenaRef.current;
      if (!canvas || !arena) {
        rafIdRef.current = null;
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafIdRef.current = null;
        return;
      }

      syncCanvasSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      const cssW = canvas.width / dpr;
      const cssH = canvas.height / dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // 1. Update & draw quick upward rocket streaks
      const rockets = rocketsRef.current;
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.px = r.x;
        r.py = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        // Emit 2 lightweight trail sparks along the upward streak
        for (let t = 0; t < 2; t++) {
          sparksRef.current.push({
            x: r.x + (Math.random() - 0.5) * 2.5,
            y: r.y + (Math.random() - 0.5) * 2.5,
            px: r.x,
            py: r.y,
            vx: (Math.random() - 0.5) * 0.5,
            vy: 0.4 + Math.random() * 0.8,
            color: Math.random() > 0.45 ? '#FDE68A' : r.color,
            alpha: 0.9,
            decay: 0.065,
            size: 1.5 + Math.random() * 0.8,
            isTrail: true,
          });
        }

        // Draw rocket head + streak
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3.5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(r.px, r.py);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.framesLeft <= 0) {
          spawnBurstAt(r.targetX, r.targetY);
          rockets.splice(i, 1);
        }
      }

      // 2. Update & draw radiating firework particles with soft glow + gravity
      const sparks = sparksRef.current;
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.px = s.x;
        s.py = s.y;
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= s.isTrail ? 0.92 : 0.962;
        s.vy = s.vy * (s.isTrail ? 0.92 : 0.962) + (s.isTrail ? 0.03 : 0.065);
        s.alpha -= s.decay;

        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }

        // Soft outer glow halo
        ctx.save();
        ctx.globalAlpha = s.alpha * 0.32;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 2.3, 0, Math.PI * 2);
        ctx.fill();

        // Short glowing spark trail
        ctx.globalAlpha = s.alpha * 0.88;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = s.size * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.px, s.py);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();

        // Crisp bright center
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (rockets.length > 0 || sparks.length > 0) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  }, [spawnBurstAt, syncCanvasSize]);

  const launchButterflyFirework = useCallback(
    (cx: number, cy: number, arenaHeight: number, color: string) => {
      const startY = Math.min(arenaHeight - 6, cy + 32);
      const startX = cx + (Math.random() - 0.5) * 10;
      const frames = 9; // ~140ms quick upward streak before explosion
      rocketsRef.current.push({
        x: startX,
        y: startY,
        px: startX,
        py: startY,
        vx: (cx - startX) / frames,
        vy: (cy - startY) / frames,
        targetX: cx,
        targetY: cy,
        framesLeft: frames,
        color,
      });
      ensureAnimationLoop();
    },
    [ensureAnimationLoop]
  );

  // Move butterflies smoothly around the garden every 2.1s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setButterflies((prev) =>
        prev.map((b) => ({
          ...b,
          x: 8 + Math.random() * 80,
          y: 12 + Math.random() * 70,
        }))
      );
    }, 2100);
    return () => window.clearInterval(timer);
  }, []);

  const handleCatch = (bf: ActiveButterfly, e: MouseEvent<HTMLButtonElement>) => {
    if (caughtIdsRef.current.has(bf.id)) return;
    caughtIdsRef.current.add(bf.id);

    // Ensure Web Audio is unlocked synchronously on mobile tap
    audioEngine.prepareFromUserGesture();

    // Launch mini rocket + firework burst at exact butterfly position
    const arena = arenaRef.current;
    if (arena) {
      const arenaRect = arena.getBoundingClientRect();
      const btnRect = e.currentTarget.getBoundingClientRect();
      const cx = btnRect.left - arenaRect.left + btnRect.width / 2;
      const cy = btnRect.top - arenaRect.top + btnRect.height / 2;
      launchButterflyFirework(cx, cy, arenaRect.height, bf.wingA);
    }

    const newScore = scoreRef.current + 1;
    scoreRef.current = newScore;
    setScore(newScore);

    const msg = BUTTERFLY_MESSAGES[(newScore - 1) % BUTTERFLY_MESSAGES.length];
    setLatestMessage(msg);

    const spawnId = nextIdRef.current;
    nextIdRef.current += 1;

    // Remove caught butterfly (triggers cute pop/shrink exit animation) and spawn a fresh one
    setButterflies((prev) => [
      ...prev.filter((item) => item.id !== bf.id),
      createButterfly(spawnId),
    ]);

    if (newScore === TARGET_CATCHES) {
      audioEngine.playFanfare();
      onUnlockBadge('butterfly_whisperer');
      onMeowSpeak(
        `দারুণ ক্ষিপ্রতা, ${BIRTHDAY_PERSON.shortName}! তুমি ৮টা ঝলমলে প্রজাপতি ধরে ফেলেছো!`
      );
    }
  };

  const completed = score >= TARGET_CATCHES;

  return (
    <section className="w-full h-full max-w-5xl mx-auto flex flex-col min-h-0 px-1 sm:px-4">
      <div className="shrink-0 text-center mb-1.5 sm:mb-3">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1">
          Level 4 · Butterfly Garden
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
          Catch the Magical Butterflies
        </h2>
        <p lang="bn" className="font-bangla text-[11px] sm:text-base text-purple-200/85 mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-none">
          বাগানে উড়ে বেড়ানো ঝলমলে প্রজাপতিগুলোতে tap করো, আর জিতে নাও লুকানো জন্মদিনের wish।
        </p>
        <div className="mt-1 sm:mt-2 flex items-center justify-center gap-4 text-xs sm:text-sm font-semibold tabular-nums">
          <span className="text-amber-200">
            Caught: {score} / {TARGET_CATCHES}
          </span>
        </div>
      </div>

      {/* Latest Unlocked Wish Card */}
      <AnimatePresence mode="wait">
        {latestMessage && (
          <motion.div
            key={latestMessage + score}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="shrink-0 mb-1.5 sm:mb-3 w-full max-w-xl mx-auto rounded-2xl glass-panel px-3.5 py-2 sm:px-5 sm:py-3 text-center"
          >
            <p lang="bn" className="font-bangla text-xs sm:text-base text-rose-50 inline-flex items-center justify-center gap-2 leading-snug">
              <SvgButterfly className="w-4 h-3.5 sm:w-5 sm:h-4 shrink-0" />
              <span>{latestMessage}</span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive Butterfly Garden Arena */}
      <div
        ref={arenaRef}
        className="relative flex-1 min-h-[9.5rem] w-full rounded-3xl glass-panel overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 30% 30%, rgba(244,114,182,0.16), transparent 55%), radial-gradient(circle at 75% 70%, rgba(167,139,250,0.18), transparent 55%)',
          }}
        />

        {/* Lightweight Canvas Overlay for Butterfly Firework Rockets & Bursts */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        />

        <AnimatePresence>
          {butterflies.map((bf) => (
            <motion.button
              key={bf.id}
              type="button"
              onClick={(e) => handleCatch(bf, e)}
              initial={{ opacity: 0, scale: 0.25, left: `${bf.x}%`, top: `${bf.y}%` }}
              animate={{ left: `${bf.x}%`, top: `${bf.y}%`, opacity: 1, scale: bf.scale }}
              exit={{
                scale: [bf.scale, bf.scale * 1.38, 0],
                opacity: 0,
                transition: { duration: 0.25, ease: 'easeOut' },
              }}
              transition={{ duration: bf.duration, ease: 'easeInOut' }}
              whileHover={{ scale: bf.scale * 1.18 }}
              whileTap={{ scale: bf.scale * 0.82 }}
              aria-label="Catch flying butterfly"
              className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] p-2 sm:p-3 rounded-full cursor-pointer touch-manipulation z-10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <svg
                viewBox="0 0 52 44"
                shapeRendering="geometricPrecision"
                className="animate-wing w-[2.75rem] h-[2.35rem] sm:w-[3.25rem] sm:h-[2.75rem] drop-shadow-[0_0_12px_rgba(249,168,212,0.75)]"
              >
                <ellipse cx="15" cy="15" rx="13" ry="11" fill={bf.wingA} opacity="0.92" />
                <ellipse cx="37" cy="15" rx="13" ry="11" fill={bf.wingA} opacity="0.92" />
                <ellipse cx="17" cy="29" rx="9" ry="8" fill={bf.wingB} opacity="0.9" />
                <ellipse cx="35" cy="29" rx="9" ry="8" fill={bf.wingB} opacity="0.9" />
                <circle cx="14" cy="14" r="3" fill="#FFF" opacity="0.5" />
                <circle cx="38" cy="14" r="3" fill="#FFF" opacity="0.5" />
                <rect x="24.5" y="10" width="3" height="24" rx="1.5" fill="#FFF7FA" />
                <path d="M25 10 Q21 4 17 5" stroke="#FFF7FA" strokeWidth="1.5" fill="none" />
                <path d="M27 10 Q31 4 35 5" stroke="#FFF7FA" strokeWidth="1.5" fill="none" />
              </svg>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Next Step */}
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
            <span>Continue to Balloon Sky</span>
            <SvgBalloon className="w-3.5 h-4 text-[#4a1038]" />
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <p lang="bn" className="font-bangla text-[11px] sm:text-xs text-purple-200/80">
            আরও {toBanglaNumber(TARGET_CATCHES - score)}টা প্রজাপতি ধরো, তাহলেই পরের ধাপে যাবে!
          </p>
        )}
      </div>
    </section>
  );
}
