import React, { useEffect } from 'react';
import type { TranslationStrings } from '../data/locales';

interface SplashScreenProps {
  strings: TranslationStrings;
  onFinish: () => void;
}

const LETTERS = ['W', 'O', 'R', 'D', 'N', 'O', 'V', 'A'];

export const SplashScreen: React.FC<SplashScreenProps> = ({ strings, onFinish }) => {
  useEffect(() => {
    const id = window.setTimeout(onFinish, 1650);
    return () => window.clearTimeout(id);
  }, [onFinish]);

  return (
    <div
      onClick={onFinish}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center px-6 cursor-pointer"
      style={{
        backgroundColor: 'var(--bg-canvas)',
        backgroundImage: 'var(--bg-glow)',
      }}
    >
      <div className="grid grid-cols-4 gap-2.5 mb-7">
        {LETTERS.map((ch, idx) => {
          const isAccent = idx === 4 || idx === 7;
          return (
            <div
              key={`${ch}-${idx}`}
              className="animate-tile-pop h-13 w-13 sm:h-15 sm:w-15 rounded-2xl flex items-center justify-center font-display text-2xl sm:text-3xl font-extrabold shadow-lg"
              style={{
                animationDelay: `${idx * 65}ms`,
                background: isAccent ? 'var(--cta-bg)' : 'var(--bg-surface)',
                color: isAccent ? 'var(--cta-ink)' : 'var(--text-primary)',
                border: isAccent ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              {ch}
            </div>
          );
        })}
      </div>

      <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
        WordNova
      </h1>
      <p
        className="mt-2 text-sm text-center max-w-xs"
        style={{ color: 'var(--text-secondary)' }}
      >
        {strings.tagline}
      </p>

      <div
        className="mt-8 w-44 h-1.5 rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--bg-muted)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-[1500ms] ease-out w-full"
          style={{
            background: 'var(--cta-bg)',
            animation: 'splashBar 1.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
          }}
        />
      </div>

      <style>{`
        @keyframes splashBar {
          from { transform: translateX(-100%); }
          to { transform: translateX(0%); }
        }
      `}</style>
    </div>
  );
};
