import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AmbientCanvas } from './components/AmbientCanvas';
import { FireworksCanvas, FireworksHandle } from './components/FireworksCanvas';
import { FloatingDecorations } from './components/FloatingDecorations';
import { LoadingScreen } from './components/LoadingScreen';
import { HeaderHUD } from './components/HeaderHUD';
import { MeowCompanion } from './components/MeowCompanion';
import { AchievementsModal } from './components/AchievementsModal';
import { BadgeSvgIcon } from './components/VectorIcons';
import { Level1Welcome } from './components/levels/Level1Welcome';
import { Level2Door } from './components/levels/Level2Door';
import { Level3Gifts } from './components/levels/Level3Gifts';
import { Level4Butterflies } from './components/levels/Level4Butterflies';
import { Level5Balloons } from './components/levels/Level5Balloons';
import { Level6Stars } from './components/levels/Level6Stars';
import { Level7Treasure } from './components/levels/Level7Treasure';
import { Level8Cake } from './components/levels/Level8Cake';
import { Level9Letter } from './components/levels/Level9Letter';
import { Level10PhotoAlbum } from './components/levels/Level10PhotoAlbum';
import { Level10Celebration } from './components/levels/Level10Celebration';
import { ACHIEVEMENTS } from './data/birthdayData';
import { AchievementBadge, LevelId, MeowMood } from './types';
import { audioEngine, CAKE_LYRICS } from './utils/audioEngine';

export default function App() {
  const [loading, setLoading] = useState(true);
  const [currentLevel, setCurrentLevel] = useState<LevelId>(1);
  const [highestUnlocked, setHighestUnlocked] = useState<LevelId>(1);
  const [musicOn, setMusicOn] = useState(true);
  const [sfxOn, setSfxOn] = useState(true);
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [badgesOpen, setBadgesOpen] = useState(false);
  const [toastBadge, setToastBadge] = useState<AchievementBadge | null>(null);
  const [meowMessage, setMeowMessage] = useState<string | null>(null);
  const [meowMood, setMeowMood] = useState<MeowMood>('happy');
  const [activeLyricIdx, setActiveLyricIdx] = useState<number | null>(null);

  const fireworksRef = useRef<FireworksHandle | null>(null);

  // Start the soft slow Happy Birthday background music on user's first tap/key
  useEffect(() => {
    const handleFirstGesture = () => {
      audioEngine.unlockAndStartIfEnabled();
    };

    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const getDefaultMoodForLevel = (lvl: LevelId): MeowMood => {
    if (lvl === 4 || lvl === 5) return 'wink';
    if (lvl === 6 || lvl === 7 || lvl === 10) return 'sparkle';
    if (lvl === 9) return 'cozy';
    if (lvl === 8 || lvl === 11) return 'excited';
    return 'happy';
  };

  const advanceToLevel = useCallback((next: LevelId) => {
    if (next !== 8) {
      setActiveLyricIdx(null);
      audioEngine.stopSpecialCakeSong();
      if (audioEngine.getMusicEnabled()) {
        audioEngine.startMusic();
      }
    }
    if (next !== 11) {
      fireworksRef.current?.stopOverlayShow();
    }
    setCurrentLevel(next);
    setHighestUnlocked((prev) => (next > prev ? next : prev));
    setMeowMessage(null);
    setMeowMood(getDefaultMoodForLevel(next));
  }, []);

  const handleUnlockBadge = useCallback((badgeId: string) => {
    setUnlockedBadges((prev) => {
      if (prev.includes(badgeId)) return prev;
      const found = ACHIEVEMENTS.find((b) => b.id === badgeId) ?? null;
      if (found) {
        setToastBadge(found);
        window.setTimeout(() => {
          setToastBadge((curr) => (curr?.id === found.id ? null : curr));
        }, 3600);
      }
      return [...prev, badgeId];
    });
  }, []);

  const handleMeowSpeak = useCallback((msg: string) => {
    setMeowMessage(msg);
    setMeowMood('excited');
  }, []);

  const handlePetMeow = useCallback(
    (totalPets: number) => {
      setMeowMood('cozy');
      if (totalPets >= 5) {
        handleUnlockBadge('meow_bestie');
      }
    },
    [handleUnlockBadge]
  );

  const handleToggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    audioEngine.setMusicEnabled(next);
    if (!next) {
      setActiveLyricIdx(null);
    }
  };

  const handleToggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    audioEngine.setSfxEnabled(next);
    if (next) {
      audioEngine.playPop();
    }
  };

  const handleStartAdventure = () => {
    if (musicOn) {
      audioEngine.setMusicEnabled(true);
      audioEngine.startMusic();
    }
    audioEngine.playChime();
    fireworksRef.current?.launchConfetti(60);
    advanceToLevel(2);
  };

  const handleStartCakeSong = useCallback(() => {
    audioEngine.playSpecialCakeSong(
      (idx) => setActiveLyricIdx(idx),
      () => setActiveLyricIdx(null)
    );
  }, []);

  const handleStartBlowFireworks = useCallback((onComplete: () => void) => {
    setMeowMood('excited');
    fireworksRef.current?.launchCakeShow(9000, onComplete);
  }, []);

  const handleReplay = () => {
    advanceToLevel(1);
    setMeowMessage('Meow~! চলো আবার প্রথম থেকে ১৭তম জন্মদিনের জাদু উপভোগ করি!');
    setMeowMood('happy');
  };

  return (
    <div className="app-viewport-shell relative flex flex-col text-rose-50 selection:bg-pink-400/35 selection:text-white">
      <AnimatePresence>
        {loading && <LoadingScreen onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      {/* Atmospheric Layers */}
      <AmbientCanvas mood={meowMood} />
      <FloatingDecorations level={currentLevel} mood={meowMood} />
      <FireworksCanvas ref={fireworksRef} continuous={currentLevel === 11} />

      {/* Top Navigation & Audio HUD */}
      <HeaderHUD
        currentLevel={currentLevel}
        highestUnlocked={highestUnlocked}
        onSelectLevel={(lvl) => advanceToLevel(lvl)}
        musicOn={musicOn}
        sfxOn={sfxOn}
        onToggleMusic={handleToggleMusic}
        onToggleSfx={handleToggleSfx}
        unlockedBadgeCount={unlockedBadges.length}
        totalBadgeCount={ACHIEVEMENTS.length}
        onOpenBadges={() => setBadgesOpen(true)}
      />

      {/* Top-of-Screen Synced Lyrics during Special Cake Song */}
      <div className="fixed top-16 sm:top-18 inset-x-0 z-40 pointer-events-none flex justify-center px-3">
        <AnimatePresence mode="wait">
          {activeLyricIdx !== null && CAKE_LYRICS[activeLyricIdx] && (
            <motion.div
              key={activeLyricIdx}
              initial={{ opacity: 0, y: -10, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
              className="rounded-2xl bg-[#160b2e]/85 backdrop-blur-md border border-amber-200/35 px-4 py-1.5 sm:px-8 sm:py-2.5 shadow-[0_0_32px_rgba(253,230,138,0.35)] text-center"
            >
              <p className="font-lyrics text-2xl sm:text-5xl text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-pink-200 to-rose-100 drop-shadow-[0_0_16px_rgba(253,230,138,0.65)] leading-snug py-0.5">
                {CAKE_LYRICS[activeLyricIdx]}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Badge Unlock Toast */}
      <AnimatePresence>
        {toastBadge && (
          <motion.div
            initial={{ opacity: 0, x: 24, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 24, scale: 0.95 }}
            className="fixed top-16 right-3 z-40 max-w-xs rounded-2xl glass-panel px-3.5 py-2.5 flex items-center gap-2.5 pointer-events-none"
          >
            <span className="w-8 h-8 rounded-xl bg-amber-300/20 border border-amber-200/35 flex items-center justify-center shrink-0">
              <BadgeSvgIcon icon={toastBadge.icon} className="w-4 h-4" />
            </span>
            <div className="text-left">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                Badge Unlocked!
              </p>
              <p className="text-xs sm:text-sm font-semibold text-rose-50">{toastBadge.title}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* One-Screen Responsive Stage + Dedicated Meow Guide Area (Zero Overlap) */}
      <div className="stage-meow-layout relative z-10 flex-1 min-h-0 flex flex-col overflow-hidden">
        <main className="relative z-10 flex-1 min-h-0 min-w-0 flex flex-col items-center justify-center overflow-hidden px-2.5 sm:px-6 py-1.5 sm:py-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentLevel}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-full h-full flex flex-col items-center justify-center min-h-0"
            >
              {currentLevel === 1 && <Level1Welcome onStart={handleStartAdventure} />}

              {currentLevel === 2 && (
                <Level2Door
                  onUnlockBadge={handleUnlockBadge}
                  onTriggerBurst={() => {
                    fireworksRef.current?.launchBurst(3);
                    fireworksRef.current?.launchConfetti(50);
                  }}
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => advanceToLevel(3)}
                />
              )}

              {currentLevel === 3 && (
                <Level3Gifts
                  onUnlockBadge={handleUnlockBadge}
                  onTriggerConfetti={() => fireworksRef.current?.launchConfetti(48)}
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => advanceToLevel(4)}
                />
              )}

              {currentLevel === 4 && (
                <Level4Butterflies
                  onUnlockBadge={handleUnlockBadge}
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => advanceToLevel(5)}
                />
              )}

              {currentLevel === 5 && (
                <Level5Balloons
                  onUnlockBadge={handleUnlockBadge}
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => advanceToLevel(6)}
                />
              )}

              {currentLevel === 6 && (
                <Level6Stars
                  onUnlockBadge={handleUnlockBadge}
                  onTriggerBurst={() => fireworksRef.current?.launchBurst(3)}
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => advanceToLevel(7)}
                />
              )}

              {currentLevel === 7 && (
                <Level7Treasure
                  onUnlockBadge={handleUnlockBadge}
                  onTriggerBurst={() => {
                    fireworksRef.current?.launchBurst(4);
                    fireworksRef.current?.launchConfetti(65);
                  }}
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => advanceToLevel(8)}
                />
              )}

              {currentLevel === 8 && (
                <Level8Cake
                  onUnlockBadge={handleUnlockBadge}
                  onStartCakeSong={handleStartCakeSong}
                  onAllLitCelebrate={() => fireworksRef.current?.launchConfetti(80)}
                  onStartBlowFireworks={handleStartBlowFireworks}
                  isCakeSongPlaying={activeLyricIdx !== null}
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => advanceToLevel(9)}
                />
              )}

              {currentLevel === 9 && (
                <Level9Letter
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => {
                    fireworksRef.current?.launchConfetti(60);
                    advanceToLevel(10);
                  }}
                />
              )}

              {currentLevel === 10 && (
                <Level10PhotoAlbum
                  onMeowSpeak={handleMeowSpeak}
                  onNext={() => {
                    fireworksRef.current?.launchBurst(5);
                    fireworksRef.current?.launchConfetti(110);
                    advanceToLevel(11);
                  }}
                />
              )}

              {currentLevel === 11 && (
                <Level10Celebration
                  unlockedBadgeCount={unlockedBadges.length}
                  onTriggerMegaFireworks={() => {
                    fireworksRef.current?.launchFinaleOverlayShow(7200);
                  }}
                  onOpenBadges={() => setBadgesOpen(true)}
                  onReplay={handleReplay}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Dedicated Non-Overlapping Meow Companion Area (Bottom in Portrait, Side in Compact Landscape) */}
        {!loading && (
          <aside className="stage-meow-aside relative z-20 shrink-0 w-full px-2.5 pb-1.5 sm:px-5 sm:pb-3 flex items-end justify-center">
            <MeowCompanion
              currentLevel={currentLevel}
              customMessage={meowMessage}
              mood={meowMood}
              onChangeMood={setMeowMood}
              onPetMeow={handlePetMeow}
            />
          </aside>
        )}
      </div>

      {/* Achievement Badges Modal */}
      <AchievementsModal
        open={badgesOpen}
        onClose={() => setBadgesOpen(false)}
        unlockedIds={unlockedBadges}
      />
    </div>
  );
}
