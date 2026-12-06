import React, { useEffect, useMemo, useState } from 'react';
import { Chess, type Move } from 'chess.js';
import { Bot, Eye, RotateCcw, ShieldAlert, Sparkles, Swords, Undo2 } from 'lucide-react';
import { getCoachInsight, pickBotMove, type BotDifficulty } from '../utils/chessEngine';
import { soundFX } from '../utils/sound';
import { ChessBoard } from './ChessBoard';

interface CoachSparringViewProps {
  soundEnabled: boolean;
  boardTheme: 'emerald' | 'walnut' | 'midnight';
  onGameResult: (won: boolean) => void;
}

const DIFFICULTIES: { id: BotDifficulty; label: string; elo: string }[] = [
  { id: 'rookie', label: 'Rookie Bot', elo: '~500' },
  { id: 'club', label: 'Club Bot', elo: '~1100' },
  { id: 'master', label: 'Master Bot', elo: '~1650' },
  { id: 'elite', label: 'Elite Bot', elo: '~2000+' },
];

export const CoachSparringView: React.FC<CoachSparringViewProps> = ({
  soundEnabled,
  boardTheme,
  onGameResult,
}) => {
  const [fen, setFen] = useState(() => new Chess().fen());
  const [playerColor, setPlayerColor] = useState<'w' | 'b'>('w');
  const [difficulty, setDifficulty] = useState<BotDifficulty>('club');
  const [coachOn, setCoachOn] = useState(true);
  const [showCoachArrow, setShowCoachArrow] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [fenStack, setFenStack] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [resultRecorded, setResultRecorded] = useState(false);

  const chess = useMemo(() => new Chess(fen), [fen]);
  const isPlayerTurn = chess.turn() === playerColor && !chess.isGameOver();

  const coachInsight = useMemo(() => {
    if (!coachOn || !isPlayerTurn) return null;
    return getCoachInsight(fen);
  }, [coachOn, isPlayerTurn, fen]);

  const gameStatus = useMemo(() => {
    if (chess.isCheckmate()) {
      const winner = chess.turn() === 'w' ? 'Black' : 'White';
      const playerWon = (winner === 'White' && playerColor === 'w') || (winner === 'Black' && playerColor === 'b');
      return {
        over: true,
        playerWon,
        text: playerWon ? `Checkmate! You beat the ${difficulty} bot!` : `Checkmate — ${winner} wins. Hit Undo or New Game!`,
      };
    }
    if (chess.isDraw() || chess.isStalemate() || chess.isThreefoldRepetition()) {
      return { over: true, playerWon: false, text: 'Game drawn!' };
    }
    if (botThinking) {
      return { over: false, playerWon: false, text: 'Bot is calculating...' };
    }
    return {
      over: false,
      playerWon: false,
      text: isPlayerTurn
        ? chess.inCheck()
          ? 'Your King is in CHECK! Protect it.'
          : 'Your move — use your CCT & Blunder Radar!'
        : 'Opponent to move...',
    };
  }, [chess, playerColor, difficulty, botThinking, isPlayerTurn]);

  useEffect(() => {
    if (gameStatus.over && !resultRecorded) {
      setResultRecorded(true);
      onGameResult(gameStatus.playerWon);
      if (gameStatus.playerWon) {
        soundFX.levelUp(soundEnabled);
      }
    }
  }, [gameStatus, resultRecorded, onGameResult, soundEnabled]);

  // Bot move trigger
  useEffect(() => {
    if (chess.isGameOver() || chess.turn() === playerColor) return;
    setBotThinking(true);
    const timer = setTimeout(() => {
      const botMove = pickBotMove(fen, difficulty);
      if (botMove) {
        const nextChess = new Chess(fen);
        const executed = nextChess.move(botMove);
        if (executed) {
          setFenStack((prev) => [...prev, fen]);
          setFen(nextChess.fen());
          setHistory((prev) => [...prev, executed.san]);
          setLastMove({ from: executed.from, to: executed.to });
          if (nextChess.inCheck()) soundFX.check(soundEnabled);
          else if (executed.captured) soundFX.capture(soundEnabled);
          else soundFX.move(soundEnabled);
        }
      }
      setBotThinking(false);
    }, 260);

    return () => clearTimeout(timer);
  }, [fen, chess, playerColor, difficulty, soundEnabled]);

  const startNewGame = (color: 'w' | 'b' = playerColor) => {
    setPlayerColor(color);
    setFen(new Chess().fen());
    setHistory([]);
    setFenStack([]);
    setLastMove(null);
    setShowCoachArrow(false);
    setBotThinking(false);
    setResultRecorded(false);
  };

  const handlePlayerMove = (move: Move) => {
    if (!isPlayerTurn || botThinking) return;
    const nextChess = new Chess(fen);
    const executed = nextChess.move(move);
    if (!executed) return;

    setFenStack((prev) => [...prev, fen]);
    setFen(nextChess.fen());
    setHistory((prev) => [...prev, executed.san]);
    setLastMove({ from: executed.from, to: executed.to });
    setShowCoachArrow(false);

    if (nextChess.inCheck()) soundFX.check(soundEnabled);
    else if (executed.captured) soundFX.capture(soundEnabled);
    else soundFX.move(soundEnabled);
  };

  const handleUndo = () => {
    if (botThinking || fenStack.length === 0) return;
    const stepsBack = chess.turn() === playerColor && fenStack.length >= 2 ? 2 : 1;
    const targetIdx = Math.max(0, fenStack.length - stepsBack);
    setFen(fenStack[targetIdx]);
    setFenStack(fenStack.slice(0, targetIdx));
    setHistory(history.slice(0, targetIdx));
    setLastMove(null);
    setShowCoachArrow(false);
    setResultRecorded(false);
  };

  return (
    <div className="space-y-6">
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-emerald-500/15 via-slate-900 to-amber-500/15 border border-emerald-400/25 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
            <Swords className="w-4 h-4" /> Smart Sparring Arena
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            Play With Live GM Coach Radar
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Practice what you learned against an adjustable-strength engine. Toggle the Coach Radar for live loose-piece warnings and CCT alerts!
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDifficulty(d.id)}
              className={`px-3 py-2 rounded-xl text-xs font-bold border transition ${
                difficulty === d.id
                  ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                  : 'bg-slate-900/80 text-slate-300 border-white/10 hover:bg-slate-800'
              }`}
            >
              {d.label} <span className="opacity-75">({d.elo})</span>
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 flex flex-col items-center bg-slate-900/75 border border-white/10 rounded-3xl p-5 sm:p-6">
          <div className="w-full max-w-[520px] flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-200">
              <Bot className="w-4 h-4 text-emerald-400" />
              <span>{DIFFICULTIES.find((d) => d.id === difficulty)?.label}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => startNewGame(playerColor === 'w' ? 'b' : 'w')}
                className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 border border-white/10"
              >
                Play as {playerColor === 'w' ? 'Black' : 'White'}
              </button>
            </div>
          </div>

          <ChessBoard
            fen={fen}
            orientation={playerColor}
            interactive={isPlayerTurn && !botThinking}
            arrows={showCoachArrow && coachInsight ? coachInsight.arrows : []}
            warningSquares={coachInsight ? coachInsight.warningSquares : []}
            lastMove={lastMove}
            onMove={handlePlayerMove}
            boardTheme={boardTheme}
          />
        </div>

        <div className="xl:col-span-5 space-y-4">
          {/* Status Card */}
          <div
            className={`p-4 rounded-2xl border text-sm font-bold ${
              gameStatus.over
                ? gameStatus.playerWon
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                : 'bg-slate-900/80 border-white/10 text-white'
            }`}
          >
            {gameStatus.text}
          </div>

          {/* Live GM Coach Radar */}
          <div className="p-5 rounded-3xl bg-slate-900/85 border border-amber-400/25 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                <Sparkles className="w-4 h-4" /> Live GM Coach Radar
              </div>
              <button
                type="button"
                onClick={() => setCoachOn((c) => !c)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition ${
                  coachOn ? 'bg-emerald-500/25 text-emerald-300' : 'bg-slate-800 text-slate-400'
                }`}
              >
                {coachOn ? 'Radar ON' : 'Radar OFF'}
              </button>
            </div>

            {coachOn && coachInsight ? (
              <div className="space-y-2.5">
                <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-400/15 text-amber-300 text-[11px] font-bold">
                  {coachInsight.methodTag}
                </div>
                <p className="text-sm font-bold text-white">{coachInsight.headline}</p>
                <p className="text-xs text-slate-300 leading-relaxed">{coachInsight.tip}</p>

                {coachInsight.warningSquares.length > 0 && (
                  <div className="flex items-center gap-2 text-xs text-rose-300 bg-rose-500/15 border border-rose-400/30 px-3 py-2 rounded-xl">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>
                      Loose piece alert on: <strong>{coachInsight.warningSquares.join(', ')}</strong>
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowCoachArrow((s) => !s)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-200 text-xs font-bold border border-amber-400/30"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {showCoachArrow ? 'Hide Best-Move Arrow' : 'Peek Best-Move Arrow'}
                </button>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                {coachOn ? 'Waiting for your turn...' : 'Pure solo mode — turn Radar ON anytime for live hints.'}
              </p>
            )}
          </div>

          {/* Controls */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleUndo}
              disabled={fenStack.length === 0 || botThinking}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xs font-bold border border-white/10"
            >
              <Undo2 className="w-4 h-4" /> Undo Move
            </button>
            <button
              type="button"
              onClick={() => startNewGame(playerColor)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold"
            >
              <RotateCcw className="w-4 h-4" /> New Game
            </button>
          </div>

          {/* Move History */}
          <div className="p-4 rounded-2xl bg-slate-900/75 border border-white/10">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Move List ({history.length} plies)
            </div>
            {history.length === 0 ? (
              <p className="text-xs text-slate-500">Make the first move to begin the game.</p>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-1 max-h-44 overflow-y-auto text-xs font-mono text-slate-200">
                {Array.from({ length: Math.ceil(history.length / 2) }).map((_, idx) => (
                  <React.Fragment key={idx}>
                    <div className="py-0.5">
                      <span className="text-slate-500 mr-2">{idx + 1}.</span>
                      {history[idx * 2]}
                    </div>
                    <div className="py-0.5 text-slate-300">{history[idx * 2 + 1] ?? ''}</div>
                  </React.Fragment>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
