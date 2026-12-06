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
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<string>(activeSecret.practicePrompt);

  const loadSecret = (card: SecretMethodCard, nextTab: 'blueprint' | 'practice' = 'blueprint') => {
    setSelectedId(card.id);
    setTab(nextTab);
    setFen(card.practiceFen);
    setStepIdx(0);
    setLastMove(null);
    setShowHint(false);
    setSolved(false);
    setFeedback(card.practicePrompt);
  };

  const currentStep = activeSecret.practiceSteps[stepIdx];

  const handlePracticeMove = (move: Move) => {
    if (solved || !currentStep) return;
    const after = new Chess(fen);
    after.move(move);

    if (!matchAcceptedMove(after, move, currentStep.acceptedMoves)) {
      soundFX.error(soundEnabled);
      setFeedback('Not quite — apply the Secret Rule above, or tap Hint!');
      return;
    }

    setFen(after.fen());
    setLastMove({ from: move.from, to: move.to });
    setShowHint(false);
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

  return (
    <div className="space-y-6">
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-amber-500/15 via-slate-900 to-purple-500/15 border border-amber-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-300 mb-1">
            <Wand2 className="w-4 h-4" /> Secret & Genie Grandmaster Vault
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            The Hidden Shortcuts Elite Players Actually Use
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            You don’t need to calculate 10 moves deep — GMs rely on mental radars, endgame cheat codes, and fast filters. Master all 6 below!
          </p>
        </div>
        <div className="shrink-0 px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-white/10 text-center">
          <div className="text-2xl font-extrabold text-amber-300">
            {completedSecretIds.length}/{SECRET_METHODS.length}
          </div>
          <div className="text-[11px] font-semibold text-slate-400">Secrets Unlocked</div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Secret Cards Selector */}
        <div className="xl:col-span-4 space-y-2.5">
          {SECRET_METHODS.map((card) => {
            const isMastered = completedSecretIds.includes(card.id);
            const isSelected = card.id === activeSecret.id;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => loadSecret(card, 'blueprint')}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  isSelected
                    ? 'bg-amber-500/15 border-amber-400/60 shadow-lg shadow-amber-500/10'
                    : 'bg-slate-900/70 border-white/10 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                    {card.badge}
                  </span>
                  {isMastered ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-slate-400">+{card.xp} XP</span>
                  )}
                </div>
                <h3 className="font-bold text-white text-sm sm:text-base">{card.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{card.grandmasterInspiration}</p>
              </button>
            );
          })}
        </div>

        {/* Active Secret Blueprint / Live Practice */}
        <div className="xl:col-span-8 bg-slate-900/80 border border-white/10 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                {activeSecret.badge} · {activeSecret.difficulty}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                {activeSecret.title}
              </h3>
            </div>

            <div className="inline-flex rounded-xl bg-slate-800 p-1 border border-white/10">
              <button
                type="button"
                onClick={() => setTab('blueprint')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === 'blueprint' ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> Secret Blueprint
              </button>
              <button
                type="button"
                onClick={() => loadSecret(activeSecret, 'practice')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                  tab === 'practice' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Play className="w-3.5 h-3.5" /> Prove You Got It
              </button>
            </div>
          </div>

          {tab === 'blueprint' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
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

              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/35">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 mb-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> The Secret Rule
                  </div>
                  <p className="text-sm font-semibold text-white leading-relaxed">
                    {activeSecret.oneLineRule}
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                    Instant Memory Cue
                  </div>
                  <p className="text-sm font-bold text-amber-100">{activeSecret.mnemonicHook}</p>
                </div>

                <ul className="space-y-2">
                  {activeSecret.howItWorks.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300">
                      <span className="w-5 h-5 rounded-full bg-slate-800 text-amber-300 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => loadSecret(activeSecret, 'practice')}
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition shadow-lg shadow-emerald-500/20"
                >
                  Try Live Challenge (+{activeSecret.xp} XP) →
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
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

              <div className="lg:col-span-6 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-800/80 border border-white/10">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1">
                    Secret Applied
                  </div>
                  <p className="text-xs text-slate-300">{activeSecret.mnemonicHook}</p>
                </div>

                <div
                  className={`p-4 rounded-2xl border text-sm font-medium leading-relaxed ${
                    solved
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-sky-500/10 border-sky-400/30 text-sky-100'
                  }`}
                >
                  {feedback}
                </div>

                {showHint && currentStep && (
                  <div className="p-3 rounded-xl bg-amber-400/15 border border-amber-400/30 text-xs text-amber-200">
                    <strong>Genie Hint:</strong> {currentStep.hintText}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold border border-amber-400/30"
                  >
                    <Lightbulb className="w-4 h-4" /> Hint
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSecret(activeSecret, 'practice')}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-white/10"
                  >
                    <RotateCcw className="w-4 h-4" /> Restart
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
