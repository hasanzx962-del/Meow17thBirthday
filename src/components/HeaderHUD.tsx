import { Award, Music, Volume2, VolumeX } from 'lucide-react';
import { BIRTHDAY_PERSON, LEVEL_META } from '../data/birthdayData';
import { LevelId } from '../types';

interface HeaderHUDProps {
  currentLevel: LevelId;
  highestUnlocked: LevelId;
  onSelectLevel: (level: LevelId) => void;
  musicOn: boolean;
  sfxOn: boolean;
  onToggleMusic: () => void;
  onToggleSfx: () => void;
  unlockedBadgeCount: number;
  totalBadgeCount: number;
  onOpenBadges: () => void;
}

export function HeaderHUD({
  currentLevel,
  highestUnlocked,
  onSelectLevel,
  musicOn,
  sfxOn,
  onToggleMusic,
  onToggleSfx,
  unlockedBadgeCount,
  totalBadgeCount,
  onOpenBadges,
}: HeaderHUDProps) {
  const progressPercent = Math.round(((currentLevel - 1) / (LEVEL_META.length - 1)) * 100);

  return (
    <header className="shrink-0 relative z-30 w-full backdrop-blur-xl bg-[#110a24]/80 border-b border-white/10">
      <div className="max-w-6xl mx-auto px-2.5 sm:px-6 h-11 sm:h-14 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Zone 1: Brand Title */}
        <button
          type="button"
          onClick={() => onSelectLevel(1)}
          className="font-display text-xs sm:text-lg font-bold text-rose-50 hover:text-pink-200 transition-colors whitespace-nowrap shrink-0 min-h-[44px] flex items-center px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 rounded-md"
        >
          {BIRTHDAY_PERSON.shortName}&apos;s 17th
        </button>

        {/* Zone 2: Progress Indicator (Desktop compact dots + bar) */}
        <div className="hidden md:flex flex-col items-center flex-1 max-w-md gap-1">
          <div className="w-full flex items-center justify-between text-xs text-purple-200/85">
            <span className="font-medium text-pink-100">
              Level {currentLevel} / {LEVEL_META.length} · {LEVEL_META[currentLevel - 1]?.label}
            </span>
            <span className="tabular-nums text-amber-200/90">{progressPercent}%</span>
          </div>
          <div className="w-full flex items-center gap-1.5">
            {LEVEL_META.map((lvl) => {
              const id = lvl.id as LevelId;
              const unlocked = id <= highestUnlocked;
              const active = id === currentLevel;
              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectLevel(id)}
                  title={
                    unlocked
                      ? `Go to Level ${lvl.id}: ${lvl.label}`
                      : `Complete previous levels to unlock ${lvl.label}`
                  }
                  aria-label={`Level ${lvl.id}: ${lvl.label}`}
                  className={`h-2 flex-1 rounded-full transition-all duration-200 ${
                    active
                      ? 'bg-gradient-to-r from-pink-400 to-amber-200 scale-y-125'
                      : unlocked
                      ? 'bg-pink-300/55 hover:bg-pink-300/85 cursor-pointer'
                      : 'bg-white/12 cursor-not-allowed'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Mobile compact level label */}
        <div className="flex md:hidden items-center text-[11px] text-pink-100/90 font-medium tabular-nums whitespace-nowrap">
          Level {currentLevel}/{LEVEL_META.length}
        </div>

        {/* Zone 3: Controls (>= 44px touch target height on phones) */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenBadges}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[38px] inline-flex items-center justify-center gap-1 px-2 sm:px-3 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            aria-label="View achievement badges"
          >
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white/10 border border-white/15 text-[11px] sm:text-xs font-medium text-amber-100">
              <Award className="w-3.5 h-3.5 text-amber-300" />
              <span className="tabular-nums">
                {unlockedBadgeCount}/{totalBadgeCount}
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicOn ? 'Mute background music' : 'Play background music'}
            title={musicOn ? 'Music: On' : 'Music: Off'}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[38px] inline-flex items-center justify-center rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
          >
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] sm:text-xs font-medium ${
                musicOn
                  ? 'bg-pink-500/25 border-pink-300/40 text-pink-100'
                  : 'bg-white/8 border-white/15 text-purple-200/70'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{musicOn ? 'Music On' : 'Music Off'}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSfx}
            aria-label={sfxOn ? 'Mute sound effects' : 'Enable sound effects'}
            title={sfxOn ? 'SFX: On' : 'SFX: Off'}
            className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-[38px] inline-flex items-center justify-center rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-300"
          >
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-[11px] sm:text-xs font-medium ${
                sfxOn
                  ? 'bg-purple-500/25 border-purple-300/40 text-purple-100'
                  : 'bg-white/8 border-white/15 text-purple-200/70'
              }`}
            >
              {sfxOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{sfxOn ? 'SFX' : 'Muted'}</span>
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Compact Thin Progress Bar (Row 2) */}
      <div className="flex md:hidden items-center gap-1 px-2.5 pb-1.5 max-w-6xl mx-auto">
        {LEVEL_META.map((lvl) => {
          const id = lvl.id as LevelId;
          const unlocked = id <= highestUnlocked;
          const active = id === currentLevel;
          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!unlocked}
              onClick={() => unlocked && onSelectLevel(id)}
              aria-label={`Level ${lvl.id}: ${lvl.label}`}
              className={`h-1 flex-1 rounded-full transition-all ${
                active
                  ? 'bg-gradient-to-r from-pink-400 to-amber-200'
                  : unlocked
                  ? 'bg-pink-300/50 cursor-pointer'
                  : 'bg-white/12'
              }`}
            />
          );
        })}
      </div>
    </header>
  );
}
