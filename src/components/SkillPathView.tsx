import React, { useEffect, useMemo, useState } from 'react';
import { Chess, type Move } from 'chess.js';
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Wand2,
} from 'lucide-react';
import { LESSONS, SKILL_TIERS } from '../data/curriculum';
import type { LessonItem, SkillTierId } from '../types/chess';
import { matchAcceptedMove } from '../utils/chessEngine';
import { soundFX } from '../utils/sound';
import { ChessBoard } from './ChessBoard';

interface SkillPathViewProps {
  selectedTier: SkillTierId;
  completedLessonIds: string[];
  soundEnabled: boolean;
  boardTheme: 'emerald' | 'walnut' | 'midnight';
  onSelectTier: (tier: SkillTierId) => void;
  onCompleteLesson: (lesson: LessonItem, comboStreak: number) => void;
}

export const SkillPathView: React.FC<SkillPathViewProps> = ({
  selectedTier,
  completedLessonIds,
  soundEnabled,
  boardTheme,
  onSelectTier,
  onCompleteLesson,
}) => {
  const tierLessons = useMemo(
    () => LESSONS.filter((l) => l.tier === selectedTier).sort((a, b) => a.order - b.order),
    [selectedTier]
  );

  const [activeLessonId, setActiveLessonId] = useState<string>(() => tierLessons[0]?.id ?? LESSONS[0].id);
  const activeLesson = useMemo(
    () => tierLessons.find((l) => l.id === activeLessonId) ?? tierLessons[0] ?? LESSONS[0],
    [tierLessons, activeLessonId]
  );

  const [fen, setFen] = useState(activeLesson.fen);
  const [stepIdx, setStepIdx] = useState(0);
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [showArrows, setShowArrows] = useState(() => Boolean(activeLesson.autoGuide));
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [statusMsg, setStatusMsg] = useState<{ type: 'info' | 'success' | 'error'; text: string }>({
    type: 'info',
    text: activeLesson.steps[0].prompt,
  });
  const [lessonFinished, setLessonFinished] = useState(false);
  const [combo, setCombo] = useState(0);
  const [isAnimatingReply, setIsAnimatingReply] = useState(false);

  const resetLesson = (lesson: LessonItem) => {
    setFen(lesson.fen);
    setStepIdx(0);
    setLastMove(null);
    setShowHint(false);
    setShowArrows(Boolean(lesson.autoGuide));
    setWrongAttempts(0);
    setLessonFinished(false);
    setIsAnimatingReply(false);
    setStatusMsg({
      type: 'info',
      text: lesson.steps[0].prompt,
    });
  };

  useEffect(() => {
    if (tierLessons.length > 0 && !tierLessons.some((l) => l.id === activeLessonId)) {
      setActiveLessonId(tierLessons[0].id);
      resetLesson(tierLessons[0]);
    }
  }, [selectedTier, tierLessons, activeLessonId]);

  const handleSelectLesson = (lesson: LessonItem) => {
    setActiveLessonId(lesson.id);
    resetLesson(lesson);
  };

  const currentStep = activeLesson.steps[stepIdx];
  const currentTierMeta = SKILL_TIERS.find((t) => t.id === selectedTier)!;

  const advanceAfterValidMove = (afterPlayer: Chess, move: Move, nextCombo: number) => {
    setCombo(nextCombo);
    setWrongAttempts(0);
    setFen(afterPlayer.fen());
    setLastMove({ from: move.from, to: move.to });
    setShowHint(false);

    if (afterPlayer.inCheck()) {
      soundFX.check(soundEnabled);
    } else if (move.captured) {
      soundFX.capture(soundEnabled);
    } else {
      soundFX.move(soundEnabled);
    }

    const isLastStep = stepIdx + 1 >= activeLesson.steps.length;

    if (currentStep.autoReply && !isLastStep) {
      setIsAnimatingReply(true);
      setStatusMsg({
        type: 'success',
        text: currentStep.successNote,
      });

      setTimeout(() => {
        const replyChess = new Chess(afterPlayer.fen());
        const replyMove = replyChess.move(currentStep.autoReply!);
        if (replyMove) {
          setFen(replyChess.fen());
          setLastMove({ from: replyMove.from, to: replyMove.to });
          soundFX.move(soundEnabled);
        }
        const nextIdx = stepIdx + 1;
        setStepIdx(nextIdx);
        setShowArrows(Boolean(activeLesson.autoGuide));
        setIsAnimatingReply(false);
        setStatusMsg({
          type: 'info',
          text: activeLesson.steps[nextIdx].prompt,
        });
      }, 420);
    } else if (!isLastStep) {
      const nextIdx = stepIdx + 1;
      setStepIdx(nextIdx);
      setShowArrows(Boolean(activeLesson.autoGuide));
      setStatusMsg({
        type: 'success',
        text: `${currentStep.successNote} → ${activeLesson.steps[nextIdx].prompt}`,
      });
    } else {
      setLessonFinished(true);
      setShowArrows(false);
      soundFX.levelUp(soundEnabled);
      setStatusMsg({
        type: 'success',
        text: `${currentStep.successNote} (+${activeLesson.xp} XP!)`,
      });
      onCompleteLesson(activeLesson, nextCombo);
    }
  };

  const handlePlayerMove = (move: Move) => {
    if (lessonFinished || isAnimatingReply || !currentStep) return;

    const afterPlayer = new Chess(fen);
    afterPlayer.move(move);

    const isMatch = matchAcceptedMove(afterPlayer, move, currentStep.acceptedMoves);
    if (!isMatch) {
      soundFX.error(soundEnabled);
      setCombo(0);
      const nextWrong = wrongAttempts + 1;
      setWrongAttempts(nextWrong);
      if (nextWrong >= 2) {
        // Auto-Rescue Guide: nobody ever gets blocked!
        setShowArrows(true);
        setShowHint(true);
        setStatusMsg({
          type: 'error',
          text: 'Follow the glowing arrow on the board!',
        });
      } else {
        setStatusMsg({
          type: 'error',
          text: 'Almost! Try again — or tap "Guide Arrow".',
        });
      }
      return;
    }

    advanceAfterValidMove(afterPlayer, move, combo + 1);
  };

  // Never-blocked "Show Move" button: plays the solution move automatically
  const handleShowAnswer = () => {
    if (lessonFinished || isAnimatingReply || !currentStep) return;
    const temp = new Chess(fen);
    try {
      const move = temp.move(currentStep.acceptedMoves[0]);
      if (move) {
        advanceAfterValidMove(temp, move, combo);
      }
    } catch {
      // ignore
    }
  };

  const handleNextLesson = () => {
    const idx = tierLessons.findIndex((l) => l.id === activeLesson.id);
    if (idx + 1 < tierLessons.length) {
      handleSelectLesson(tierLessons[idx + 1]);
    } else {
      const tierIdx = SKILL_TIERS.findIndex((t) => t.id === selectedTier);
      if (tierIdx + 1 < SKILL_TIERS.length) {
        onSelectTier(SKILL_TIERS[tierIdx + 1].id);
      }
    }
  };

  const activeArrows = showArrows && !lessonFinished ? currentStep?.arrows ?? [] : [];
  const activeGuideSquares = showArrows && !lessonFinished ? currentStep?.highlightSquares ?? [] : [];

  return (
    <div className="space-y-5">
      {/* Compact 7-Tier Roadmap */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {SKILL_TIERS.map((tier) => {
          const totalInTier = LESSONS.filter((l) => l.tier === tier.id).length;
          const doneInTier = LESSONS.filter(
            (l) => l.tier === tier.id && completedLessonIds.includes(l.id)
          ).length;
          const isSelected = tier.id === selectedTier;

          return (
            <button
              key={tier.id}
              type="button"
              onClick={() => onSelectTier(tier.id)}
              className={`p-2.5 rounded-2xl border text-left transition ${
                isSelected
                  ? 'bg-slate-800 border-emerald-400/70 shadow-lg shadow-emerald-500/10'
                  : 'bg-slate-900/70 border-white/10 hover:bg-slate-800/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-lg">{tier.icon}</span>
                <span className="text-[10px] font-bold text-slate-400">
                  {doneInTier}/{totalInTier}
                </span>
              </div>
              <div className="mt-1 font-bold text-xs text-white truncate">{tier.name}</div>
              <div className="text-[10px] text-slate-400">{tier.eloRange}</div>
            </button>
          );
        })}
      </div>

      {/* Main Campaign Stage */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left: Short Lesson List */}
        <div className="xl:col-span-4 space-y-2.5">
          <div className="px-4 py-3 rounded-2xl bg-slate-900/80 border border-white/10 flex items-center justify-between">
            <div>
              <div className="text-xs font-extrabold text-emerald-300">
                {currentTierMeta.icon} {currentTierMeta.name}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{currentTierMeta.tagline}</p>
            </div>
          </div>

          <div className="space-y-2">
            {tierLessons.map((lesson) => {
              const isDone = completedLessonIds.includes(lesson.id);
              const isCurrent = lesson.id === activeLesson.id;

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleSelectLesson(lesson)}
                  className={`w-full text-left p-3.5 rounded-2xl border transition flex items-center gap-3 ${
                    isCurrent
                      ? 'bg-emerald-500/15 border-emerald-400/60'
                      : 'bg-slate-900/65 border-white/10 hover:bg-slate-800/70'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                      isDone
                        ? 'bg-emerald-500 text-slate-950'
                        : isCurrent
                        ? 'bg-amber-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-4 h-4" /> : lesson.order}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm text-white truncate">{lesson.title}</h4>
                      <span className="text-[11px] font-bold text-amber-300 shrink-0">+{lesson.xp} XP</span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{lesson.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Interactive Board + Minimal Guided Controls */}
        <div className="xl:col-span-8 grid grid-cols-1 lg:grid-cols-12 gap-5 bg-slate-900/80 border border-white/10 rounded-3xl p-5">
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="w-full max-w-[490px] flex items-center justify-between mb-2.5">
              <span className="px-2.5 py-1 rounded-full bg-white/10 text-[11px] font-bold text-emerald-300">
                {activeLesson.conceptTag}
              </span>
              <div className="flex items-center gap-2 text-xs font-bold">
                {combo > 1 && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300">
                    <Flame className="w-3.5 h-3.5" /> {combo}x
                  </span>
                )}
                <span className="text-slate-400">
                  Step {Math.min(stepIdx + 1, activeLesson.steps.length)}/{activeLesson.steps.length}
                </span>
              </div>
            </div>

            <ChessBoard
              fen={fen}
              orientation={activeLesson.playerColor}
              interactive={!lessonFinished && !isAnimatingReply}
              arrows={activeArrows}
              guideSquares={activeGuideSquares}
              lastMove={lastMove}
              onMove={handlePlayerMove}
              boardTheme={boardTheme}
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <h3 className="text-xl font-extrabold text-white">{activeLesson.title}</h3>

              {/* Ultra-Short 1-Line Rule */}
              <div className="p-3 rounded-2xl bg-slate-800/80 border border-white/10">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400 mb-0.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Easy Rule
                </div>
                <p className="text-xs sm:text-sm text-slate-100 font-medium">
                  {activeLesson.easyMethodSummary}
                </p>
              </div>

              {/* Ultra-Short Memory Cue */}
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/30">
                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300 mb-0.5 flex items-center gap-1">
                  <Wand2 className="w-3 h-3" /> Quick Memory
                </div>
                <p className="text-xs sm:text-sm text-amber-100 font-semibold">
                  {activeLesson.genieMnemonic}
                </p>
              </div>

              {/* Action Prompt */}
              <div
                className={`p-3.5 rounded-2xl border text-sm font-semibold ${
                  statusMsg.type === 'success'
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : statusMsg.type === 'error'
                    ? 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                    : 'bg-sky-500/15 border-sky-400/35 text-sky-100'
                }`}
              >
                {statusMsg.text}
              </div>

              {showHint && currentStep && (
                <div className="p-3 rounded-xl bg-amber-400/15 border border-amber-400/30 text-xs text-amber-200">
                  {currentStep.hintText}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
              {!lessonFinished ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setShowHint(true);
                      setShowArrows(true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold border border-amber-400/30"
                  >
                    <Lightbulb className="w-3.5 h-3.5" /> Guide Arrow
                  </button>
                  <button
                    type="button"
                    onClick={handleShowAnswer}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-bold border border-emerald-400/30"
                  >
                    <Eye className="w-3.5 h-3.5" /> Show Move
                  </button>
                  <button
                    type="button"
                    onClick={() => resetLesson(activeLesson)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-white/10 ml-auto"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleNextLesson}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-extrabold transition shadow-lg shadow-emerald-500/25"
                  >
                    <Trophy className="w-4 h-4" /> Next Lesson <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => resetLesson(activeLesson)}
                    className="px-3.5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-white/10"
                  >
                    Replay
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
