import React, { useMemo, useState } from 'react';
import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import type { ArrowSpec } from '../types/chess';
import { ChessPieceIcon } from './ChessPieces';

interface ChessBoardProps {
  fen: string;
  orientation?: 'w' | 'b';
  interactive?: boolean;
  arrows?: ArrowSpec[];
  highlightSquares?: string[];
  warningSquares?: string[];
  guideSquares?: string[];
  lastMove?: { from: string; to: string } | null;
  onMove?: (move: Move) => void;
  boardTheme?: 'emerald' | 'walnut' | 'midnight';
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

const THEME_CLASSES = {
  emerald: {
    light: 'bg-[#eef2f3]',
    dark: 'bg-[#4f7d68]',
    selected: 'ring-4 ring-inset ring-amber-400 bg-amber-300/60',
  },
  walnut: {
    light: 'bg-[#f0d9b5]',
    dark: 'bg-[#b58863]',
    selected: 'ring-4 ring-inset ring-emerald-400 bg-emerald-300/50',
  },
  midnight: {
    light: 'bg-[#cbd5e1]',
    dark: 'bg-[#475569]',
    selected: 'ring-4 ring-inset ring-cyan-400 bg-cyan-300/50',
  },
};

const ARROW_COLORS: Record<NonNullable<ArrowSpec['color']>, string> = {
  green: '#22c55e',
  gold: '#f59e0b',
  red: '#ef4444',
  blue: '#38bdf8',
};

function squareToCoords(square: string, orientation: 'w' | 'b'): { x: number; y: number } {
  const fileIdx = FILES.indexOf(square[0] as (typeof FILES)[number]);
  const rankIdx = parseInt(square[1], 10) - 1;
  const col = orientation === 'w' ? fileIdx : 7 - fileIdx;
  const row = orientation === 'w' ? 7 - rankIdx : rankIdx;
  return { x: col * 100 + 50, y: row * 100 + 50 };
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation = 'w',
  interactive = true,
  arrows = [],
  highlightSquares = [],
  warningSquares = [],
  guideSquares = [],
  lastMove = null,
  onMove,
  boardTheme = 'emerald',
}) => {
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [draggedFrom, setDraggedFrom] = useState<Square | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const board = useMemo(() => chess.board(), [chess]);
  const theme = THEME_CLASSES[boardTheme];

  const activeSourceSquare = draggedFrom ?? selectedSquare;

  const legalTargets = useMemo(() => {
    if (!activeSourceSquare || !interactive) return new Map<Square, Move[]>();
    const moves = chess.moves({ square: activeSourceSquare, verbose: true });
    const map = new Map<Square, Move[]>();
    for (const m of moves) {
      const existing = map.get(m.to) ?? [];
      existing.push(m);
      map.set(m.to, existing);
    }
    return map;
  }, [chess, activeSourceSquare, interactive]);

  const rows = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];
  const cols = orientation === 'w' ? [0, 1, 2, 3, 4, 5, 6, 7] : [7, 6, 5, 4, 3, 2, 1, 0];

  const kingInCheckSquare = useMemo(() => {
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (p && p.type === 'k' && p.color === turn) {
          return `${FILES[c]}${8 - r}`;
        }
      }
    }
    return null;
  }, [board, chess]);

  const tryExecuteMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    const temp = new Chess(fen);
    try {
      const move = temp.move({ from, to, promotion });
      if (move) {
        setSelectedSquare(null);
        setDraggedFrom(null);
        setPendingPromotion(null);
        onMove?.(move);
      }
    } catch {
      setSelectedSquare(null);
      setDraggedFrom(null);
    }
  };

  const attemptMoveOrSelect = (from: Square, to: Square) => {
    const moves = chess.moves({ square: from, verbose: true }).filter((m) => m.to === to);
    if (moves.length === 0) return false;
    const isPromotion = moves.some((m) => Boolean(m.promotion));
    if (isPromotion) {
      setPendingPromotion({ from, to });
      return true;
    }
    tryExecuteMove(from, to);
    return true;
  };

  const handleSquareClick = (sq: Square, pieceColor?: 'w' | 'b') => {
    if (!interactive || pendingPromotion) return;

    if (selectedSquare && legalTargets.has(sq)) {
      attemptMoveOrSelect(selectedSquare, sq);
      return;
    }

    if (selectedSquare === sq) {
      setSelectedSquare(null);
      return;
    }

    if (pieceColor === chess.turn()) {
      setSelectedSquare(sq);
    } else {
      setSelectedSquare(null);
    }
  };

  return (
    <div className="relative select-none w-full max-w-[480px] aspect-square rounded-2xl overflow-hidden shadow-2xl border-2 border-white/15 bg-slate-900">
      <div className="grid grid-cols-[repeat(8,minmax(0,1fr))] grid-rows-[repeat(8,minmax(0,1fr))] w-full h-full">
        {rows.map((r, visualRowIdx) =>
          cols.map((c, visualColIdx) => {
            const sq = `${FILES[c]}${8 - r}` as Square;
            const piece = board[r][c];
            const isLight = (r + c) % 2 === 0;
            const isSelected = selectedSquare === sq;
            const isLegalTarget = legalTargets.has(sq);
            const isLastMove = lastMove?.from === sq || lastMove?.to === sq;
            const isHighlighted = highlightSquares.includes(sq);
            const isGuide = guideSquares.includes(sq);
            const isWarning = warningSquares.includes(sq);
            const isCheck = kingInCheckSquare === sq;
            const canDrag = Boolean(interactive && piece && piece.color === chess.turn());

            const showRankLabel = visualColIdx === 0;
            const showFileLabel = visualRowIdx === 7;
            const coordColor = isLight ? 'text-slate-700/80' : 'text-white/85';

            return (
              <div
                key={sq}
                role="button"
                tabIndex={0}
                aria-label={`Square ${sq}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type}` : ''}`}
                onClick={() => handleSquareClick(sq, piece?.color)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSquareClick(sq, piece?.color);
                  }
                }}
                onDragOver={(e) => {
                  if (interactive && draggedFrom) e.preventDefault();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!interactive || !draggedFrom) return;
                  if (draggedFrom !== sq) {
                    attemptMoveOrSelect(draggedFrom, sq);
                  }
                  setDraggedFrom(null);
                }}
                className={`relative min-w-0 min-h-0 w-full h-full flex items-center justify-center cursor-pointer transition-colors duration-100 focus:outline-none ${
                  isLight ? theme.light : theme.dark
                } ${isLastMove ? 'after:absolute after:inset-0 after:bg-amber-400/30 after:pointer-events-none' : ''} ${
                  isHighlighted ? 'ring-4 ring-inset ring-emerald-400/90' : ''
                } ${isGuide ? 'ring-4 ring-inset ring-emerald-400 bg-emerald-400/25' : ''} ${
                  isWarning ? 'ring-4 ring-inset ring-rose-500/90 animate-pulse' : ''
                } ${isCheck ? 'bg-rose-500/75' : ''} ${isSelected ? theme.selected : ''}`}
              >
                {showRankLabel && (
                  <span className={`absolute top-0.5 left-1 text-[10px] font-bold leading-none pointer-events-none ${coordColor}`}>
                    {8 - r}
                  </span>
                )}
                {showFileLabel && (
                  <span className={`absolute bottom-0.5 right-1 text-[10px] font-bold leading-none pointer-events-none ${coordColor}`}>
                    {FILES[c]}
                  </span>
                )}

                {piece && (
                  <div
                    draggable={canDrag}
                    onDragStart={() => {
                      if (!canDrag) return;
                      setDraggedFrom(sq);
                      setSelectedSquare(sq);
                    }}
                    onDragEnd={() => setDraggedFrom(null)}
                    className={`relative z-10 w-[86%] h-[86%] transition-transform duration-150 ${
                      canDrag ? 'hover:scale-105 cursor-grab active:cursor-grabbing' : ''
                    }`}
                  >
                    <ChessPieceIcon type={piece.type} color={piece.color} />
                  </div>
                )}

                {isLegalTarget && !piece && (
                  <span className="relative z-20 w-[30%] h-[30%] rounded-full bg-slate-900/35 pointer-events-none" />
                )}
                {isLegalTarget && piece && (
                  <span className="absolute inset-[6%] z-20 rounded-full border-[4px] border-slate-900/45 pointer-events-none" />
                )}
              </div>
            );
          })
        )}
      </div>

      {/* SVG Teaching Arrows Overlay */}
      {arrows.length > 0 && (
        <svg
          viewBox="0 0 800 800"
          className="absolute inset-0 w-full h-full pointer-events-none z-30"
        >
          <defs>
            {(['green', 'gold', 'red', 'blue'] as const).map((colorKey) => (
              <marker
                key={colorKey}
                id={`arrowhead-${colorKey}`}
                markerWidth="5"
                markerHeight="5"
                refX="2.7"
                refY="2.5"
                orient="auto"
              >
                <polygon points="0 0, 5 2.5, 0 5" fill={ARROW_COLORS[colorKey]} />
              </marker>
            ))}
          </defs>
          {arrows.map((arrow, idx) => {
            const start = squareToCoords(arrow.from, orientation);
            const end = squareToCoords(arrow.to, orientation);
            const dx = end.x - start.x;
            const dy = end.y - start.y;
            const len = Math.hypot(dx, dy) || 1;
            const shorten = 22;
            const ex = end.x - (dx / len) * shorten;
            const ey = end.y - (dy / len) * shorten;
            const colorKey = arrow.color ?? 'green';

            return (
              <line
                key={`${arrow.from}-${arrow.to}-${idx}`}
                x1={start.x}
                y1={start.y}
                x2={ex}
                y2={ey}
                stroke={ARROW_COLORS[colorKey]}
                strokeWidth="15"
                strokeLinecap="round"
                strokeOpacity="0.86"
                markerEnd={`url(#arrowhead-${colorKey})`}
              />
            );
          })}
        </svg>
      )}

      {/* Pawn Promotion Picker Modal */}
      {pendingPromotion && (
        <div className="absolute inset-0 z-40 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-slate-900 border border-white/20 rounded-2xl p-4 shadow-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-300 mb-3">
              Pick Your New Piece
            </p>
            <div className="flex gap-2">
              {(['q', 'r', 'b', 'n'] as const).map((promo) => (
                <button
                  key={promo}
                  type="button"
                  onClick={() => tryExecuteMove(pendingPromotion.from, pendingPromotion.to, promo)}
                  className="w-14 h-14 rounded-xl bg-slate-800 hover:bg-emerald-600/40 border border-white/15 p-1.5 transition"
                >
                  <ChessPieceIcon type={promo} color={chess.turn()} />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setPendingPromotion(null)}
              className="mt-3 text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
