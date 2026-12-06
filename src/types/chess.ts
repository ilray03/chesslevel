export type SkillTierId =
  | 'newcomer'
  | 'beginner'
  | 'explorer'
  | 'tactician'
  | 'strategist'
  | 'master'
  | 'elite';

export interface SkillTierMeta {
  id: SkillTierId;
  name: string;
  eloRange: string;
  tagline: string;
  icon: string;
  accent: string;
  glow: string;
}

export interface ArrowSpec {
  from: string;
  to: string;
  color?: 'green' | 'gold' | 'red' | 'blue';
}

export interface ChallengeStep {
  prompt: string;
  /** Accepted moves in SAN (e.g. "Nf3", "Qxh7+") or UCI (e.g. "g1f3") */
  acceptedMoves: string[];
  /** Opponent's automatic reply in SAN or UCI after player's move */
  autoReply?: string;
  autoReplyNote?: string;
  arrows?: ArrowSpec[];
  highlightSquares?: string[];
  hintText: string;
  successNote: string;
}

export interface LessonItem {
  id: string;
  tier: SkillTierId;
  order: number;
  title: string;
  subtitle: string;
  xp: number;
  conceptTag: string;
  easyMethodSummary: string;
  genieMnemonic: string;
  fen: string;
  playerColor: 'w' | 'b';
  autoGuide?: boolean;
  steps: ChallengeStep[];
}

export interface SecretMethodCard {
  id: string;
  badge: 'GM Secret' | 'Genie Shortcut' | 'Mental Radar' | 'Endgame Cheat Code';
  title: string;
  grandmasterInspiration: string;
  difficulty: 'All Levels' | 'Intermediate+' | 'Elite';
  oneLineRule: string;
  mnemonicHook: string;
  howItWorks: string[];
  demoFen: string;
  demoArrows: ArrowSpec[];
  demoHighlights?: string[];
  practiceFen: string;
  playerColor: 'w' | 'b';
  practicePrompt: string;
  practiceSteps: ChallengeStep[];
  xp: number;
}

export interface MemoryMoveStep {
  /** Player's move to recall from memory (SAN) */
  move: string;
  explanation: string;
  /** Opponent's automatic response (SAN), if any */
  reply?: string;
  replyNote?: string;
  arrows?: ArrowSpec[];
}

export interface MemoryDeckItem {
  id: string;
  category: 'opening' | 'tactic' | 'endgame' | 'secret';
  levelLabel: string;
  title: string;
  memoryHook: string;
  visualCue: string;
  startFen: string;
  playerColor: 'w' | 'b';
  sequence: MemoryMoveStep[];
}

export interface SRSCardState {
  id: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  nextReviewAt: number;
  lastQuality?: number;
  totalReviews: number;
}

export interface UserProgress {
  startingTier: SkillTierId;
  selectedTier: SkillTierId;
  placementCompleted: boolean;
  xp: number;
  streakDays: number;
  comboBest: number;
  soundEnabled: boolean;
  completedLessonIds: string[];
  completedSecretIds: string[];
  srsCards: Record<string, SRSCardState>;
  gamesWon: number;
  gamesPlayed: number;
}
