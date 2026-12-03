import { motion } from 'motion/react';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';
import { BIRTHDAY_PERSON } from '../../data/birthdayData';

interface Level1WelcomeProps {
  onStart: () => void;
}

export function Level1Welcome({ onStart }: Level1WelcomeProps) {
  return (
    <section className="w-full h-full flex items-center justify-center min-h-0 px-1 sm:px-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-3xl max-h-full overflow-y-auto overscroll-contain rounded-3xl glass-panel px-4 py-4 sm:px-10 sm:py-9 text-center relative"
      >
        {/* Subtle top shimmer line */}
        <div
          aria-hidden="true"
          className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/80 to-transparent"
        />

        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.2em] text-pink-200/90 mb-1.5 sm:mb-3">
          A Magical 17th Birthday Adventure · Created by {BIRTHDAY_PERSON.createdBy}
        </p>

        {/* Calligraphy Script Flourish (Great Vibes) */}
        <p className="font-script text-[clamp(2rem,4.5dvh,4.4rem)] text-amber-200 drop-shadow-[0_4px_18px_rgba(253,230,138,0.45)] leading-[1.15] py-0.5 mb-0.5 sm:mb-1">
          Happy 17th Birthday
        </p>

        <h1 className="font-display text-[clamp(1.45rem,3.4dvh,3.4rem)] font-bold text-transparent bg-clip-text bg-gradient-to-r from-rose-50 via-pink-200 to-amber-100 leading-[1.2] py-0.5 text-balance mb-2.5 sm:mb-4">
          {BIRTHDAY_PERSON.fullName}
        </h1>

        <p
          lang="bn"
          className="font-bangla w-full max-w-xl mx-auto text-[13.5px] sm:text-lg text-purple-100/95 leading-relaxed mb-4 sm:mb-6"
        >
          তারার আলোয় সাজানো এই জন্মদিনের জগতে তোমাকে স্বাগতম,{' '}
          <span className="text-pink-200 font-semibold">{BIRTHDAY_PERSON.nickname}</span>।
          জাদুর দরজা খুলে, উড়ন্ত প্রজাপতি ধরে, ৩০টা রাজকীয় wish আনলক করে, ১৭টা মোমবাতি জ্বালিয়ে
          আর একটা গোপন চিঠি পড়ে তোমার এই বিশেষ দিনটা উদযাপন করো।
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <motion.button
            type="button"
            onClick={onStart}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="w-full sm:w-auto min-h-[44px] touch-manipulation animate-shimmer-glow inline-flex items-center justify-center gap-2.5 px-7 py-3 sm:px-8 sm:py-3.5 rounded-2xl text-sm sm:text-lg font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 via-rose-200 to-amber-200 hover:brightness-105 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
          >
            <Gift className="w-5 h-5" />
            <span>Start Adventure</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>

        <div lang="bn" className="font-bangla mt-3.5 sm:mt-5 flex items-center justify-center gap-2 text-[11px] sm:text-xs text-purple-200/85">
          <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" />
          <span>১১টা Interactive ধাপ · সাথে আছে Meow · অফুরন্ত হাসি</span>
        </div>
      </motion.div>
    </section>
  );
}
