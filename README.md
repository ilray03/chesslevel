# ChessLevel — From Any Level to Elite Chess Mastery

Live demo (GitHub Pages): **https://ilray03.github.io/chesslevel/**

**ChessLevel** is an interactive, gamified chess training web app built to take players from **any starting level** (Complete Beginner to Advanced) toward an **Elite Grandmaster mindset** using easy mental frameworks, Secret/Genie shortcuts, and effortless spaced-repetition memorization.

## Core Modes

1. **Start at Any Level (60-Second Level Finder + Open Tier Selector)**
   - Take a 4-puzzle placement check or jump directly into any of the 6 tiers: *Pawn Spark (0–600)*, *Knight Explorer (600–1000)*, *Bishop Tactician (1000–1400)*, *Rook Strategist (1400–1750)*, *Queen Master (1750–2050)*, and *Elite Genie (2050+ GM Mindset)*.
2. **Skill Path (Easy & Fun Campaign)**
   - Bite-sized interactive board challenges with plain-English "Easy Method" summaries, "Genie Memorizer" cues, guided arrows, hints, XP, and combo multipliers.
3. **Secret & Genie GM Vault**
   - Master the real shortcuts GMs use: *CCT 5-Second Scanner*, *Russian Blunder Check (LPDO)*, *The Worst-Placed Piece Rule*, *The Rule of the Square*, *Prophylaxis*, and *Kotov's Candidate-Move Filter* — each with a visual blueprint and live "Prove You Got It" board drill.
4. **Memory Lock (Easy Spaced Repetition)**
   - Memorize openings, anti-traps, combinations, and endgame cheat codes effortlessly using **Story Hooks + Guided Arrows → Blind Memory Recall** backed by an SM-2 spaced-repetition scheduler.
5. **Smart Sparring Arena + Live GM Coach Radar**
   - Play against an adjustable-strength minimax + alpha-beta chess engine (*Rookie* to *Elite*) with an optional live **GM Coach Radar** that flags loose pieces and suggests CCT candidate moves.

## Tech Stack

- **React 18 + TypeScript + Vite + Tailwind CSS v4**
- **chess.js** for full legal move validation, FEN/SAN parsing, and game rules
- **Web Audio API** synthesized board & feedback sound effects (offline-ready)

## Scripts

```bash
npm install
npm run verify:curriculum   # Validates all FENs, moves, and puzzles against chess.js
npm run dev                 # Start local development server
npm run build               # Typecheck and production build
```
