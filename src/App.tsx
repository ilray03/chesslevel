import { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  Crown,
  Flame,
  Palette,
  Route,
  SlidersHorizontal,
  Swords,
  Volume2,
  VolumeX,
  Wand2,
} from 'lucide-react';
import { LESSONS, SKILL_TIERS } from './data/curriculum';
import { MEMORY_DECKS } from './data/memoryDecks';
import { SECRET_METHODS } from './data/secrets';
import type { LessonItem, SecretMethodCard, SkillTierId, UserProgress } from './types/chess';
import { isCardDue, reviewSRSCard } from './utils/spacedRepetition';
import { loadProgress, saveProgress } from './utils/storage';
import { CoachSparringView } from './components/CoachSparringView';
import { MemoryLockView } from './components/MemoryLockView';
import { PlacementModal } from './components/PlacementModal';
import { SecretVaultView } from './components/SecretVaultView';
import { SkillPathView } from './components/SkillPathView';

type AppTab = 'path' | 'secrets' | 'memory' | 'sparring';

function getInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'path';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (param === 'secrets' || param === 'memory' || param === 'sparring' || param === 'path') {
    return param;
  }
  return 'path';
}

function shouldSkipOnboarding(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('skipOnboarding') === '1';
}

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<AppTab>(() => getInitialTab());
  const [showPlacement, setShowPlacement] = useState<boolean>(
    () => !shouldSkipOnboarding() && !loadProgress().placementCompleted
  );
  const [boardTheme, setBoardTheme] = useState<'emerald' | 'walnut' | 'midnight'>('emerald');

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const currentTierMeta = useMemo(
    () => SKILL_TIERS.find((t) => t.id === progress.selectedTier) ?? SKILL_TIERS[0],
    [progress.selectedTier]
  );

  const dueMemoryCount = useMemo(
    () => MEMORY_DECKS.filter((d) => isCardDue(progress.srsCards[d.id])).length,
    [progress.srsCards]
  );

  const masteryPercent = useMemo(() => {
    const total = LESSONS.length + SECRET_METHODS.length;
    const done = progress.completedLessonIds.length + progress.completedSecretIds.length;
    return Math.round((done / Math.max(1, total)) * 100);
  }, [progress.completedLessonIds.length, progress.completedSecretIds.length]);

  const handlePlacementComplete = (tier: SkillTierId) => {
    setProgress((prev) => ({
      ...prev,
      startingTier: tier,
      selectedTier: tier,
      placementCompleted: true,
    }));
    setShowPlacement(false);
    setActiveTab('path');
  };

  const handleCompleteLesson = (lesson: LessonItem, comboStreak: number) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedLessonIds.includes(lesson.id);
      return {
        ...prev,
        xp: prev.xp + (alreadyDone ? Math.round(lesson.xp * 0.25) : lesson.xp),
        comboBest: Math.max(prev.comboBest, comboStreak),
        completedLessonIds: alreadyDone
          ? prev.completedLessonIds
          : [...prev.completedLessonIds, lesson.id],
      };
    });
  };

  const handleCompleteSecret = (secret: SecretMethodCard) => {
    setProgress((prev) => {
      const alreadyDone = prev.completedSecretIds.includes(secret.id);
      return {
        ...prev,
        xp: prev.xp + (alreadyDone ? 20 : secret.xp),
        completedSecretIds: alreadyDone
          ? prev.completedSecretIds
          : [...prev.completedSecretIds, secret.id],
      };
    });
  };

  const handleRateMemoryCard = (cardId: string, quality: 1 | 3 | 4 | 5) => {
    setProgress((prev) => {
      const updated = reviewSRSCard(prev.srsCards[cardId], cardId, quality);
      return {
        ...prev,
        xp: prev.xp + (quality >= 4 ? 30 : 15),
        srsCards: {
          ...prev.srsCards,
          [cardId]: updated,
        },
      };
    });
  };

  const handleGameResult = (won: boolean) => {
    setProgress((prev) => ({
      ...prev,
      gamesPlayed: prev.gamesPlayed + 1,
      gamesWon: prev.gamesWon + (won ? 1 : 0),
      xp: prev.xp + (won ? 80 : 20),
    }));
  };

  const cycleTheme = () => {
    setBoardTheme((prev) =>
      prev === 'emerald' ? 'walnut' : prev === 'walnut' ? 'midnight' : 'emerald'
    );
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col">
      {/* Ambient Background Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-[520px] h-[520px] rounded-full bg-emerald-500/10 blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-[480px] h-[480px] rounded-full bg-amber-500/10 blur-[120px]" />
      </div>

      {/* Top Navigation & Gamified HUD */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070b14]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-amber-400 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/20">
              ♔
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  ChessLevel
                </h1>
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-400/15 text-amber-300 border border-amber-400/25">
                  Any Level → Elite
                </span>
              </div>
              <p className="text-xs text-slate-400">
                0 Skills to Elite · Guided & Easy
              </p>
            </div>
          </div>

          {/* Live Player Stats */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setShowPlacement(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-bold text-slate-200 transition"
              title="Change starting level or retake placement quiz"
            >
              <span>{currentTierMeta.icon}</span>
              <span>{currentTierMeta.name}</span>
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            </button>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-xs font-extrabold text-amber-300">
              <Crown className="w-3.5 h-3.5" />
              <span>{progress.xp} XP</span>
            </div>

            <div className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-xs font-extrabold text-emerald-300">
              <Flame className="w-3.5 h-3.5" />
              <span>{masteryPercent}% Mastery</span>
            </div>

            <button
              type="button"
              onClick={cycleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-xs font-bold text-slate-300"
              title="Switch board theme"
            >
              <Palette className="w-3.5 h-3.5 text-sky-400" />
              <span className="capitalize hidden sm:inline">{boardTheme}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/10 text-slate-300"
              aria-label="Toggle sound effects"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-500" />
              )}
            </button>
          </div>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-3 flex gap-2 overflow-x-auto">
          {(
            [
              {
                id: 'path',
                label: 'Skill Path',
                sub: 'Easy & Fun Lessons',
                icon: Route,
                badge: `${progress.completedLessonIds.length}/${LESSONS.length}`,
              },
              {
                id: 'secrets',
                label: 'Secret & Genie Vault',
                sub: 'GM Shortcuts',
                icon: Wand2,
                badge: `${progress.completedSecretIds.length}/${SECRET_METHODS.length}`,
              },
              {
                id: 'memory',
                label: 'Memory Lock',
                sub: 'Memorize Easy',
                icon: Brain,
                badge: dueMemoryCount > 0 ? `${dueMemoryCount} due` : 'Caught up',
              },
              {
                id: 'sparring',
                label: 'Smart Sparring',
                sub: 'Play vs Coach',
                icon: Swords,
                badge: `${progress.gamesWon}W`,
              },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 flex items-center gap-2.5 px-4 py-2 rounded-2xl border transition text-left ${
                  active
                    ? 'bg-gradient-to-r from-emerald-500/20 to-amber-500/15 border-emerald-400/50 text-white shadow-lg shadow-emerald-500/10'
                    : 'bg-slate-900/60 border-white/10 text-slate-300 hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-emerald-400' : 'text-slate-400'}`} />
                <div>
                  <div className="text-xs sm:text-sm font-extrabold leading-tight flex items-center gap-2">
                    <span>{tab.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        active ? 'bg-emerald-400/25 text-emerald-200' : 'bg-white/10 text-slate-400'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 hidden sm:block">{tab.sub}</div>
                </div>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {activeTab === 'path' && (
          <SkillPathView
            selectedTier={progress.selectedTier}
            completedLessonIds={progress.completedLessonIds}
            soundEnabled={progress.soundEnabled}
            boardTheme={boardTheme}
            onSelectTier={(tier) => setProgress((prev) => ({ ...prev, selectedTier: tier }))}
            onCompleteLesson={handleCompleteLesson}
          />
        )}

        {activeTab === 'secrets' && (
          <SecretVaultView
            completedSecretIds={progress.completedSecretIds}
            soundEnabled={progress.soundEnabled}
            boardTheme={boardTheme}
            onCompleteSecret={handleCompleteSecret}
          />
        )}

        {activeTab === 'memory' && (
          <MemoryLockView
            srsCards={progress.srsCards}
            soundEnabled={progress.soundEnabled}
            boardTheme={boardTheme}
            onRateCard={handleRateMemoryCard}
          />
        )}

        {activeTab === 'sparring' && (
          <CoachSparringView
            soundEnabled={progress.soundEnabled}
            boardTheme={boardTheme}
            onGameResult={handleGameResult}
          />
        )}
      </main>

      {showPlacement && (
        <PlacementModal
          soundEnabled={progress.soundEnabled}
          onComplete={handlePlacementComplete}
          onClose={progress.placementCompleted ? () => setShowPlacement(false) : undefined}
        />
      )}
    </div>
  );
}
