import { Chess, type Move, type PieceSymbol, type Square } from 'chess.js';
import type { ArrowSpec } from '../types/chess';

export type BotDifficulty = 'rookie' | 'club' | 'master' | 'elite';

const PIECE_VALUES: Record<PieceSymbol, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// Piece-square tables from White's perspective (rank 8 at index 0 -> rank 1 at index 7)
const PST: Record<PieceSymbol, number[][]> = {
  p: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [50, 50, 50, 50, 50, 50, 50, 50],
    [10, 10, 20, 30, 30, 20, 10, 10],
    [5, 5, 10, 27, 27, 10, 5, 5],
    [0, 0, 0, 24, 24, 0, 0, 0],
    [5, -5, -10, 0, 0, -10, -5, 5],
    [5, 10, 10, -22, -22, 10, 10, 5],
    [0, 0, 0, 0, 0, 0, 0, 0],
  ],
  n: [
    [-50, -40, -30, -30, -30, -30, -40, -50],
    [-40, -20, 0, 0, 0, 0, -20, -40],
    [-30, 0, 12, 16, 16, 12, 0, -30],
    [-30, 5, 16, 22, 22, 16, 5, -30],
    [-30, 0, 16, 22, 22, 16, 0, -30],
    [-30, 5, 12, 16, 16, 12, 5, -30],
    [-40, -20, 0, 5, 5, 0, -20, -40],
    [-50, -40, -30, -30, -30, -30, -40, -50],
  ],
  b: [
    [-20, -10, -10, -10, -10, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 8, 12, 12, 8, 0, -10],
    [-10, 6, 6, 12, 12, 6, 6, -10],
    [-10, 0, 12, 12, 12, 12, 0, -10],
    [-10, 10, 10, 10, 10, 10, 10, -10],
    [-10, 6, 0, 0, 0, 0, 6, -10],
    [-20, -10, -10, -10, -10, -10, -10, -20],
  ],
  r: [
    [0, 0, 0, 0, 0, 0, 0, 0],
    [8, 14, 14, 14, 14, 14, 14, 8],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [-5, 0, 0, 0, 0, 0, 0, -5],
    [0, 0, 0, 6, 6, 0, 0, 0],
  ],
  q: [
    [-20, -10, -10, -5, -5, -10, -10, -20],
    [-10, 0, 0, 0, 0, 0, 0, -10],
    [-10, 0, 5, 5, 5, 5, 0, -10],
    [-5, 0, 5, 5, 5, 5, 0, -5],
    [0, 0, 5, 5, 5, 5, 0, -5],
    [-10, 5, 5, 5, 5, 5, 0, -10],
    [-10, 0, 5, 0, 0, 0, 0, -10],
    [-20, -10, -10, -5, -5, -10, -10, -20],
  ],
  k: [
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-30, -40, -40, -50, -50, -40, -40, -30],
    [-20, -30, -30, -40, -40, -30, -30, -20],
    [-10, -20, -20, -20, -20, -20, -20, -10],
    [20, 20, 0, 0, 0, 0, 20, 20],
    [20, 30, 10, 0, 0, 10, 30, 20],
  ],
};

/** Evaluate board from White's perspective (positive = White advantage) */
export function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999;
  }
  if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition()) {
    return 0;
  }

  const board = chess.board();
  let score = 0;

  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (!piece) continue;
      const base = PIECE_VALUES[piece.type];
      const pstRow = piece.color === 'w' ? r : 7 - r;
      const positional = PST[piece.type][pstRow][c];
      const total = base + positional;
      score += piece.color === 'w' ? total : -total;
    }
  }

  return score;
}

function scoreMoveGuess(move: Move): number {
  let guess = 0;
  if (move.captured) {
    guess += 10 * PIECE_VALUES[move.captured] - PIECE_VALUES[move.piece];
  }
  if (move.promotion) {
    guess += PIECE_VALUES[move.promotion];
  }
  if (move.san.includes('+')) {
    guess += 60;
  }
  if (move.san.includes('#')) {
    guess += 50000;
  }
  return guess;
}

function orderMoves(moves: Move[]): Move[] {
  return [...moves].sort((a, b) => scoreMoveGuess(b) - scoreMoveGuess(a));
}

function quiescence(chess: Chess, alpha: number, beta: number, maximizing: boolean, qDepth = 2): number {
  const standPat = evaluateBoard(chess);
  if (qDepth === 0 || chess.isGameOver()) return standPat;

  if (maximizing) {
    if (standPat >= beta) return beta;
    if (alpha < standPat) alpha = standPat;
    const captures = orderMoves(chess.moves({ verbose: true }).filter((m) => Boolean(m.captured)));
    for (const move of captures) {
      chess.move(move);
      const evalScore = quiescence(chess, alpha, beta, false, qDepth - 1);
      chess.undo();
      if (evalScore >= beta) return beta;
      if (evalScore > alpha) alpha = evalScore;
    }
    return alpha;
  } else {
    if (standPat <= alpha) return alpha;
    if (beta > standPat) beta = standPat;
    const captures = orderMoves(chess.moves({ verbose: true }).filter((m) => Boolean(m.captured)));
    for (const move of captures) {
      chess.move(move);
      const evalScore = quiescence(chess, alpha, beta, true, qDepth - 1);
      chess.undo();
      if (evalScore <= alpha) return alpha;
      if (evalScore < beta) beta = evalScore;
    }
    return beta;
  }
}

function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean,
  useQuiescence: boolean
): number {
  if (chess.isGameOver()) {
    const score = evaluateBoard(chess);
    // Prefer faster checkmates
    if (score > 90000) return score + depth * 10;
    if (score < -90000) return score - depth * 10;
    return score;
  }
  if (depth === 0) {
    return useQuiescence ? quiescence(chess, alpha, beta, maximizing) : evaluateBoard(chess);
  }

  const moves = orderMoves(chess.moves({ verbose: true }));
  if (maximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = minimax(chess, depth - 1, alpha, beta, false, useQuiescence);
      chess.undo();
      if (ev > maxEval) maxEval = ev;
      if (ev > alpha) alpha = ev;
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const ev = minimax(chess, depth - 1, alpha, beta, true, useQuiescence);
      chess.undo();
      if (ev < minEval) minEval = ev;
      if (ev < beta) beta = ev;
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

export function pickBotMove(fen: string, difficulty: BotDifficulty): Move | null {
  const chess = new Chess(fen);
  const moves = orderMoves(chess.moves({ verbose: true }));
  if (moves.length === 0) return null;

  const maximizing = chess.turn() === 'w';
  const depth = difficulty === 'rookie' ? 1 : difficulty === 'club' ? 2 : 3;
  const useQuiescence = difficulty === 'elite';

  const scored: { move: Move; score: number }[] = [];
  for (const move of moves) {
    chess.move(move);
    const score = minimax(chess, depth - 1, -Infinity, Infinity, !maximizing, useQuiescence);
    chess.undo();
    scored.push({ move, score });
  }

  scored.sort((a, b) => (maximizing ? b.score - a.score : a.score - b.score));

  if (difficulty === 'rookie') {
    const poolSize = Math.min(4, scored.length);
    return scored[Math.floor(Math.random() * poolSize)].move;
  }
  if (difficulty === 'club') {
    const topScore = scored[0].score;
    const nearBest = scored.filter((s) => Math.abs(s.score - topScore) <= 65);
    const pickFrom = nearBest.slice(0, Math.min(3, nearBest.length));
    return pickFrom[Math.floor(Math.random() * pickFrom.length)].move;
  }

  return scored[0].move;
}

export interface CoachInsight {
  headline: string;
  methodTag: string;
  tip: string;
  arrows: ArrowSpec[];
  warningSquares: Square[];
}

/**
 * Live GM Coach Radar: scans the current position using the Secret & Genie Methods
 * (CCT Check, Blunder Radar, Best Candidate Move) to teach while the user plays.
 */
export function getCoachInsight(fen: string): CoachInsight {
  const chess = new Chess(fen);
  const turn = chess.turn();
  const maximizing = turn === 'w';
  const moves = orderMoves(chess.moves({ verbose: true }));

  if (moves.length === 0) {
    return {
      headline: 'Game Complete',
      methodTag: 'Endgame',
      tip: 'The position has reached a terminal result.',
      arrows: [],
      warningSquares: [],
    };
  }

  // Find pieces belonging to side-to-move that are currently attacked by opponent
  const opponentColor = turn === 'w' ? 'b' : 'w';
  const warningSquares: Square[] = [];
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (p && p.color === turn && p.type !== 'k') {
        const sq = `${'abcdefgh'[c]}${8 - r}` as Square;
        if (chess.isAttacked(sq, opponentColor) && !chess.isAttacked(sq, turn)) {
          warningSquares.push(sq);
        }
      }
    }
  }

  let bestMove = moves[0];
  let bestScore = maximizing ? -Infinity : Infinity;
  for (const m of moves) {
    chess.move(m);
    const s = minimax(chess, 1, -Infinity, Infinity, !maximizing, true);
    chess.undo();
    if (maximizing ? s > bestScore : s < bestScore) {
      bestScore = s;
      bestMove = m;
    }
  }

  let methodTag = 'Kotov Candidate Move';
  let headline = `Try ${bestMove.san}`;
  let tip = `Develops harmony or improves your worst-placed piece (${bestMove.from} → ${bestMove.to}).`;

  if (bestMove.san.includes('#')) {
    methodTag = 'CCT — Checkmate!';
    headline = `Checkmate available: ${bestMove.san}!`;
    tip = 'Always check forcing checks first — you have a forced mate right now!';
  } else if (bestMove.san.includes('+')) {
    methodTag = 'CCT — Checks First';
    headline = `Forcing check: ${bestMove.san}`;
    tip = 'Checks seize the initiative immediately because your opponent must respond to the king.';
  } else if (bestMove.captured) {
    methodTag = 'CCT — Captures Second';
    headline = `Tactical capture: ${bestMove.san}`;
    tip = `Winning material or trading into a stronger structure with ${bestMove.san}.`;
  } else if (warningSquares.length > 0) {
    methodTag = 'Russian Blunder Check';
    headline = `Watch your undefended piece on ${warningSquares[0]}!`;
    tip = `Before attacking, check loose pieces! Coach suggests ${bestMove.san} to stay solid.`;
  }

  return {
    headline,
    methodTag,
    tip,
    arrows: [{ from: bestMove.from, to: bestMove.to, color: 'gold' }],
    warningSquares,
  };
}

/**
 * Normalize a user move or solution move into SAN/UCI comparison so both
 * SAN ("Nf3") and UCI ("g1f3") work seamlessly.
 */
export function matchAcceptedMove(
  chess: Chess,
  played: Move,
  acceptedMoves: string[]
): boolean {
  const playedUci = `${played.from}${played.to}${played.promotion ?? ''}`.toLowerCase();
  const playedSan = played.san.replace(/[+#?!]/g, '');

  for (const raw of acceptedMoves) {
    const clean = raw.trim();
    if (clean.toLowerCase() === playedUci) return true;
    if (clean === played.san) return true;
    if (clean.replace(/[+#?!]/g, '') === playedSan) return true;

    // Also try resolving raw SAN against a temp clone of pre-move board if needed
    try {
      const clone = new Chess(chess.fen());
      clone.undo();
      const test = clone.move(clean);
      if (test && test.from === played.from && test.to === played.to && test.promotion === played.promotion) {
        return true;
      }
    } catch {
      // ignore invalid SAN test
    }
  }
  return false;
}
