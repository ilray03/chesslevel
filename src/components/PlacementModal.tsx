import React, { useState } from 'react';
import { Chess, type Move } from 'chess.js';
import { ArrowRight, CheckCircle2, HelpCircle, Sparkles, Sprout, Target } from 'lucide-react';
import { PLACEMENT_PUZZLES, SKILL_TIERS } from '../data/curriculum';
import type { SkillTierId } from '../types/chess';
import { matchAcceptedMove } from '../utils/chessEngine';
import { soundFX } from '../utils/sound';
import { ChessBoard } from './ChessBoard';

interface PlacementModalProps {
  soundEnabled: boolean;
  onComplete: (tier: SkillTierId) => void;
  onClose?: () => void;
}

export const PlacementModal: React.FC<PlacementModalProps> = ({
  soundEnabled,
  onComplete,
  onClose,
}) => {
  const [mode, setMode] = useState<'choose' | 'quiz'>('choose');
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'wrong' | 'correct'>('idle');

  const currentPuzzle = PLACEMENT_PUZZLES[puzzleIdx];

  const computeTierFromScore = (correctCount: number): SkillTierId => {
    if (correctCount <= 0) return 'newcomer';
    if (correctCount === 1) return 'explorer';
    if (correctCount === 2) return 'tactician';
    if (correctCount === 3) return 'strategist';
    return 'master';
  };

  const handleMove = (move: Move) => {
    if (feedback === 'correct') return;
    const afterBoard = new Chess(currentPuzzle.fen);
    afterBoard.move(move);

    if (matchAcceptedMove(afterBoard, move, currentPuzzle.acceptedMoves)) {
      soundFX.success(soundEnabled);
      setFeedback('correct');
      const nextScore = score + 1;
      setScore(nextScore);

      setTimeout(() => {
        if (puzzleIdx + 1 < PLACEMENT_PUZZLES.length) {
          setPuzzleIdx(puzzleIdx + 1);
          setFeedback('idle');
          setShowHint(false);
        } else {
          soundFX.levelUp(soundEnabled);
          onComplete(computeTierFromScore(nextScore));
        }
      }, 650);
    } else {
      soundFX.error(soundEnabled);
      setFeedback('wrong');
    }
  };

  const handleSkipPuzzle = () => {
    if (puzzleIdx + 1 < PLACEMENT_PUZZLES.length) {
      setPuzzleIdx(puzzleIdx + 1);
      setFeedback('idle');
      setShowHint(false);
    } else {
      onComplete(computeTierFromScore(score));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-slate-900 border border-white/15 rounded-3xl shadow-2xl overflow-hidden my-auto">
        <div className="p-5 sm:p-7 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-emerald-500/15 via-slate-900 to-amber-500/10">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/15 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Welcome to ChessLevel
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              Pick Your Starting Point
            </h2>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 rounded-lg border border-white/10"
            >
              Close
            </button>
          )}
        </div>

        {mode === 'choose' ? (
          <div className="p-5 sm:p-7 space-y-5">
            {/* Two Big Simple Paths */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => {
                  soundFX.levelUp(soundEnabled);
                  onComplete('newcomer');
                }}
                className="text-left p-5 rounded-2xl bg-gradient-to-br from-emerald-500/25 to-lime-500/15 border-2 border-emerald-400/60 hover:border-emerald-300 transition shadow-lg shadow-emerald-500/10 group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400 text-slate-950 text-[11px] font-extrabold uppercase">
                    <Sprout className="w-3.5 h-3.5" /> 0 Skills? Start Here!
                  </span>
                  <ArrowRight className="w-5 h-5 text-emerald-300 group-hover:translate-x-1 transition" />
                </div>
                <h3 className="text-lg font-extrabold text-white">I’m Brand New to Chess</h3>
                <p className="text-xs text-slate-200 mt-1">
                  Learn piece moves step-by-step with glowing green arrows. Impossible to get stuck!
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('quiz')}
                className="text-left p-5 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-white/15 hover:border-amber-400/50 transition group"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-[11px] font-extrabold uppercase">
                    <Target className="w-3.5 h-3.5" /> Already Play?
                  </span>
                  <ArrowRight className="w-5 h-5 text-amber-300 group-hover:translate-x-1 transition" />
                </div>
                <h3 className="text-lg font-extrabold text-white">60-Second Level Check</h3>
                <p className="text-xs text-slate-300 mt-1">
                  Solve 4 quick moves and jump straight to your level.
                </p>
              </button>
            </div>

            {/* Direct Tier Grid */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Or Choose Any Level Directly
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                {SKILL_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      soundFX.levelUp(soundEnabled);
                      onComplete(tier.id);
                    }}
                    className="p-3 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-white/10 hover:border-amber-400/50 text-left transition"
                  >
                    <div className="text-xl mb-1">{tier.icon}</div>
                    <div className="font-bold text-xs text-white leading-tight">{tier.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{tier.eloRange}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="flex justify-center">
              <ChessBoard
                fen={currentPuzzle.fen}
                orientation="w"
                interactive={feedback !== 'correct'}
                onMove={handleMove}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-slate-400">
                <span>{currentPuzzle.label}</span>
                <span>
                  {puzzleIdx + 1} / {PLACEMENT_PUZZLES.length}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-300"
                  style={{ width: `${((puzzleIdx + 1) / PLACEMENT_PUZZLES.length) * 100}%` }}
                />
              </div>

              <p className="text-xl font-bold text-white">{currentPuzzle.prompt}</p>

              {feedback === 'correct' && (
                <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  Great move!
                </div>
              )}

              {feedback === 'wrong' && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm">
                  Try again or skip!
                </div>
              )}

              {showHint && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-sm">
                  {currentPuzzle.hint}
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-white/10"
                >
                  <HelpCircle className="w-4 h-4" /> Hint
                </button>
                <button
                  type="button"
                  onClick={handleSkipPuzzle}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-white/10"
                >
                  Skip →
                </button>
                <button
                  type="button"
                  onClick={() => setMode('choose')}
                  className="ml-auto text-xs text-slate-400 hover:text-white underline"
                >
                  Back
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
