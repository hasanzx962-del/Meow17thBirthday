import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Camera, MailOpen, Sparkles } from 'lucide-react';
import { BIRTHDAY_PERSON, SECRET_LETTER_PARAGRAPHS } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';
import { SvgWaxEnvelope } from '../VectorIcons';

interface Level9LetterProps {
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

const FULL_LETTER = SECRET_LETTER_PARAGRAPHS.join('\n\n');

export function Level9Letter({ onMeowSpeak, onNext }: Level9LetterProps) {
  const [opened, setOpened] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const scrollBoxRef = useRef<HTMLDivElement | null>(null);
  const userScrolledRef = useRef(false);

  const isComplete = charCount >= FULL_LETTER.length;

  useEffect(() => {
    if (!opened || isComplete) return;

    const timer = window.setInterval(() => {
      setCharCount((c) => {
        const next = Math.min(FULL_LETTER.length, c + 3);
        if (next % 9 === 0) {
          audioEngine.playTypeTick();
        }
        return next;
      });
    }, 24);

    return () => window.clearInterval(timer);
  }, [opened, isComplete]);

  useEffect(() => {
    const el = scrollBoxRef.current;
    if (!el || !opened || isComplete || userScrolledRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [charCount, opened, isComplete]);

  const handleOpenEnvelope = () => {
    if (opened) return;
    userScrolledRef.current = false;
    setOpened(true);
    audioEngine.playChime();
    onMeowSpeak(
      `হুশ... ${BIRTHDAY_PERSON.createdBy} মন ছুঁয়ে যাওয়া এই চিঠিটা বিশেষ করে তোমার জন্য লিখেছে, ${BIRTHDAY_PERSON.shortName}!`
    );
  };

  const handleRevealAll = () => {
    setCharCount(FULL_LETTER.length);
  };

  return (
    <section className="w-full h-full max-w-3xl mx-auto flex flex-col min-h-0 px-1 sm:px-6">
      <div className="shrink-0 text-center mb-2 sm:mb-4">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1">
          Level 9 · Secret Letter
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
          A Heartfelt Letter for {BIRTHDAY_PERSON.shortName}
        </h2>
        <p lang="bn" className="font-bangla text-xs sm:text-base text-purple-200/85 mt-0.5 sm:mt-1 line-clamp-1 sm:line-clamp-none">
          {opened
            ? `তোমার ১৭তম জন্মদিন উপলক্ষে ${BIRTHDAY_PERSON.createdBy}-এর পক্ষ থেকে`
            : 'তোমার ব্যক্তিগত চিঠি পড়তে সোনালি Wax seal-টাতে tap করো।'}
        </p>
      </div>

      {!opened ? (
        <div className="flex-1 min-h-0 flex items-center justify-center py-2">
          <motion.button
            type="button"
            onClick={handleOpenEnvelope}
            whileHover={{ scale: 1.04, y: -4 }}
            whileTap={{ scale: 0.97 }}
            aria-label="Open secret birthday envelope"
            className="animate-shimmer-glow w-full max-w-md min-h-[44px] touch-manipulation rounded-3xl glass-panel px-5 py-5 sm:p-8 text-center cursor-pointer relative overflow-hidden"
          >
            {/* Envelope Flap Visual */}
            <div className="mx-auto mb-3 sm:mb-5 w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-rose-400 to-pink-600 border-2 border-amber-200/70 flex items-center justify-center shadow-xl">
              <SvgWaxEnvelope className="w-8 h-8 sm:w-10 sm:h-10" />
            </div>
            <p className="font-display text-lg sm:text-2xl font-bold text-amber-100 mb-0.5 sm:mb-1">
              For: {BIRTHDAY_PERSON.fullName}
            </p>
            <p className="text-xs sm:text-sm text-pink-200/85 mb-3 sm:mb-4">
              Nickname: {BIRTHDAY_PERSON.nickname} · Age: {BIRTHDAY_PERSON.age}
            </p>
            <span className="inline-flex items-center gap-2 px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-amber-200/20 border border-amber-200/40 text-xs font-semibold text-amber-100">
              <MailOpen className="w-4 h-4" />
              Tap Wax Seal to Open
            </span>
          </motion.button>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4 }}
            className="flex-1 min-h-0 flex flex-col rounded-3xl glass-panel px-4 py-3 sm:px-8 sm:py-6 relative"
          >
            <div className="shrink-0 flex items-center justify-between gap-2 border-b border-white/15 pb-2.5 mb-2.5 sm:pb-3.5 sm:mb-4">
              <span className="text-[11px] sm:text-xs font-medium text-pink-200/90 truncate">
                For: {BIRTHDAY_PERSON.fullName}
              </span>
              {!isComplete && (
                <button
                  type="button"
                  onClick={handleRevealAll}
                  className="min-h-[44px] -my-2 px-3.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-amber-100 transition-colors cursor-pointer touch-manipulation shrink-0 inline-flex items-center"
                >
                  Reveal All
                </button>
              )}
            </div>

            <div
              ref={scrollBoxRef}
              onScroll={() => {
                const el = scrollBoxRef.current;
                if (!el || isComplete) return;
                const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 36;
                userScrolledRef.current = !nearBottom;
              }}
              lang="bn"
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain scroll-smooth font-bangla whitespace-pre-line text-[14px] sm:text-base leading-[1.85] text-rose-50/95 font-normal pr-2 sm:pr-3"
            >
              {FULL_LETTER.slice(0, charCount)}
              {!isComplete && (
                <span className="inline-block w-0.5 h-5 bg-pink-300 ml-0.5 align-middle animate-pulse" />
              )}
            </div>

            {isComplete && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="shrink-0 mt-2.5 pt-2.5 sm:mt-4 sm:pt-4 border-t border-white/15 text-center"
              >
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playFanfare();
                    onNext();
                  }}
                  className="min-h-[44px] touch-manipulation animate-shimmer-glow inline-flex items-center gap-2 px-6 py-2.5 sm:px-8 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-105 shadow-xl transition-all cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>View Photo Album</span>
                  <Camera className="w-4 h-4" />
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
