import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cake, Gift, PartyPopper, Sparkles } from 'lucide-react';
import { BIRTHDAY_PERSON, GIFT_WISHES } from '../../data/birthdayData';
import { GiftWish } from '../../types';
import { audioEngine } from '../../utils/audioEngine';
import { SvgButterfly, SvgHeart, SvgSparkle, SvgStar } from '../VectorIcons';

interface Level3GiftsProps {
  onUnlockBadge: (id: string) => void;
  onTriggerConfetti: () => void;
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

type BurstKind = 'sparkle' | 'heart' | 'star' | 'butterfly';

const BURST_ITEMS: Array<{ kind: BurstKind; x: number; y: number; delay: number }> = [
  { kind: 'sparkle', x: -58, y: -64, delay: 0 },
  { kind: 'heart', x: 54, y: -68, delay: 0.04 },
  { kind: 'star', x: -30, y: -86, delay: 0.07 },
  { kind: 'sparkle', x: 26, y: -88, delay: 0.05 },
  { kind: 'heart', x: -72, y: -32, delay: 0.08 },
  { kind: 'butterfly', x: 70, y: -34, delay: 0.09 },
];

function BurstVector({ kind }: { kind: BurstKind }) {
  switch (kind) {
    case 'heart':
      return <SvgHeart className="w-5 h-5 text-pink-300 drop-shadow-[0_0_8px_rgba(244,114,182,0.8)]" />;
    case 'star':
      return <SvgStar className="w-5 h-5 text-amber-200 drop-shadow-[0_0_8px_rgba(253,230,138,0.85)]" />;
    case 'butterfly':
      return <SvgButterfly className="w-6 h-5 drop-shadow-[0_0_8px_rgba(244,114,182,0.75)]" />;
    default:
      return <SvgSparkle className="w-5 h-5 text-amber-100 drop-shadow-[0_0_8px_rgba(253,230,138,0.9)]" />;
  }
}

function GiftEffectIcon({
  effectType,
  className = 'w-7 h-7',
}: {
  effectType: GiftWish['effectType'];
  className?: string;
}) {
  switch (effectType) {
    case 'confetti':
      return <PartyPopper className={`${className} text-amber-100 drop-shadow`} aria-hidden="true" />;
    case 'hearts':
      return <SvgHeart className={`${className} text-pink-100 drop-shadow`} />;
    case 'stars':
      return <SvgStar className={`${className} text-amber-200 drop-shadow`} />;
    case 'butterflies':
      return <SvgButterfly className={`${className} drop-shadow`} />;
    default:
      return <Sparkles className={`${className} text-amber-100 drop-shadow`} aria-hidden="true" />;
  }
}

export function Level3Gifts({
  onUnlockBadge,
  onTriggerConfetti,
  onMeowSpeak,
  onNext,
}: Level3GiftsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isOpened, setIsOpened] = useState(false);

  const gift = GIFT_WISHES[currentIndex];
  const isLastGift = currentIndex === GIFT_WISHES.length - 1;

  const handleOpenGift = () => {
    if (isOpened) return;
    setIsOpened(true);
    audioEngine.playSparkle();

    if (gift.effectType === 'confetti') {
      onTriggerConfetti();
    }

    if (isLastGift) {
      audioEngine.playFanfare();
      onTriggerConfetti();
      onUnlockBadge('gift_royalty');
      onMeowSpeak(
        `১০টা gift-ই খোলা হয়ে গেছে, ${BIRTHDAY_PERSON.shortName}! এবার Continue বাটনে tap করে পরের surprise-এ চলো!`
      );
    }
  };

  const handleNextGift = () => {
    if (!isOpened) return;

    if (isLastGift) {
      audioEngine.playChime();
      onNext();
      return;
    }

    audioEngine.playPop();
    setIsOpened(false);
    setCurrentIndex((prev) => prev + 1);
  };

  return (
    <section className="w-full h-full max-w-2xl mx-auto px-1 sm:px-6 flex flex-col items-center justify-center min-h-0 text-center">
      {/* Compact Header & Progress */}
      <div className="shrink-0 mb-2 sm:mb-4">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1">
          Level 3 · Gift Kingdom
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
          Special Gifts for {BIRTHDAY_PERSON.shortName}
        </h2>
        <p className="mt-1 text-xs sm:text-sm font-semibold text-amber-200 tabular-nums">
          Gift {currentIndex + 1} / {GIFT_WISHES.length}
        </p>
      </div>

      {/* Single Centered Gift Box + Reveal Card Stage (no scrolling needed) */}
      <AnimatePresence mode="wait">
        <motion.div
          key={gift.id}
          initial={{ opacity: 0, scale: 0.92, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: -10 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="w-full flex flex-col items-center min-h-0 shrink"
        >
          {/* Floating Interactive Gift Box */}
          <div className="relative flex flex-col items-center justify-center my-1 sm:my-2 shrink-0">
            {/* Sparkles & Hearts Burst on Open */}
            <AnimatePresence>
              {isOpened &&
                BURST_ITEMS.map((item, i) => (
                  <motion.span
                    key={`${gift.id}-burst-${i}`}
                    initial={{ opacity: 1, x: 0, y: 0, scale: 0.5 }}
                    animate={{ opacity: 0, x: item.x, y: item.y, scale: 1.35 }}
                    transition={{ duration: 0.85, delay: item.delay, ease: 'easeOut' }}
                    className="absolute pointer-events-none select-none z-20"
                  >
                    <BurstVector kind={item.kind} />
                  </motion.span>
                ))}
            </AnimatePresence>

            <motion.button
              type="button"
              onClick={handleOpenGift}
              disabled={isOpened}
              whileHover={!isOpened ? { scale: 1.06, y: -4 } : undefined}
              whileTap={!isOpened ? { scale: 0.95 } : undefined}
              aria-label={
                isOpened
                  ? `Gift ${gift.id} opened`
                  : `Open Gift ${gift.id}`
              }
              className={`relative flex flex-col items-center min-w-[44px] min-h-[44px] touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 rounded-2xl p-1.5 sm:p-2 ${
                isOpened ? 'cursor-default' : 'animate-float-gentle cursor-pointer'
              }`}
            >
              {/* Soft glow halo */}
              <div
                className={`absolute inset-0 rounded-full blur-xl transition-opacity duration-500 ${
                  isOpened ? 'bg-amber-200/40 opacity-100' : 'bg-pink-400/25 opacity-75'
                }`}
              />

              {/* Flip-open Gift Lid */}
              <motion.div
                animate={
                  isOpened
                    ? { y: -18, x: -12, rotate: -22, opacity: 0.92 }
                    : { y: 0, x: 0, rotate: 0, opacity: 1 }
                }
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
                className={`relative z-10 ${
                  isOpened ? 'w-24 sm:w-32 h-5 sm:h-7' : 'w-28 sm:w-36 h-6 sm:h-8'
                } rounded-lg bg-gradient-to-r ${gift.boxGradient} border border-white/30 shadow-md flex items-center justify-center transition-all`}
              >
                {/* Bow on top */}
                <div className="absolute -top-3 flex items-center gap-0.5">
                  <span
                    className="w-3.5 h-3 rounded-full border-2"
                    style={{ borderColor: gift.ribbonColor }}
                  />
                  <span
                    className="w-3.5 h-3 rounded-full border-2"
                    style={{ borderColor: gift.ribbonColor }}
                  />
                </div>
                <div
                  className="w-3.5 h-full"
                  style={{ backgroundColor: gift.ribbonColor, opacity: 0.9 }}
                />
              </motion.div>

              {/* Gift Box Body */}
              <div
                className={`relative z-10 ${
                  isOpened ? 'w-20 h-16 sm:w-28 sm:h-24' : 'w-24 h-20 sm:w-32 sm:h-28'
                } -mt-1 rounded-b-2xl rounded-t-sm bg-gradient-to-br ${gift.boxGradient} border border-white/25 shadow-2xl flex items-center justify-center overflow-hidden transition-all`}
              >
                <div
                  className="absolute inset-y-0 w-3.5"
                  style={{ backgroundColor: gift.ribbonColor, opacity: 0.88 }}
                />
                <div
                  className="absolute inset-x-0 h-3"
                  style={{ backgroundColor: gift.ribbonColor, opacity: 0.88 }}
                />
                <span className="relative z-10 flex items-center justify-center">
                  {isOpened ? (
                    <GiftEffectIcon effectType={gift.effectType} className="w-6 h-6 sm:w-9 sm:h-9" />
                  ) : (
                    <Gift className="w-6 h-6 sm:w-9 sm:h-9 text-amber-100 drop-shadow" aria-hidden="true" />
                  )}
                </span>
              </div>

              {!isOpened && (
                <span className="mt-2 text-xs font-medium text-pink-100/90">
                  Tap the gift box to open
                </span>
              )}
            </motion.button>
          </div>

          {/* Wish Text Card + Next Button right below opened box */}
          <AnimatePresence>
            {isOpened && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-md mt-1.5 sm:mt-2 flex flex-col items-center gap-2.5 sm:gap-3.5 min-h-0"
              >
                <div className="w-full max-h-[24dvh] overflow-y-auto overscroll-contain rounded-2xl glass-panel px-4 py-3 sm:p-5 text-center border border-amber-200/35">
                  <p
                    lang="bn"
                    className="font-bangla inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-semibold text-amber-200 mb-0.5 sm:mb-1"
                  >
                    <GiftEffectIcon effectType={gift.effectType} className="w-3.5 h-3.5 shrink-0" />
                    <span>{gift.title}</span>
                  </p>
                  <p
                    lang="bn"
                    className="font-bangla text-xs sm:text-base text-rose-50 leading-relaxed break-words"
                  >
                    &ldquo;{gift.wish}&rdquo;
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleNextGift}
                  className="shrink-0 min-h-[44px] touch-manipulation animate-shimmer-glow inline-flex items-center justify-center gap-2 px-7 py-2.5 sm:py-3 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-105 shadow-xl transition-all cursor-pointer"
                >
                  {isLastGift ? (
                    <>
                      <Cake className="w-4 h-4" />
                      <span>Continue</span>
                    </>
                  ) : (
                    <>
                      <span>Next</span>
                      <Gift className="w-4 h-4" />
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
