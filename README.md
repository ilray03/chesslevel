<div align="center">

# ♔ ChessLevel

### From **0 Skills** to **Elite Grandmaster Mindset** — Guided, Visual & Effortless

[![Live Demo](https://img.shields.io/badge/Play%20Online-GitHub%20Pages-22c55e?style=for-the-badge&logo=github)](https://ilray03.github.io/chesslevel/)
[![Deploy Status](https://github.com/ilray03/chesslevel/actions/workflows/deploy.yml/badge.svg)](https://github.com/ilray03/chesslevel/actions/workflows/deploy.yml)
[![React](https://img.shields.io/badge/React-18-38bdf8?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3b82f6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-a855f7?style=flat-square&logo=vite)](https://vitejs.dev/)

[**▶ Try ChessLevel Live Now**](https://ilray03.github.io/chesslevel/)

</div>

---

## ✨ Why ChessLevel?

Most chess apps throw walls of text or tricky notation at beginners. **ChessLevel** is built so **someone with zero experience** can start immediately without ever getting stuck — while also teaching the **real mental shortcuts ("Secrets & Genie Methods")** used by Grandmasters.

- 🌱 **Built for 0 Skills (Never Blocked):** Level 0 (*First Steps*) teaches every piece interactively with glowing green arrows, drag-and-drop or click-to-move, **Auto-Rescue Guides** after 2 misses, and a **Show Move** button if you ever feel stuck.
- 🎯 **Start at Any Level:** Brand-new players jump straight into *Level 0*, while experienced players can take a **60-Second Level Check** or pick any of the **7 Tiers** (*0 · First Steps* → *6 · Elite Genie*).
- 🧙 **Secret & Genie GM Vault:** Learn the fast shortcuts elite players actually rely on (*CCT 5-Second Scanner*, *Loose Pieces Drop Off*, *Worst-Placed Piece*, *Rule of the Square*, *Kill Their Dream First*, *Two-Candidate Pause*).
- 🧠 **Memory Lock (Easy Memorization):** Vivid 1-line Story Hooks + Guided Arrows → Blind Memory Test powered by an **SM-2 spaced-repetition scheduler**.
- ⚔️ **Smart Sparring + Live GM Coach Radar:** Play against 4 bot strengths (*~500* to *~2000+*) with a live **Coach Radar** that warns you about undefended pieces and highlights CCT tactics.

---

## 📸 Screenshots

### 1. Zero-Skill Welcome & Level Selector
> Start with **0 Skills** using glowing board guides, or take the 60-second level check.

![Onboarding Screen](docs/screenshots/01-onboarding.png)

### 2. Level 0 · First Steps (Never Stuck!)
> Short 1-line rules, quick memory cues, glowing guide arrows, and **Show Move** rescue controls.

![First Steps Guided Board](docs/screenshots/02-first-steps.png)

### 3. Secret & Genie GM Vault
> Visual blueprints + live interactive challenges for Grandmaster mental shortcuts.

![Secret & Genie GM Vault](docs/screenshots/03-secret-vault.png)

### 4. Memory Lock (Effortless Spaced Repetition)
> Lock openings, anti-traps, and GM combos into memory with story hooks and blind recall.

![Memory Lock Trainer](docs/screenshots/04-memory-lock.png)

### 5. Smart Sparring Arena + Live Coach Radar
> Play against the built-in minimax + alpha-beta bot with live tactical & blunder radar.

![Smart Sparring Arena](docs/screenshots/05-sparring-radar.png)

---

## 🗺️ Learning Tiers

| Tier | Name | Rating Range | Focus |
| :--- | :--- | :--- | :--- |
| 🌱 **0** | **First Steps** | `0 Skills` | Rook, Bishop, Knight, Queen, Pawn Promotion & First Checkmate (auto-guided) |
| ♙ **1** | **Pawn Spark** | `0 – 600` | 3 Golden Opening Rules, Back-Rank Mate, Knight Fork, Ladder Mate |
| ♘ **2** | **Knight Explorer** | `600 – 1000` | Absolute Pin, Skewer, Discovered Check, Removing the Defender |
| ♗ **3** | **Bishop Tactician** | `1000 – 1400` | Zwischenzug (Between-Move), Smothered Mate, Double Check |
| ♖ **4** | **Rook Strategist** | `1400 – 1750` | Eternal Knight Outpost, King & Pawn Opposition |
| ♕ **5** | **Queen Master** | `1750 – 2050` | The Greek Gift Sacrifice (`Bxh7+ → Ng5+ → Qh5`) |
| ♔ **6** | **Elite Genie** | `2050+ GM` | Prophylaxis (Carlsen Secret) & Endgame Outflanking / Zugzwang |

---

## 🛠️ Tech Stack & Project Structure

- **UI:** React 18, TypeScript, Tailwind CSS v4, Lucide Icons
- **Chess Logic:** `chess.js` for 100% legal move validation, FEN/SAN parsing & checkmate detection
- **Engine & Coach:** Custom Minimax + Alpha-Beta + Quiescence search + Piece-Square Tables + Live Coach Radar (`src/utils/chessEngine.ts`)
- **Spaced Repetition:** SM-2 memory scheduler (`src/utils/spacedRepetition.ts`) + `localStorage` persistence
- **Audio:** Offline Web Audio API sound synthesizer (`src/utils/sound.ts`)

```text
chesslevel/
├── .github/workflows/deploy.yml   # Automated GitHub Pages CI/CD
├── docs/screenshots/              # Live app screenshots
├── scripts/verifyCurriculum.ts    # Validates all FENs, moves & puzzles via chess.js
└── src/
    ├── components/                # Board, Pieces, Placement, SkillPath, Vault, Memory, Sparring
    ├── data/                      # Curriculum, GM Secrets, Memory Decks
    ├── types/                     # TypeScript interfaces
    └── utils/                     # Chess AI engine, SM-2 SRS, WebAudio FX, localStorage
```

---

## 🚀 Run Locally

```bash
git clone https://github.com/ilray03/chesslevel.git
cd chesslevel
npm install
npm run verify:curriculum   # Validates all 22 lessons, 6 GM secrets, 5 memory decks & 4 placement checks
npm run dev                 # Starts Vite dev server
```

### Build for Production

```bash
npm run build
npm run preview
```
