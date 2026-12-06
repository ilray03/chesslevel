import React, { useState } from 'react';
import { Chess, type Move } from 'chess.js';
import { CheckCircle2, Eye, Lightbulb, Play, RotateCcw, Sparkles, Wand2 } from 'lucide-react';
import { SECRET_METHODS } from '../data/secrets';
import type { SecretMethodCard } from '../types/chess';
import { matchAcceptedMove } from '../utils/chessEngine';
import { soundFX } from '../utils/sound';
import { ChessBoard } from './ChessBoard';

interface SecretVaultViewProps {
  completedSecretIds: string[];
  soundEnabled: boolean;
  boardTheme: 'emerald' | 'walnut' | 'midnight';
  onCompleteSecret: (secret: SecretMethodCard) => void;
}

export const SecretVaultView: React.FC<SecretVaultViewProps> = ({
  completedSecretIds,
  soundEnabled,
  boardTheme,
  onCompleteSecret,
}) => {
  const [selectedId, setSelectedId] = useState(SECRET_METHODS[0].id);
  const [tab, setTab] = useState<'blueprint' | 'practice'>('blueprint');

  const activeSecret = SECRET_METHODS.find((s) => s.id === selectedId) ?? SECRET_METHODS[0];

  const [fen, setFen] = useState(activeSecret.practiceFen);
  const [stepIdx, setStepIdx] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [wrongCount, setWrongCount] = useState(0);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string>(activeSecret.practicePrompt);

  const loadSecret = (card: SecretMethodCard, nextTab: 'blueprint' | 'practice' = 'blueprint') => {
    setSelectedId(card.id);
    setTab(nextTab);
    setFen(card.practiceFen);
    setStepIdx(0);
    setLastMove(null);
    setShowHint(false);
    setWrongCount(0);
    setSolved(false);
    setFeedback(card.practicePrompt);
  };

  const currentStep = activeSecret.practiceSteps[stepIdx];

  const advanceMove = (after: Chess, move: Move) => {
    setFen(after.fen());
    setLastMove({ from: move.from, to: move.to });
    setShowHint(false);
    setWrongCount(0);
    soundFX.success(soundEnabled);

    const isLast = stepIdx + 1 >= activeSecret.practiceSteps.length;
    if (currentStep.autoReply && !isLast) {
      setFeedback(currentStep.successNote);
      setTimeout(() => {
        const replyBoard = new Chess(after.fen());
        const r = replyBoard.move(currentStep.autoReply!);
        if (r) {
          setFen(replyBoard.fen());
          setLastMove({ from: r.from, to: r.to });
          soundFX.move(soundEnabled);
        }
        const next = stepIdx + 1;
        setStepIdx(next);
        setFeedback(activeSecret.practiceSteps[next].prompt);
      }, 420);
    } else if (!isLast) {
      const next = stepIdx + 1;
      setStepIdx(next);
      setFeedback(activeSecret.practiceSteps[next].prompt);
    } else {
      setSolved(true);
      soundFX.levelUp(soundEnabled);
      setFeedback(`${currentStep.successNote} (+${activeSecret.xp} XP!)`);
      onCompleteSecret(activeSecret);
    }
  };

  const handlePracticeMove = (move: Move) => {
    if (solved || !currentStep) return;
    const after = new Chess(fen);
    after.move(move);

    if (!matchAcceptedMove(after, move, currentStep.acceptedMoves)) {
      soundFX.error(soundEnabled);
      const nextWrong = wrongCount + 1;
      setWrongCount(nextWrong);
      if (nextWrong >= 2) {
        setShowHint(true);
        setFeedback('Follow the glowing arrow!');
      } else {
        setFeedback('Almost — try again or tap Guide Arrow.');
      }
      return;
    }

    advanceMove(after, move);
  };

  const handleShowMove = () => {
    if (solved || !currentStep) return;
    const temp = new Chess(fen);
    try {
      const mv = temp.move(currentStep.acceptedMoves[0]);
      if (mv) advanceMove(temp, mv);
    } catch {
      // ignore
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-amber-500/15 via-slate-900 to-purple-500/15 border border-amber-400/25 flex items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-300">
            <Wand2 className="w-4 h-4" /> Secret & Genie GM Vault
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            6 Grandmaster Shortcuts Made Super Simple
          </h2>
        </div>
        <div className="shrink-0 px-4 py-2 rounded-2xl bg-slate-900/90 border border-white/10 text-center">
          <div className="text-xl font-extrabold text-amber-300">
            {completedSecretIds.length}/{SECRET_METHODS.length}
          </div>
          <div className="text-[10px] font-semibold text-slate-400">Unlocked</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-4 space-y-2">
          {SECRET_METHODS.map((card) => {
            const isMastered = completedSecretIds.includes(card.id);
            const isSelected = card.id === activeSecret.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => loadSecret(card, 'blueprint')}
                className={`w-full text-left p-3.5 rounded-2xl border transition ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-400/60'
                    : 'bg-slate-900/70 border-white/10 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                    {card.badge}
                  </span>
                  {isMastered ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Done
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">+{card.xp} XP</span>
                  )}
                </div>
                <h3 className="font-bold text-white text-sm">{card.title}</h3>
              </button>
            );
          })}
        </div>

        <div className="xl:col-span-8 bg-slate-900/80 border border-white/10 rounded-3xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wider">
                {activeSecret.badge} · {activeSecret.grandmasterInspiration}
              </span>
              <h3 className="text-xl font-extrabold text-white">{activeSecret.title}</h3>
            </div>

            <div className="inline-flex rounded-xl bg-slate-800 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setTab('blueprint')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === 'blueprint' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Visual Demo
              </button>
              <button
                type="button"
                onClick={() => loadSecret(activeSecret, 'practice')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === 'practice' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                }`}
              >
                <Play className="w-3.5 h-3.5" /> Try It
              </button>
            </div>
          </div>

          {tab === 'blueprint' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-6 flex justify-center">
                <ChessBoard
                  fen={activeSecret.demoFen}
                  orientation={activeSecret.playerColor}
                  interactive={false}
                  arrows={activeSecret.demoArrows}
                  highlightSquares={activeSecret.demoHighlights}
                  boardTheme={boardTheme}
                />
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-400/35">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 mb-0.5 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> 1-Line Secret
                  </div>
                  <p className="text-sm font-semibold text-white">{activeSecret.oneLineRule}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-0.5">
                    Memory Cue
                  </div>
                  <p className="text-sm font-bold text-amber-100">{activeSecret.mnemonicHook}</p>
                </div>

                <ul className="space-y-1.5">
                  {activeSecret.howItWorks.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-300">
                      <span className="w-4 h-4 rounded-full bg-slate-800 text-amber-300 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => loadSecret(activeSecret, 'practice')}
                  className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
                >
                  Try on Board (+{activeSecret.xp} XP) →
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-6 flex justify-center">
                <ChessBoard
                  fen={fen}
                  orientation={activeSecret.playerColor}
                  interactive={!solved}
                  arrows={showHint ? currentStep?.arrows ?? [] : []}
                  lastMove={lastMove}
                  onMove={handlePracticeMove}
                  boardTheme={boardTheme}
                />
              </div>

              <div className="lg:col-span-6 space-y-3">
                <div className="p-3 rounded-2xl bg-slate-800/80 border border-white/10 text-xs text-amber-200 font-semibold">
                  {activeSecret.mnemonicHook}
                </div>

                <div
                  className={`p-3.5 rounded-2xl border text-sm font-semibold ${
                    solved
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-sky-500/10 border-sky-400/30 text-sky-100'
                  }`}
                >
                  {feedback}
                </div>

                {showHint && currentStep && (
                  <div className="p-3 rounded-xl bg-amber-400/15 border border-amber-400/30 text-xs text-amber-200">
                    {currentStep.hintText}
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold border border-amber-400/30"
                  >
                    <Lightbulb className="w-3.5 h-3.5" /> Guide Arrow
                  </button>
                  <button
                    type="button"
                    onClick={handleShowMove}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-bold border border-emerald-400/30"
                  >
                    <Eye className="w-3.5 h-3.5" /> Show Move
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSecret(activeSecret, 'practice')}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-white/10 ml-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
