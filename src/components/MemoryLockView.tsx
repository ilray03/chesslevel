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
  const [finished, setFinished] = useState(false);
  const [status, setStatus] = useState<string>('Play the first memorized move on the board!');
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
    setFinished(false);
    setIsAnimating(false);
    setStatus(
      nextMode === 'guided'
        ? 'Guided Mode: follow the glowing arrows & story hook to lock the pattern into memory!'
        : 'Blind Memory Test: no arrows! Play the entire sequence from pure memory.'
    );
  };

  const currentStep = activeDeck.sequence[stepIdx];

  const handleMove = (move: Move) => {
    if (finished || isAnimating || !currentStep) return;

    const after = new Chess(fen);
    after.move(move);

    if (!matchAcceptedMove(after, move, [currentStep.move])) {
      soundFX.error(soundEnabled);
      setMistakes((m) => m + 1);
      setStatus(
        recallMode === 'guided'
          ? `Close! Follow the arrow or hint: ${currentStep.explanation}`
          : `Oops — check your Story Hook ("${activeDeck.visualCue}") or switch to Guided Mode for a quick refresher!`
      );
      return;
    }

    setFen(after.fen());
    setLastMove({ from: move.from, to: move.to });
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
        setStatus(currentStep.replyNote ?? 'Your turn — play the next memorized move!');
      }, 420);
    } else if (!isLast) {
      setStepIdx(stepIdx + 1);
      setStatus(`${currentStep.move}! ${currentStep.explanation}`);
    } else {
      setFinished(true);
      soundFX.levelUp(soundEnabled);
      setStatus(`Memory Locked! ${currentStep.explanation}`);
    }
  };

  const handleRate = (quality: 1 | 3 | 4 | 5) => {
    onRateCard(activeDeck.id, quality);
    soundFX.success(soundEnabled);
    const nextDue = MEMORY_DECKS.find((d) => d.id !== activeDeck.id && isCardDue(srsCards[d.id]));
    if (nextDue) {
      loadDeck(nextDue, 'blind');
    } else {
      loadDeck(activeDeck, 'blind');
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-r from-sky-500/15 via-slate-900 to-emerald-500/15 border border-sky-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-sky-300 mb-1">
            <Brain className="w-4 h-4" /> Memory Lock · Easy Spaced Repetition
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            Memorize Openings, Traps & GM Combos Effortlessly
          </h2>
          <p className="text-sm text-slate-300 mt-1">
            Step 1: Learn with a vivid Story Hook + Arrows. Step 2: Test from Blind Memory. Our SM-2 scheduler brings lines back right before you’d forget!
          </p>
        </div>
        <div className="shrink-0 px-4 py-2.5 rounded-2xl bg-slate-900/90 border border-white/10 text-center">
          <div className="text-2xl font-extrabold text-sky-300">{dueCount}</div>
          <div className="text-[11px] font-semibold text-slate-400">Due for Review</div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', 'All Decks'],
            ['opening', 'Openings'],
            ['tactic', 'Anti-Traps & Tactics'],
            ['secret', 'GM Combos'],
            ['endgame', 'Endgame Codes'],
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Deck Selector */}
        <div className="xl:col-span-4 space-y-2.5">
          {filteredDecks.map((deck) => {
            const cardState = srsCards[deck.id];
            const due = isCardDue(cardState);
            const isSelected = deck.id === activeDeck.id;
            return (
              <button
                key={deck.id}
                type="button"
                onClick={() => loadDeck(deck, recallMode)}
                className={`w-full text-left p-4 rounded-2xl border transition ${
                  isSelected
                    ? 'bg-sky-500/15 border-sky-400/60 shadow-lg shadow-sky-500/10'
                    : 'bg-slate-900/70 border-white/10 hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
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
                <p className="text-xs text-slate-400 mt-1 line-clamp-2">{deck.visualCue}</p>
              </button>
            );
          })}
        </div>

        {/* Interactive Trainer */}
        <div className="xl:col-span-8 grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-900/80 border border-white/10 rounded-3xl p-5 sm:p-6">
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full flex items-center justify-between mb-3 gap-2">
              <div className="inline-flex rounded-xl bg-slate-800 p-1 border border-white/10">
                <button
                  type="button"
                  onClick={() => loadDeck(activeDeck, 'guided')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    recallMode === 'guided' ? 'bg-emerald-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" /> Guided Arrows
                </button>
                <button
                  type="button"
                  onClick={() => loadDeck(activeDeck, 'blind')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    recallMode === 'blind' ? 'bg-amber-400 text-slate-950' : 'text-slate-300'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5" /> Blind Recall
                </button>
              </div>

              <span className="text-xs font-bold text-slate-400">
                Move {Math.min(stepIdx + 1, activeDeck.sequence.length)} / {activeDeck.sequence.length}
              </span>
            </div>

            <ChessBoard
              fen={fen}
              orientation={activeDeck.playerColor}
              interactive={!finished && !isAnimating}
              arrows={recallMode === 'guided' && !finished ? currentStep?.arrows ?? [] : []}
              lastMove={lastMove}
              onMove={handleMove}
              boardTheme={boardTheme}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300">
                  {activeDeck.levelLabel}
                </span>
                <h3 className="text-xl font-extrabold text-white mt-0.5">{activeDeck.title}</h3>
              </div>

              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30">
                <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Easy Memory Story
                </div>
                <p className="text-xs sm:text-sm text-amber-100 leading-relaxed font-medium">
                  {activeDeck.memoryHook}
                </p>
              </div>

              <div
                className={`p-4 rounded-2xl border text-sm font-medium leading-relaxed ${
                  finished
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-slate-800/80 border-white/10 text-slate-200'
                }`}
              >
                {status}
              </div>

              {finished && (
                <div className="p-4 rounded-2xl bg-slate-800/90 border border-sky-400/35 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> How easy was that?
                    </span>
                    <span className="text-[11px] text-slate-400">Mistakes: {mistakes}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleRate(1)}
                      className="py-2 px-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-200 text-xs font-bold"
                    >
                      Forgot (6h)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(3)}
                      className="py-2 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/30 text-amber-200 text-xs font-bold"
                    >
                      With Effort (1d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(4)}
                      className="py-2 px-3 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/30 text-sky-200 text-xs font-bold"
                    >
                      Solid (3d)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate(5)}
                      className="py-2 px-3 rounded-xl bg-emerald-500/25 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-xs font-bold inline-flex items-center justify-center gap-1"
                    >
                      <Zap className="w-3.5 h-3.5" /> Genie!
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => loadDeck(activeDeck, recallMode)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10"
              >
                <RotateCcw className="w-4 h-4" /> Restart Line
              </button>
              {recallMode === 'guided' && (
                <button
                  type="button"
                  onClick={() => loadDeck(activeDeck, 'blind')}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition"
                >
                  Test From Memory →
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
