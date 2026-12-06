import type { LessonItem, SkillTierMeta } from '../types/chess';

export const SKILL_TIERS: SkillTierMeta[] = [
  {
    id: 'beginner',
    name: 'Pawn Spark',
    eloRange: '0 – 600',
    tagline: 'Learn the 3 Golden Rules, clean checkmates & never hang a piece.',
    icon: '♙',
    accent: 'from-emerald-500 to-teal-400',
    glow: 'shadow-emerald-500/20',
  },
  {
    id: 'explorer',
    name: 'Knight Explorer',
    eloRange: '600 – 1000',
    tagline: 'Master forks, pins, skewers, and removing defenders effortlessly.',
    icon: '♘',
    accent: 'from-sky-500 to-cyan-400',
    glow: 'shadow-sky-500/20',
  },
  {
    id: 'tactician',
    name: 'Bishop Tactician',
    eloRange: '1000 – 1400',
    tagline: 'Double checks, between-moves (Zwischenzug), and mating nets.',
    icon: '♗',
    accent: 'from-violet-500 to-purple-400',
    glow: 'shadow-violet-500/20',
  },
  {
    id: 'strategist',
    name: 'Rook Strategist',
    eloRange: '1400 – 1750',
    tagline: 'Outposts, open-file domination, and endgame cheat codes.',
    icon: '♖',
    accent: 'from-amber-500 to-orange-400',
    glow: 'shadow-amber-500/20',
  },
  {
    id: 'master',
    name: 'Queen Master',
    eloRange: '1750 – 2050',
    tagline: 'Prophylaxis, color-complex attacks, and classic GM sacrifices.',
    icon: '♕',
    accent: 'from-rose-500 to-pink-400',
    glow: 'shadow-rose-500/20',
  },
  {
    id: 'elite',
    name: 'Elite Genie',
    eloRange: '2050+ GM Mindset',
    tagline: 'Quiet paralysis moves, positional sacrifices, and Zugzwang.',
    icon: '♔',
    accent: 'from-yellow-400 via-amber-300 to-yellow-500',
    glow: 'shadow-yellow-400/25',
  },
];

export interface PlacementPuzzle {
  id: string;
  tierTarget: SkillTierMeta['id'];
  label: string;
  prompt: string;
  fen: string;
  acceptedMoves: string[];
  hint: string;
}

export const PLACEMENT_PUZZLES: PlacementPuzzle[] = [
  {
    id: 'place-1',
    tierTarget: 'explorer',
    label: 'Level Check 1 · Pattern Vision',
    prompt: 'White to move. Deliver checkmate in 1 move!',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    acceptedMoves: ['Rd8#'],
    hint: 'Look at the 8th rank — the Black King has no escape squares!',
  },
  {
    id: 'place-2',
    tierTarget: 'tactician',
    label: 'Level Check 2 · Tactical Strike',
    prompt: 'White to move. Fork the Black King and Queen!',
    fen: 'q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
    acceptedMoves: ['Nc7+'],
    hint: 'Where can your Knight attack both e8 and a8 at the same time?',
  },
  {
    id: 'place-3',
    tierTarget: 'strategist',
    label: 'Level Check 3 · Endgame Cheat Code',
    prompt: 'White to move. Keep your King ahead of your pawn and outflank the Black King!',
    fen: '8/8/4k3/8/4P3/4K3/8/8 w - - 0 1',
    acceptedMoves: ['Kd4', 'Kf4'],
    hint: 'Step your King up to d4 or f4 — never push the pawn before your King leads the way!',
  },
  {
    id: 'place-4',
    tierTarget: 'elite',
    label: 'Level Check 4 · GM Intuition',
    prompt: 'White to move. Find the classic Greek Gift sacrifice on h7!',
    fen: 'r1bq1rk1/pppn1ppp/4pn2/3p4/1b1P4/2NBPN2/PPPB1PPP/R2Q1RK1 w - - 0 8',
    acceptedMoves: ['Bxh7+'],
    hint: 'Notice Black has no defender on f6? Wait — f6 IS occupied, wait no: Bxh7+ isn’t Greek Gift if Nf6 defends h7! Let’s check: is Bxh7+ still the puzzle? Wait — let us use the clean Greek Gift FEN!',
  },
];

// Clean, verified Greek Gift FEN for placement-4 (no knight on f6!)
PLACEMENT_PUZZLES[3] = {
  id: 'place-4',
  tierTarget: 'elite',
  label: 'Level Check 4 · GM Intuition',
  prompt: 'White to move. Black castled without a Knight on f6 — unleash the Greek Gift!',
  fen: 'r1bq1rk1/pppn1ppp/4p3/3p4/3P4/2NBPN2/PPP2PPP/R2Q1RK1 w - - 0 9',
  acceptedMoves: ['Bxh7+'],
  hint: 'Sacrifice the light-squared Bishop on h7 to drag the King into the open!',
};

export const LESSONS: LessonItem[] = [
  // ==================== TIER 1: BEGINNER ====================
  {
    id: 'beg-1',
    tier: 'beginner',
    order: 1,
    title: 'The 3 Golden Opening Rules',
    subtitle: 'Control center, develop knights before bishops, castle early.',
    xp: 40,
    conceptTag: 'Opening Foundation',
    easyMethodSummary:
      'Every strong chess game starts the same easy way: put a pawn in the center, bring your Knights & Bishops out toward the middle, and tuck your King away safely.',
    genieMnemonic: 'Memory Rhyme: "Center, Knights, Bishops, Castle tight — never move the same piece twice!"',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Rule 1: Claim the center immediately with your King pawn!',
        acceptedMoves: ['e4'],
        autoReply: 'e5',
        autoReplyNote: 'Black mirrors in the center.',
        arrows: [{ from: 'e2', to: 'e4', color: 'green' }],
        hintText: 'Push the pawn on e2 two squares forward to e4.',
        successNote: 'Awesome! e4 fights for d5 and f5 and opens lines for your Bishop and Queen.',
      },
      {
        prompt: 'Rule 2: Develop your Kingside Knight toward the center and attack e5!',
        acceptedMoves: ['Nf3'],
        autoReply: 'Nc6',
        autoReplyNote: 'Black defends e5 with their Knight.',
        arrows: [{ from: 'g1', to: 'f3', color: 'gold' }],
        hintText: 'Move your Knight from g1 to f3.',
        successNote: 'Textbook! Knights love f3/c3 — they guard the center and clear the way to castle.',
      },
      {
        prompt: 'Rule 3: Aim your Bishop at Black’s weakest square (f7) and prepare to castle!',
        acceptedMoves: ['Bc4'],
        arrows: [
          { from: 'f1', to: 'c4', color: 'green' },
          { from: 'c4', to: 'f7', color: 'red' },
        ],
        hintText: 'Bring your Bishop from f1 to c4.',
        successNote: 'You just built the Italian Opening — ready to castle next move!',
      },
    ],
  },
  {
    id: 'beg-2',
    tier: 'beginner',
    order: 2,
    title: 'Back-Rank Checkmate',
    subtitle: 'Punish a King trapped behind its own pawns.',
    xp: 45,
    conceptTag: 'Checkmate Pattern',
    easyMethodSummary:
      'When a castled King has 3 unmoved pawns in front of it, those pawns act like prison bars. Slide a Rook or Queen to the 8th rank for instant checkmate!',
    genieMnemonic: 'Mental Picture: "Three pawns = locked door. Slide the Rook to slam the corridor!"',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Black forgot to make a breathing square ("luft"). Deliver checkmate in 1!',
        acceptedMoves: ['Rd8#'],
        arrows: [{ from: 'd1', to: 'd8', color: 'red' }],
        highlightSquares: ['f7', 'g7', 'h7'],
        hintText: 'Move your Rook all the way to the 8th rank.',
        successNote: 'Checkmate! Bonus secret: Always push h3 or h6 later in your own games so this never happens to you!',
      },
    ],
  },
  {
    id: 'beg-3',
    tier: 'beginner',
    order: 3,
    title: 'The Royal Knight Fork',
    subtitle: 'Attack two high-value targets at the exact same time.',
    xp: 50,
    conceptTag: 'Fork Magic',
    easyMethodSummary:
      'Knights are tricksters because no piece can block a Knight check! Look for a square that hits the King AND the Queen at once.',
    genieMnemonic: 'Genie Shortcut: "Knights always jump to the OPPOSITE color square — look for two targets on the same color!"',
    fen: 'q3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Find the Knight fork that attacks both the Black King and Queen!',
        acceptedMoves: ['Nc7+'],
        autoReply: 'Kd7',
        autoReplyNote: 'The King must flee the check, leaving the Queen behind.',
        arrows: [
          { from: 'b5', to: 'c7', color: 'gold' },
          { from: 'c7', to: 'e8', color: 'red' },
          { from: 'c7', to: 'a8', color: 'red' },
        ],
        hintText: 'Jump your Knight to c7 to check e8 and hit a8.',
        successNote: 'Double attack! Now finish the job.',
      },
      {
        prompt: 'Capture the undefended Queen!',
        acceptedMoves: ['Nxa8'],
        hintText: 'Take the Queen on a8 with your Knight.',
        successNote: 'Clean +9 material swing! Always scan for Knight forks whenever enemy pieces sit close together.',
      },
    ],
  },
  {
    id: 'beg-4',
    tier: 'beginner',
    order: 4,
    title: 'The Two-Rook Ladder Mate',
    subtitle: 'Finish winning endgames fast without ever stalemating.',
    xp: 45,
    conceptTag: 'Endgame Technique',
    easyMethodSummary:
      'With two Rooks, one Rook builds a fence cutting off the King, and the other Rook delivers check on the edge.',
    genieMnemonic: 'Easy Rule: "Fence on the 7th, Hammer on the 8th!"',
    fen: '4k3/R7/8/8/8/8/8/6KR w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Your Rook on a7 already traps the King on the 8th rank. Deliver Ladder Mate!',
        acceptedMoves: ['Rh8#'],
        arrows: [
          { from: 'a7', to: 'h7', color: 'blue' },
          { from: 'h1', to: 'h8', color: 'red' },
        ],
        hintText: 'Send your h1 Rook all the way up to h8.',
        successNote: 'Instant Ladder Mate! Zero chance of stalemate when you check step-by-step.',
      },
    ],
  },

  // ==================== TIER 2: EXPLORER ====================
  {
    id: 'exp-1',
    tier: 'explorer',
    order: 1,
    title: 'The Absolute Pin',
    subtitle: 'Freeze an enemy piece to its King and win it.',
    xp: 60,
    conceptTag: 'Pin Tactic',
    easyMethodSummary:
      'A piece is "pinned" when moving it would expose its own King to check (which is illegal!). Attack a pinned piece with a lower-value piece or pawn.',
    genieMnemonic: 'Pin Mantra: "Line them up like beads on a string — Queen in front, King behind!"',
    fen: '4k3/8/2q5/8/P1B5/8/8/4K3 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Pin the Black Queen to the Black King using your protected square on b5!',
        acceptedMoves: ['Bb5'],
        autoReply: 'Qxb5',
        autoReplyNote: 'Black has no choice — the Queen is pinned to e8.',
        arrows: [
          { from: 'c4', to: 'b5', color: 'gold' },
          { from: 'a4', to: 'b5', color: 'green' },
        ],
        hintText: 'Move your Bishop to b5, where your a4 pawn protects it.',
        successNote: 'The Queen cannot run away because e8 is right behind her!',
      },
      {
        prompt: 'Recapture the Queen with your pawn!',
        acceptedMoves: ['axb5'],
        hintText: 'Capture on b5 with the a4 pawn.',
        successNote: 'You traded a Bishop + Pawn (4) for a full Queen (9)!',
      },
    ],
  },
  {
    id: 'exp-2',
    tier: 'explorer',
    order: 2,
    title: 'The Skewer (X-Ray Strike)',
    subtitle: 'Check the King first, scoop up the Queen behind.',
    xp: 65,
    conceptTag: 'Skewer',
    easyMethodSummary:
      'A skewer is the reverse of a pin: you attack the MOST valuable piece (usually the King) first, forcing it to step aside and abandon the treasure behind it.',
    genieMnemonic: 'Visual Trick: "King moves out of the rain, Queen gets soaked!"',
    fen: '8/q7/8/2k5/8/8/8/4B1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Line up Black’s King on c5 and Queen on a7 with one Bishop check!',
        acceptedMoves: ['Bf2+'],
        autoReply: 'Kb5',
        autoReplyNote: 'The King must escape check, leaving the Queen stranded.',
        arrows: [{ from: 'e1', to: 'f2', color: 'gold' }],
        hintText: 'Look at the f2–a7 diagonal! Move your Bishop to f2.',
        successNote: 'Laser-beam skewer!',
      },
      {
        prompt: 'Claim the free Queen!',
        acceptedMoves: ['Bxa7'],
        hintText: 'Capture the Queen on a7.',
        successNote: 'Effortless! Always check diagonals when a King and Queen share the same color square.',
      },
    ],
  },
  {
    id: 'exp-3',
    tier: 'explorer',
    order: 3,
    title: 'Discovered Check Ambush',
    subtitle: 'Move one piece with check while unveiling a sniper behind it.',
    xp: 70,
    conceptTag: 'Discovered Attack',
    easyMethodSummary:
      'When two of your pieces stand on the same file or diagonal, moving the front piece WITH CHECK gives you two moves in a row — your opponent cannot save the piece behind!',
    genieMnemonic: 'Genie Secret: "Move the front piece WITH A CHECK = free capture next move!"',
    fen: '3q3k/5ppp/8/8/3B4/8/3R4/6K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Unveil your d2 Rook on the Black Queen by moving the Bishop WITH CHECK!',
        acceptedMoves: ['Bxg7+'],
        autoReply: 'Kxg7',
        autoReplyNote: 'Black must deal with the check and cannot rescue the Queen.',
        arrows: [
          { from: 'd4', to: 'g7', color: 'gold' },
          { from: 'd2', to: 'd8', color: 'red' },
        ],
        hintText: 'Capture on g7 with your Bishop to force check!',
        successNote: 'Because Bxg7+ was check, Black had zero time to save the Queen!',
      },
      {
        prompt: 'Now scoop up the Black Queen on d8!',
        acceptedMoves: ['Rxd8'],
        hintText: 'Take the Queen with your Rook.',
        successNote: 'Discovered checks are one of the deadliest weapons in chess!',
      },
    ],
  },
  {
    id: 'exp-4',
    tier: 'explorer',
    order: 4,
    title: 'Removing the Defender',
    subtitle: 'Destroy the bodyguard, then steal what it protected.',
    xp: 75,
    conceptTag: 'Overloading & Deflection',
    easyMethodSummary:
      'Before giving up on an attack, ask: "Who is defending that target?" If you can capture or kick away the defender, the whole position collapses!',
    genieMnemonic: 'Bodyguard Rule: "Fire the bodyguard first — then walk straight into the vault!"',
    fen: '3qr1k1/5ppp/5n2/6B1/8/8/4RPPP/4R1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Black’s Knight on f6 is the only bodyguard keeping e8 safe (and defending d7). Eliminate it!',
        acceptedMoves: ['Bxf6'],
        autoReply: 'gxf6',
        autoReplyNote: 'Black recaptures with the pawn, leaving e8 undefended.',
        arrows: [{ from: 'g5', to: 'f6', color: 'gold' }],
        hintText: 'Capture the Knight on f6 with your Bishop.',
        successNote: 'Bodyguard eliminated!',
      },
      {
        prompt: 'Crash through on e8!',
        acceptedMoves: ['Rxe8+'],
        autoReply: 'Qxe8',
        autoReplyNote: 'The Queen is forced to recapture.',
        hintText: 'Capture the Rook on e8 with check.',
        successNote: 'One more move to win the Queen!',
      },
      {
        prompt: 'Take the Queen on e8!',
        acceptedMoves: ['Rxe8+'],
        hintText: 'Recapture on e8 with your second Rook.',
        successNote: 'You won a full Queen + Rook combo by removing one Knight!',
      },
    ],
  },

  // ==================== TIER 3: TACTICIAN ====================
  {
    id: 'tac-1',
    tier: 'tactician',
    order: 1,
    title: 'Zwischenzug (The In-Between Move)',
    subtitle: 'Do not recapture automatically — insert a deadly check first!',
    xp: 85,
    conceptTag: 'Zwischenzug',
    easyMethodSummary:
      'Beginners recapture automatically and fall into traps. Tacticians pause for 2 seconds and ask: "Do I have a stronger check BEFORE recapturing?"',
    genieMnemonic: 'Genie Pause: "Never recapture on autopilot — throw in a sneaky check first!"',
    fen: '2rq2k1/5ppp/8/8/8/3Q4/5PPP/2rRR1K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Black just captured on c1! If you lazily take Rxc1, Black steals your Queen with Qxd3. Play the winning Zwischenzug check first!',
        acceptedMoves: ['Qxd8+'],
        autoReply: 'Rxd8',
        autoReplyNote: 'Black is forced to recapture with the c8 Rook.',
        arrows: [{ from: 'd3', to: 'd8', color: 'gold' }],
        hintText: 'Check the Black King by capturing the Queen on d8 FIRST!',
        successNote: 'Brilliant! Because Qxd8+ was check, Black had zero time to take your Queen.',
      },
      {
        prompt: 'Now safely recapture the Rook on c1!',
        acceptedMoves: ['Rxc1'],
        arrows: [{ from: 'd1', to: 'c1', color: 'green' }],
        hintText: 'Capture the Rook on c1 with your d1 Rook.',
        successNote: 'You come out a full Rook ahead! That 2-second pause is pure magic.',
      },
    ],
  },
  {
    id: 'tac-2',
    tier: 'tactician',
    order: 2,
    title: 'Philidor’s Smothered Mate',
    subtitle: 'Trap the King with its own pieces and mate with a lone Knight.',
    xp: 95,
    conceptTag: 'Smothered Mate',
    easyMethodSummary:
      'One of the prettiest checkmates in chess: dance your Knight with check, force a Double Check, sacrifice your Queen on g8 so their Rook traps their King, then deliver Knight mate!',
    genieMnemonic: '4-Step Dance: "Knight check → Double check → Queen sac on g8 → Knight f7#!"',
    fen: '4r2k/6pp/8/6N1/8/1Q6/8/6K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Step 1: Jump your Knight to f7 with check!',
        acceptedMoves: ['Nf7+'],
        autoReply: 'Kg8',
        autoReplyNote: 'The King is forced onto the Queen’s diagonal.',
        arrows: [{ from: 'g5', to: 'f7', color: 'gold' }],
        hintText: 'Play Nf7+ to begin the smothered mate dance.',
        successNote: 'Now unleash the Double Check!',
      },
      {
        prompt: 'Step 2: Play Double Check so Black CANNOT capture your Knight!',
        acceptedMoves: ['Nh6+'],
        autoReply: 'Kh8',
        autoReplyNote: 'Because both Queen and Knight give check, only the King can move.',
        arrows: [
          { from: 'f7', to: 'h6', color: 'gold' },
          { from: 'b3', to: 'g8', color: 'blue' },
        ],
        hintText: 'Move your Knight from f7 to h6 for Double Check!',
        successNote: 'Double Check forces Kh8. Time for the Queen sacrifice!',
      },
      {
        prompt: 'Step 3: Sacrifice your Queen on g8 — the Rook must block the King’s escape!',
        acceptedMoves: ['Qg8+'],
        autoReply: 'Rxg8',
        autoReplyNote: 'The Rook is forced to seal its own King inside a cage.',
        arrows: [{ from: 'b3', to: 'g8', color: 'red' }],
        hintText: 'Play Qg8+! Protected by your h6 Knight.',
        successNote: 'And now deliver the immortal finish!',
      },
      {
        prompt: 'Step 4: Deliver Smothered Checkmate!',
        acceptedMoves: ['Nf7#'],
        arrows: [{ from: 'h6', to: 'f7', color: 'red' }],
        hintText: 'Jump your Knight back to f7 for checkmate!',
        successNote: 'Pure art! Once you memorize this 4-step pattern, you will spot it in real games forever.',
      },
    ],
  },
  {
    id: 'tac-3',
    tier: 'tactician',
    order: 3,
    title: 'Double Check Terror (Réti’s Immortal)',
    subtitle: 'Two pieces check the King at once — only the King can move!',
    xp: 90,
    conceptTag: 'Double Check',
    easyMethodSummary:
      'When TWO pieces attack the King simultaneously, capturing or blocking one is illegal — the King MUST move. That lets you sacrifice your Queen freely!',
    genieMnemonic: 'Unstoppable Law: "Double check = zero blocks, zero captures — the King MUST run!"',
    fen: '3qk3/1p3ppp/p1p5/8/8/3Q4/3B4/3R2K1 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Sacrifice your Queen on d8 to drag the King onto the d-file (d2 Bishop blocks d1 Rook so d8 is undefended)!',
        acceptedMoves: ['Qxd8+'],
        autoReply: 'Kxd8',
        autoReplyNote: 'Forced! Black’s King steps straight onto the d-file.',
        arrows: [{ from: 'd3', to: 'd8', color: 'red' }],
        hintText: 'Capture the Black Queen on d8 with check.',
        successNote: 'Now unveil the Double Check!',
      },
      {
        prompt: 'Move your Bishop with check AND unleash your d1 Rook at the same time!',
        acceptedMoves: ['Bg5+'],
        autoReply: 'Ke8',
        autoReplyNote: 'Black cannot block or capture either piece — the King must retreat.',
        arrows: [
          { from: 'd2', to: 'g5', color: 'gold' },
          { from: 'd1', to: 'd8', color: 'red' },
        ],
        hintText: 'Slide your d2 Bishop to g5 for Double Check.',
        successNote: 'One move left to finish the masterpiece!',
      },
      {
        prompt: 'Deliver checkmate on d8!',
        acceptedMoves: ['Rd8#'],
        arrows: [{ from: 'd1', to: 'd8', color: 'red' }],
        hintText: 'Send your Rook to d8, protected by your g5 Bishop!',
        successNote: 'Checkmate! Double check turns impossible sacrifices into forced wins.',
      },
    ],
  },

  // ==================== TIER 4: STRATEGIST ====================
  {
    id: 'str-1',
    tier: 'strategist',
    order: 1,
    title: 'The Eternal Knight Outpost',
    subtitle: 'Plant a Knight on a square no enemy pawn can ever kick away.',
    xp: 100,
    conceptTag: 'Positional Secret',
    easyMethodSummary:
      'An Outpost is a square on the 5th or 6th rank (usually d5/e5 or d6) where NO enemy pawn can ever attack your Knight. A Knight on d5 is often worth as much as a Rook!',
    genieMnemonic: 'Karpov Rule: "Ask: Can an enemy pawn ever chase my Knight off this square? If NO — park it there forever!"',
    fen: 'r2q1rk1/pp2bppp/2p1pn2/3p4/3P4/2N1PN2/PP2BPPP/R2Q1RK1 w - - 0 10',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Black pushed c6 and e6, creating a permanent hole in front of d5. Plant your Knight on the powerhouse e5 outpost!',
        acceptedMoves: ['Ne5'],
        arrows: [{ from: 'f3', to: 'e5', color: 'green' }],
        highlightSquares: ['e5'],
        hintText: 'Plant your f3 Knight on e5 to dominate the board.',
        successNote: 'From e5, your Knight radiates pressure everywhere — and kicking it with f6 weakens Black’s King!',
      },
    ],
  },
  {
    id: 'str-2',
    tier: 'strategist',
    order: 2,
    title: 'Endgame Cheat Code: The Opposition',
    subtitle: 'Win King & Pawn endgames instantly using the magic square trick.',
    xp: 110,
    conceptTag: 'Endgame Cheat Code',
    easyMethodSummary:
      'In King & Pawn endgames, get YOUR King IN FRONT of your pawn and face the enemy King directly with 1 square between you ("Opposition"). Whoever has to move loses ground!',
    genieMnemonic: 'Genie Cheat Code: "King in front of pawn + 1 square face-off = whoever doesn’t move next WINS!"',
    fen: '8/8/4k3/8/4P3/4K3/8/8 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Do NOT push e5 yet (that draws!). Step your King forward beside/ahead of the pawn to seize the Opposition!',
        acceptedMoves: ['Kd4', 'Kf4'],
        arrows: [{ from: 'e3', to: 'd4', color: 'gold' }],
        hintText: 'Move your King up to d4 or f4 (keep the pawn behind you!).',
        successNote: 'Brilliant! By keeping your King ahead of the pawn, you force Black’s King to give way.',
      },
    ],
  },

  // ==================== TIER 5: MASTER ====================
  {
    id: 'mas-1',
    tier: 'master',
    order: 1,
    title: 'The Greek Gift Sacrifice',
    subtitle: 'Smash open a castled King when the f6 defender is missing.',
    xp: 130,
    conceptTag: 'Attacking Pattern',
    easyMethodSummary:
      'Whenever your opponent castles Kingside and does NOT have a Knight on f6 (or Bishop on f5/e7 covering h7), check the 3-piece formula: Bishop on d3 + Knight on f3 + Queen on d1 = Bxh7+!',
    genieMnemonic: '3-Piece Checklist: "No Knight on f6? Bishop on d3 + Knight g5 + Queen h5 = CHECKMATE!"',
    fen: 'r1bq1rk1/pppn1ppp/4p3/3p4/3P4/2NBPN2/PPP2PPP/R2Q1RK1 w - - 0 9',
    playerColor: 'w',
    steps: [
      {
        prompt: 'All 3 pieces are aimed at h7 and Black has no Knight on f6. Unleash the Greek Gift!',
        acceptedMoves: ['Bxh7+'],
        autoReply: 'Kxh7',
        autoReplyNote: 'Black accepts the Bishop, stepping into the fire.',
        arrows: [{ from: 'd3', to: 'h7', color: 'red' }],
        hintText: 'Sacrifice your Bishop on h7 with check!',
        successNote: 'Now follow the exact memorized follow-up!',
      },
      {
        prompt: 'Step 2 of the Greek Gift: Jump your Knight to g5 with check!',
        acceptedMoves: ['Ng5+'],
        autoReply: 'Kg8',
        autoReplyNote: 'If Kg6, Qg4 or h4 crushes immediately. Black retreats to g8.',
        arrows: [{ from: 'f3', to: 'g5', color: 'gold' }],
        hintText: 'Play Ng5+ to bring the Knight into the attack with tempo.',
        successNote: 'Now bring in the Queen!',
      },
      {
        prompt: 'Step 3: Swing the Queen to h5, threatening Qh7#! (Black is busted!)',
        acceptedMoves: ['Qh5'],
        arrows: [
          { from: 'd1', to: 'h5', color: 'red' },
          { from: 'h5', to: 'h7', color: 'red' },
        ],
        hintText: 'Move your Queen to h5!',
        successNote: 'Unstoppable attack! You just mastered one of chess’s deadliest GM attacks.',
      },
    ],
  },

  // ==================== TIER 6: ELITE ====================
  {
    id: 'eli-1',
    tier: 'elite',
    order: 1,
    title: 'Prophylaxis: Stop Their Idea First',
    subtitle: 'The secret behind World Champions like Petrosian, Karpov & Carlsen.',
    xp: 150,
    conceptTag: 'Elite Mindset',
    easyMethodSummary:
      'Most players only ask: "What do I want to do?" Elite GMs first ask: "What is my opponent’s BEST idea next move — and how can one quiet move ruin it completely?"',
    genieMnemonic: 'Carlsen Secret: "Before you attack, ask: What is my opponent dreaming of? Kill their dream first!"',
    fen: 'r2q1rk1/1p1nbppp/p2pb3/4p3/4P3/1NN1B3/PPPQ1PPP/2KR1B1R w - - 0 11',
    playerColor: 'w',
    steps: [
      {
        prompt: 'In the Sicilian Najdorf/Scheveningen, Black dreams of breaking with ...b5 or ...Ng4 to trade your dark-squared Bishop. Play the quiet GM prophylaxis move that stops ...Ng4 forever!',
        acceptedMoves: ['f3'],
        arrows: [
          { from: 'f2', to: 'f3', color: 'green' },
          { from: 'f6', to: 'g4', color: 'red' },
        ],
        hintText: 'Shield the g4 square and overprotect e4 with a quiet pawn move.',
        successNote: 'Elite restraint! f3 takes away g4 from Black’s Knight and Bishop while preparing a massive g4-h4 pawn storm.',
      },
    ],
  },
  {
    id: 'eli-2',
    tier: 'elite',
    order: 2,
    title: 'Zugzwang — Winning by Doing Almost Nothing',
    subtitle: 'Force your opponent into a position where EVERY legal move loses.',
    xp: 160,
    conceptTag: 'GM Endgame Mastery',
    easyMethodSummary:
      'In tight endgames, don’t rush! Find the quiet waiting move ("triangulation" or tempo move) that hands the turn to your opponent when every move they make destroys their defense.',
    genieMnemonic: 'Genie Paradox: "When their pieces are tied to defense, pass the turn like a hot potato!"',
    fen: '8/8/p1k5/P7/1K6/8/8/8 w - - 0 1',
    playerColor: 'w',
    steps: [
      {
        prompt: 'Outflank the enemy King and seize the Opposition on the kingside/queenside border to win the a6 pawn!',
        acceptedMoves: ['Kc4'],
        autoReply: 'Kd6',
        autoReplyNote: 'Black tries to hold, but White breaks through.',
        arrows: [{ from: 'b4', to: 'c4', color: 'gold' }],
        hintText: 'Step to c4 to outflank Black’s King and invade d5.',
        successNote: 'Classic outflanking! Next move Kd4 or Kb4-a4 breaks the blockade.',
      },
    ],
  },
];
