import React from 'react';
import { Check } from 'lucide-react';
import type { PlacedWord } from '../types/game';
import { CAPSULE_COLORS } from './WordGrid';

interface WordListProps {
  words: PlacedWord[];
  largeText: boolean;
}

export const WordList: React.FC<WordListProps> = React.memo(({ words, largeText }) => {
  return (
    <div
      className="w-full rounded-2xl p-3 sm:p-4"
      style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-subtle)',
      }}
    >
      <div className="grid grid-cols-2 gap-x-2.5 gap-y-1.5">
        {words.map((item) => {
          const color = CAPSULE_COLORS[item.colorIndex % CAPSULE_COLORS.length];
          return (
            <div
              key={item.id}
              className={`min-w-0 flex items-center gap-2 py-1.5 px-2.5 rounded-lg transition-opacity duration-150 ${
                item.found ? 'opacity-55' : ''
              }`}
              style={{
                backgroundColor: item.found ? 'transparent' : 'var(--bg-cell)',
              }}
            >
              <span
                className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                style={{
                  backgroundColor: item.found ? color : 'transparent',
                  border: item.found
                    ? 'none'
                    : `1.5px solid ${item.hintTier > 0 ? 'var(--gold)' : 'var(--border-subtle)'}`,
                }}
              >
                {item.found && <Check className="h-2.5 w-2.5 text-white stroke-[3]" />}
              </span>
              <span
                className={`min-w-0 truncate font-semibold tracking-wide ${
                  largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                } ${item.found ? 'line-through' : ''}`}
                style={{ color: 'var(--text-primary)' }}
              >
                {item.word}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
});

WordList.displayName = 'WordList';
