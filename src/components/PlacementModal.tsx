import React, { useState } from 'react';
import { Chess, type Move } from 'chess.js';
import { Sparkles, Target, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';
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
    if (correctCount <= 0) return 'beginner';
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
      }, 750);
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
        <div className="p-6 sm:p-8 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-emerald-500/10 via-slate-900 to-amber-500/10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/15 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Start at Any Level
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Where Should Your Chess Journey Begin?
            </h2>
            <p className="text-sm text-slate-300 mt-1">
              Pick your starting tier directly, or take our 60-second 4-puzzle check to calibrate automatically.
            </p>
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
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-emerald-600/20 to-teal-500/15 border border-emerald-400/30">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-emerald-400" />
                  Not sure? Take the 60-Second Level Finder
                </h3>
                <p className="text-sm text-slate-300 mt-0.5">
                  Solve 4 quick interactive moves (from easy mate-in-1 to GM intuition) and we place you right where you’ll grow fastest.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMode('quiz')}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition shadow-lg shadow-emerald-500/25"
              >
                Test My Level <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                Or Jump Straight Into Any Level (All Tiers Unlocked!)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {SKILL_TIERS.map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => {
                      soundFX.levelUp(soundEnabled);
                      onComplete(tier.id);
                    }}
                    className="group text-left p-4 rounded-2xl bg-slate-800/70 hover:bg-slate-800 border border-white/10 hover:border-amber-400/50 transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-2xl">{tier.icon}</span>
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200">
                          {tier.eloRange}
                        </span>
                      </div>
                      <h4 className="font-bold text-white group-hover:text-amber-300 transition">
                        {tier.name}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{tier.tagline}</p>
                    </div>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                      Start here <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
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
                  Puzzle {puzzleIdx + 1} / {PLACEMENT_PUZZLES.length}
                </span>
              </div>

              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-300"
                  style={{ width: `${((puzzleIdx + 1) / PLACEMENT_PUZZLES.length) * 100}%` }}
                />
              </div>

              <p className="text-xl font-bold text-white leading-snug">{currentPuzzle.prompt}</p>

              {feedback === 'correct' && (
                <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-sm font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                  Spot on! Moving to next check...
                </div>
              )}

              {feedback === 'wrong' && (
                <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-200 text-sm">
                  Not quite — try another move or skip if you haven’t learned this pattern yet!
                </div>
              )}

              {showHint && (
                <div className="p-3.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-sm">
                  <strong>Genie Hint:</strong> {currentPuzzle.hint}
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-white/10"
                >
                  <HelpCircle className="w-4 h-4" /> {showHint ? 'Hide Hint' : 'Hint'}
                </button>
                <button
                  type="button"
                  onClick={handleSkipPuzzle}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-white/10"
                >
                  Skip Puzzle →
                </button>
                <button
                  type="button"
                  onClick={() => setMode('choose')}
                  className="ml-auto text-xs text-slate-400 hover:text-white underline"
                >
                  Pick Tier Manually
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
