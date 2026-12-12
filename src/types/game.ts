export type LanguageCode =
  | 'en'
  | 'hi'
  | 'es'
  | 'fr'
  | 'de'
  | 'pt'
  | 'it'
  | 'tr'
  | 'ru'
  | 'ja'
  | 'ko'
  | 'ar';

export type ThemeId = 'paper' | 'forest' | 'ocean' | 'clay' | 'contrast';
export type ColorMode = 'system' | 'light' | 'dark';
export type GameMode = 'level' | 'daily' | 'zen' | 'hard';

export interface GridCoord {
  x: number;
  y: number;
}

export interface PlacedWord {
  id: string;
  word: string;
  tokens: string[];
  cells: GridCoord[];
  found: boolean;
  foundCells?: GridCoord[];
  colorIndex: number;
  hintTier: 0 | 1 | 2;
}

export interface PuzzleBoard {
  grid: string[][];
  size: number;
  placed: PlacedWord[];
  categoryKey: CategoryKey;
  seed: number;
  mode: GameMode;
  levelNumber: number;
  wordLang: LanguageCode;
}

export type CategoryKey =
  | 'nature'
  | 'animals'
  | 'food'
  | 'travel'
  | 'space'
  | 'everyday';

export interface ActiveSession {
  mode: GameMode;
  levelNumber: number;
  wordLang: LanguageCode;
  elapsedSeconds: number;
  hintsUsed: number;
  foundWordIds: string[];
  foundCellsMap: Record<string, GridCoord[]>;
  hintTiers: Record<string, 0 | 1 | 2>;
  dailySeedKey?: number;
}

export interface GameSettings {
  uiLang: LanguageCode;
  wordLang: LanguageCode;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  colorMode: ColorMode;
  boardTheme: ThemeId;
  largeText: boolean;
  timerVisible: boolean;
  animationsEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderHour: number;
  dailyReminderMinute: number;
}

export interface PlayerProgress {
  highestLevel: number;
  coins: number;
  starsByLevel: Record<number, number>;
  bestTimeByLevel: Record<number, number>;
  dailyStreak: number;
  lastDailyCompletedKey: number | null;
  lastDailyStars: number;
  lastDailyTime: number;
  totalWordsFound: number;
  totalGamesWon: number;
  hardGamesWon: number;
  fastWins: number;
  noHintWins: number;
  unlockedAchievements: string[];
  activeSession: ActiveSession | null;
}
