import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Gem, Sparkles, Star } from 'lucide-react';
import { BIRTHDAY_PERSON, STAR_MESSAGES } from '../../data/birthdayData';
import { StarMessage } from '../../types';
import { audioEngine } from '../../utils/audioEngine';
import { toBanglaNumber } from '../../utils/formatBangla';
import { SvgCrescentMoon, SvgMoonKitty } from '../VectorIcons';

interface Level6StarsProps {
  onUnlockBadge: (id: string) => void;
  onTriggerBurst: () => void;
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

const NIGHT_TINY_STARS = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  x: (i * 37 + 11) % 94 + 3,
  y: (i * 53 + 7) % 88 + 6,
  size: 1.5 + (i % 3),
  delay: `${(i % 5) * 0.45}s`,
}));

export function Level6Stars({
  onUnlockBadge,
  onTriggerBurst,
  onMeowSpeak,
  onNext,
}: Level6StarsProps) {
  const [collectedIds, setCollectedIds] = useState<number[]>([]);
  const [activeStar, setActiveStar] = useState<StarMessage | null>(null);
  const [foundMoonEgg, setFoundMoonEgg] = useState(false);

  const handleCollectStar = (star: StarMessage) => {
    setActiveStar(star);
    if (!collectedIds.includes(star.id)) {
      const next = [...collectedIds, star.id];
      setCollectedIds(next);
      audioEngine.playChime();

      if (next.length === STAR_MESSAGES.length) {
        audioEngine.playFanfare();
        onTriggerBurst();
        onUnlockBadge('stargazer_17');
        onMeowSpeak(
          `প্রতিটা তারা তোমার জন্য আলো ছড়াচ্ছে, ${BIRTHDAY_PERSON.shortName}! পাঁচটি উজ্জ্বল তারা সংগ্রহ করে ফেলেছো!`
        );
      }
    } else {
      audioEngine.playSparkle();
    }
  };

  const handleMoonEgg = () => {
    if (!foundMoonEgg) {
      setFoundMoonEgg(true);
      audioEngine.playMeow();
      onUnlockBadge('hidden_moon_kitty');
      onMeowSpeak(
        'মিউ-উ! তুমি লুকানো চাঁদের আলোয় থাকা বিড়ালটি খুঁজে পেয়েছো! গোপন Easter Egg আনলক: ১৭তম বছরে অফুরন্ত মিষ্টি স্বপ্ন!'
      );
    } else {
      audioEngine.playMeow();
    }
  };

  const allCollected = collectedIds.length === STAR_MESSAGES.length;

  return (
    <section className="w-full h-full max-w-5xl mx-auto flex flex-col min-h-0 px-1 sm:px-4">
      <div className="shrink-0 text-center mb-1.5 sm:mb-3">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1">
          Level 6 · Starlight Sky
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
          Collect Five Glowing Stars
        </h2>
        <p lang="bn" className="font-bangla text-[11px] sm:text-base text-purple-200/85 mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-none">
          মধ্যরাতের আকাশের ৫টা উজ্জ্বল তারাতে tap করে তোমার জন্মদিনের দোয়া ও শুভকামনা জেনে নাও।
        </p>
        <div className="mt-1 sm:mt-2 text-xs sm:text-sm font-semibold text-amber-200 tabular-nums">
          Collected: {collectedIds.length} / {STAR_MESSAGES.length}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeStar && (
          <motion.div
            key={activeStar.id}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="shrink-0 mb-1.5 sm:mb-3 w-full max-w-xl mx-auto max-h-[16dvh] overflow-y-auto overscroll-contain rounded-2xl glass-panel px-3.5 py-2 sm:p-4 text-center"
          >
            <p className="inline-flex items-center justify-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-amber-200 mb-0.5">
              <Star className="w-3.5 h-3.5 fill-amber-200 text-amber-200" aria-hidden="true" />
              <span>{activeStar.name}</span>
            </p>
            <p lang="bn" className="font-bangla text-xs sm:text-base text-rose-50 leading-snug sm:leading-relaxed">
              {activeStar.message}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Night Sky Canvas */}
      <div
        className="relative flex-1 min-h-[10rem] w-full rounded-3xl border border-indigo-200/20 overflow-hidden shadow-2xl"
        style={{
          background:
            'radial-gradient(circle at 75% 22%, rgba(167,139,250,0.22), transparent 45%), linear-gradient(180deg, #060414 0%, #0e0a2c 55%, #1a1040 100%)',
        }}
      >
        {/* Background static twinkle field */}
        {NIGHT_TINY_STARS.map((ts) => (
          <span
            key={ts.id}
            aria-hidden="true"
            className="animate-twinkle absolute rounded-full bg-white/80 pointer-events-none"
            style={{
              left: `${ts.x}%`,
              top: `${ts.y}%`,
              width: `${ts.size / 16}rem`,
              height: `${ts.size / 16}rem`,
              animationDelay: ts.delay,
            }}
          />
        ))}

        {/* Hidden Easter Egg: Crescent Moon Kitty in top-right */}
        <button
          type="button"
          onClick={handleMoonEgg}
          title="A mysterious glowing crescent moon..."
          aria-label="Hidden crescent moon Easter egg"
          className={`absolute top-2.5 right-3 sm:top-5 sm:right-6 min-w-[44px] min-h-[44px] flex items-center justify-center p-2 rounded-full touch-manipulation transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
            foundMoonEgg ? 'scale-110 opacity-100' : 'opacity-70 hover:opacity-100 hover:scale-110'
          }`}
        >
          <span className="inline-flex items-center justify-center drop-shadow-[0_0_14px_rgba(253,230,138,0.85)]">
            {foundMoonEgg ? (
              <SvgMoonKitty className="w-7 h-7 sm:w-9 sm:h-9" />
            ) : (
              <SvgCrescentMoon className="w-6 h-6 sm:w-8 sm:h-8" />
            )}
          </span>
        </button>

        {/* Constellation connecting lines once stars are collected */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none" shapeRendering="geometricPrecision">
          {STAR_MESSAGES.map((star, idx) => {
            if (idx === 0) return null;
            const prev = STAR_MESSAGES[idx - 1];
            const bothCollected = collectedIds.includes(star.id) && collectedIds.includes(prev.id);
            if (!bothCollected) return null;
            return (
              <line
                key={`line-${star.id}`}
                x1={prev.x}
                y1={prev.y}
                x2={star.x}
                y2={star.y}
                stroke="rgba(253, 230, 138, 0.45)"
                strokeWidth="0.45"
                strokeDasharray="1.5 1.2"
              />
            );
          })}
        </svg>

        {/* 5 Collectible Glowing Stars */}
        {STAR_MESSAGES.map((star) => {
          const collected = collectedIds.includes(star.id);
          return (
            <motion.button
              key={star.id}
              type="button"
              onClick={() => handleCollectStar(star)}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              aria-label={`Collect ${star.name}`}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] p-1 sm:p-2 rounded-full touch-manipulation cursor-pointer flex flex-col items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <div
                className={`relative w-9 h-9 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all ${
                  collected
                    ? 'bg-amber-300/30 border border-amber-200 shadow-[0_0_25px_rgba(253,230,138,0.85)]'
                    : 'bg-amber-200/15 border border-amber-200/50 animate-pulse shadow-[0_0_18px_rgba(253,230,138,0.45)]'
                }`}
              >
                <Star
                  className={`w-5 h-5 sm:w-6 sm:h-6 ${
                    collected ? 'text-amber-200 fill-amber-200' : 'text-amber-100 fill-amber-100/50'
                  }`}
                />
              </div>
              <span className="mt-0.5 sm:mt-1 block text-[10px] sm:text-[11px] font-medium text-amber-100/90 whitespace-nowrap">
                {collected ? star.name : 'Tap Star'}
              </span>
            </motion.button>
          );
        })}
      </div>

      <div className="shrink-0 pt-2 sm:pt-4 text-center">
        {allCollected ? (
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
            <span>Open Treasure Chest</span>
            <Gem className="w-4 h-4" />
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        ) : (
          <p lang="bn" className="font-bangla text-[11px] sm:text-xs text-purple-200/80">
            সিন্দুকটা আনলক করতে আরও {toBanglaNumber(STAR_MESSAGES.length - collectedIds.length)}টা তারা সংগ্রহ করো!
          </p>
        )}
      </div>
    </section>
  );
}
