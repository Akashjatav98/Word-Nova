import React from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Crown,
  EyeOff,
  Flame,
  Globe,
  Medal,
  ShieldAlert,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react';
import type { TranslationStrings } from '../data/locales';
import type { PlayerProgress } from '../types/game';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  reward: number;
  target: number;
  icon: React.ReactNode;
  progress: (p: PlayerProgress) => number;
  check: (p: PlayerProgress) => boolean;
}

export function getAchievementDefs(): AchievementDef[] {
  return [
    {
      id: 'first_word',
      title: 'First Discovery',
      desc: 'Find your very first hidden word',
      reward: 10,
      target: 1,
      icon: <Sparkles className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 1,
    },
    {
      id: 'words_25',
      title: 'Word Seeker',
      desc: 'Find 25 words across any mode',
      reward: 15,
      target: 25,
      icon: <Compass className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 25,
    },
    {
      id: 'words_50',
      title: 'Sharp Eyes',
      desc: 'Find 50 words total',
      reward: 20,
      target: 50,
      icon: <Zap className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 50,
    },
    {
      id: 'words_200',
      title: 'Lexicon Legend',
      desc: 'Find 200 words total',
      reward: 40,
      target: 200,
      icon: <Globe className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 200,
    },
    {
      id: 'words_500',
      title: 'Grand Vocab',
      desc: 'Find 500 words total',
      reward: 75,
      target: 500,
      icon: <Crown className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 500,
    },
    {
      id: 'level_5',
      title: 'Puzzle Explorer',
      desc: 'Reach Level 5',
      reward: 15,
      target: 5,
      icon: <Star className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 5,
    },
    {
      id: 'level_15',
      title: 'Word Master',
      desc: 'Reach Level 15',
      reward: 25,
      target: 15,
      icon: <Trophy className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 15,
    },
    {
      id: 'level_30',
      title: 'Grid Veteran',
      desc: 'Reach Level 30',
      reward: 45,
      target: 30,
      icon: <Medal className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 30,
    },
    {
      id: 'level_50',
      title: 'Endless Champion',
      desc: 'Reach Level 50',
      reward: 80,
      target: 50,
      icon: <Crown className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 50,
    },
    {
      id: 'games_10',
      title: 'Puzzle Finisher',
      desc: 'Win 10 complete puzzles',
      reward: 20,
      target: 10,
      icon: <Award className="h-5 w-5" />,
      progress: (p) => p.totalGamesWon,
      check: (p) => p.totalGamesWon >= 10,
    },
    {
      id: 'games_40',
      title: 'Grid Collector',
      desc: 'Win 40 complete puzzles',
      reward: 50,
      target: 40,
      icon: <Trophy className="h-5 w-5" />,
      progress: (p) => p.totalGamesWon,
      check: (p) => p.totalGamesWon >= 40,
    },
    {
      id: 'streak_3',
      title: 'Daily Habit',
      desc: 'Complete 3 Daily Challenges in a row',
      reward: 30,
      target: 3,
      icon: <Flame className="h-5 w-5" />,
      progress: (p) => p.dailyStreak,
      check: (p) => p.dailyStreak >= 3,
    },
    {
      id: 'streak_7',
      title: 'Weekly Warrior',
      desc: 'Maintain a 7-day Daily streak',
      reward: 60,
      target: 7,
      icon: <Flame className="h-5 w-5" />,
      progress: (p) => p.dailyStreak,
      check: (p) => p.dailyStreak >= 7,
    },
    {
      id: 'streak_14',
      title: 'Unstoppable',
      desc: 'Maintain a 14-day Daily streak',
      reward: 100,
      target: 14,
      icon: <Flame className="h-5 w-5" />,
      progress: (p) => p.dailyStreak,
      check: (p) => p.dailyStreak >= 14,
    },
    {
      id: 'hard_1',
      title: 'Extreme Survivor',
      desc: 'Clear 1 Extreme 12×12 puzzle before time runs out',
      reward: 35,
      target: 1,
      icon: <ShieldAlert className="h-5 w-5" />,
      progress: (p) => p.hardGamesWon,
      check: (p) => p.hardGamesWon >= 1,
    },
    {
      id: 'hard_5',
      title: 'Extreme Master',
      desc: 'Clear 5 Extreme 12×12 puzzles',
      reward: 90,
      target: 5,
      icon: <ShieldAlert className="h-5 w-5" />,
      progress: (p) => p.hardGamesWon,
      check: (p) => p.hardGamesWon >= 5,
    },
    {
      id: 'fast_1',
      title: 'Speed Solver',
      desc: 'Win any timed puzzle in 35 seconds or less',
      reward: 30,
      target: 1,
      icon: <Timer className="h-5 w-5" />,
      progress: (p) => p.fastWins,
      check: (p) => p.fastWins >= 1,
    },
    {
      id: 'no_hint_5',
      title: 'Pure Instinct',
      desc: 'Win 5 puzzles without using hints',
      reward: 40,
      target: 5,
      icon: <EyeOff className="h-5 w-5" />,
      progress: (p) => p.noHintWins,
      check: (p) => p.noHintWins >= 5,
    },
  ];
}

interface AchievementsScreenProps {
  progress: PlayerProgress;
  strings: TranslationStrings;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ progress, strings }) => {
  const defs = getAchievementDefs();
  const unlockedSet = new Set(progress.unlockedAchievements);
  const unlockedCount = defs.filter((d) => unlockedSet.has(d.id) || d.check(progress)).length;

  return (
    <div className="h-full w-full min-w-0 max-w-2xl mx-auto px-3.5 sm:px-5 pt-3 pb-4 flex flex-col overflow-hidden">
      <header className="flex items-center justify-between min-h-[44px] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <Award className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
          <h1 className="font-display text-xl font-bold tracking-tight truncate">
            {strings.achievementsTitle}
          </h1>
        </div>
        <span className="text-xs font-mono-num font-semibold shrink-0" style={{ color: 'var(--text-secondary)' }}>
          {unlockedCount} / {defs.length}
        </span>
      </header>

      <div
        className="mt-3 grid grid-cols-4 gap-1.5 rounded-2xl p-2.5 text-center shrink-0"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div className="min-w-0">
          <div className="font-display text-base sm:text-lg font-bold font-mono-num">
            {progress.totalWordsFound}
          </div>
          <div className="text-[10px] sm:text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.wordsFound}
          </div>
        </div>
        <div className="min-w-0">
          <div className="font-display text-base sm:text-lg font-bold font-mono-num">
            {progress.totalGamesWon}
          </div>
          <div className="text-[10px] sm:text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.gamesWon}
          </div>
        </div>
        <div className="min-w-0">
          <div className="font-display text-base sm:text-lg font-bold font-mono-num">
            {progress.hardGamesWon}
          </div>
          <div className="text-[10px] sm:text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.hardMode}
          </div>
        </div>
        <div className="min-w-0">
          <div className="font-display text-base sm:text-lg font-bold font-mono-num">
            {progress.dailyStreak}
          </div>
          <div className="text-[10px] sm:text-[11px] truncate" style={{ color: 'var(--text-secondary)' }}>
            {strings.streak}
          </div>
        </div>
      </div>

      <div className="mt-3 flex-1 overflow-y-auto overflow-x-hidden space-y-2.5 pr-0.5">
        {defs.map((ach) => {
          const unlocked = unlockedSet.has(ach.id) || ach.check(progress);
          const currentVal = Math.min(ach.target, ach.progress(progress));
          const pct = Math.round((currentVal / ach.target) * 100);
          return (
            <div
              key={ach.id}
              className={`flex items-center gap-3 rounded-2xl p-3 transition-opacity ${
                unlocked ? '' : 'opacity-85'
              }`}
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: unlocked
                  ? '1px solid var(--accent)'
                  : '1px solid var(--border-subtle)',
              }}
            >
              <div
                className="h-11 w-11 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  background: unlocked ? 'var(--cta-bg)' : 'var(--bg-cell)',
                  color: unlocked ? 'var(--cta-ink)' : 'var(--text-secondary)',
                }}
              >
                {ach.icon}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="font-display text-sm font-bold truncate">{ach.title}</span>
                  {unlocked && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  )}
                </div>
                <p className="text-xs leading-snug line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {ach.desc}
                </p>

                {!unlocked && (
                  <div className="mt-1.5 flex items-center gap-2">
                    <div
                      className="h-1.5 flex-1 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--bg-cell)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: 'var(--accent)',
                        }}
                      />
                    </div>
                    <span
                      className="text-[10px] font-mono-num font-semibold shrink-0"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {currentVal}/{ach.target}
                    </span>
                  </div>
                )}
              </div>

              <div
                className="text-xs font-mono-num font-bold shrink-0"
                style={{ color: 'var(--gold)' }}
              >
                +{ach.reward}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
