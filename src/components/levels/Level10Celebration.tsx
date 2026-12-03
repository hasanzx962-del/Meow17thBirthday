import { motion } from 'motion/react';
import { Award, Cake, RotateCcw, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS, BIRTHDAY_PERSON } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';
import { SvgButterfly, SvgCatPaw } from '../VectorIcons';

interface Level10CelebrationProps {
  unlockedBadgeCount: number;
  onTriggerMegaFireworks: () => void;
  onOpenBadges: () => void;
  onReplay: () => void;
}

export function Level10Celebration({
  unlockedBadgeCount,
  onTriggerMegaFireworks,
  onOpenBadges,
  onReplay,
}: Level10CelebrationProps) {
  return (
    <section className="w-full h-full max-w-4xl mx-auto flex items-center justify-center min-h-0 px-1 sm:px-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-h-full overflow-y-auto overscroll-contain rounded-3xl glass-panel px-4 py-4 sm:p-10 relative"
      >
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="mb-2 sm:mb-4 inline-flex items-center justify-center gap-2.5 sm:gap-4 px-4 py-1.5 sm:px-5 sm:py-2.5 rounded-full bg-white/6 border border-amber-200/30 shadow-[0_0_24px_rgba(253,230,138,0.18)]"
          aria-hidden="true"
        >
          <Sparkles className="w-5 h-5 sm:w-7 sm:h-7 text-amber-200" />
          <Cake className="w-5 h-5 sm:w-7 sm:h-7 text-pink-200" />
          <SvgCatPaw className="w-5 h-5 sm:w-7 sm:h-7 text-amber-200" />
          <SvgButterfly className="w-6 h-5 sm:w-8 sm:h-7" />
        </motion.div>

        <p className="font-script text-[clamp(1.85rem,4.2dvh,4rem)] text-amber-200 leading-[1.15] py-0.5 mb-0.5">
          Sweet Seventeen
        </p>

        <h1 className="font-display text-[clamp(1.65rem,4dvh,4rem)] font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-200 to-rose-100 drop-shadow-[0_0_32px_rgba(244,114,182,0.55)] leading-[1.15] py-0.5 mb-1.5 sm:mb-3 text-balance">
          Happy Birthday!
        </h1>

        <h2 className="font-display text-[clamp(0.95rem,2dvh,1.9rem)] font-semibold text-pink-100 mb-2.5 sm:mb-4">
          {BIRTHDAY_PERSON.fullName} ({BIRTHDAY_PERSON.nickname}) · Age {BIRTHDAY_PERSON.age}
        </h2>

        <p
          lang="bn"
          className="font-bangla w-full max-w-2xl mx-auto text-[13px] sm:text-lg text-rose-50/95 leading-relaxed mb-3 sm:mb-5"
        >
          তোমার জীবনের সবচেয়ে উজ্জ্বল বছরটা শুরু হলো, {BIRTHDAY_PERSON.shortName}! দোয়া আর
          শুভকামনা—পুরো বছরটা যেন ভরে থাকে অফুরন্ত খুশি, প্রতিটি কাজে উজ্জ্বল সাফল্য, দারুণ
          সুস্বাস্থ্য, রোমাঞ্চকর সময়, ভোলার নয় এমন সুন্দর memory, অটুট আত্মবিশ্বাস আর এক ঝলমলে
          উজ্জ্বল ভবিষ্যতে।
        </p>

        <p className="text-[11px] sm:text-sm text-amber-200/90 font-medium mb-3.5 sm:mb-6">
          Made with love &amp; birthday magic by {BIRTHDAY_PERSON.createdBy} · Badges Unlocked:{' '}
          <span className="tabular-nums">
            {unlockedBadgeCount} / {ACHIEVEMENTS.length}
          </span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3.5">
          <button
            type="button"
            onClick={onTriggerMegaFireworks}
            className="min-h-[44px] touch-manipulation animate-shimmer-glow inline-flex items-center gap-2 px-4 py-2.5 sm:px-6 sm:py-3.5 rounded-2xl text-xs sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-105 shadow-xl transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Launch more fireworks</span>
          </button>

          <button
            type="button"
            onClick={onOpenBadges}
            className="min-h-[44px] touch-manipulation inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-2xl text-xs sm:text-base font-semibold text-rose-50 bg-white/12 hover:bg-white/20 border border-white/20 transition-all cursor-pointer"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span>View Badges</span>
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.playChime();
              onReplay();
            }}
            className="min-h-[44px] touch-manipulation inline-flex items-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-2xl text-xs sm:text-base font-semibold text-purple-100 bg-white/8 hover:bg-white/16 border border-white/15 transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
