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

function sumStars(p: PlayerProgress): number {
  return Object.values(p.starsByLevel).reduce((sum, s) => sum + s, 0);
}

function countPerfectLevels(p: PlayerProgress): number {
  return Object.values(p.starsByLevel).filter((s) => s >= 3).length;
}

export function getAchievementDefs(): AchievementDef[] {
  return [
    {
      id: 'words_100',
      title: 'Word Hunter',
      desc: 'Find 100 hidden words across any mode',
      reward: 25,
      target: 100,
      icon: <Sparkles className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 100,
    },
    {
      id: 'words_500',
      title: 'Lexicon Striker',
      desc: 'Find 500 hidden words total',
      reward: 50,
      target: 500,
      icon: <Compass className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 500,
    },
    {
      id: 'words_1500',
      title: 'Dictionary Master',
      desc: 'Find 1,500 hidden words total',
      reward: 90,
      target: 1500,
      icon: <Zap className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 1500,
    },
    {
      id: 'words_4000',
      title: 'Grand Wordsmith',
      desc: 'Find 4,000 hidden words total',
      reward: 150,
      target: 4000,
      icon: <Globe className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 4000,
    },
    {
      id: 'words_10000',
      title: 'Immortal Lexicon',
      desc: 'Find 10,000 hidden words total',
      reward: 250,
      target: 10000,
      icon: <Crown className="h-5 w-5" />,
      progress: (p) => p.totalWordsFound,
      check: (p) => p.totalWordsFound >= 10000,
    },
    {
      id: 'level_15',
      title: 'Grid Climber',
      desc: 'Reach Level 15',
      reward: 30,
      target: 15,
      icon: <Star className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 15,
    },
    {
      id: 'level_35',
      title: 'Puzzle Tactician',
      desc: 'Reach Level 35',
      reward: 55,
      target: 35,
      icon: <Trophy className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 35,
    },
    {
      id: 'level_75',
      title: 'Grid Veteran',
      desc: 'Reach Level 75',
      reward: 100,
      target: 75,
      icon: <Medal className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 75,
    },
    {
      id: 'level_125',
      title: 'Nova Conqueror',
      desc: 'Reach Level 125',
      reward: 160,
      target: 125,
      icon: <Crown className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 125,
    },
    {
      id: 'level_200',
      title: 'Endless Sovereign',
      desc: 'Reach Level 200',
      reward: 250,
      target: 200,
      icon: <Crown className="h-5 w-5" />,
      progress: (p) => p.highestLevel,
      check: (p) => p.highestLevel >= 200,
    },
    {
      id: 'games_25',
      title: 'Board Finisher',
      desc: 'Win 25 complete puzzles',
      reward: 40,
      target: 25,
      icon: <Award className="h-5 w-5" />,
      progress: (p) => p.totalGamesWon,
      check: (p) => p.totalGamesWon >= 25,
    },
    {
      id: 'games_100',
      title: 'Century Solver',
      desc: 'Win 100 complete puzzles',
      reward: 110,
      target: 100,
      icon: <Trophy className="h-5 w-5" />,
      progress: (p) => p.totalGamesWon,
      check: (p) => p.totalGamesWon >= 100,
    },
    {
      id: 'games_250',
      title: 'Unbreakable Mind',
      desc: 'Win 250 complete puzzles',
      reward: 200,
      target: 250,
      icon: <Medal className="h-5 w-5" />,
      progress: (p) => p.totalGamesWon,
      check: (p) => p.totalGamesWon >= 250,
    },
    {
      id: 'streak_7',
      title: 'Weekly Warrior',
      desc: 'Complete 7 Daily Challenges in a row',
      reward: 60,
      target: 7,
      icon: <Flame className="h-5 w-5" />,
      progress: (p) => p.dailyStreak,
      check: (p) => p.dailyStreak >= 7,
    },
    {
      id: 'streak_21',
      title: 'Iron Habit',
      desc: 'Maintain a 21-day Daily streak',
      reward: 130,
      target: 21,
      icon: <Flame className="h-5 w-5" />,
      progress: (p) => p.dailyStreak,
      check: (p) => p.dailyStreak >= 21,
    },
    {
      id: 'streak_45',
      title: 'Eternal Streak',
      desc: 'Maintain a 45-day Daily streak',
      reward: 240,
      target: 45,
      icon: <Flame className="h-5 w-5" />,
      progress: (p) => p.dailyStreak,
      check: (p) => p.dailyStreak >= 45,
    },
    {
      id: 'hard_5',
      title: 'Extreme Survivor',
      desc: 'Clear 5 Extreme 12×12 puzzles before time runs out',
      reward: 80,
      target: 5,
      icon: <ShieldAlert className="h-5 w-5" />,
      progress: (p) => p.hardGamesWon,
      check: (p) => p.hardGamesWon >= 5,
    },
    {
      id: 'hard_20',
      title: 'Extreme Warlord',
      desc: 'Clear 20 Extreme 12×12 puzzles before time runs out',
      reward: 180,
      target: 20,
      icon: <ShieldAlert className="h-5 w-5" />,
      progress: (p) => p.hardGamesWon,
      check: (p) => p.hardGamesWon >= 20,
    },
    {
      id: 'fast_10',
      title: 'Lightning Reflex',
      desc: 'Win 10 timed puzzles in 35 seconds or less',
      reward: 90,
      target: 10,
      icon: <Timer className="h-5 w-5" />,
      progress: (p) => p.fastWins,
      check: (p) => p.fastWins >= 10,
    },
    {
      id: 'no_hint_25',
      title: 'Pure Instinct',
      desc: 'Win 25 puzzles without using a single hint',
      reward: 100,
      target: 25,
      icon: <EyeOff className="h-5 w-5" />,
      progress: (p) => p.noHintWins,
      check: (p) => p.noHintWins >= 25,
    },
    {
      id: 'no_hint_75',
      title: 'True Genius',
      desc: 'Win 75 puzzles without using a single hint',
      reward: 180,
      target: 75,
      icon: <EyeOff className="h-5 w-5" />,
      progress: (p) => p.noHintWins,
      check: (p) => p.noHintWins >= 75,
    },
    {
      id: 'stars_75',
      title: 'Star Collector',
      desc: 'Earn 75 total stars across Levels',
      reward: 75,
      target: 75,
      icon: <Star className="h-5 w-5" />,
      progress: sumStars,
      check: (p) => sumStars(p) >= 75,
    },
    {
      id: 'stars_200',
      title: 'Constellation King',
      desc: 'Earn 200 total stars across Levels',
      reward: 175,
      target: 200,
      icon: <Crown className="h-5 w-5" />,
      progress: sumStars,
      check: (p) => sumStars(p) >= 200,
    },
    {
      id: 'perfect_25',
      title: 'Perfectionist',
      desc: 'Earn 3 stars on 25 different Levels',
      reward: 120,
      target: 25,
      icon: <Medal className="h-5 w-5" />,
      progress: countPerfectLevels,
      check: (p) => countPerfectLevels(p) >= 25,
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
