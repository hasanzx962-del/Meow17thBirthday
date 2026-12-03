import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircleHeart, Sparkles, X } from 'lucide-react';
import { MEOW_CHATTER, MEOW_LEVEL_TIPS } from '../data/birthdayData';
import { LevelId, MeowMood } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { MoodFaceIcon, SvgHeart } from './VectorIcons';

interface MeowCompanionProps {
  currentLevel: LevelId;
  customMessage: string | null;
  mood: MeowMood;
  onChangeMood: (mood: MeowMood) => void;
  onPetMeow: (totalPets: number) => void;
}

const MOOD_CONFIG: Record<
  MeowMood,
  { label: string; aura: string; reaction: string }
> = {
  happy: {
    label: 'Happy',
    aura: 'bg-pink-400/25 group-hover:bg-pink-400/40',
    reaction: 'Meow~ আজকের পুরো দিনটা তোমার হাসিতে ভরে থাকুক, Ayesha!',
  },
  excited: {
    label: 'Excited',
    aura: 'bg-amber-300/35 group-hover:bg-amber-300/50',
    reaction: 'Meee-ow!! অনেক বেশি আনন্দ লাগছে! তোমার ১৭তম জন্মদিন যেন সেরা হয়!',
  },
  wink: {
    label: 'Wink',
    aura: 'bg-purple-400/30 group-hover:bg-purple-400/45',
    reaction: 'Purr~ একটু দুষ্টু আর অনেক বেশি কিউট মুডে আছি আজ!',
  },
  sparkle: {
    label: 'Sparkle',
    aura: 'bg-sky-300/30 group-hover:bg-sky-300/45',
    reaction: 'তারার আলো আর Meow magic... তোমার সব স্বপ্ন যেন পূরণ হয়!',
  },
  cozy: {
    label: 'Cozy',
    aura: 'bg-rose-400/30 group-hover:bg-rose-400/45',
    reaction: 'Purrrr... অনেক আরামদায়ক আর ভালোবাসাময় একটা মুড, Ayesha!',
  },
};

const MOOD_ORDER: MeowMood[] = ['happy', 'excited', 'wink', 'sparkle', 'cozy'];

export function MeowCompanion({
  currentLevel,
  customMessage,
  mood,
  onChangeMood,
  onPetMeow,
}: MeowCompanionProps) {
  const [bubbleOpen, setBubbleOpen] = useState(true);
  const [moodMenuOpen, setMoodMenuOpen] = useState(false);
  const [expandedText, setExpandedText] = useState(false);
  const [petCount, setPetCount] = useState(0);
  const [localLine, setLocalLine] = useState<string | null>(null);
  const [floatingHearts, setFloatingHearts] = useState<number[]>([]);

  useEffect(() => {
    setLocalLine(null);
    setBubbleOpen(true);
    setMoodMenuOpen(false);
    setExpandedText(false);
  }, [currentLevel]);

  useEffect(() => {
    if (customMessage) {
      setLocalLine(customMessage);
      setBubbleOpen(true);
      setExpandedText(false);
    }
  }, [customMessage]);

  const activeText = localLine || MEOW_LEVEL_TIPS[currentLevel] || MEOW_CHATTER[0];
  const activeMoodCfg = MOOD_CONFIG[mood];

  const handleCatClick = () => {
    audioEngine.playMeow();
    const nextPets = petCount + 1;
    setPetCount(nextPets);
    onPetMeow(nextPets);

    const heartId = Date.now() + Math.random();
    setFloatingHearts((prev) => [...prev.slice(-4), heartId]);
    window.setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((id) => id !== heartId));
    }, 1100);

    if (nextPets === 5) {
      onChangeMood('sparkle');
      setLocalLine(
        'Meeeow~!! ৫ বার আদর করে Secret Purr-fect Bestie badge আনলক করেছো! তুমি সেরা, Ayesha!'
      );
    } else {
      const randomLine = MEOW_CHATTER[Math.floor(Math.random() * MEOW_CHATTER.length)];
      setLocalLine(randomLine);
    }
    setBubbleOpen(true);
    setExpandedText(false);
  };

  const handleMoodSelect = (nextMood: MeowMood) => {
    audioEngine.playSparkle();
    onChangeMood(nextMood);
    setLocalLine(MOOD_CONFIG[nextMood].reaction);
    setBubbleOpen(true);
    setMoodMenuOpen(false);
    setExpandedText(false);
  };

  const handleTipClick = () => {
    audioEngine.playSparkle();
    setLocalLine(MEOW_LEVEL_TIPS[currentLevel]);
    setBubbleOpen(true);
    setMoodMenuOpen(false);
    setExpandedText(false);
  };

  return (
    <div className="meow-companion-card w-full max-w-2xl mx-auto flex items-end justify-center gap-2 sm:gap-3">
      {/* Compact Animated Anime Cat Button (>= 44px touch target) */}
      <div className="relative shrink-0">
        {/* Floating Hearts on Pet */}
        <AnimatePresence>
          {floatingHearts.map((id, i) => (
            <motion.span
              key={id}
              initial={{ opacity: 1, y: 0, x: (i % 2 === 0 ? -1 : 1) * 8, scale: 0.7 }}
              animate={{ opacity: 0, y: -44, scale: 1.2 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.95 }}
              className="absolute -top-3 left-5 text-pink-300 pointer-events-none select-none"
            >
              <SvgHeart className="w-4 h-4 drop-shadow-[0_0_8px_rgba(244,114,182,0.8)]" />
            </motion.span>
          ))}
        </AnimatePresence>

        <motion.button
          type="button"
          onClick={handleCatClick}
          whileHover={{ scale: 1.07, y: -2 }}
          whileTap={{ scale: 0.94 }}
          animate={
            mood === 'excited'
              ? { y: [0, -3, 0] }
              : mood === 'wink'
              ? { rotate: [0, -3, 3, 0] }
              : { y: 0, rotate: 0 }
          }
          transition={{ duration: 1.8, repeat: mood === 'excited' ? Infinity : 0 }}
          aria-label="Pet Meow companion"
          title={`Meow (${activeMoodCfg.label}) — Tap to pet`}
          className="relative group w-14 h-14 sm:w-18 sm:h-18 min-w-[44px] min-h-[44px] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 cursor-pointer select-none"
        >
          {/* Mood-based aura glow */}
          <div className={`absolute inset-1 rounded-full blur-md transition-colors ${activeMoodCfg.aura}`} />

          {/* Anime Cat SVG */}
          <svg
            viewBox="0 0 110 110"
            shapeRendering="geometricPrecision"
            className="relative w-full h-full drop-shadow-[0_6px_14px_rgba(12,6,30,0.65)]"
          >
            {/* Wagging tail */}
            <g className="animate-cat-tail">
              <path
                d="M78 86 Q100 78 96 60 Q94 52 88 56 Q88 68 74 78"
                fill="#FFF5F8"
                stroke="#F9A8D4"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="93" cy="57" r="4" fill="#FBCFE8" />
            </g>

            {/* Body */}
            <ellipse cx="52" cy="83" rx="22" ry="18" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="2.2" />
            {/* Pink ribbon collar */}
            <path d="M35 72 Q52 79 69 72" stroke="#F472B6" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <circle cx="52" cy="76" r="4" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1.2" />

            {/* Cute Little Paws */}
            <ellipse cx="41" cy="95" rx="6" ry="4" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.6" />
            <ellipse cx="63" cy="95" rx="6" ry="4" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="1.6" />

            {/* Left & Right Cat Ears */}
            <g className="animate-cat-ear">
              <polygon points="24,45 27,16 46,32" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="2.3" strokeLinejoin="round" />
              <polygon points="28,40 30,22 41,32" fill="#FBCFE8" />
            </g>
            <g>
              <polygon points="80,45 77,16 58,32" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="2.3" strokeLinejoin="round" />
              <polygon points="76,40 74,22 63,32" fill="#FBCFE8" />
            </g>

            {/* Tiny Golden Birthday Crown */}
            <polygon
              points="43,27 46,16 52,23 58,16 61,27"
              fill="#FDE68A"
              stroke="#F59E0B"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <circle cx="52" cy="23" r="1.5" fill="#F43F5E" />

            {/* Anime Head */}
            <ellipse cx="52" cy="52" rx="29" ry="24" fill="#FFF5F8" stroke="#F9A8D4" strokeWidth="2.3" />

            {/* Mood-Driven Anime Eyes */}
            {mood === 'cozy' && (
              <g>
                <path d="M35 51 Q40 45 45 51" stroke="#2E1065" strokeWidth="2.6" fill="none" strokeLinecap="round" />
                <path d="M59 51 Q64 45 69 51" stroke="#2E1065" strokeWidth="2.6" fill="none" strokeLinecap="round" />
              </g>
            )}

            {mood === 'wink' && (
              <g>
                <path d="M35 48 L44 51 L35 54" stroke="#2E1065" strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <ellipse cx="64" cy="50" rx="5.2" ry="6" fill="#2E1065" />
                <circle cx="66" cy="48" r="2" fill="#FFFFFF" />
                <circle cx="62.5" cy="52.5" r="1.1" fill="#F9A8D4" />
              </g>
            )}

            {mood === 'excited' && (
              <g className="animate-cat-blink">
                <ellipse cx="40" cy="50" rx="5.6" ry="6.4" fill="#2E1065" />
                <ellipse cx="64" cy="50" rx="5.6" ry="6.4" fill="#2E1065" />
                <path d="M40 45 L41.3 48.5 L44.8 49.8 L41.3 51.1 L40 54.6 L38.7 51.1 L35.2 49.8 L38.7 48.5 Z" fill="#FDE68A" />
                <path d="M64 45 L65.3 48.5 L68.8 49.8 L65.3 51.1 L64 54.6 L62.7 51.1 L59.2 49.8 L62.7 48.5 Z" fill="#FDE68A" />
              </g>
            )}

            {mood === 'sparkle' && (
              <g className="animate-cat-blink">
                <ellipse cx="40" cy="50" rx="5.4" ry="6.2" fill="#311068" />
                <ellipse cx="64" cy="50" rx="5.4" ry="6.2" fill="#311068" />
                <circle cx="42" cy="47.5" r="2.2" fill="#FFFFFF" />
                <circle cx="66" cy="47.5" r="2.2" fill="#FFFFFF" />
                <circle cx="38" cy="53" r="1.4" fill="#67E8F9" />
                <circle cx="62" cy="53" r="1.4" fill="#67E8F9" />
                <path d="M24 44 L25.5 47 L28.5 48.5 L25.5 50 L24 53 L22.5 50 L19.5 48.5 L22.5 47 Z" fill="#FDE68A" />
                <path d="M82 44 L83.5 47 L86.5 48.5 L83.5 50 L82 53 L80.5 50 L77.5 48.5 L80.5 47 Z" fill="#FDE68A" />
              </g>
            )}

            {mood === 'happy' && (
              <g className="animate-cat-blink">
                <ellipse cx="40" cy="50" rx="5.2" ry="6" fill="#2E1065" />
                <ellipse cx="64" cy="50" rx="5.2" ry="6" fill="#2E1065" />
                <circle cx="42" cy="48" r="2" fill="#FFFFFF" />
                <circle cx="66" cy="48" r="2" fill="#FFFFFF" />
                <circle cx="38.5" cy="52.5" r="1.1" fill="#F9A8D4" />
                <circle cx="62.5" cy="52.5" r="1.1" fill="#F9A8D4" />
              </g>
            )}

            {/* Blush cheeks */}
            <ellipse cx="30" cy="57" rx="5" ry="2.6" fill="#FDA4AF" opacity={mood === 'cozy' ? 0.9 : 0.72} />
            <ellipse cx="74" cy="57" rx="5" ry="2.6" fill="#FDA4AF" opacity={mood === 'cozy' ? 0.9 : 0.72} />

            {/* Whiskers */}
            <line x1="20" y1="53" x2="29" y2="54" stroke="#E879F9" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
            <line x1="19" y1="58" x2="29" y2="58" stroke="#E879F9" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
            <line x1="75" y1="54" x2="84" y2="53" stroke="#E879F9" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />
            <line x1="75" y1="58" x2="85" y2="58" stroke="#E879F9" strokeWidth="1.3" strokeLinecap="round" opacity="0.65" />

            {/* Cute nose & ":3" cat mouth */}
            <polygon points="50,55 54,55 52,58" fill="#FB7185" />
            <path
              d="M45 60 Q48.5 64 52 60 Q55.5 64 59 60"
              stroke="#581C87"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
          </svg>
        </motion.button>
      </div>

      {/* Compact Dedicated Bottom/Side Speech Bubble */}
      <AnimatePresence mode="wait">
        {bubbleOpen ? (
          <motion.div
            key="bubble"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.94 }}
            transition={{ duration: 0.2 }}
            className="relative flex-1 min-w-0 rounded-2xl glass-panel px-3 py-2 sm:px-4 sm:py-2.5 text-left"
          >
            {/* Floating Mood Picker Popover (tucked neatly behind Mood button to keep guide compact) */}
            <AnimatePresence>
              {moodMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.94 }}
                  transition={{ duration: 0.16 }}
                  className="absolute bottom-full right-2 mb-1.5 z-50 rounded-2xl glass-panel px-2 py-1.5 flex items-center gap-1 shadow-2xl border border-amber-200/35"
                >
                  {MOOD_ORDER.map((m) => {
                    const cfg = MOOD_CONFIG[m];
                    const active = mood === m;
                    return (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleMoodSelect(m)}
                        title={`Set Meow mood to ${cfg.label}`}
                        aria-label={`Set Meow mood to ${cfg.label}`}
                        className={`min-w-[40px] min-h-[40px] rounded-full flex items-center justify-center transition-all cursor-pointer ${
                          active
                            ? 'bg-pink-300/35 ring-1 ring-amber-200 scale-105'
                            : 'bg-white/8 hover:bg-white/18'
                        }`}
                      >
                        <MoodFaceIcon mood={m} className="w-5 h-5" />
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Compact Header Row with 44px Hit Targets */}
            <div className="flex items-center justify-between gap-1.5 mb-0.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold tracking-wide text-pink-200 truncate">
                <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                <span className="truncate">Meow · {activeMoodCfg.label}</span>
              </span>

              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setMoodMenuOpen((v) => !v)}
                  title="Change Meow Mood"
                  aria-label="Toggle Meow mood selector"
                  className="min-w-[44px] min-h-[44px] -my-2.5 inline-flex items-center justify-center rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
                >
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border transition-colors ${
                      moodMenuOpen
                        ? 'bg-pink-400/30 border-amber-200/60 text-amber-100'
                        : 'bg-white/10 hover:bg-white/18 border-white/15 text-purple-100'
                    }`}
                  >
                    <MoodFaceIcon mood={mood} className="w-3.5 h-3.5" />
                    <span>Mood</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleTipClick}
                  title="Show level hint"
                  className="min-w-[44px] min-h-[44px] -my-2.5 inline-flex items-center justify-center rounded-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
                >
                  <span className="text-[11px] px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 text-purple-100 transition-colors">
                    Hint
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMoodMenuOpen(false);
                    setBubbleOpen(false);
                  }}
                  aria-label="Minimize Meow speech bubble"
                  className="min-w-[44px] min-h-[44px] -my-2.5 -mr-1.5 inline-flex items-center justify-center rounded-lg text-purple-200/80 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Compact 2-3 Line Bangla Bubble (tap or scroll inside to read full text) */}
            <div
              onClick={() => setExpandedText((e) => !e)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setExpandedText((v) => !v);
                }
              }}
              aria-label="Toggle full Meow message"
              className={`overflow-y-auto overscroll-contain pr-1 cursor-pointer transition-all ${
                expandedText ? 'max-h-[6.8rem]' : 'max-h-[3.7rem] sm:max-h-[4.3rem]'
              }`}
            >
              <p
                lang="bn"
                className="font-bangla text-xs sm:text-[13px] leading-[1.55] text-rose-50/95 break-words"
              >
                {activeText}
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="bubble-pill"
            type="button"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={() => setBubbleOpen(true)}
            aria-label="Open Meow speech bubble"
            className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-full glass-panel text-xs font-medium text-pink-100 hover:bg-white/15 transition-colors cursor-pointer"
          >
            <MessageCircleHeart className="w-4 h-4 text-pink-300" />
            <MoodFaceIcon mood={mood} className="w-4 h-4" />
            <span>Meow · Open Guide</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
