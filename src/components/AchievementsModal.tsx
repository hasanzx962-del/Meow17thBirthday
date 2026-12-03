import { motion, AnimatePresence } from 'motion/react';
import { Award, Lock, X } from 'lucide-react';
import { ACHIEVEMENTS, BIRTHDAY_PERSON } from '../data/birthdayData';
import { toBanglaNumber } from '../utils/formatBangla';
import { BadgeSvgIcon } from './VectorIcons';

interface AchievementsModalProps {
  open: boolean;
  onClose: () => void;
  unlockedIds: string[];
}

export function AchievementsModal({ open, onClose, unlockedIds }: AchievementsModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="badges-modal-title"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[84dvh] overflow-y-auto overscroll-contain rounded-2xl glass-panel p-5 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2 id="badges-modal-title" className="font-display text-xl sm:text-2xl font-bold text-rose-50 flex items-center gap-2">
                  <Award className="w-5 h-5 sm:w-6 sm:h-6 text-amber-300 shrink-0" />
                  <span>{BIRTHDAY_PERSON.shortName}&apos;s Birthday Badges</span>
                </h2>
                <p lang="bn" className="font-bangla text-xs sm:text-sm text-purple-200/85 mt-1">
                  মোট {toBanglaNumber(ACHIEVEMENTS.length)}টার মধ্যে {toBanglaNumber(unlockedIds.length)}টা badge ও গোপন Meow Easter egg আনলক হয়েছে
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close badges modal"
                className="min-w-[44px] min-h-[44px] touch-manipulation rounded-lg bg-white/10 hover:bg-white/20 text-purple-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {ACHIEVEMENTS.map((badge) => {
                const unlocked = unlockedIds.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-xl p-4 border transition-all ${
                      unlocked
                        ? 'bg-gradient-to-br from-pink-500/20 to-amber-300/10 border-pink-300/35'
                        : 'bg-white/5 border-white/10 opacity-70'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                          unlocked ? 'bg-amber-300/20 border border-amber-200/40' : 'bg-white/10'
                        }`}
                      >
                        {unlocked ? (
                          <BadgeSvgIcon icon={badge.icon} className="w-5 h-5" />
                        ) : (
                          <Lock className="w-4 h-4 text-purple-200/60" />
                        )}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-semibold text-rose-50">
                            {badge.isSecret && !unlocked ? 'Secret Egg' : badge.title}
                          </h3>
                        </div>
                        <p lang="bn" className="font-bangla text-xs text-purple-200/85 mt-1 leading-relaxed">
                          {badge.isSecret && !unlocked
                            ? 'Meow আর রাতের আকাশের সাথে খেলতে থাকো, তাহলেই এই গোপন রহস্যটা খুঁজে পাবে!'
                            : badge.description}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
