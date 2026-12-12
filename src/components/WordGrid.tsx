import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { computeLineCoords, snapPointerToDirection } from '../engine/puzzleGenerator';
import type { GridCoord, PlacedWord, PuzzleBoard } from '../types/game';

const CAPSULE_COLORS = [
  '#10b981', // Emerald
  '#3b82f6', // Azure
  '#f59e0b', // Amber
  '#ec4899', // Rose
  '#8b5cf6', // Violet
  '#06b6d4', // Cyan
  '#f97316', // Tangerine
  '#22c55e', // Green
  '#e11d48', // Crimson
  '#6366f1', // Indigo
];

interface WordGridProps {
  board: PuzzleBoard;
  largeText: boolean;
  animationsEnabled?: boolean;
  progressPct: number;
  onWordAttempt: (coords: GridCoord[], wordText: string) => boolean;
  onStepSound: (stepCount: number) => void;
}

interface FloatingParticle {
  id: string;
  xPct: number;
  yPct: number;
  dx: number;
  dy: number;
  delayMs: number;
  size: number;
  isStar: boolean;
  color: string;
}

export const WordGrid: React.FC<WordGridProps> = React.memo(({
  board,
  largeText,
  animationsEnabled = true,
  progressPct,
  onWordAttempt,
  onStepSound,
}) => {
  const gridRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartRef = useRef<GridCoord | null>(null);
  const activeLineRef = useRef<GridCoord[]>([]);
  const tapAnchorRef = useRef<GridCoord | null>(null);
  const lastStepLenRef = useRef<number>(0);

  const [tapAnchor, setTapAnchor] = useState<GridCoord | null>(null);
  const [activeLine, setActiveLine] = useState<GridCoord[]>([]);
  const [focusedCell, setFocusedCell] = useState<GridCoord | null>(null);
  const [previewWord, setPreviewWord] = useState('');
  const [solvedBurst, setSolvedBurst] = useState<{
    id: string;
    cells: GridCoord[];
    cellKeyMap: Map<string, number>;
    centerPct: { x: number; y: number };
    color: string;
    particles: FloatingParticle[];
    triggerTime: number;
  } | null>(null);

  const prevFoundIdsRef = useRef<Set<string>>(new Set());
  const burstTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
    };
  }, []);

  // Track newly solved words to trigger floating particles, neon shimmer, wave pop, and badge
  useEffect(() => {
    const currentFound = board.placed.filter((p) => p.found);
    const newlyFound = currentFound.find((p) => !prevFoundIdsRef.current.has(p.id));

    prevFoundIdsRef.current = new Set(currentFound.map((p) => p.id));

    if (!animationsEnabled) {
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
        burstTimerRef.current = null;
      }
      setSolvedBurst(null);
      return;
    }

    if (newlyFound) {
      const cells = newlyFound.foundCells ?? newlyFound.cells;
      if (cells.length > 0) {
        const first = cells[0];
        const last = cells[cells.length - 1];
        const midX = (((first.x + last.x) / 2 + 0.5) / board.size) * 100;
        const midY = (((first.y + last.y) / 2 + 0.5) / board.size) * 100;
        const color = CAPSULE_COLORS[newlyFound.colorIndex % CAPSULE_COLORS.length];
        const cellKeyMap = new Map<string, number>();
        cells.forEach((c, idx) => cellKeyMap.set(`${c.x},${c.y}`, idx));

        // Build deterministic floating sparkles & neon embers anchored to discovered letter cells
        const particles: FloatingParticle[] = [];
        const maxPerCell = cells.length > 7 ? 2 : 3;
        const angleSteps = [-70, -110, -40, -140, -90, -25];
        cells.forEach((cell, cIdx) => {
          const cx = ((cell.x + 0.5) / board.size) * 100;
          const cy = ((cell.y + 0.5) / board.size) * 100;
          for (let p = 0; p < maxPerCell; p++) {
            const idx = cIdx * maxPerCell + p;
            if (particles.length >= 18) break;
            const deg = angleSteps[idx % angleSteps.length] + ((idx * 17) % 24) - 12;
            const rad = (deg * Math.PI) / 180;
            const dist = 22 + ((idx * 11) % 24);
            particles.push({
              id: `pt-${newlyFound.id}-${idx}`,
              xPct: cx + (((idx % 3) - 1) * 1.4),
              yPct: cy + (((idx % 2) - 0.5) * 1.6),
              dx: Math.round(Math.cos(rad) * dist),
              dy: Math.round(Math.sin(rad) * dist),
              delayMs: cIdx * 32 + p * 45,
              size: idx % 2 === 0 ? 11 : 6,
              isStar: idx % 2 === 0,
              color: idx % 3 === 0 ? '#ffffff' : color,
            });
          }
        });

        if (burstTimerRef.current !== null) {
          window.clearTimeout(burstTimerRef.current);
        }
        setSolvedBurst({
          id: newlyFound.id,
          cells,
          cellKeyMap,
          centerPct: { x: midX, y: midY },
          color,
          particles,
          triggerTime: Date.now(),
        });

        burstTimerRef.current = window.setTimeout(() => {
          burstTimerRef.current = null;
          setSolvedBurst((cur) => (cur?.id === newlyFound.id ? null : cur));
        }, 950);
      }
    }
  }, [animationsEnabled, board.placed, board.size]);

  useEffect(() => {
    activePointerIdRef.current = null;
    dragStartRef.current = null;
    activeLineRef.current = [];
    tapAnchorRef.current = null;
    lastStepLenRef.current = 0;
    prevFoundIdsRef.current = new Set(board.placed.filter((p) => p.found).map((p) => p.id));
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
      burstTimerRef.current = null;
    }
    setTapAnchor(null);
    setActiveLine([]);
    setFocusedCell(null);
    setPreviewWord('');
    setSolvedBurst(null);
  }, [board.seed, board.levelNumber, board.wordLang, board.mode]);

  const coordFromPointer = useCallback(
    (clientX: number, clientY: number): GridCoord | null => {
      const el = gridRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;

      const margin = 20;
      if (
        clientX < rect.left - margin ||
        clientX > rect.right + margin ||
        clientY < rect.top - margin ||
        clientY > rect.bottom + margin
      ) {
        return null;
      }

      const relX = Math.max(0, Math.min(rect.width - 0.01, clientX - rect.left));
      const relY = Math.max(0, Math.min(rect.height - 0.01, clientY - rect.top));
      const x = Math.min(board.size - 1, Math.max(0, Math.floor((relX / rect.width) * board.size)));
      const y = Math.min(board.size - 1, Math.max(0, Math.floor((relY / rect.height) * board.size)));
      return { x, y };
    },
    [board.size],
  );

  const selectedSet = useMemo(() => {
    const s = new Set<string>();
    for (const c of activeLine) s.add(`${c.x},${c.y}`);
    if (tapAnchor) s.add(`${tapAnchor.x},${tapAnchor.y}`);
    return s;
  }, [activeLine, tapAnchor]);

  const foundCellSet = useMemo(() => {
    const s = new Set<string>();
    for (const p of board.placed) {
      if (!p.found) continue;
      const cells = p.foundCells ?? p.cells;
      for (const c of cells) {
        s.add(`${c.x},${c.y}`);
      }
    }
    return s;
  }, [board.placed]);

  const hintMap = useMemo(() => {
    const firsts = new Set<string>();
    const seconds = new Set<string>();
    for (const p of board.placed) {
      if (p.found || p.hintTier === 0) continue;
      if (p.hintTier >= 1 && p.cells[0]) {
        firsts.add(`${p.cells[0].x},${p.cells[0].y}`);
      }
      if (p.hintTier >= 2 && p.cells[p.cells.length - 1]) {
        seconds.add(`${p.cells[p.cells.length - 1].x},${p.cells[p.cells.length - 1].y}`);
      }
    }
    return { firsts, seconds };
  }, [board.placed]);

  const lineToWord = useCallback(
    (coords: GridCoord[]) => coords.map((c) => board.grid[c.y]?.[c.x] ?? '').join(''),
    [board.grid],
  );

  const submitLine = useCallback(
    (coords: GridCoord[]) => {
      if (coords.length < 2) return false;
      return onWordAttempt(coords, lineToWord(coords));
    },
    [lineToWord, onWordAttempt],
  );

  const clearSelection = useCallback(() => {
    activePointerIdRef.current = null;
    dragStartRef.current = null;
    activeLineRef.current = [];
    lastStepLenRef.current = 0;
    setActiveLine([]);
    setPreviewWord('');
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const cell = coordFromPointer(e.clientX, e.clientY);
    if (!cell) return;

    activePointerIdRef.current = e.pointerId;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore on unsupported browsers
    }

    dragStartRef.current = cell;
    activeLineRef.current = [cell];
    lastStepLenRef.current = 1;
    setActiveLine([cell]);
    setPreviewWord(lineToWord([cell]));
    onStepSound(1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;
    const start = dragStartRef.current;
    if (!start) return;

    const raw = coordFromPointer(e.clientX, e.clientY);
    if (!raw) return;
    const snappedEnd = snapPointerToDirection(start, raw, board.size);
    const line = computeLineCoords(start, snappedEnd);
    if (!line) return;

    const prevLine = activeLineRef.current;
    if (
      line.length !== prevLine.length ||
      line[line.length - 1]?.x !== prevLine[prevLine.length - 1]?.x ||
      line[line.length - 1]?.y !== prevLine[prevLine.length - 1]?.y
    ) {
      activeLineRef.current = line;
      setActiveLine(line);
      setPreviewWord(lineToWord(line));
      if (line.length > 1 && tapAnchorRef.current) {
        tapAnchorRef.current = null;
        setTapAnchor(null);
      }
      if (line.length !== lastStepLenRef.current) {
        lastStepLenRef.current = line.length;
        onStepSound(line.length);
      }
    }
  };

  const finishInteraction = useCallback(() => {
    const start = dragStartRef.current;
    if (!start) return;

    const currentLine = activeLineRef.current;
    if (currentLine.length === 1) {
      const tapped = currentLine[0];
      const anchor = tapAnchorRef.current;
      if (!anchor) {
        tapAnchorRef.current = tapped;
        setTapAnchor(tapped);
        activePointerIdRef.current = null;
        dragStartRef.current = null;
        activeLineRef.current = [];
        setActiveLine([]);
        setPreviewWord(lineToWord([tapped]));
        return;
      }
      if (anchor.x === tapped.x && anchor.y === tapped.y) {
        tapAnchorRef.current = null;
        setTapAnchor(null);
        clearSelection();
        return;
      }
      const line = computeLineCoords(anchor, tapped);
      if (line && line.length >= 2) {
        tapAnchorRef.current = null;
        setTapAnchor(null);
        clearSelection();
        submitLine(line);
      } else {
        // If second tap isn't in a straight line, smoothly move anchor to the new tap
        tapAnchorRef.current = tapped;
        setTapAnchor(tapped);
        activePointerIdRef.current = null;
        dragStartRef.current = null;
        activeLineRef.current = [];
        setActiveLine([]);
        setPreviewWord(lineToWord([tapped]));
      }
      return;
    }

    const lineCopy = [...currentLine];
    clearSelection();
    submitLine(lineCopy);
  }, [clearSelection, lineToWord, submitLine]);

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    finishInteraction();
  };

  const handlePointerCancel = () => {
    clearSelection();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const cur = focusedCell ?? { x: 0, y: 0 };
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      const next = { x: Math.min(board.size - 1, cur.x + 1), y: cur.y };
      setFocusedCell(next);
      if (tapAnchorRef.current) {
        const line = computeLineCoords(
          tapAnchorRef.current,
          snapPointerToDirection(tapAnchorRef.current, next, board.size),
        );
        if (line) {
          activeLineRef.current = line;
          setActiveLine(line);
          setPreviewWord(lineToWord(line));
        }
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = { x: Math.max(0, cur.x - 1), y: cur.y };
      setFocusedCell(next);
      if (tapAnchorRef.current) {
        const line = computeLineCoords(
          tapAnchorRef.current,
          snapPointerToDirection(tapAnchorRef.current, next, board.size),
        );
        if (line) {
          activeLineRef.current = line;
          setActiveLine(line);
          setPreviewWord(lineToWord(line));
        }
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = { x: cur.x, y: Math.min(board.size - 1, cur.y + 1) };
      setFocusedCell(next);
      if (tapAnchorRef.current) {
        const line = computeLineCoords(
          tapAnchorRef.current,
          snapPointerToDirection(tapAnchorRef.current, next, board.size),
        );
        if (line) {
          activeLineRef.current = line;
          setActiveLine(line);
          setPreviewWord(lineToWord(line));
        }
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = { x: cur.x, y: Math.max(0, cur.y - 1) };
      setFocusedCell(next);
      if (tapAnchorRef.current) {
        const line = computeLineCoords(
          tapAnchorRef.current,
          snapPointerToDirection(tapAnchorRef.current, next, board.size),
        );
        if (line) {
          activeLineRef.current = line;
          setActiveLine(line);
          setPreviewWord(lineToWord(line));
        }
      }
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!tapAnchorRef.current) {
        tapAnchorRef.current = cur;
        setTapAnchor(cur);
        activeLineRef.current = [cur];
        setActiveLine([cur]);
        setPreviewWord(lineToWord([cur]));
        onStepSound(1);
      } else {
        const line = computeLineCoords(tapAnchorRef.current, cur);
        tapAnchorRef.current = null;
        setTapAnchor(null);
        clearSelection();
        if (line && line.length >= 2) {
          submitLine(line);
        }
      }
    } else if (e.key === 'Escape') {
      tapAnchorRef.current = null;
      setTapAnchor(null);
      clearSelection();
    }
  };

  const cellCenter = (c: GridCoord) => ({
    cx: c.x * 100 + 50,
    cy: c.y * 100 + 50,
  });

  const renderCapsule = (
    coords: GridCoord[],
    stroke: string,
    opacity: number,
    key: string,
    isPulsing?: boolean,
  ) => {
    if (coords.length === 0) return null;
    const start = cellCenter(coords[0]);
    const end = cellCenter(coords[coords.length - 1]);
    return (
      <g key={key}>
        <line
          x1={start.cx}
          y1={start.cy}
          x2={end.cx}
          y2={end.cy}
          stroke={stroke}
          strokeWidth={74}
          strokeLinecap="round"
          strokeOpacity={opacity}
          style={{
            filter: isPulsing ? `drop-shadow(0 0 14px ${stroke})` : 'none',
          }}
        />
        <line
          x1={start.cx}
          y1={start.cy}
          x2={end.cx}
          y2={end.cy}
          stroke="#ffffff"
          strokeWidth={16}
          strokeLinecap="round"
          strokeOpacity={0.24}
        />
      </g>
    );
  };

  const fontSizeClass = useMemo(() => {
    if (largeText) {
      if (board.size <= 8) return 'text-[clamp(18px,5.2vw,26px)]';
      if (board.size <= 10) return 'text-[clamp(15px,4.3vw,22px)]';
      return 'text-[clamp(13px,3.6vw,19px)]';
    }
    if (board.size <= 8) return 'text-[clamp(16px,4.6vw,23px)]';
    if (board.size <= 10) return 'text-[clamp(14px,3.8vw,20px)]';
    return 'text-[clamp(12px,3.2vw,17px)]';
  }, [board.size, largeText]);

  return (
    <div className="w-full max-w-[440px] lg:max-w-[490px] flex flex-col gap-2 shrink-0 touch-none">
      {/* Fixed-height progress + live word preview bar */}
      <div className="h-6 w-full flex items-center justify-between gap-3 px-1 shrink-0">
        <div
          className="flex-1 h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-muted)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              background: 'var(--cta-bg)',
            }}
          />
        </div>
        <div className="w-28 h-6 flex items-center justify-end overflow-hidden shrink-0">
          <span className="truncate font-display text-xs sm:text-sm font-bold tracking-wider whitespace-nowrap">
            {previewWord || (
              <span className="text-xs font-mono-num" style={{ color: 'var(--text-secondary)' }}>
                {progressPct}%
              </span>
            )}
          </span>
        </div>
      </div>

      {/* Stationary Rock-Solid Board Frame */}
      <div
        className="relative w-full rounded-2xl p-2 sm:p-3 touch-none"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-subtle)',
          boxShadow: '0 12px 30px -10px rgba(0, 0, 0, 0.25)',
        }}
      >
        <div
          ref={gridRef}
          role="grid"
          tabIndex={0}
          aria-label="Word search letter grid"
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onLostPointerCapture={finishInteraction}
          onContextMenu={(e) => e.preventDefault()}
          dir="ltr"
          className="relative w-full aspect-square select-none touch-none outline-none focus-visible:ring-2 cursor-pointer"
        >
          {/* Layer 0: Tactile Cell Tile Surfaces (pointer-events-none so gridRef handles 100% of touches cleanly) */}
          <div
            className="absolute inset-0 z-0 grid pointer-events-none"
            style={{
              gridTemplateColumns: `repeat(${board.size}, minmax(0, 1fr))`,
              gap: '3px',
            }}
            aria-hidden="true"
          >
            {board.grid.map((row, y) =>
              row.map((_, x) => (
                <div
                  key={`bg-${x}-${y}`}
                  className="rounded-lg pointer-events-none"
                  style={{
                    backgroundColor: 'var(--bg-cell)',
                    boxShadow: 'inset 0 1px 0 var(--tile-bevel)',
                  }}
                />
              )),
            )}
          </div>

          {/* Layer 1: Vibrant Found-Word & Active Selection Capsules */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full z-10"
            viewBox={`0 0 ${board.size * 100} ${board.size * 100}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            {board.placed.map((p: PlacedWord) => {
              if (!p.found) return null;
              const cells = p.foundCells ?? p.cells;
              const isJustSolved = animationsEnabled && solvedBurst?.id === p.id;
              const color = CAPSULE_COLORS[p.colorIndex % CAPSULE_COLORS.length];
              return (
                <g key={`found-${p.id}`}>
                  {isJustSolved && cells.length > 0 && (
                    <line
                      x1={cellCenter(cells[0]).cx}
                      y1={cellCenter(cells[0]).cy}
                      x2={cellCenter(cells[cells.length - 1]).cx}
                      y2={cellCenter(cells[cells.length - 1]).cy}
                      stroke="#ffffff"
                      strokeWidth={86}
                      strokeLinecap="round"
                      className="animate-capsule-flash pointer-events-none"
                    />
                  )}
                  {renderCapsule(
                    cells,
                    color,
                    isJustSolved ? 0.96 : 0.82,
                    `cap-${p.id}`,
                    isJustSolved,
                  )}
                  {isJustSolved && cells.length > 0 && (
                    <line
                      x1={cellCenter(cells[0]).cx}
                      y1={cellCenter(cells[0]).cy}
                      x2={cellCenter(cells[cells.length - 1]).cx}
                      y2={cellCenter(cells[cells.length - 1]).cy}
                      stroke="#ffffff"
                      strokeWidth={28}
                      strokeLinecap="round"
                      className="animate-neon-sweep pointer-events-none"
                      style={{ filter: `drop-shadow(0 0 10px ${color})` }}
                    />
                  )}
                </g>
              );
            })}
            {activeLine.length > 0 &&
              renderCapsule(activeLine, 'var(--accent)', 0.86, 'active-line')}
            {tapAnchor &&
              activeLine.length === 0 &&
              renderCapsule([tapAnchor], 'var(--accent)', 0.8, 'tap-anchor')}
          </svg>

          {/* Layer 2: Crisp Letter Glyphs (pointer-events-none prevents Chromium touch-action cancel bugs) */}
          <div
            className="pointer-events-none relative z-20 grid h-full w-full"
            style={{
              gridTemplateColumns: `repeat(${board.size}, minmax(0, 1fr))`,
              gap: '3px',
            }}
          >
            {board.grid.map((row, y) =>
              row.map((letter, x) => {
                const key = `${x},${y}`;
                const isSelected = selectedSet.has(key);
                const isFound = foundCellSet.has(key);
                const isHintFirst = hintMap.firsts.has(key);
                const isHintEnd = hintMap.seconds.has(key);
                const isFocused = focusedCell?.x === x && focusedCell?.y === y;
                const burstIdx = animationsEnabled ? solvedBurst?.cellKeyMap.get(key) : undefined;
                const isBursting = burstIdx !== undefined;

                return (
                  <div
                    key={key}
                    role="gridcell"
                    aria-selected={isSelected}
                    className={`pointer-events-none relative flex items-center justify-center rounded-lg font-display font-extrabold leading-none ${fontSizeClass} ${
                      isBursting ? 'animate-letter-bounce' : ''
                    }`}
                    style={{
                      animationDelay: isBursting ? `${burstIdx * 45}ms` : undefined,
                      backgroundColor: 'transparent',
                      color: isSelected
                        ? 'var(--accent-ink)'
                        : isFound
                          ? '#ffffff'
                          : 'var(--text-primary)',
                      textShadow: isFound && !isSelected ? '0 1px 3px rgba(0,0,0,0.55)' : 'none',
                      outline: isHintFirst
                        ? '2.5px solid var(--gold)'
                        : isHintEnd
                          ? '2px dashed var(--accent)'
                          : isFocused
                            ? '2px solid var(--accent)'
                            : 'none',
                      outlineOffset: '-2px',
                    }}
                  >
                    {isBursting && solvedBurst && (
                      <span
                        className="pointer-events-none absolute inset-0 rounded-lg animate-neon-shimmer"
                        style={{
                          animationDelay: `${burstIdx * 40}ms`,
                          boxShadow: `inset 0 0 10px #ffffff, 0 0 12px ${solvedBurst.color}`,
                          border: `1.5px solid #ffffffcc`,
                        }}
                      />
                    )}
                    <span className="pointer-events-none">{letter}</span>
                    {isHintFirst && (
                      <span
                        className="pointer-events-none absolute top-1 right-1 h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: 'var(--gold)' }}
                      />
                    )}
                  </div>
                );
              }),
            )}
          </div>

          {/* Layer 3: Floating particle sparkles & celebration badge over the matched word */}
          {animationsEnabled && solvedBurst && (
            <div key={solvedBurst.triggerTime} className="pointer-events-none absolute inset-0 z-30 overflow-visible">
              {solvedBurst.particles.map((pt) => (
                <span
                  key={pt.id}
                  className="pointer-events-none absolute animate-grid-particle leading-none font-bold"
                  style={
                    {
                      left: `${pt.xPct}%`,
                      top: `${pt.yPct}%`,
                      animationDelay: `${pt.delayMs}ms`,
                      '--px': `${pt.dx}px`,
                      '--py': `${pt.dy}px`,
                      color: pt.color,
                      fontSize: pt.isStar ? `${pt.size}px` : undefined,
                      width: pt.isStar ? undefined : `${pt.size}px`,
                      height: pt.isStar ? undefined : `${pt.size}px`,
                      borderRadius: pt.isStar ? undefined : '9999px',
                      backgroundColor: pt.isStar ? undefined : pt.color,
                      boxShadow: `0 0 8px ${pt.color}`,
                      textShadow: pt.isStar ? `0 0 8px ${pt.color}` : undefined,
                    } as React.CSSProperties
                  }
                >
                  {pt.isStar ? '✦' : null}
                </span>
              ))}

              <div
                className="pointer-events-none absolute flex items-center justify-center animate-match-burst"
                style={{
                  left: `${solvedBurst.centerPct.x}%`,
                  top: `${solvedBurst.centerPct.y}%`,
                }}
              >
                <div
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full shadow-2xl font-display font-black text-xs tracking-wider whitespace-nowrap"
                  style={{
                    background: `linear-gradient(135deg, ${solvedBurst.color}, #ffffff)`,
                    color: '#071713',
                    boxShadow: `0 0 22px ${solvedBurst.color}cc, 0 4px 14px rgba(0,0,0,0.6)`,
                  }}
                >
                  <span>✦</span>
                  <span>MATCH!</span>
                  <span>✦</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

WordGrid.displayName = 'WordGrid';

export { CAPSULE_COLORS };
