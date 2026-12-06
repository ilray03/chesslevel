import React, { useMemo, useState } from 'react';
import { Chess, type Move } from 'chess.js';
import { Brain, CheckCircle2, Eye, EyeOff, RotateCcw, Sparkles, Zap } from 'lucide-react';
import { MEMORY_DECKS } from '../data/memoryDecks';
import type { MemoryDeckItem, SRSCardState } from '../types/chess';
import { matchAcceptedMove } from '../utils/chessEngine';
import { soundFX } from '../utils/sound';
import { formatNextReview, isCardDue } from '../utils/spacedRepetition';
import { ChessBoard } from './ChessBoard';

interface MemoryLockViewProps {
  srsCards: Record<string, SRSCardState>;
  soundEnabled: boolean;
  boardTheme: 'emerald' | 'walnut' | 'midnight';
  onRateCard: (cardId: string, quality: 1 | 3 | 4 | 5) => void;
}

export const MemoryLockView: React.FC<MemoryLockViewProps> = ({
  srsCards,
  soundEnabled,
  boardTheme,
  onRateCard,
}) => {
  const [filter, setFilter] = useState<'all' | MemoryDeckItem['category']>('all');
  const [selectedId, setSelectedId] = useState(MEMORY_DECKS[0].id);
  const [recallMode, setRecallMode] = useState<'guided' | 'blind'>('guided');

  const filteredDecks = useMemo(
    () => (filter === 'all' ? MEMORY_DECKS : MEMORY_DECKS.filter((d) => d.category === filter)),
    [filter]
  );

  const activeDeck = MEMORY_DECKS.find((d) => d.id === selectedId) ?? filteredDecks[0] ?? MEMORY_DECKS[0];

  const [fen, setFen] = useState(activeDeck.startFen);
  const [stepIdx, setStepIdx] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [forceArrow, setForceArrow] = useState(false);
  const [finished, setFinished] = useState(false);
  const [status, setStatus] = useState<string>('Follow the green arrow to memorize step 1!');
  const [isAnimating, setIsAnimating] = useState(false);

  const dueCount = useMemo(
    () => MEMORY_DECKS.filter((d) => isCardDue(srsCards[d.id])).length,
    [srsCards]
  );

  const loadDeck = (deck: MemoryDeckItem, nextMode: 'guided' | 'blind' = recallMode) => {
    setSelectedId(deck.id);
    setRecallMode(nextMode);
    setFen(deck.startFen);
    setStepIdx(0);
    setLastMove(null);
    setMistakes(0);
    setForceArrow(false);
    setFinished(false);
    setIsAnimating(false);
    setStatus(
      nextMode === 'guided'
        ? 'Guided: follow the arrows + story to lock the moves in.'
        : 'Blind Test: play from memory!'
    );
  };

  const currentStep = activeDeck.sequence[stepIdx];

  const advanceStep = (after: Chess, move: Move) => {
    setFen(after.fen());
    setLastMove({ from: move.from, to: move.to });
    setForceArrow(false);
    soundFX.move(soundEnabled);

    const isLast = stepIdx + 1 >= activeDeck.sequence.length;
    if (currentStep.reply && !isLast) {
      setIsAnimating(true);
      setStatus(`${currentStep.move}! ${currentStep.explanation}`);
      setTimeout(() => {
        const replyChess = new Chess(after.fen());
        const rep = replyChess.move(currentStep.reply!);
        if (rep) {
          setFen(replyChess.fen());
          setLastMove({ from: rep.from, to: rep.to });
          soundFX.move(soundEnabled);
        }
        setStepIdx(stepIdx + 1);
        setIsAnimating(false);
        setStatus(currentStep.replyNote ?? 'Play next move!');
      }, 400);
    } else if (!isLast) {
      setStepIdx(stepIdx + 1);
      setStatus(`${currentStep.move}! ${currentStep.explanation}`);
    } else {
      setFinished(true);
      soundFX.levelUp(soundEnabled);
      setStatus(`Locked into memory! ${currentStep.explanation}`);
    }
  };

  const handleMove = (move: Move) => {
    if (finished || isAnimating || !currentStep) return;

    const after = new Chess(fen);
    after.move(move);

    if (!matchAcceptedMove(after, move, [currentStep.move])) {
      soundFX.error(soundEnabled);
      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      if (nextMistakes >= 2) {
        setForceArrow(true);
        setStatus(`Hint arrow unlocked: ${currentStep.explanation}`);
      } else {
        setStatus(`Try again — Cue: ${activeDeck.visualCue}`);
      }
      return;
    }

    advanceStep(after, move);
  };

  const handleShowMove = () => {
    if (finished || isAnimating || !currentStep) return;
    const temp = new Chess(fen);
    try {
      const mv = temp.move(currentStep.move);
      if (mv) advanceStep(temp, mv);
    } catch {
      // ignore
    }
  };

  const handleRate = (quality: 1 | 3 | 4 | 5) => {
    onRateCard(activeDeck.id, quality);
    soundFX.success(soundEnabled);
    const nextDue = MEMORY_DECKS.find((d) => d.id !== activeDeck.id && isCardDue(srsCards[d.id]));
    loadDeck(nextDue ?? activeDeck, 'blind');
  };

  return (
    <div className="space-y-5">
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-sky-500/15 via-slate-900 to-emerald-500/15 border border-sky-400/25 flex items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-sky-300">
            <Brain className="w-4 h-4" /> Memory Lock
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            Memorize Openings & Combos in 2 Steps
          </h2>
        </div>
        <div className="shrink-0 px-4 py-2 rounded-2xl bg-slate-900/90 border border-white/10 text-center">
          <div className="text-xl font-extrabold text-sky-300">{dueCount}</div>
          <div className="text-[10px] font-semibold text-slate-400">Due Now</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', 'All'],
            ['opening', 'Openings'],
            ['tactic', 'Anti-Traps'],
            ['secret', 'GM Combos'],
            ['endgame', 'Endgames'],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition ${
              filter === key
                ? 'bg-sky-400 text-slate-950 border-sky-300'
                : 'bg-slate-900/70 text-slate-300 border-white/10 hover:bg-slate-800'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-4 space-y-2">
          {filteredDecks.map((deck) => {
            const cardState = srsCards[deck.id];
            const due = isCardDue(cardState);
            const isSelected = deck.id === activeDeck.id;
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => loadDeck(deck, recallMode)}
                className={`w-full text-left p-3.5 rounded-2xl border transition ${
                  isSelected
                    ? 'bg-sky-500/15 border-sky-400/60'
                    : 'bg-slate-900/70 border-white/10 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase text-slate-400">
                    {deck.levelLabel}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      due ? 'bg-amber-400/20 text-amber-300' : 'bg-emerald-500/20 text-emerald-300'
                    }`}
                  >
                    {formatNextReview(cardState)}
                  </span>
                </div>
                <h3 className="font-bold text-white text-sm">{deck.title}</h3>
              </button>
            );
          })}
        </div>

        <div className="xl:col-span-8 grid grid-cols-1 lg:grid-cols-12 gap-5 bg-slate-900/80 border border-white/10 rounded-3xl p-5">
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full max-w-[490px] flex items-center justify-between mb-2.5 gap-2">
              <div className="inline-flex rounded-xl bg-slate-800 p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => loadDeck(activeDeck, 'guided')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    recallMode === 'guided' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Guided
                </button>
                <button
                  type="button"
                  onClick={() => loadDeck(activeDeck, 'blind')}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    recallMode === 'blind' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" /> Memory Test
                </button>
              </div>

              <span className="text-xs font-bold text-slate-400">
                {Math.min(stepIdx + 1, activeDeck.sequence.length)}/{activeDeck.sequence.length}
              </span>
            </div>

            <ChessBoard
              fen={fen}
              orientation={activeDeck.playerColor}
              interactive={!finished && !isAnimating}
              arrows={(recallMode === 'guided' || forceArrow) && !finished ? currentStep?.arrows ?? [] : []}
              lastMove={lastMove}
              onMove={handleMove}
              boardTheme={boardTheme}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-extrabold text-white">{activeDeck.title}</h3>

              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/30">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-0.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Memory Story
                </div>
                <p className="text-xs sm:text-sm text-amber-100 font-semibold">
                  {activeDeck.memoryHook}
                </p>
              </div>

              <div
                className={`p-3.5 rounded-2xl border text-sm font-semibold ${
                  finished
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-slate-800/80 border-white/10 text-slate-100'
                }`}
              >
                {status}
              </div>

              {finished && (
                <div className="p-3.5 rounded-2xl bg-slate-800/90 border border-sky-400/35 space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold text-sky-300">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Rate Recall
                    </span>
                    <span className="text-slate-400">Mistakes: {mistakes}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleRate(1)}
                      className="py-2 px-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold"
                    >
                      Again (6h)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(3)}
                      className="py-2 px-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold"
                    >
                      Hard (1d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(4)}
                      className="py-2 px-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 text-xs font-bold"
                    >
                      Good (3d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(5)}
                      className="py-2 px-2 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 text-emerald-200 text-xs font-bold inline-flex items-center justify-center gap-1"
                    >
                      <Zap className="w-3.5 h-3.5" /> Easy!
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
              {!finished && (
                <button
                  type="button"
                  onClick={handleShowMove}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-bold border border-emerald-400/30"
                >
                  <Eye className="w-3.5 h-3.5" /> Show Move
                </button>
              )}
              <button
                type="button"
                onClick={() => loadDeck(activeDeck, recallMode)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
              {recallMode === 'guided' && (
                <button
                  type="button"
                  onClick={() => loadDeck(activeDeck, 'blind')}
                  className="flex-1 py-2 px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition"
                >
                  Test Memory →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
