import type { MemoryDeckItem } from '../types/chess';

export const MEMORY_DECKS: MemoryDeckItem[] = [
  {
    id: 'mem-italian-trap',
    category: 'opening',
    levelLabel: 'Beginner · Opening Weapon',
    title: 'The Fried Liver Knight Attack',
    memoryHook:
      'Story Hook: "Center (e4), Horse out (Nf3), Bishop aims at weak f7 (Bc4), then BOTH Knights leap to fry the liver on f7!"',
    visualCue: 'Aim Bishop at f7, then send Knight to g5 to double-team f7.',
    startFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    playerColor: 'w',
    sequence: [
      {
        move: 'e4',
        explanation: 'Claim the center and open the f1-a6 diagonal.',
        reply: 'e5',
        replyNote: 'Black mirrors in the center.',
        arrows: [{ from: 'e2', to: 'e4', color: 'green' }],
      },
      {
        move: 'Nf3',
        explanation: 'Develop the Knight and attack the e5 pawn.',
        reply: 'Nc6',
        replyNote: 'Black defends e5.',
        arrows: [{ from: 'g1', to: 'f3', color: 'gold' }],
      },
      {
        move: 'Bc4',
        explanation: 'Aim the sniper Bishop straight at Black’s weakest pawn: f7!',
        reply: 'Nf6',
        replyNote: 'Black plays the Two Knights Defense.',
        arrows: [{ from: 'f1', to: 'c4', color: 'red' }],
      },
      {
        move: 'Ng5',
        explanation: 'Double-team f7! Black must defend f7 immediately with ...d5.',
        arrows: [
          { from: 'f3', to: 'g5', color: 'gold' },
          { from: 'g5', to: 'f7', color: 'red' },
        ],
      },
    ],
  },
  {
    id: 'mem-london-system',
    category: 'opening',
    levelLabel: 'All Levels · Bulletproof Setup',
    title: 'The London Pyramid (Zero Stress System)',
    memoryHook:
      'Story Hook: "Step 1: d4. Step 2: Bishop steps OUTSIDE the pyramid (Bf4) BEFORE closing the door with e3!"',
    visualCue: 'Build a rock-solid pawn triangle on c3–d4–e3 with Bf4 outside.',
    startFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    playerColor: 'w',
    sequence: [
      {
        move: 'd4',
        explanation: 'Anchor the Queen pawn in the center.',
        reply: 'd5',
        replyNote: 'Black challenges d4.',
        arrows: [{ from: 'd2', to: 'd4', color: 'green' }],
      },
      {
        move: 'Bf4',
        explanation: 'Golden London secret: bring the dark-squared Bishop out BEFORE e3 traps it!',
        reply: 'Nf6',
        replyNote: 'Black develops naturally.',
        arrows: [{ from: 'c1', to: 'f4', color: 'gold' }],
      },
      {
        move: 'e3',
        explanation: 'Lock in your central pyramid and open the f1 Bishop.',
        reply: 'e6',
        replyNote: 'Black builds a solid wall.',
        arrows: [{ from: 'e2', to: 'e3', color: 'blue' }],
      },
      {
        move: 'Nf3',
        explanation: 'Control e5 and prepare Bd3 + O-O. Easy to play against almost anything!',
        arrows: [{ from: 'g1', to: 'f3', color: 'green' }],
      },
    ],
  },
  {
    id: 'mem-scholars-defense',
    category: 'tactic',
    levelLabel: 'Beginner · Anti-Trap',
    title: 'Crush the Early Queen Attack',
    memoryHook:
      'Story Hook: "Don’t panic at Qh5! First guard e5 with Nc6, then kick the Queen with g6, then develop Nf6!"',
    visualCue: 'Defend e5 first (Nc6), THEN kick the Queen (g6) — never play g6 before guarding e5!',
    startFen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2',
    playerColor: 'b',
    sequence: [
      {
        move: 'Nc6',
        explanation: 'First defend e5! (If g6 first, Qxe5+ forks King and Rook!)',
        reply: 'Bc4',
        replyNote: 'White threatens Qxf7# Scholar’s Mate!',
        arrows: [{ from: 'b8', to: 'c6', color: 'green' }],
      },
      {
        move: 'g6',
        explanation: 'Block the f7 mate threat AND kick the greedy Queen away!',
        reply: 'Qf3',
        replyNote: 'White tries one more trick on f7.',
        arrows: [{ from: 'g7', to: 'g6', color: 'gold' }],
      },
      {
        move: 'Nf6',
        explanation: 'Block the f-file and develop a piece! Now Black leads in development.',
        arrows: [{ from: 'g8', to: 'f6', color: 'green' }],
      },
    ],
  },
  {
    id: 'mem-greek-gift',
    category: 'secret',
    levelLabel: 'Master · Attacking Blueprint',
    title: 'Greek Gift 3-Move Combo',
    memoryHook:
      'Story Hook: "Bishop gift on h7 → Knight leaps to g5+ → Queen storms h5!" (Remember: H7, G5, H5!)',
    visualCue: 'No Knight on f6? Bxh7+ → Ng5+ → Qh5!',
    startFen: 'r1bq1rk1/pppn1ppp/4p3/3p4/3P4/2NBPN2/PPP2PPP/R2Q1RK1 w - - 0 9',
    playerColor: 'w',
    sequence: [
      {
        move: 'Bxh7+',
        explanation: 'Shatter the castled King’s shield!',
        reply: 'Kxh7',
        replyNote: 'Black accepts the Bishop.',
        arrows: [{ from: 'd3', to: 'h7', color: 'red' }],
      },
      {
        move: 'Ng5+',
        explanation: 'Leap into the attack with check!',
        reply: 'Kg8',
        replyNote: 'Black retreats to g8.',
        arrows: [{ from: 'f3', to: 'g5', color: 'gold' }],
      },
      {
        move: 'Qh5',
        explanation: 'Threaten Qh7# and crush the defense!',
        arrows: [{ from: 'd1', to: 'h5', color: 'red' }],
      },
    ],
  },
  {
    id: 'mem-lucena-intro',
    category: 'endgame',
    levelLabel: 'Elite · Endgame Cheat Code',
    title: 'Opposition Pawn Escort',
    memoryHook:
      'Story Hook: "King leads, Pawn follows! Step forward to d4/f4 — push the pawn too early and you draw!"',
    visualCue: 'Keep your King ahead of your pawn on rank 4/5/6.',
    startFen: '8/8/4k3/8/4P3/4K3/8/8 w - - 0 1',
    playerColor: 'w',
    sequence: [
      {
        move: 'Kd4',
        explanation: 'Lead with the King! Never push e5 before your King marches ahead.',
        reply: 'Kd6',
        replyNote: 'Black takes distant/direct opposition.',
        arrows: [{ from: 'e3', to: 'd4', color: 'gold' }],
      },
      {
        move: 'e5+',
        explanation: 'Now advance the pawn with check, forcing Black’s King backward!',
        reply: 'Ke6',
        replyNote: 'Black steps back.',
        arrows: [{ from: 'e4', to: 'e5', color: 'green' }],
      },
      {
        move: 'Ke4',
        explanation: 'Claim the key Opposition square — your pawn will promote!',
        arrows: [{ from: 'd4', to: 'e4', color: 'gold' }],
      },
    ],
  },
];
