import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Cake,
  Camera,
  Cat,
  Clover,
  CloudSun,
  Coffee,
  Compass,
  Crown,
  Feather,
  Flower2,
  Gem,
  Gift,
  Heart,
  Leaf,
  Moon,
  Music,
  Palette,
  Plane,
  Rainbow,
  Shield,
  Smile,
  Sparkles,
  Star,
  Sun,
  Sunrise,
  Trophy,
  Users,
  Wand2,
} from 'lucide-react';
import { BIRTHDAY_PERSON, TREASURE_WISHES } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';
import { RoyalTreasureChest } from '../RoyalTreasureChest';
import { SvgFacetedGem } from '../VectorIcons';

interface Level7TreasureProps {
  onUnlockBadge: (id: string) => void;
  onTriggerBurst: () => void;
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

const ICON_MAP: Record<string, typeof Star> = {
  sun: Sun,
  smile: Smile,
  shield: Shield,
  cat: Cat,
  cloud: CloudSun,
  users: Users,
  palette: Palette,
  trophy: Trophy,
  moon: Moon,
  heart: Heart,
  clover: Clover,
  feather: Feather,
  flower: Flower2,
  music: Music,
  compass: Compass,
  camera: Camera,
  sparkles: Sparkles,
  gift: Gift,
  book: BookOpen,
  coffee: Coffee,
  star: Star,
  plane: Plane,
  leaf: Leaf,
  wand: Wand2,
  gem: Gem,
  cake: Cake,
  rainbow: Rainbow,
  crown: Crown,
  sunrise: Sunrise,
  award: Award,
};

type PageTab = '1-10' | '11-20' | '21-30' | 'all';

export function Level7Treasure({
  onUnlockBadge,
  onTriggerBurst,
  onMeowSpeak,
  onNext,
}: Level7TreasureProps) {
  const [chestOpen, setChestOpen] = useState(false);
  const [isOpening, setIsOpening] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [tab, setTab] = useState<PageTab>('1-10');
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
    };
  }, []);

  const handleOpenChest = () => {
    if (chestOpen || isOpening) return;
    setIsOpening(true);
    setIsPressed(false);
    audioEngine.playFanfare();
    onTriggerBurst();
    onUnlockBadge('treasure_keeper');
    onMeowSpeak(
      `ঝলমলে রত্ন আর ৩০টা জন্মদিনের wish শুধু ${BIRTHDAY_PERSON.fullName}-র জন্য! প্রতিটা tab-এ ক্লিক করে wish-গুলো পড়ে নাও!`
    );

    const delayMs = reducedMotion ? 200 : 980;
    openTimerRef.current = window.setTimeout(() => {
      setChestOpen(true);
    }, delayMs);
  };

  const visibleWishes =
    tab === '1-10'
      ? TREASURE_WISHES.slice(0, 10)
      : tab === '11-20'
      ? TREASURE_WISHES.slice(10, 20)
      : tab === '21-30'
      ? TREASURE_WISHES.slice(20, 30)
      : TREASURE_WISHES;

  return (
    <section className="w-full h-full max-w-6xl mx-auto flex flex-col min-h-0 px-1 sm:px-4">
      <div className="shrink-0 text-center mb-2 sm:mb-4">
        <p className="text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-pink-200/85 mb-0.5 sm:mb-1">
          Level 7 · Royal Treasure Chest
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-rose-50 text-balance leading-tight">
          {chestOpen
            ? `30 Radiant Wishes for ${BIRTHDAY_PERSON.shortName}`
            : 'Unlock the Magic Treasure Chest'}
        </h2>
        <p lang="bn" className="font-bangla text-xs sm:text-base text-purple-200/85 mt-1 line-clamp-2 sm:line-clamp-none">
          {chestOpen
            ? 'প্রতিটা ঝলমলে কার্ডে তোমার ১৭তম বছরের জন্য সুন্দর এক একটা দোয়া আর ভালোবাসা রয়েছে।'
            : '৩০টা ঝলমলে জন্মদিনের কার্ড পেতে রাজকীয় সিন্দুকটিতে tap করো।'}
        </p>
      </div>

      {!chestOpen ? (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center py-1 sm:py-4">
          <motion.button
            type="button"
            onClick={handleOpenChest}
            onHoverStart={() => setIsHovered(true)}
            onHoverEnd={() => {
              setIsHovered(false);
              setIsPressed(false);
            }}
            onPointerDown={() => setIsPressed(true)}
            onPointerUp={() => setIsPressed(false)}
            onPointerCancel={() => setIsPressed(false)}
            whileHover={reducedMotion ? undefined : { scale: 1.03, y: -3 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            disabled={isOpening}
            aria-label="Open magic treasure chest"
            className="animate-shimmer-glow relative min-w-[44px] min-h-[44px] touch-manipulation rounded-3xl glass-panel px-5 py-4 sm:px-12 sm:py-9 flex flex-col items-center justify-center gap-2.5 sm:gap-4 cursor-pointer overflow-visible disabled:cursor-default"
          >
            <RoyalTreasureChest
              isHovered={isHovered}
              isPressed={isPressed}
              isOpening={isOpening}
              reducedMotion={reducedMotion}
            />
            <span className="inline-flex items-center gap-2 font-display text-base sm:text-xl font-bold text-amber-100">
              <span>Tap Chest to Open</span>
              <SvgFacetedGem className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
            </span>
          </motion.button>
        </div>
      ) : (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="flex-1 min-h-0 flex flex-col"
          >
            {/* Segmented Filter Tabs */}
            <div className="shrink-0 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mb-2 sm:mb-4">
              {(
                [
                  { id: '1-10', label: 'Wishes 1–10' },
                  { id: '11-20', label: 'Wishes 11–20' },
                  { id: '21-30', label: 'Wishes 21–30' },
                  { id: 'all', label: 'All 30' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playPop();
                    setTab(item.id);
                  }}
                  className={`min-h-[44px] touch-manipulation px-3 py-2 sm:px-4 rounded-xl text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                    tab === item.id
                      ? 'bg-gradient-to-r from-pink-300 to-amber-200 text-[#1b0b2e] shadow-md'
                      : 'bg-white/8 text-purple-100 hover:bg-white/15 border border-white/15'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* 30 Wish Cards Grid (internal scroll so header and Continue CTA stay visible) */}
            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-3.5 pb-1">
                {visibleWishes.map((wish, index) => {
                  const IconComp = ICON_MAP[wish.icon] ?? Sparkles;
                  return (
                    <motion.div
                      key={wish.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(index * 0.03, 0.35) }}
                      whileHover={{ y: -4, scale: 1.02 }}
                      className={`rounded-2xl p-3.5 sm:p-4 bg-gradient-to-br ${wish.accent} backdrop-blur-md border border-white/20 shadow-lg flex flex-col justify-between gap-2`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/15 flex items-center justify-center text-amber-200">
                          <IconComp className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-semibold text-pink-100/80 tabular-nums">
                          #{wish.id}
                        </span>
                      </div>
                      <div>
                        <h3 lang="bn" className="font-bangla text-sm sm:text-base font-bold text-rose-50 mb-1">
                          {wish.title}
                        </h3>
                        <p lang="bn" className="font-bangla text-xs text-purple-100/90 leading-relaxed">
                          {wish.message}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 pt-2.5 sm:pt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playChime();
                  onNext();
                }}
                className="min-h-[44px] touch-manipulation inline-flex items-center gap-2 px-6 py-2.5 sm:px-8 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-pink-300 to-amber-200 hover:brightness-105 shadow-xl transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Light the 17th Birthday Cake</span>
                <Cake className="w-4 h-4" />
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </AnimatePresence>
      )}
    </section>
  );
}
