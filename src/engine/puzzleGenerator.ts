import { FILLER_POOLS, WORD_BANKS } from '../data/wordBanks';
import type { CategoryKey, GameMode, GridCoord, LanguageCode, PlacedWord, PuzzleBoard } from '../types/game';

const CATEGORIES: CategoryKey[] = ['nature', 'animals', 'food', 'travel', 'space', 'everyday'];

const LANG_SEED_OFFSET: Record<LanguageCode, number> = {
  en: 101,
  hi: 211,
  es: 307,
  fr: 401,
  de: 503,
  pt: 601,
  it: 701,
  tr: 809,
  ru: 907,
  ja: 1009,
  ko: 1103,
  ar: 1201,
};

// Mulberry32 deterministic PRNG
function createRng(seed: number) {
  let state = seed | 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let graphemeSegmenterCache: Intl.Segmenter | null = null;
function getSegmenter(): Intl.Segmenter | null {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    if (!graphemeSegmenterCache) {
      graphemeSegmenterCache = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    }
    return graphemeSegmenterCache;
  }
  return null;
}

export function splitWordTokens(word: string): string[] {
  const seg = getSegmenter();
  if (seg) {
    return Array.from(seg.segment(word), (s) => s.segment);
  }
  return Array.from(word);
}

export function getDailySeedKey(date = new Date()): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function getDirections(levelNumber: number, mode: GameMode): [number, number][] {
  if (mode === 'hard') {
    // Heavily favor reverse & diagonal directions for maximum brain challenge
    return [
      [-1, 0],
      [0, -1],
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
      [1, 0],
      [0, 1],
    ];
  }
  if (mode === 'daily') {
    return [
      [1, 0],
      [0, 1],
      [1, 1],
      [-1, 0],
      [0, -1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ];
  }
  const dirs: [number, number][] = [
    [1, 0],
    [0, 1],
  ];
  if (levelNumber >= 3) {
    dirs.push([1, 1]);
  }
  if (levelNumber >= 6) {
    dirs.push([-1, 0], [0, -1], [-1, 1], [1, -1]);
  }
  if (levelNumber >= 10) {
    dirs.push([-1, -1]);
  }
  return dirs;
}

export function generatePuzzle({
  levelNumber,
  wordLang,
  mode,
  customSeed,
}: {
  levelNumber: number;
  wordLang: LanguageCode;
  mode: GameMode;
  customSeed?: number;
}): PuzzleBoard {
  const baseSeed =
    customSeed ??
    (mode === 'daily'
      ? getDailySeedKey() * 131 + LANG_SEED_OFFSET[wordLang]
      : levelNumber * 7919 +
        LANG_SEED_OFFSET[wordLang] * 101 +
        (mode === 'zen' ? 50000 : mode === 'hard' ? 99991 : 0));

  const rand = createRng(baseSeed);

  // Progressive grid dimensions: 7x7 up to 12x12 (hard 12x12, daily 10x10)
  const gridSize =
    mode === 'hard'
      ? 12
      : mode === 'daily'
        ? 10
        : Math.min(12, 7 + Math.floor((Math.max(1, levelNumber) - 1) / 5));

  const targetCount =
    mode === 'hard'
      ? 14
      : mode === 'daily'
        ? 8
        : Math.min(12, 4 + Math.floor((Math.max(1, levelNumber) - 1) / 3));

  const categoryKey =
    mode === 'daily'
      ? CATEGORIES[getDailySeedKey() % CATEGORIES.length]
      : CATEGORIES[(Math.max(1, levelNumber) - 1) % CATEGORIES.length];

  const bank = WORD_BANKS[wordLang];
  const categoryWords = bank[categoryKey] || [];
  const otherWords = CATEGORIES.filter((c) => c !== categoryKey).flatMap((c) => bank[c] || []);

  // Build candidate list prioritizing current category, then supplementing from other categories
  const deduped = Array.from(new Set([...categoryWords, ...otherWords]));
  const tokenized = deduped
    .map((word) => ({ word, tokens: splitWordTokens(word) }))
    .filter((entry) => entry.tokens.length >= 2 && entry.tokens.length <= gridSize);

  const primarySet = new Set(categoryWords);
  const primary = tokenized.filter((e) => primarySet.has(e.word));
  const secondary = tokenized.filter((e) => !primarySet.has(e.word));

  const shuffle = <T,>(arr: T[]): T[] =>
    arr
      .map((item) => ({ sort: rand(), item }))
      .sort((a, b) => a.sort - b.sort)
      .map((x) => x.item);

  const candidates = [...shuffle(primary), ...shuffle(secondary)];
  const dirs = getDirections(levelNumber, mode);

  const grid: string[][] = Array.from({ length: gridSize }, () => Array(gridSize).fill(''));
  const placed: PlacedWord[] = [];

  for (const candidate of candidates) {
    if (placed.length >= targetCount) break;

    // Prevent substring ambiguity (e.g., SUN and SUNSET in the same level)
    const hasSubstringCollision = placed.some(
      (p) => p.word.includes(candidate.word) || candidate.word.includes(p.word),
    );
    if (hasSubstringCollision) continue;

    // Sort candidate slots to slightly prefer intersections on higher levels
    const attempts: { x: number; y: number; dx: number; dy: number; overlap: number }[] = [];
    for (let k = 0; k < 140; k++) {
      const [dx, dy] = dirs[Math.floor(rand() * dirs.length)];
      const x = Math.floor(rand() * gridSize);
      const y = Math.floor(rand() * gridSize);
      const ex = x + dx * (candidate.tokens.length - 1);
      const ey = y + dy * (candidate.tokens.length - 1);
      if (ex < 0 || ey < 0 || ex >= gridSize || ey >= gridSize) continue;

      let valid = true;
      let overlap = 0;
      for (let i = 0; i < candidate.tokens.length; i++) {
        const existing = grid[y + dy * i][x + dx * i];
        if (existing) {
          if (existing !== candidate.tokens[i]) {
            valid = false;
            break;
          }
          overlap++;
        }
      }
      if (valid) {
        attempts.push({ x, y, dx, dy, overlap });
      }
    }

    if (attempts.length > 0) {
      // Pick best overlap (adds satisfying crossings!) with randomness
      attempts.sort((a, b) => b.overlap - a.overlap);
      const pick = attempts[Math.floor(rand() * Math.min(3, attempts.length))];
      const cells: GridCoord[] = [];
      for (let i = 0; i < candidate.tokens.length; i++) {
        const cx = pick.x + pick.dx * i;
        const cy = pick.y + pick.dy * i;
        grid[cy][cx] = candidate.tokens[i];
        cells.push({ x: cx, y: cy });
      }
      placed.push({
        id: `${placed.length}-${candidate.word}`,
        word: candidate.word,
        tokens: candidate.tokens,
        cells,
        found: false,
        colorIndex: placed.length,
        hintTier: 0,
      });
    }
  }

  const fillerPool = FILLER_POOLS[wordLang] || FILLER_POOLS.en;
  // On higher levels & Hard mode, mix in letters from placed words as decoys for sharper difficulty
  const placedLetters = placed.flatMap((p) => p.tokens);
  const decoyChance =
    mode === 'hard'
      ? 0.72
      : mode === 'daily'
        ? 0.35
        : levelNumber >= 20
          ? 0.5
          : levelNumber >= 10
            ? 0.3
            : 0;

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (!grid[y][x]) {
        if (decoyChance > 0 && placedLetters.length > 0 && rand() < decoyChance) {
          grid[y][x] = placedLetters[Math.floor(rand() * placedLetters.length)];
        } else {
          grid[y][x] = fillerPool[Math.floor(rand() * fillerPool.length)];
        }
      }
    }
  }

  return {
    grid,
    size: gridSize,
    placed,
    categoryKey,
    seed: baseSeed,
    mode,
    levelNumber,
    wordLang,
  };
}

export function computeLineCoords(start: GridCoord, end: GridCoord): GridCoord[] | null {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (dx !== 0 && dy !== 0 && Math.abs(dx) !== Math.abs(dy)) {
    return null;
  }
  const steps = Math.max(Math.abs(dx), Math.abs(dy));
  const sx = Math.sign(dx);
  const sy = Math.sign(dy);
  const coords: GridCoord[] = [];
  for (let i = 0; i <= steps; i++) {
    coords.push({ x: start.x + sx * i, y: start.y + sy * i });
  }
  return coords;
}

export function snapPointerToDirection(
  start: GridCoord,
  rawEnd: GridCoord,
  gridSize: number,
): GridCoord {
  const dx = rawEnd.x - start.x;
  const dy = rawEnd.y - start.y;
  if (dx === 0 && dy === 0) return start;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  let steps = Math.max(absX, absY);
  const angle = Math.atan2(dy, dx);
  const octant = Math.round(angle / (Math.PI / 4));
  const dirX = Math.round(Math.cos((octant * Math.PI) / 4));
  const dirY = Math.round(Math.sin((octant * Math.PI) / 4));

  if (dirX > 0) steps = Math.min(steps, gridSize - 1 - start.x);
  if (dirX < 0) steps = Math.min(steps, start.x);
  if (dirY > 0) steps = Math.min(steps, gridSize - 1 - start.y);
  if (dirY < 0) steps = Math.min(steps, start.y);
  steps = Math.max(0, steps);

  return {
    x: start.x + dirX * steps,
    y: start.y + dirY * steps,
  };
}
