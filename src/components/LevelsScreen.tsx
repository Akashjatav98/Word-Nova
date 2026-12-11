import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Lock, Star } from 'lucide-react';
import type { TranslationStrings } from '../data/locales';

interface LevelsScreenProps {
  highestLevel: number;
  starsByLevel: Record<number, number>;
  strings: TranslationStrings;
  onSelectLevel: (level: number) => void;
}

const LEVELS_PER_CHAPTER = 20;

export const LevelsScreen: React.FC<LevelsScreenProps> = ({
  highestLevel,
  starsByLevel,
  strings,
  onSelectLevel,
}) => {
  const maxChapter = Math.max(1, Math.ceil((highestLevel + 8) / LEVELS_PER_CHAPTER));
  const [chapter, setChapter] = useState<number>(Math.ceil(highestLevel / LEVELS_PER_CHAPTER));

  const startLevel = (chapter - 1) * LEVELS_PER_CHAPTER + 1;
  const levels = Array.from({ length: LEVELS_PER_CHAPTER }, (_, i) => startLevel + i);

  return (
    <div className="h-full w-full min-w-0 max-w-2xl mx-auto px-3.5 sm:px-5 pt-3 pb-4 flex flex-col overflow-hidden">
      <header className="flex items-center justify-between min-h-[44px] shrink-0">
        <h1 className="font-display text-xl font-bold tracking-tight">{strings.levels}</h1>
        <span className="text-xs font-mono-num font-semibold" style={{ color: 'var(--text-secondary)' }}>
          1 – {highestLevel}
        </span>
      </header>

      <div
        className="mt-3 flex items-center justify-between rounded-2xl px-3 py-2.5 shrink-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <button
          type="button"
          disabled={chapter <= 1}
          onClick={() => setChapter((c) => Math.max(1, c - 1))}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl disabled:opacity-30"
          style={{ backgroundColor: 'var(--bg-cell)' }}
          aria-label="Previous chapter"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <div className="text-center">
          <div className="font-display text-sm font-bold">
            {strings.chapter} {chapter}
          </div>
          <div className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
            {strings.level} {startLevel} – {startLevel + LEVELS_PER_CHAPTER - 1}
          </div>
        </div>

        <button
          type="button"
          disabled={chapter >= maxChapter}
          onClick={() => setChapter((c) => Math.min(maxChapter, c + 1))}
          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl disabled:opacity-30"
          style={{ backgroundColor: 'var(--bg-cell)' }}
          aria-label="Next chapter"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-3 flex-1 overflow-y-auto pr-0.5">
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 pb-2">
          {levels.map((lv) => {
            const isLocked = lv > highestLevel;
            const isCurrent = lv === highestLevel;
            const stars = starsByLevel[lv] || 0;

            return (
              <button
                key={lv}
                type="button"
                disabled={isLocked}
                onClick={() => onSelectLevel(lv)}
                className="aspect-square min-h-[58px] flex flex-col items-center justify-center gap-1 rounded-2xl transition-transform active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed"
                style={{
                  background: isCurrent ? 'var(--cta-bg)' : 'var(--bg-surface)',
                  color: isCurrent ? 'var(--cta-ink)' : 'var(--text-primary)',
                  border: isCurrent ? 'none' : '1px solid var(--border-subtle)',
                }}
                aria-label={`${strings.level} ${lv}${isLocked ? ` (${strings.locked})` : ''}`}
              >
                {isLocked ? (
                  <Lock className="h-4 w-4 opacity-60" />
                ) : (
                  <>
                    <span className="font-display text-lg font-bold font-mono-num leading-none">
                      {lv}
                    </span>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className="h-3 w-3"
                          style={{
                            color: isCurrent ? 'var(--cta-ink)' : 'var(--gold)',
                            fill:
                              s <= stars
                                ? isCurrent
                                  ? 'var(--cta-ink)'
                                  : 'var(--gold)'
                                : 'transparent',
                            opacity: s <= stars ? 1 : 0.3,
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
