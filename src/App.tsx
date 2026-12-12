import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  Coins,
  Eye,
  Flame,
  HelpCircle,
  Home,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { AchievementsScreen, getAchievementDefs } from './components/AchievementsScreen';
import { BottomNav, type NavTab } from './components/BottomNav';
import { LevelsScreen } from './components/LevelsScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { SplashScreen } from './components/SplashScreen';
import { formatDuration, VictoryModal } from './components/VictoryModal';
import { WordGrid } from './components/WordGrid';
import { WordList } from './components/WordList';
import { getStrings, isRtlLanguage } from './data/locales';
import { generatePuzzle, getDailySeedKey, splitWordTokens } from './engine/puzzleGenerator';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type {
  ActiveSession,
  GameMode,
  GameSettings,
  GridCoord,
  PlayerProgress,
  PuzzleBoard,
} from './types/game';
import {
  haptics,
  initNativeShell,
  launchCelebration,
  registerAppResumeHandler,
  registerNativeBackHandler,
  scheduleDailyChallengeNotification,
  sendTestDailyNotification,
  shareGameNative,
  soundFx,
} from './utils/native';
import {
  getDefaultProgress,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from './utils/storage';

type AppRoute = NavTab | 'game';
const HARD_TIME_LIMIT = 180;

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [settings, setSettings] = useState<GameSettings>(() => loadSettings());
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [route, setRoute] = useState<AppRoute>('home');
  const [board, setBoard] = useState<PuzzleBoard | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showHowTo, setShowHowTo] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [victoryInfo, setVictoryInfo] = useState<{
    open: boolean;
    timeUp?: boolean;
    stars: number;
    coinsEarned: number;
  }>({ open: false, timeUp: false, stars: 3, coinsEarned: 12 });

  const celebrationCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const isOnline = useOnlineStatus();

  const strings = useMemo(() => getStrings(settings.uiLang), [settings.uiLang]);
  const isRtl = useMemo(() => isRtlLanguage(settings.uiLang), [settings.uiLang]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.uiLang;
    root.dir = isRtl ? 'rtl' : 'ltr';
    root.setAttribute('data-board-theme', settings.boardTheme);
    root.classList.add('dark');

    const canvasBg =
      getComputedStyle(root).getPropertyValue('--bg-canvas').trim() || '#071713';
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', canvasBg);
    }
    initNativeShell(true, canvasBg);
  }, [settings.uiLang, settings.boardTheme, isRtl]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 2000);
  }, []);

  const updateSettings = useCallback((patch: Partial<GameSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  }, []);

  const updateProgress = useCallback((updater: (prev: PlayerProgress) => PlayerProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      // Automatically evaluate achievements & grant coin rewards
      const defs = getAchievementDefs();
      let bonus = 0;
      const unlocked = new Set(next.unlockedAchievements);
      for (const def of defs) {
        if (!unlocked.has(def.id) && def.check(next)) {
          unlocked.add(def.id);
          bonus += def.reward;
        }
      }
      const finalized =
        bonus > 0
          ? {
              ...next,
              coins: next.coins + bonus,
              unlockedAchievements: Array.from(unlocked),
            }
          : next;
      saveProgress(finalized);
      return finalized;
    });
  }, []);

  // Android Hardware Back Button handling
  useEffect(() => {
    return registerNativeBackHandler(() => {
      if (showHowTo) {
        setShowHowTo(false);
        return true;
      }
      if (isPaused) {
        setIsPaused(false);
        return true;
      }
      if (victoryInfo.open) {
        setVictoryInfo((v) => ({ ...v, open: false }));
        setRoute('home');
        return true;
      }
      if (route !== 'home') {
        setRoute('home');
        return true;
      }
      return false;
    });
  }, [route, showHowTo, isPaused, victoryInfo.open]);

  // Game timer (pauses cleanly when paused, hidden, or modal open)
  useEffect(() => {
    if (route !== 'game' || !board || victoryInfo.open || showHowTo || isPaused) return;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [route, board, victoryInfo.open, showHowTo, isPaused]);

  // Extreme Hard Mode countdown expiration check
  useEffect(() => {
    if (route !== 'game' || !board || board.mode !== 'hard' || victoryInfo.open) return;
    if (elapsedSeconds >= HARD_TIME_LIMIT) {
      soundFx.miss(settings.soundEnabled);
      haptics.light(settings.hapticsEnabled);
      updateProgress((prev) => ({ ...prev, activeSession: null }));
      setVictoryInfo({ open: true, timeUp: true, stars: 0, coinsEarned: 0 });
    }
  }, [
    route,
    board,
    elapsedSeconds,
    victoryInfo.open,
    settings.soundEnabled,
    settings.hapticsEnabled,
    updateProgress,
  ]);

  // Persist active board session periodically
  useEffect(() => {
    if (!board || victoryInfo.open) return;
    const foundWordIds = board.placed.filter((p) => p.found).map((p) => p.id);
    const foundCellsMap: Record<string, GridCoord[]> = {};
    const hintTiers: Record<string, 0 | 1 | 2> = {};
    for (const p of board.placed) {
      if (p.found && p.foundCells) foundCellsMap[p.id] = p.foundCells;
      if (p.hintTier > 0) hintTiers[p.id] = p.hintTier;
    }

    const session: ActiveSession = {
      mode: board.mode,
      levelNumber: board.levelNumber,
      wordLang: board.wordLang,
      elapsedSeconds,
      hintsUsed,
      foundWordIds,
      foundCellsMap,
      hintTiers,
      dailySeedKey: board.mode === 'daily' ? getDailySeedKey() : undefined,
    };

    updateProgress((prev) => ({ ...prev, activeSession: session }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, hintsUsed, Math.floor(elapsedSeconds / 5)]);

  const startBoard = useCallback(
    (mode: GameMode, levelNumber: number, customSeed?: number) => {
      const generated = generatePuzzle({
        levelNumber,
        wordLang: settings.wordLang,
        mode,
        customSeed,
      });
      setBoard(generated);
      setElapsedSeconds(0);
      setHintsUsed(0);
      setIsPaused(false);
      setVictoryInfo({ open: false, timeUp: false, stars: 3, coinsEarned: 0 });
      setRoute('game');
    },
    [settings.wordLang],
  );

  const handleStepSound = useCallback(
    (len: number) => {
      soundFx.selectStep(settings.soundEnabled, len);
    },
    [settings.soundEnabled],
  );

  const resumeSavedSession = useCallback(() => {
    const sess = progress.activeSession;
    if (!sess) {
      startBoard('level', progress.highestLevel);
      return;
    }
    if (sess.mode === 'daily' && sess.dailySeedKey !== getDailySeedKey()) {
      startBoard('daily', 1);
      return;
    }
    if (sess.mode === 'hard' && sess.elapsedSeconds >= HARD_TIME_LIMIT) {
      startBoard('hard', Math.floor(Math.random() * 9000) + 1);
      return;
    }

    const regenerated = generatePuzzle({
      levelNumber: sess.levelNumber,
      wordLang: sess.wordLang,
      mode: sess.mode,
    });
    const foundSet = new Set(sess.foundWordIds);
    regenerated.placed = regenerated.placed.map((p) => ({
      ...p,
      found: foundSet.has(p.id),
      foundCells: sess.foundCellsMap[p.id] ?? p.cells,
      hintTier: sess.hintTiers[p.id] ?? 0,
    }));

    setBoard(regenerated);
    setElapsedSeconds(sess.elapsedSeconds);
    setHintsUsed(sess.hintsUsed);
    setIsPaused(false);
    setVictoryInfo({ open: false, timeUp: false, stars: 3, coinsEarned: 0 });
    setRoute('game');
  }, [progress.activeSession, progress.highestLevel, startBoard]);

  const completeWordMatch = useCallback(
    (currentBoard: PuzzleBoard, matchIdx: number, coords: GridCoord[]) => {
      const matchedWord = currentBoard.placed[matchIdx];
      soundFx.wordFound(settings.soundEnabled);
      haptics.light(settings.hapticsEnabled);

      const updatedPlaced = currentBoard.placed.map((p, idx) =>
        idx === matchIdx ? { ...p, found: true, foundCells: coords } : p,
      );
      const updatedBoard: PuzzleBoard = { ...currentBoard, placed: updatedPlaced };
      setBoard(updatedBoard);

      const allFound = updatedPlaced.every((p) => p.found);

      if (!allFound) {
        updateProgress((prev) => ({
          ...prev,
          totalWordsFound: prev.totalWordsFound + 1,
        }));
        return;
      }

      const wordCount = updatedPlaced.length;
      let stars = 3;
      if (currentBoard.mode === 'hard') {
        stars = elapsedSeconds <= 115 ? 3 : elapsedSeconds <= 150 ? 2 : 1;
        if (hintsUsed > 1) stars = Math.max(1, stars - 1);
      } else if (currentBoard.mode !== 'zen') {
        stars = elapsedSeconds <= wordCount * 11 ? 3 : elapsedSeconds <= wordCount * 22 ? 2 : 1;
        if (hintsUsed > 1) stars = Math.max(1, stars - 1);
      }

      const todayKey = getDailySeedKey();
      const alreadyCompletedDailyToday =
        currentBoard.mode === 'daily' && progress.lastDailyCompletedKey === todayKey;
      const coinsEarned = alreadyCompletedDailyToday
        ? 0
        : currentBoard.mode === 'hard'
          ? 25 + stars * 3
          : 10 + stars * 2;

      updateProgress((prev) => {
        const next: PlayerProgress = {
          ...prev,
          coins: prev.coins + coinsEarned,
          totalWordsFound: prev.totalWordsFound + 1,
          totalGamesWon: prev.totalGamesWon + 1,
          hardGamesWon: prev.hardGamesWon + (currentBoard.mode === 'hard' ? 1 : 0),
          fastWins: prev.fastWins + (currentBoard.mode !== 'zen' && elapsedSeconds <= 35 ? 1 : 0),
          noHintWins: prev.noHintWins + (hintsUsed === 0 ? 1 : 0),
          activeSession: null,
        };

        if (currentBoard.mode === 'daily') {
          if (!alreadyCompletedDailyToday) {
            const yesterday = new Date(Date.now() - 86400000);
            const yesterdayKey = getDailySeedKey(yesterday);
            next.dailyStreak =
              prev.lastDailyCompletedKey === yesterdayKey ? prev.dailyStreak + 1 : 1;
            next.lastDailyCompletedKey = todayKey;
            next.lastDailyStars = stars;
            next.lastDailyTime = elapsedSeconds;
          }
        } else if (currentBoard.mode === 'level') {
          next.starsByLevel = {
            ...prev.starsByLevel,
            [currentBoard.levelNumber]: Math.max(
              prev.starsByLevel[currentBoard.levelNumber] || 0,
              stars,
            ),
          };
          const prevBest = prev.bestTimeByLevel[currentBoard.levelNumber];
          next.bestTimeByLevel = {
            ...prev.bestTimeByLevel,
            [currentBoard.levelNumber]:
              prevBest === undefined ? elapsedSeconds : Math.min(prevBest, elapsedSeconds),
          };
          if (currentBoard.levelNumber >= prev.highestLevel) {
            next.highestLevel = currentBoard.levelNumber + 1;
          }
        }
        return next;
      });

      soundFx.victory(settings.soundEnabled);
      haptics.success(settings.hapticsEnabled);
      launchCelebration(celebrationCanvasRef.current);
      setVictoryInfo({ open: true, timeUp: false, stars, coinsEarned });
    },
    [
      elapsedSeconds,
      hintsUsed,
      progress.lastDailyCompletedKey,
      settings.hapticsEnabled,
      settings.soundEnabled,
      showToast,
      updateProgress,
    ],
  );

  const handleWordAttempt = useCallback(
    (coords: GridCoord[], wordText: string): boolean => {
      if (!board || victoryInfo.open || isPaused) return false;
      const tokens = splitWordTokens(wordText);
      const reversed = [...tokens].reverse().join('');

      const matchIdx = board.placed.findIndex(
        (p) => !p.found && (p.word === wordText || p.word === reversed),
      );

      if (matchIdx < 0) {
        soundFx.miss(settings.soundEnabled);
        return false;
      }

      completeWordMatch(board, matchIdx, coords);
      return true;
    },
    [board, completeWordMatch, isPaused, settings.soundEnabled, victoryInfo.open],
  );

  const handleUseHint = useCallback(() => {
    if (!board || victoryInfo.open || isPaused) return;
    if (progress.coins < 5) {
      soundFx.miss(settings.soundEnabled);
      showToast(strings.notEnoughCoins);
      return;
    }

    let targetIdx = board.placed.findIndex((p) => !p.found && p.hintTier === 0);
    if (targetIdx < 0) {
      targetIdx = board.placed.findIndex((p) => !p.found && p.hintTier === 1);
    }
    if (targetIdx < 0) {
      showToast(strings.allHinted);
      return;
    }

    soundFx.hint(settings.soundEnabled);
    haptics.light(settings.hapticsEnabled);

    setHintsUsed((h) => h + 1);
    updateProgress((prev) => ({ ...prev, coins: prev.coins - 5 }));
    setBoard((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        placed: prev.placed.map((p, idx) =>
          idx === targetIdx
            ? { ...p, hintTier: (p.hintTier === 0 ? 1 : 2) as 0 | 1 | 2 }
            : p,
        ),
      };
    });
  }, [
    board,
    isPaused,
    progress.coins,
    settings.hapticsEnabled,
    settings.soundEnabled,
    showToast,
    strings.allHinted,
    strings.notEnoughCoins,
    updateProgress,
    victoryInfo.open,
  ]);

  const handleRevealWord = useCallback(() => {
    if (!board || victoryInfo.open || isPaused) return;
    if (progress.coins < 15) {
      soundFx.miss(settings.soundEnabled);
      showToast(strings.notEnoughCoins);
      return;
    }
    const targetIdx = board.placed.findIndex((p) => !p.found);
    if (targetIdx < 0) return;

    setHintsUsed((h) => h + 1);
    updateProgress((prev) => ({ ...prev, coins: prev.coins - 15 }));
    completeWordMatch(board, targetIdx, board.placed[targetIdx].cells);
  }, [
    board,
    completeWordMatch,
    isPaused,
    progress.coins,
    settings.soundEnabled,
    showToast,
    strings.notEnoughCoins,
    updateProgress,
    victoryInfo.open,
  ]);

  // Whenever user opens or returns to the app today:
  // - If reminders are OFF, ensure all scheduled notifications stay cancelled
  // - If reminders are ON, cancel today's remaining notifications and reschedule starting tomorrow
  useEffect(() => {
    const syncReminders = () => {
      scheduleDailyChallengeNotification({
        enabled: settings.dailyReminderEnabled,
        hour: settings.dailyReminderHour,
        minute: settings.dailyReminderMinute,
        title: strings.dailyReminderTitle,
        body: strings.dailyReminderBody,
        afternoonBody: strings.dailyReminderAfternoon,
        eveningBody: strings.dailyReminderEvening,
        skipToday: true,
        silentPermissionCheck: true,
      }).catch(() => {});
    };

    syncReminders();
    return registerAppResumeHandler(syncReminders);
  }, [
    settings.dailyReminderEnabled,
    settings.dailyReminderHour,
    settings.dailyReminderMinute,
    strings.dailyReminderTitle,
    strings.dailyReminderBody,
    strings.dailyReminderAfternoon,
    strings.dailyReminderEvening,
  ]);

  const handleToggleDailyReminder = useCallback(
    async (enabled: boolean, hour: number, minute: number) => {
      const ok = await scheduleDailyChallengeNotification({
        enabled,
        hour,
        minute,
        title: strings.dailyReminderTitle,
        body: strings.dailyReminderBody,
        afternoonBody: strings.dailyReminderAfternoon,
        eveningBody: strings.dailyReminderEvening,
        skipToday: true,
        silentPermissionCheck: false,
      });
      if (enabled && !ok) {
        updateSettings({ dailyReminderEnabled: false });
        showToast(strings.notificationsDeniedToast);
        return;
      }
      updateSettings({
        dailyReminderEnabled: enabled,
        dailyReminderHour: hour,
        dailyReminderMinute: minute,
      });
      if (enabled) {
        showToast(strings.notificationsEnabledToast);
      }
    },
    [
      showToast,
      strings.dailyReminderAfternoon,
      strings.dailyReminderBody,
      strings.dailyReminderEvening,
      strings.dailyReminderTitle,
      strings.notificationsDeniedToast,
      strings.notificationsEnabledToast,
      updateSettings,
    ],
  );

  const handleTestReminder = useCallback(async () => {
    const ok = await sendTestDailyNotification(
      strings.dailyReminderTitle,
      strings.dailyReminderBody,
    );
    showToast(ok ? strings.notificationsEnabledToast : strings.notificationsDeniedToast);
  }, [
    showToast,
    strings.dailyReminderBody,
    strings.dailyReminderTitle,
    strings.notificationsDeniedToast,
    strings.notificationsEnabledToast,
  ]);

  const handleShare = useCallback(async () => {
    const res = await shareGameNative(
      'WordNova',
      `Play WordNova — Level ${progress.highestLevel} · ${progress.totalWordsFound} words found!`,
    );
    if (res === 'copied') {
      showToast(strings.linkCopied);
    }
  }, [progress.highestLevel, progress.totalWordsFound, showToast, strings.linkCopied]);

  const todayKey = getDailySeedKey();
  const isDailyDoneToday = progress.lastDailyCompletedKey === todayKey;

  const foundCount = board ? board.placed.filter((p) => p.found).length : 0;
  const totalCount = board ? board.placed.length : 0;
  const progressPct = totalCount > 0 ? Math.round((foundCount / totalCount) * 100) : 0;

  const achievementSummary = useMemo(() => {
    const defs = getAchievementDefs();
    const unlockedSet = new Set(progress.unlockedAchievements);
    const unlocked = defs.filter((d) => unlockedSet.has(d.id) || d.check(progress)).length;
    return { unlocked, total: defs.length };
  }, [progress]);

  const totalStarsEarned = useMemo(
    () => Object.values(progress.starsByLevel).reduce((sum, s) => sum + s, 0),
    [progress.starsByLevel],
  );

  const chapterIndex = Math.floor((Math.max(1, progress.highestLevel) - 1) / 20) + 1;
  const levelInChapter = ((Math.max(1, progress.highestLevel) - 1) % 20) + 1;
  const chapterPct = Math.round((levelInChapter / 20) * 100);

  const hasSavedResume = useMemo(() => {
    const sess = progress.activeSession;
    if (!sess || sess.foundWordIds.length === 0) return false;
    if (sess.mode === 'daily' && sess.dailySeedKey !== getDailySeedKey()) return false;
    if (sess.mode === 'hard' && sess.elapsedSeconds >= HARD_TIME_LIMIT) return false;
    const total = generatePuzzle({
      levelNumber: sess.levelNumber,
      wordLang: sess.wordLang,
      mode: sess.mode,
    }).placed.length;
    return sess.foundWordIds.length < total;
  }, [progress.activeSession]);

  const handleNavSelect = (tab: NavTab) => {
    if (tab === 'daily') {
      setRoute('daily');
      return;
    }
    setRoute(tab);
  };

  return (
    <div className="relative h-dvh w-full flex flex-col overflow-hidden">
      {showSplash && (
        <SplashScreen strings={strings} onFinish={() => setShowSplash(false)} />
      )}

      {/* 60fps Canvas Celebration Layer */}
      <canvas
        ref={celebrationCanvasRef}
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
        aria-hidden="true"
      />

      {/* Offline Status Strip */}
      {!isOnline && (
        <div
          className="shrink-0 w-full px-3 py-1 text-center text-[11px] font-medium flex items-center justify-center gap-1.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            color: 'var(--text-secondary)',
          }}
        >
          <WifiOff className="h-3 w-3" />
          <span>{strings.offlineBanner}</span>
        </div>
      )}

      {/* MAIN CONTENT SHELL (100% locked inside app viewport — zero webpage scrolling) */}
      <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
        {/* HOME TAB */}
        {route === 'home' && (
          <main className="h-full w-full max-w-4xl mx-auto px-4 pt-3 pb-2 flex flex-col justify-between gap-2 overflow-hidden">
            <header className="flex items-center justify-between gap-2 min-h-[44px] shrink-0">
              <div className="flex items-center gap-2">
                <div
                  className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Coins className="h-4 w-4 shrink-0" style={{ color: 'var(--gold)' }} />
                  <span>{progress.coins}</span>
                </div>

                <div
                  className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <Flame className="h-4 w-4 shrink-0 text-orange-500" />
                  <span>{progress.dailyStreak}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRoute('awards')}
                  className="h-10 px-3 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-bold font-mono-num transition-transform active:scale-[0.97]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                  aria-label={strings.achievementsTitle}
                >
                  <Award className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span>
                    {achievementSummary.unlocked}/{achievementSummary.total}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowHowTo(true)}
                  className="h-10 w-10 rounded-xl flex items-center justify-center transition-transform active:scale-[0.97]"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                  aria-label={strings.howToPlay}
                >
                  <HelpCircle className="h-4 w-4" style={{ color: 'var(--text-secondary)' }} />
                </button>
              </div>
            </header>

            {/* Chapter Progress Banner filling upper space cleanly */}
            <button
              type="button"
              onClick={() => setRoute('levels')}
              className="w-full max-w-md lg:max-w-4xl mx-auto rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3 text-start shrink-0 transition-transform active:scale-[0.99]"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="truncate">
                    {strings.chapter} {chapterIndex} · {strings.level} {progress.highestLevel}
                  </span>
                  <span className="font-mono-num shrink-0" style={{ color: 'var(--text-secondary)' }}>
                    {levelInChapter}/20
                  </span>
                </div>
                <div
                  className="mt-1.5 h-1.5 w-full rounded-full overflow-hidden"
                  style={{ backgroundColor: 'var(--bg-cell)' }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${chapterPct}%`,
                      background: 'var(--cta-bg)',
                    }}
                  />
                </div>
              </div>

              <div
                className="shrink-0 flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold font-mono-num"
                style={{ backgroundColor: 'var(--bg-cell)' }}
              >
                <Star className="h-3.5 w-3.5" style={{ color: 'var(--gold)', fill: 'var(--gold)' }} />
                <span>{totalStarsEarned}</span>
              </div>
            </button>

            <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-2 justify-evenly lg:items-center gap-3 lg:gap-10">
              {/* Compact Native Brand Focal Anchor */}
              <div className="relative text-center lg:text-start flex flex-col items-center lg:items-start">
                <div
                  className="h-16 w-16 sm:h-20 sm:w-20 rounded-3xl flex items-center justify-center shadow-lg mb-2.5"
                  style={{
                    background: 'var(--cta-bg)',
                    color: 'var(--cta-ink)',
                  }}
                >
                  <div className="grid grid-cols-2 gap-1 font-display text-lg sm:text-xl font-extrabold leading-none">
                    <span>W</span>
                    <span className="opacity-75">O</span>
                    <span className="opacity-75">R</span>
                    <span>D</span>
                  </div>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-balance">
                  WordNova
                </h1>
                <p
                  className="mt-1 text-xs sm:text-sm max-w-xs leading-snug"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {strings.tagline}
                </p>

                <div
                  className="mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] sm:text-xs font-semibold font-mono-num"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span>
                    {progress.totalWordsFound} {strings.wordsFound}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {progress.totalGamesWon} {strings.gamesWon}
                  </span>
                </div>
              </div>

              {/* Action Stack fitting cleanly above BottomNav */}
              <div className="w-full max-w-md mx-auto flex flex-col gap-2.5">
                {hasSavedResume ? (
                  <>
                    <button
                      type="button"
                      onClick={resumeSavedSession}
                      className="w-full min-h-[52px] flex items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-base font-extrabold shadow-md transition-transform active:scale-[0.98]"
                      style={{
                        background: 'var(--cta-bg)',
                        color: 'var(--cta-ink)',
                      }}
                    >
                      <Play className="h-5 w-5 fill-current" />
                      <span>{strings.resumePuzzle}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => startBoard('level', progress.highestLevel)}
                      className="w-full min-h-[42px] flex items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <span>
                        {strings.level} {progress.highestLevel}
                      </span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => startBoard('level', progress.highestLevel)}
                    className="w-full min-h-[54px] flex items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-lg font-extrabold shadow-md transition-transform active:scale-[0.98]"
                    style={{
                      background: 'var(--cta-bg)',
                      color: 'var(--cta-ink)',
                    }}
                  >
                    <Play className="h-5 w-5 fill-current" />
                    <span>
                      {progress.highestLevel > 1 ? strings.continueLevel : strings.play} ·{' '}
                      {strings.level} {progress.highestLevel}
                    </span>
                  </button>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => startBoard('daily', 1)}
                    className="min-h-[74px] flex flex-col items-start justify-between rounded-2xl p-2.5 sm:p-3.5 text-start transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Calendar className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                    <div className="w-full min-w-0">
                      <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                        {strings.dailyChallenge}
                      </div>
                      <div
                        className="text-[10px] sm:text-[11px] mt-0.5 truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {isDailyDoneToday ? strings.dailyDone : `+14 ${strings.coins}`}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => startBoard('zen', Math.floor(Math.random() * 500) + 1)}
                    className="min-h-[74px] flex flex-col items-start justify-between rounded-2xl p-2.5 sm:p-3.5 text-start transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-subtle)',
                    }}
                  >
                    <Sparkles className="h-4 w-4 shrink-0" style={{ color: 'var(--gold)' }} />
                    <div className="w-full min-w-0">
                      <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                        {strings.zenMode}
                      </div>
                      <div
                        className="text-[10px] sm:text-[11px] mt-0.5 truncate"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {strings.zenSubtitle}
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => startBoard('hard', Math.floor(Math.random() * 9000) + 1)}
                    className="min-h-[74px] flex flex-col items-start justify-between rounded-2xl p-2.5 sm:p-3.5 text-start transition-transform active:scale-[0.98]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid rgba(239, 68, 68, 0.35)',
                    }}
                  >
                    <ShieldAlert className="h-4 w-4 shrink-0 text-red-500" />
                    <div className="w-full min-w-0">
                      <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                        {strings.hardMode}
                      </div>
                      <div
                        className="text-[10px] sm:text-[11px] mt-0.5 truncate font-mono-num"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {strings.hardSubtitle}
                      </div>
                    </div>
                  </button>
                </div>
              </div>
            </div>

            <div className="shrink-0 h-1" />
          </main>
        )}

        {/* DAILY HUB TAB */}
        {route === 'daily' && (
          <main className="h-full w-full max-w-xl mx-auto px-4 pt-3 pb-4 flex flex-col justify-between overflow-hidden">
            <header className="flex items-center justify-between min-h-[44px] shrink-0">
              <h1 className="font-display text-xl font-bold tracking-tight">
                {strings.dailyChallenge}
              </h1>
              <span className="flex items-center gap-1.5 text-sm font-bold font-mono-num">
                <Flame className="h-4 w-4 text-orange-500" />
                <span>{progress.dailyStreak}</span>
              </span>
            </header>

            <div className="my-auto flex flex-col gap-4">
              <div
                className="rounded-3xl p-6 text-center shadow-sm"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div
                  className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center mb-4"
                  style={{ background: 'var(--cta-bg)', color: 'var(--cta-ink)' }}
                >
                  <Calendar className="h-8 w-8" />
                </div>

                <h2 className="font-display text-2xl font-extrabold">
                  {isDailyDoneToday ? strings.completedToday : strings.dailyReadyBadge}
                </h2>
                <p
                  className="mt-2 text-xs sm:text-sm leading-relaxed"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {isDailyDoneToday ? strings.comeBackTomorrow : strings.dailyReminderBody}
                </p>

                {isDailyDoneToday && progress.lastDailyTime > 0 && (
                  <div
                    className="mt-3 text-xs font-mono-num font-semibold"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    {formatDuration(progress.lastDailyTime)} · {progress.lastDailyStars}/3 ★
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => startBoard('daily', 1)}
                  className="mt-5 w-full min-h-[50px] rounded-2xl text-base font-extrabold shadow-md transition-transform active:scale-[0.98]"
                  style={{
                    background: 'var(--cta-bg)',
                    color: 'var(--cta-ink)',
                  }}
                >
                  {isDailyDoneToday ? strings.replayForFun : strings.play}
                </button>
              </div>

              {/* Quick Daily Reminder Toggle Card */}
              <div
                className="rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Bell className="h-5 w-5 shrink-0" style={{ color: 'var(--accent)' }} />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">
                      {strings.dailyNotifications}
                    </div>
                    <div className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                      {String(settings.dailyReminderHour).padStart(2, '0')}:
                      {String(settings.dailyReminderMinute).padStart(2, '0')}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={settings.dailyReminderEnabled}
                  onClick={() =>
                    handleToggleDailyReminder(
                      !settings.dailyReminderEnabled,
                      settings.dailyReminderHour,
                      settings.dailyReminderMinute,
                    )
                  }
                  className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
                  style={{
                    backgroundColor: settings.dailyReminderEnabled
                      ? 'var(--accent)'
                      : 'var(--bg-muted)',
                  }}
                >
                  <span
                    className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                      settings.dailyReminderEnabled ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="shrink-0 h-1" />
          </main>
        )}

        {/* LEVELS TAB */}
        {route === 'levels' && (
          <LevelsScreen
            highestLevel={progress.highestLevel}
            starsByLevel={progress.starsByLevel}
            strings={strings}
            onSelectLevel={(lv) => startBoard('level', lv)}
          />
        )}

        {/* ACHIEVEMENTS TAB */}
        {route === 'awards' && (
          <AchievementsScreen progress={progress} strings={strings} />
        )}

        {/* SETTINGS TAB */}
        {route === 'settings' && (
          <SettingsScreen
            settings={settings}
            strings={strings}
            onUpdateSettings={updateSettings}
            onToggleDailyReminder={handleToggleDailyReminder}
            onTestReminder={handleTestReminder}
            onOpenHowTo={() => setShowHowTo(true)}
            onShare={handleShare}
            onResetProgress={() => {
              const fresh = getDefaultProgress();
              saveProgress(fresh);
              setProgress(fresh);
              showToast(strings.progressReset);
            }}
          />
        )}

        {/* ACTIVE GAME SCREEN (Full-screen native gameplay, zero bottom nav clutter) */}
        {route === 'game' && board && (
          <main className="h-full w-full max-w-5xl mx-auto px-3 sm:px-6 py-2.5 sm:py-4 flex flex-col gap-2 sm:gap-4 overflow-hidden">
            <header className="flex items-center justify-between gap-2 min-h-[44px] shrink-0">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUseHint}
                  className="min-h-[42px] px-2.5 flex items-center gap-1 rounded-xl text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                  aria-label={strings.hint}
                >
                  <Lightbulb className="h-4 w-4" style={{ color: 'var(--gold)' }} />
                  <span className="font-mono-num">5</span>
                </button>

                <button
                  type="button"
                  onClick={handleRevealWord}
                  className="min-h-[42px] px-2.5 flex items-center gap-1 rounded-xl text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                  }}
                  aria-label={strings.revealWord}
                >
                  <Eye className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                  <span className="font-mono-num">15</span>
                </button>
              </div>

              <div className="flex-1 flex flex-col items-center min-w-0">
                <div className="font-display text-sm sm:text-base font-bold tracking-tight truncate">
                  {board.mode === 'daily'
                    ? strings.dailyChallenge
                    : board.mode === 'zen'
                      ? strings.zenMode
                      : board.mode === 'hard'
                        ? strings.hardMode
                        : `${strings.level} ${board.levelNumber}`}
                </div>
                <div
                  className="flex items-center gap-2 text-[11px] sm:text-xs font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span className="truncate">{strings.categories[board.categoryKey]}</span>
                  {board.mode === 'hard' ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono-num font-bold ${
                          HARD_TIME_LIMIT - elapsedSeconds <= 30 ? 'text-red-500' : ''
                        }`}
                      >
                        {formatDuration(Math.max(0, HARD_TIME_LIMIT - elapsedSeconds))}
                      </span>
                    </>
                  ) : (
                    settings.timerVisible &&
                    board.mode !== 'zen' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{formatDuration(elapsedSeconds)}</span>
                      </>
                    )
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">
                    {foundCount}/{totalCount}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPaused(true)}
                className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl shrink-0"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                }}
                aria-label={strings.pauseGame}
              >
                <Pause className="h-4 w-4" />
              </button>
            </header>

            <div className="flex-1 min-h-0 flex flex-col lg:grid lg:grid-cols-[minmax(0,490px)_1fr] gap-2.5 sm:gap-6 items-center lg:items-start overflow-hidden">
              <WordGrid
                board={board}
                largeText={settings.largeText}
                animationsEnabled={settings.animationsEnabled}
                progressPct={progressPct}
                onWordAttempt={handleWordAttempt}
                onStepSound={handleStepSound}
              />

              <div className="w-full max-w-[440px] lg:max-w-none min-h-0 flex-1 flex flex-col gap-2 overflow-hidden">
                <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
                  <WordList words={board.placed} largeText={settings.largeText} />
                </div>

                <div className="shrink-0 flex items-center justify-between gap-2 px-1 pb-1">
                  <div
                    className="flex items-center gap-1.5 text-xs font-bold font-mono-num"
                    style={{ color: 'var(--text-secondary)' }}
                  >
                    <Coins className="h-3.5 w-3.5" style={{ color: 'var(--gold)' }} />
                    <span>
                      {progress.coins} {strings.coins}
                    </span>
                  </div>

                  {(board.mode === 'zen' || board.mode === 'hard') && (
                    <button
                      type="button"
                      onClick={() => startBoard(board.mode, Math.floor(Math.random() * 9000) + 1)}
                      className="min-h-[38px] flex items-center gap-1.5 rounded-xl px-3 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-subtle)',
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{strings.restartBoard}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* NATIVE BOTTOM NAVIGATION BAR (Shown on all main app tabs, hidden during active puzzle play) */}
      {route !== 'game' && (
        <BottomNav
          activeTab={route}
          dailyDot={!isDailyDoneToday}
          strings={strings}
          onSelect={handleNavSelect}
        />
      )}

      {/* IN-GAME PAUSE MODAL */}
      {isPaused && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          onClick={() => setIsPaused(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-xs rounded-3xl p-6 text-center shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-xl font-bold">{strings.pausedTitle}</h2>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl font-bold text-sm"
                style={{ background: 'var(--cta-bg)', color: 'var(--cta-ink)' }}
              >
                <Play className="h-4 w-4 fill-current" />
                <span>{strings.resumeGame}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowHowTo(true)}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl font-semibold text-sm"
                style={{ backgroundColor: 'var(--bg-cell)' }}
              >
                <HelpCircle className="h-4 w-4" />
                <span>{strings.howToPlay}</span>
              </button>

              <button
                type="button"
                onClick={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl font-semibold text-sm"
                style={{ backgroundColor: 'var(--bg-cell)' }}
              >
                {settings.soundEnabled ? (
                  <Volume2 className="h-4 w-4" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
                <span>{strings.sound}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPaused(false);
                  setRoute('home');
                }}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl font-semibold text-sm"
                style={{ backgroundColor: 'var(--bg-cell)' }}
              >
                <Home className="h-4 w-4" />
                <span>{strings.backHome}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HOW TO PLAY MODAL */}
      {showHowTo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          onClick={() => setShowHowTo(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="howto-title"
        >
          <div
            className="w-full max-w-md rounded-3xl p-6 shadow-2xl"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 id="howto-title" className="font-display text-xl font-bold">
                {strings.howToPlay}
              </h2>
              <button
                type="button"
                onClick={() => setShowHowTo(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl"
                aria-label={strings.close}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ul
              className="mt-4 space-y-3 text-sm leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              <li>1. {strings.howToRule1}</li>
              <li>2. {strings.howToRule2}</li>
              <li>3. {strings.howToRule3}</li>
            </ul>

            <button
              type="button"
              onClick={() => setShowHowTo(false)}
              className="mt-6 w-full min-h-[48px] rounded-xl text-sm font-bold"
              style={{
                background: 'var(--cta-bg)',
                color: 'var(--cta-ink)',
              }}
            >
              {strings.gotIt}
            </button>
          </div>
        </div>
      )}

      {/* VICTORY MODAL */}
      {board && (
        <VictoryModal
          open={victoryInfo.open}
          mode={board.mode}
          timeUp={Boolean(victoryInfo.timeUp)}
          stars={victoryInfo.stars}
          coinsEarned={victoryInfo.coinsEarned}
          elapsedSeconds={elapsedSeconds}
          dailyStreak={progress.dailyStreak}
          strings={strings}
          onPrimaryAction={() => {
            const wasTimeUp = Boolean(victoryInfo.timeUp);
            setVictoryInfo((v) => ({ ...v, open: false, timeUp: false }));
            if (wasTimeUp) {
              startBoard('hard', Math.floor(Math.random() * 9000) + 1);
            } else if (board.mode === 'daily') {
              setRoute('home');
            } else if (board.mode === 'zen' || board.mode === 'hard') {
              startBoard(board.mode, Math.floor(Math.random() * 9000) + 1);
            } else {
              startBoard('level', board.levelNumber + 1);
            }
          }}
          onBackHome={() => {
            setVictoryInfo((v) => ({ ...v, open: false, timeUp: false }));
            setRoute('home');
          }}
        />
      )}

      {/* TOAST */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold shadow-lg whitespace-nowrap"
          style={{
            backgroundColor: 'var(--text-primary)',
            color: 'var(--bg-surface)',
          }}
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
