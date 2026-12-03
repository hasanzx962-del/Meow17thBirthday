import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { BIRTHDAY_PERSON } from '../data/birthdayData';

interface LoadingScreenProps {
  onComplete: () => void;
}

export function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1850;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      } else {
        window.setTimeout(onComplete, 260);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.55 } }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(244,114,182,0.22), transparent 55%), linear-gradient(155deg, #0d081d 0%, #1a103a 50%, #241242 100%)',
      }}
    >
      {/* Cute Meow loading emblem */}
      <motion.div
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className="mb-6 relative"
      >
        <div className="w-24 h-24 rounded-full glass-panel flex items-center justify-center animate-shimmer-glow">
          <svg viewBox="0 0 100 100" shapeRendering="geometricPrecision" className="w-16 h-16">
            {/* Ears */}
            <polygon points="22,42 28,16 46,32" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="2.5" />
            <polygon points="78,42 72,16 54,32" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="2.5" />
            <polygon points="27,37 31,22 41,32" fill="#FBCFE8" />
            <polygon points="73,37 69,22 59,32" fill="#FBCFE8" />
            {/* Face */}
            <ellipse cx="50" cy="56" rx="30" ry="25" fill="#FFF5F8" />
            {/* Crown */}
            <polygon points="40,28 45,17 50,24 55,17 60,28" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.5" />
            {/* Eyes */}
            <circle cx="39" cy="54" r="4.2" fill="#2E1065" />
            <circle cx="61" cy="54" r="4.2" fill="#2E1065" />
            <circle cx="40.5" cy="52.5" r="1.4" fill="#FFFFFF" />
            <circle cx="62.5" cy="52.5" r="1.4" fill="#FFFFFF" />
            {/* Blush */}
            <ellipse cx="31" cy="61" rx="4.5" ry="2.4" fill="#FDA4AF" opacity="0.7" />
            <ellipse cx="69" cy="61" rx="4.5" ry="2.4" fill="#FDA4AF" opacity="0.7" />
            {/* Nose & Smile */}
            <polygon points="48,59 52,59 50,62" fill="#FB7185" />
            <path d="M44 64 Q47 67 50 64 Q53 67 56 64" stroke="#6B21A8" strokeWidth="2" fill="none" strokeLinecap="round" />
          </svg>
        </div>
      </motion.div>

      <p className="text-xs uppercase tracking-[0.22em] text-pink-200/85 mb-2">
        Crafted with Love by {BIRTHDAY_PERSON.createdBy}
      </p>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-rose-50 text-balance mb-3 leading-snug">
        Preparing {BIRTHDAY_PERSON.fullName}&apos;s 17th Birthday Magic
      </h1>
      <p lang="bn" className="font-bangla text-sm text-purple-200/85 mb-6">
        তারার আলো, প্রজাপতি আর Meow-এর জাদু গুছিয়ে নেওয়া হচ্ছে...
      </p>

      {/* Progress Bar */}
      <div className="w-64 sm:w-80 h-2.5 rounded-full bg-white/10 overflow-hidden border border-white/15">
        <div
          className="h-full rounded-full transition-all duration-100"
          style={{
            width: `${progress}%`,
            background: 'linear-gradient(90deg, #F472B6, #C084FC, #FDE68A)',
          }}
        />
      </div>
      <span className="mt-2.5 text-xs font-medium text-pink-100/85 tabular-nums">
        {progress}%
      </span>
    </motion.div>
  );
}
