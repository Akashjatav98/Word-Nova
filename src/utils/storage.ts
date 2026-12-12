import { LANGUAGES } from '../data/locales';
import type { GameSettings, LanguageCode, PlayerProgress } from '../types/game';

const SETTINGS_KEY = 'wordnova_settings_v3';
const PREV_SETTINGS_KEY = 'wordnova_settings_v2';
const PROGRESS_KEY = 'wordnova_progress_v2';
const LEGACY_KEY = 'wq';

function detectDeviceLanguage(): LanguageCode {
  if (typeof navigator === 'undefined') return 'en';
  const raw = (navigator.language || 'en').toLowerCase().split('-')[0];
  const supported = LANGUAGES.find((l) => l.code === raw);
  return supported ? supported.code : 'en';
}

export function getDefaultSettings(): GameSettings {
  const detected = detectDeviceLanguage();
  return {
    uiLang: detected,
    wordLang: detected,
    soundEnabled: true,
    hapticsEnabled: true,
    colorMode: 'dark',
    boardTheme: 'forest',
    largeText: false,
    timerVisible: true,
    animationsEnabled: true,
    dailyReminderEnabled: false,
    dailyReminderHour: 9,
    dailyReminderMinute: 0,
  };
}

export function getDefaultProgress(): PlayerProgress {
  return {
    highestLevel: 1,
    coins: 40,
    starsByLevel: {},
    bestTimeByLevel: {},
    dailyStreak: 0,
    lastDailyCompletedKey: null,
    lastDailyStars: 0,
    lastDailyTime: 0,
    totalWordsFound: 0,
    totalGamesWon: 0,
    hardGamesWon: 0,
    fastWins: 0,
    noHintWins: 0,
    unlockedAchievements: [],
    activeSession: null,
  };
}

export function loadSettings(): GameSettings {
  const defaults = getDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      return { ...defaults, ...JSON.parse(raw) };
    }
    const prevRaw = localStorage.getItem(PREV_SETTINGS_KEY);
    if (prevRaw) {
      const prev = JSON.parse(prevRaw);
      return {
        ...defaults,
        ...prev,
        colorMode: 'dark',
        boardTheme: 'forest',
      };
    }
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      const validLang = LANGUAGES.some((l) => l.code === legacy.lang)
        ? legacy.lang
        : defaults.uiLang;
      return {
        ...defaults,
        uiLang: validLang,
        wordLang: validLang,
        soundEnabled: legacy.snd ?? true,
        hapticsEnabled: legacy.vib ?? true,
      };
    }
  } catch {
    // Ignore
  }
  return defaults;
}

export function saveSettings(settings: GameSettings) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function loadProgress(): PlayerProgress {
  const defaults = getDefaultProgress();
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      return { ...defaults, ...JSON.parse(raw) };
    }
    const legacyRaw = localStorage.getItem(LEGACY_KEY);
    if (legacyRaw) {
      const legacy = JSON.parse(legacyRaw);
      return {
        ...defaults,
        highestLevel: Math.max(1, Number(legacy.level) || 1),
        coins: Math.max(0, Number(legacy.coins) ?? 40),
        starsByLevel: legacy.stars || {},
        dailyStreak: Number(legacy.streak) || 0,
        lastDailyCompletedKey: legacy.dl ?? null,
        totalWordsFound: Number(legacy.total) || 0,
      };
    }
  } catch {
    // Ignore
  }
  return defaults;
}

export function saveProgress(progress: PlayerProgress) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore
  }
}
