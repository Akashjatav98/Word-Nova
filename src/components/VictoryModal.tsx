import React, { useEffect } from 'react';
import { ArrowRight, Clock, Home, RotateCcw, Star } from 'lucide-react';
import type { TranslationStrings } from '../data/locales';
import type { GameMode } from '../types/game';

interface VictoryModalProps {
  open: boolean;
  mode: GameMode;
  timeUp?: boolean;
  stars: number;
  coinsEarned: number;
  elapsedSeconds: number;
  dailyStreak: number;
  strings: TranslationStrings;
  onPrimaryAction: () => void;
  onBackHome: () => void;
}

export function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  open,
  mode,
  timeUp = false,
  stars,
  coinsEarned,
  elapsedSeconds,
  dailyStreak,
  strings,
  onPrimaryAction,
  onBackHome,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBackHome();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onBackHome]);

  if (!open) return null;

  const title = timeUp
    ? strings.timeUpTitle
    : mode === 'daily'
      ? strings.dailyVictoryTitle
      : mode === 'zen'
        ? strings.zenVictoryTitle
        : mode === 'hard'
          ? strings.hardVictoryTitle
          : strings.victoryTitle;

  const primaryLabel = timeUp
    ? strings.tryAgain
    : mode === 'daily'
      ? strings.backHome
      : mode === 'zen' || mode === 'hard'
        ? strings.newZenBoard
        : strings.nextLevel;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-title"
    >
      <div
        className="w-full max-w-sm rounded-3xl p-6 sm:p-7 text-center shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        {timeUp ? (
          <div className="mx-auto mb-3 h-14 w-14 rounded-2xl flex items-center justify-center bg-red-500/15 text-red-500">
            <Clock className="h-8 w-8" />
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 mb-3">
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`h-9 w-9 transition-transform duration-300 ${
                  idx <= stars ? 'scale-105' : 'opacity-25'
                }`}
                style={{
                  color: 'var(--gold)',
                  fill: idx <= stars ? 'var(--gold)' : 'transparent',
                }}
              />
            ))}
          </div>
        )}

        <h2 id="victory-title" className="font-display text-2xl font-bold tracking-tight">
          {title}
        </h2>

        {timeUp ? (
          <p className="mt-2.5 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {strings.timeUpDesc}
          </p>
        ) : (
          <div
            className="mt-3 flex items-center justify-center gap-3 text-sm font-medium font-mono-num"
            style={{ color: 'var(--text-secondary)' }}
          >
            {coinsEarned > 0 && <span>+{coinsEarned} {strings.coins}</span>}
            {coinsEarned > 0 && <span aria-hidden="true">·</span>}
            <span>{formatDuration(elapsedSeconds)}</span>
            {mode === 'daily' && dailyStreak > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {dailyStreak} {strings.streak}
                </span>
              </>
            )}
          </div>
        )}

        {!timeUp && mode === 'daily' && (
          <p className="mt-3 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {strings.comeBackTomorrow}
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-bold transition-transform active:scale-[0.98]"
            style={{
              background: 'var(--cta-bg)',
              color: 'var(--cta-ink)',
            }}
          >
            <span>{primaryLabel}</span>
            {timeUp || mode === 'zen' || mode === 'hard' ? (
              <RotateCcw className="h-4 w-4" />
            ) : mode === 'level' ? (
              <ArrowRight className="h-4 w-4" />
            ) : (
              <Home className="h-4 w-4" />
            )}
          </button>

          {(timeUp || mode !== 'daily') && (
            <button
              type="button"
              onClick={onBackHome}
              className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors"
              style={{
                backgroundColor: 'var(--bg-cell)',
                color: 'var(--text-primary)',
              }}
            >
              <Home className="h-4 w-4" />
              <span>{strings.backHome}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
