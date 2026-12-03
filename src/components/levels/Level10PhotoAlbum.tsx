import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'motion/react';
import { ArrowRight, Camera, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { ALBUM_PHOTOS, BIRTHDAY_PERSON } from '../../data/birthdayData';
import { audioEngine } from '../../utils/audioEngine';

interface Level10PhotoAlbumProps {
  onMeowSpeak: (msg: string) => void;
  onNext: () => void;
}

export function Level10PhotoAlbum({ onMeowSpeak, onNext }: Level10PhotoAlbumProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [hasViewedAny, setHasViewedAny] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const selectedPhoto = selectedIndex !== null ? ALBUM_PHOTOS[selectedIndex] : null;

  const openPhoto = (idx: number) => {
    audioEngine.playSparkle();
    setDirection(1);
    setSelectedIndex(idx);
    if (!hasViewedAny) {
      setHasViewedAny(true);
      onMeowSpeak(
        `Aww, এই ছবিটা দারুণ সুন্দর, ${BIRTHDAY_PERSON.shortName}! Swipe করে বাকি সব ছবিও দেখে নাও!`
      );
    }
  };

  const closeViewer = useCallback(() => {
    audioEngine.playPop();
    setSelectedIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    audioEngine.playPop();
    setDirection(-1);
    setSelectedIndex((prev) =>
      prev === null ? null : (prev - 1 + ALBUM_PHOTOS.length) % ALBUM_PHOTOS.length
    );
  }, []);

  const showNext = useCallback(() => {
    audioEngine.playPop();
    setDirection(1);
    setSelectedIndex((prev) =>
      prev === null ? null : (prev + 1) % ALBUM_PHOTOS.length
    );
  }, []);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeViewer();
      } else if (e.key === 'ArrowLeft') {
        showPrev();
      } else if (e.key === 'ArrowRight') {
        showNext();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, closeViewer, showPrev, showNext]);

  const handleDragEnd = (
    _event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (info.offset.x < -55 || info.velocity.x < -300) {
      showNext();
    } else if (info.offset.x > 55 || info.velocity.x > 300) {
      showPrev();
    }
  };

  return (
    <section className="w-full h-full max-w-6xl mx-auto flex flex-col min-h-0 px-1 sm:px-4">
      {/* Header */}
      <div className="shrink-0 text-center mb-2 sm:mb-4">
        <p className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-medium uppercase tracking-[0.18em] text-amber-200/90 mb-0.5 sm:mb-1">
          <Camera className="w-3.5 h-3.5 text-amber-300" />
          Level 10 · Photo Album
        </p>
        <h2 className="font-display text-xl sm:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-pink-100 to-amber-200 text-balance leading-[1.25] py-0.5">
          {BIRTHDAY_PERSON.shortName}&apos;s Golden Memories
        </h2>
        <p lang="bn" className="font-bangla text-[11px] sm:text-base text-purple-200/85 mt-0.5 sm:mt-1 max-w-xl mx-auto line-clamp-1 sm:line-clamp-none">
          যেকোনো ছবিতে tap করে বড় স্ক্রিনে দেখো আর ডানে-বামে Swipe করে তোমার ১৭তম জন্মদিনের সুন্দর স্মৃতিগুলো ঘুরে এসো।
        </p>
      </div>

      {/* Scrapbook / Polaroid-Style Grid (scrolls internally inside stage) */}
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain py-2 pr-1">
        <div className="flex flex-wrap justify-center gap-3 sm:gap-6 lg:gap-7">
        {ALBUM_PHOTOS.map((photo, index) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, y: 26, scale: 0.93 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.55,
              delay: index * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-1rem)] lg:w-[calc(25%-1.35rem)]"
          >
            <div
              className="animate-float-gentle"
              style={{ animationDelay: `${(index * 0.45).toFixed(2)}s` }}
            >
              <motion.button
                type="button"
                onClick={() => openPhoto(index)}
                initial={{ rotate: photo.rotation }}
                whileHover={{ rotate: 0, y: -6, scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                aria-label={`View photo ${index + 1}: ${photo.caption}`}
                className="group relative w-full text-left rounded-2xl bg-gradient-to-b from-[#261248]/95 via-[#1c0d38]/95 to-[#14092b]/98 border border-amber-200/35 hover:border-amber-200/75 p-2.5 sm:p-3 pb-4 sm:pb-5 shadow-[0_14px_34px_rgba(6,2,18,0.65)] hover:shadow-[0_18px_42px_rgba(251,191,36,0.22)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                {/* Decorative Gold Washi Tape Strip */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-14 sm:w-16 h-4 rounded-sm bg-gradient-to-r from-amber-300/30 via-amber-200/55 to-amber-300/30 border border-amber-200/45 backdrop-blur-sm shadow-sm -rotate-2"
                />

                {/* Photo Frame */}
                <div className="relative overflow-hidden rounded-xl border border-amber-200/25 bg-[#0e061d] aspect-[4/5]">
                  <img
                    src={photo.src}
                    srcSet={`${photo.src} 1200w`}
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 22vw"
                    alt={photo.alt}
                    loading="eager"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#16092e]/35 via-transparent to-transparent pointer-events-none"
                  />
                </div>

                {/* Handwritten-Style Caption */}
                <div className="mt-2.5 sm:mt-3 px-1 text-center">
                  <p
                    lang="bn"
                    className="font-bangla text-sm sm:text-base font-medium leading-relaxed py-0.5 text-amber-100 drop-shadow-[0_2px_8px_rgba(253,230,138,0.25)]"
                  >
                    {photo.caption}
                  </p>
                </div>
              </motion.button>
            </div>
          </motion.div>
        ))}
        </div>
      </div>

      {/* Continue Button */}
      <div className="shrink-0 pt-2 sm:pt-3 text-center">
        <button
          type="button"
          onClick={() => {
            audioEngine.playChime();
            onNext();
          }}
          className="min-h-[44px] touch-manipulation animate-shimmer-glow inline-flex items-center gap-2.5 px-7 py-2.5 sm:px-8 sm:py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-[#1b0b2e] bg-gradient-to-r from-amber-200 via-pink-200 to-amber-300 hover:brightness-105 shadow-xl transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
        >
          <Sparkles className="w-4 h-4" />
          <span>Continue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Full-Screen Zoom Viewer with Swipe & Controls */}
      <AnimatePresence>
        {selectedPhoto && selectedIndex !== null && (
          <motion.div
            key="album-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={closeViewer}
            onTouchStart={(e) => {
              touchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = touchStartXRef.current;
              const endX = e.changedTouches[0]?.clientX ?? null;
              touchStartXRef.current = null;
              if (startX !== null && endX !== null) {
                const diff = endX - startX;
                if (diff < -45) showNext();
                else if (diff > 45) showPrev();
              }
            }}
            role="dialog"
            aria-modal="true"
            aria-label="Full-screen photo viewer"
            className="fixed inset-0 z-[80] bg-[#0b041c]/92 backdrop-blur-xl flex flex-col items-center justify-center p-3 sm:p-6"
          >
            {/* Top Bar: Counter & Close Button */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-4xl flex items-center justify-between mb-3 px-1"
            >
              <span className="px-3.5 py-1.5 rounded-full bg-white/10 border border-amber-200/30 text-xs font-semibold text-amber-100 tabular-nums">
                {selectedIndex + 1} / {ALBUM_PHOTOS.length}
              </span>

              <button
                type="button"
                onClick={closeViewer}
                aria-label="Close photo viewer"
                className="w-11 h-11 min-w-[44px] min-h-[44px] touch-manipulation rounded-full bg-white/12 hover:bg-white/22 border border-amber-200/35 text-amber-100 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Polaroid Lightbox Card with Zoom & Swipe */}
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-3xl flex items-center justify-center"
            >
              {/* Previous Button */}
              <button
                type="button"
                onClick={showPrev}
                aria-label="Previous photo"
                className="absolute left-1 sm:-left-14 z-10 w-11 h-11 min-w-[44px] min-h-[44px] touch-manipulation rounded-full bg-[#1a0b34]/85 hover:bg-[#2a1352] border border-amber-200/40 text-amber-100 flex items-center justify-center shadow-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={selectedPhoto.id}
                  custom={direction}
                  initial={{ opacity: 0, scale: 0.84, x: direction * 36 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.88, x: direction * -36 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.25}
                  onDragEnd={handleDragEnd}
                  className="w-full rounded-3xl bg-gradient-to-b from-[#27134b]/95 via-[#1b0c36]/95 to-[#130728]/98 border border-amber-200/40 p-3 sm:p-4 pb-4 sm:pb-5 shadow-[0_24px_60px_rgba(4,1,12,0.85)] cursor-grab active:cursor-grabbing select-none"
                >
                  <div className="rounded-2xl overflow-hidden bg-[#0c051a] border border-amber-200/20 flex items-center justify-center">
                    <img
                      src={selectedPhoto.src}
                      sizes="(max-width: 768px) 92vw, 72vw"
                      alt={selectedPhoto.alt}
                      draggable={false}
                      decoding="sync"
                      className="max-h-[64dvh] sm:max-h-[68dvh] w-auto max-w-full object-contain mx-auto"
                    />
                  </div>
                  <div className="mt-3 text-center px-2">
                    <p
                      lang="bn"
                      className="font-bangla text-base sm:text-2xl font-medium leading-relaxed py-0.5 text-amber-100 drop-shadow-[0_2px_10px_rgba(253,230,138,0.3)]"
                    >
                      {selectedPhoto.caption}
                    </p>
                    <p lang="bn" className="font-bangla text-[11px] text-purple-200/75 mt-0.5">
                      অন্যান্য ছবি দেখতে ডানে বা বামে Swipe করো
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Next Button */}
              <button
                type="button"
                onClick={showNext}
                aria-label="Next photo"
                className="absolute right-1 sm:-right-14 z-10 w-11 h-11 min-w-[44px] min-h-[44px] touch-manipulation rounded-full bg-[#1a0b34]/85 hover:bg-[#2a1352] border border-amber-200/40 text-amber-100 flex items-center justify-center shadow-lg transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
