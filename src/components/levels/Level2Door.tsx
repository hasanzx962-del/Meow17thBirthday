import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Gift, Sparkles } from 'lucide-react';
import { BIRTHDAY_PERSON } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';
import { GoldenKeyBadge } from '../GoldenKeyBadge';

interface Level2DoorProps {
  onUnlockBadge: (id: string) => void;
  onTriggerBurst: () => void;
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

export function Level2Door({
  onUnlockBadge,
  onTriggerBurst,
  onMeowSpeak,
  onNext,
}: Level2DoorProps) {
  const [doorOpen, setDoorOpen] = useState(false);
  const [keyHovered, setKeyHovered] = useState(false);
  const [keyTurning, setKeyTurning] = useState(false);
  const [burstTrigger, setBurstTrigger] = useState(0);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
    };
  }, []);

  const handleOpenDoor = () => {
    if (doorOpen || keyTurning) return;
    setKeyTurning(true);
    setBurstTrigger((n) => n + 1);

    unlockTimerRef.current = window.setTimeout(() => {
      setDoorOpen(true);
      audioEngine.playFanfare();
      onUnlockBadge('door_opener');
      onTriggerBurst();
      onMeowSpeak(
        `ইয়ে~! জাদুর দরজা খুলে গেছে ${BIRTHDAY_PERSON.shortName}-র জন্য! দেখো ভেতরে কত সুন্দর জন্মদিনের শুভেচ্ছা অপেক্ষা করছে!`
      );
    }, 260);
  };

  return (
    <section className="w-full h-full flex flex-col items-center justify-center min-h-0 px-2 sm:px-4">
      <div className="shrink-0 text-center mb-2 sm:mb-4 max-w-xl">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1.5">
          Level 2 · The 17th Portal
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
          {doorOpen ? 'The Starlight Portal Opens' : 'Click to Unlock the Portal'}
        </h2>
        <p lang="bn" className="font-bangla text-xs sm:text-base text-purple-200/85 mt-1 sm:mt-1.5 line-clamp-2">
          {doorOpen
            ? `চলো তোমার ১৭তম জন্মদিনের জাদুর জগতে প্রবেশ করি, ${BIRTHDAY_PERSON.nickname}!`
            : 'এই সোনালি খিলানের পেছনেই তোমার জন্য একটা উজ্জ্বল surprise লুকানো আছে।'}
        </p>
      </div>

      {/* Interactive 3D Door Frame */}
      <div className="relative w-full max-w-md flex flex-col items-center min-h-0 shrink">
        <div
          className="relative rounded-t-[8.75rem] p-2.5 sm:p-3 glass-panel flex items-stretch justify-center overflow-hidden"
          style={{
            perspective: '1100px',
            width: 'clamp(10.5rem, 34dvh, 17.5rem)',
            height: 'clamp(12rem, 36dvh, 22rem)',
          }}
        >
          {/* Inner glowing light behind the door */}
          <div
            className={`absolute inset-2.5 sm:inset-3 rounded-t-[8.125rem] transition-opacity duration-700 flex flex-col items-center justify-center p-3 sm:p-5 text-center overflow-y-auto ${
              doorOpen ? 'opacity-100' : 'opacity-20'
            }`}
            style={{
              background:
                'radial-gradient(circle at 50% 40%, rgba(253,230,138,0.48), rgba(244,114,182,0.28) 55%, rgba(28,15,54,0.92) 100%)',
            }}
          >
            <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-amber-200 mb-1.5 sm:mb-3 animate-twinkle shrink-0" />
            <h3 className="font-display text-base sm:text-2xl font-bold text-amber-100 mb-1 sm:mb-2">
              Sweet Seventeen!
            </h3>
            <p lang="bn" className="font-bangla text-[11px] sm:text-sm text-rose-50/95 leading-relaxed">
              শুভ ১৭তম জন্মদিন, <span className="font-semibold">{BIRTHDAY_PERSON.fullName}</span>!
              এই দরজাটা যেন খুলে দেয় আনন্দে, সুন্দর বন্ধুত্বে, সাফল্যে আর অফুরন্ত হাসিতে ভরা একটা নতুন বছর।
            </p>
            <p className="mt-1.5 sm:mt-3 text-[10px] sm:text-[11px] text-pink-200/90 italic">
              — With warmest wishes, {BIRTHDAY_PERSON.createdBy}
            </p>
          </div>

          {/* Swinging Door Panel */}
          <motion.button
            type="button"
            onClick={handleOpenDoor}
            onPointerEnter={(e) => {
              if (!doorOpen && !keyTurning && e.pointerType === 'mouse') {
                setKeyHovered(true);
                setBurstTrigger((n) => n + 1);
              }
            }}
            onPointerLeave={() => setKeyHovered(false)}
            disabled={doorOpen}
            aria-label="Unlock the 17th birthday portal"
            animate={
              doorOpen
                ? { rotateY: -108, opacity: 0.12 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'left center', transformStyle: 'preserve-3d' }}
            className={`relative z-10 w-full h-full min-w-[44px] min-h-[44px] rounded-t-[8rem] border-2 border-amber-200/50 bg-gradient-to-b from-[#4a1e59] via-[#2f1447] to-[#1d0c30] flex flex-col items-center justify-center gap-2 sm:gap-4 shadow-2xl touch-manipulation ${
              doorOpen ? 'pointer-events-none' : 'cursor-pointer hover:border-amber-200/90 animate-shimmer-glow'
            }`}
          >
            {/* Archway ornament: Animated 4K Golden Key */}
            <GoldenKeyBadge
              isHovered={keyHovered}
              isTurning={keyTurning}
              burstTrigger={burstTrigger}
            />
            <div className="px-3 text-center">
              <span className="font-display text-sm sm:text-lg font-semibold text-amber-100 block">
                17th Birthday Portal
              </span>
              <span className="text-[11px] sm:text-xs text-pink-200/85">Click to Unlock</span>
            </div>
            {/* Glowing doorknob */}
            <div className="absolute right-4 sm:right-5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-gradient-to-br from-amber-200 to-amber-500 shadow-[0_0_16px_rgba(253,230,138,0.9)]" />
          </motion.button>
        </div>

        <AnimatePresence>
          {doorOpen && (
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="mt-2.5 sm:mt-5 shrink-0"
            >
              <button
                type="button"
                onClick={() => {
                  audioEngine.playChime();
                  onNext();
                }}
                className="min-h-[44px] touch-manipulation inline-flex items-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-105 shadow-lg transition-all cursor-pointer"
              >
                <Gift className="w-4 h-4" />
                <span>Enter Gift Kingdom</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
