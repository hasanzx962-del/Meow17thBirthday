import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Flame, Mail, Sparkles, Wind } from 'lucide-react';
import { BIRTHDAY_PERSON } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';
import { CakeBlowPhase, RoyalBirthdayCake } from '../RoyalBirthdayCake';

interface Level8CakeProps {
  onUnlockBadge: (id: string) => void;
  onStartCakeSong: () => void;
  onAllLitCelebrate: () => void;
  onStartBlowFireworks: (onComplete: () => void) => void;
  isCakeSongPlaying: boolean;
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

const TOTAL_CANDLES = 17;

export function Level8Cake({
  onUnlockBadge,
  onStartCakeSong,
  onAllLitCelebrate,
  onStartBlowFireworks,
  isCakeSongPlaying,
  onMeowSpeak,
  onNext,
}: Level8CakeProps) {
  const [litCandles, setLitCandles] = useState<number[]>([]);
  const [blownOutCandles, setBlownOutCandles] = useState<number[]>([]);
  const [phase, setPhase] = useState<CakeBlowPhase>('lighting');
  const [reducedMotion, setReducedMotion] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);

    return () => {
      mq.removeEventListener('change', onChange);
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleAllLit = () => {
    setPhase('ready_to_blow');
    onStartCakeSong();
    onAllLitCelebrate();
    onUnlockBadge('candle_lighter');
    onMeowSpeak(
      `সব ১৭টা মোমবাতি জ্বলে উঠেছে! মন থেকে একটা সুন্দর wish করে নিচের button-এ tap করে নিভিয়ে দাও, ${BIRTHDAY_PERSON.shortName}!`
    );
  };

  const handleLightCandle = (index: number) => {
    if (phase !== 'lighting' || litCandles.includes(index)) return;
    const next = [...litCandles, index];
    setLitCandles(next);
    audioEngine.playCandleLight();

    if (next.length === TOTAL_CANDLES) {
      handleAllLit();
    }
  };

  const handleLightAllRemaining = () => {
    if (phase !== 'lighting') return;
    const all = Array.from({ length: TOTAL_CANDLES }, (_, i) => i);
    setLitCandles(all);
    handleAllLit();
  };

  // No extra sound on candle blowing or fireworks — only existing music keeps playing!
  const handleBlowCandles = () => {
    if (phase !== 'ready_to_blow') return;
    setPhase('blowing');

    // Extinguish all 17 candles one by one with wind + smoke puff
    for (let i = 0; i < TOTAL_CANDLES; i++) {
      const tid = window.setTimeout(() => {
        setBlownOutCandles((prev) => [...prev, i]);
      }, 120 + i * 70);
      timersRef.current.push(tid);
    }

    // As soon as all 17 candles are blown out (~1.4s), launch big 9s behind-cake fireworks show
    const showStartTimer = window.setTimeout(() => {
      setPhase('fireworks');
      onMeowSpeak(
        `Woohoo!! Happy Birthday ${BIRTHDAY_PERSON.shortName}!! আকাশ ভরে উঠেছে শুধু তোমার জন্য fireworks-এ!`
      );
      onStartBlowFireworks(() => {
        setPhase('done');
      });
    }, 120 + TOTAL_CANDLES * 70 + 180);
    timersRef.current.push(showStartTimer);
  };

  const allLit = litCandles.length === TOTAL_CANDLES;

  return (
    <section
      className={`w-full h-full max-w-3xl mx-auto px-1 sm:px-6 flex flex-col items-center justify-center min-h-0 text-center transition-all duration-500 ${
        isCakeSongPlaying ? 'pt-8 sm:pt-12' : 'pt-0.5 sm:pt-2'
      }`}
    >
      <p className="shrink-0 text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1">
        Level 8 · Birthday Cake
      </p>
      <h2 className="shrink-0 font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
        {phase === 'fireworks' || phase === 'done'
          ? `Happy Birthday, ${BIRTHDAY_PERSON.shortName}!`
          : allLit
          ? 'Make a Sweet 17th Wish!'
          : 'Light All 17 Candles'}
      </h2>

      {!allLit && (
        <div className="shrink-0 mt-1 flex items-center justify-center gap-3 text-xs sm:text-sm font-semibold tabular-nums">
          <span className="text-amber-200 inline-flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-300" />
            Lit: {litCandles.length} / {TOTAL_CANDLES}
          </span>
          <button
            type="button"
            onClick={handleLightAllRemaining}
            className="min-h-[44px] -my-2.5 px-2 inline-flex items-center text-xs underline text-pink-200/90 hover:text-pink-100 cursor-pointer touch-manipulation"
          >
            Light remaining
          </button>
        </div>
      )}

      {/* Flat 2D 4K 2-Tier Cake (stays crystal-clear in front of fireworks, scales cleanly from 360px to 4K) */}
      <div
        className={`mt-2 sm:mt-4 w-full shrink min-h-0 rounded-3xl glass-panel px-3 py-2.5 sm:px-8 sm:py-5 transition-all duration-700 ${
          allLit && phase !== 'fireworks' && phase !== 'done'
            ? 'shadow-[0_0_54px_rgba(253,230,138,0.42)] border-amber-200/50'
            : ''
        }`}
      >
        <RoyalBirthdayCake
          litCandles={litCandles}
          blownOutCandles={blownOutCandles}
          phase={phase}
          reducedMotion={reducedMotion}
          onLightCandle={handleLightCandle}
        />
      </div>

      {/* Action Area directly under cake */}
      <div className="shrink-0 mt-2 sm:mt-4 min-h-[2.75rem] flex items-center justify-center">
        <AnimatePresence mode="wait">
          {phase === 'ready_to_blow' && (
            <motion.button
              key="blow-btn"
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              type="button"
              onClick={handleBlowCandles}
              className="min-h-[44px] touch-manipulation animate-shimmer-glow inline-flex items-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-amber-200 via-pink-200 to-rose-200 hover:brightness-105 shadow-xl transition-all cursor-pointer"
            >
              <Wind className="w-4 h-4" />
              <span>Blow the candles</span>
            </motion.button>
          )}

          {phase === 'blowing' && (
            <motion.p
              key="blowing-text"
              lang="bn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-bangla inline-flex items-center gap-1.5 text-xs sm:text-sm text-pink-200/90 font-medium"
            >
              <Wind className="w-4 h-4 text-pink-200 shrink-0" />
              <span>ফুঁ দেওয়া হচ্ছে...</span>
            </motion.p>
          )}

          {phase === 'fireworks' && (
            <motion.p
              key="fireworks-text"
              lang="bn"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="font-bangla inline-flex items-center gap-1.5 text-xs sm:text-sm text-amber-200/90 font-medium"
            >
              <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
              <span>তোমার জন্মদিনের Fireworks শো উপভোগ করো, {BIRTHDAY_PERSON.shortName}!</span>
            </motion.p>
          )}

          {phase === 'done' && (
            <motion.button
              key="next-btn"
              initial={{ opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              type="button"
              onClick={() => {
                audioEngine.playChime();
                onNext();
              }}
              className="min-h-[44px] touch-manipulation animate-shimmer-glow inline-flex items-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-105 shadow-xl transition-all cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>Next · Secret Letter</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
