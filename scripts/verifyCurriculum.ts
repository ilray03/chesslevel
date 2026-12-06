import { Chess } from 'chess.js';
import { LESSONS, PLACEMENT_PUZZLES } from '../src/data/curriculum';
import { MEMORY_DECKS } from '../src/data/memoryDecks';
import { SECRET_METHODS } from '../src/data/secrets';
import { pickBotMove, getCoachInsight } from '../src/utils/chessEngine';

let errors = 0;

function assert(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg);
    errors++;
  }
}

function safeChess(fen: string, label: string): Chess | null {
  try {
    return new Chess(fen);
  } catch (e) {
    console.error('FAIL FEN:', label, (e as Error).message);
    errors++;
    return null;
  }
}

function tryMove(chess: Chess, mv: string): boolean {
  try {
    return Boolean(chess.move(mv));
  } catch {
    return false;
  }
}

console.log('1. Verifying Placement Puzzles...');
for (const p of PLACEMENT_PUZZLES) {
  const c = safeChess(p.fen, `Placement ${p.id}`);
  if (!c) continue;
  for (const mv of p.acceptedMoves) {
    const clone = new Chess(c.fen());
    assert(tryMove(clone, mv), `Placement ${p.id} invalid acceptedMove: ${mv}`);
  }
}

console.log('2. Verifying Campaign Lessons...');
for (const lesson of LESSONS) {
  const chess = safeChess(lesson.fen, `Lesson ${lesson.id}`);
  if (!chess) continue;
  for (let i = 0; i < lesson.steps.length; i++) {
    const step = lesson.steps[i];
    assert(step.acceptedMoves.length > 0, `Lesson ${lesson.id} step ${i} has no acceptedMoves`);
    const primaryMove = step.acceptedMoves[0];
    for (const alt of step.acceptedMoves) {
      const altClone = new Chess(chess.fen());
      assert(tryMove(altClone, alt), `Lesson ${lesson.id} step ${i} invalid alt "${alt}" on ${chess.fen()}`);
    }
    const played = tryMove(chess, primaryMove);
    assert(played, `Lesson ${lesson.id} step ${i} invalid move "${primaryMove}" on FEN ${chess.fen()}`);

    if (step.autoReply && i + 1 < lesson.steps.length) {
      assert(tryMove(chess, step.autoReply), `Lesson ${lesson.id} step ${i} invalid autoReply "${step.autoReply}"`);
    }
  }
}

console.log('3. Verifying Secret & Genie Methods...');
for (const sec of SECRET_METHODS) {
  safeChess(sec.demoFen, `Secret demo ${sec.id}`);
  const chess = safeChess(sec.practiceFen, `Secret practice ${sec.id}`);
  if (!chess) continue;
  for (let i = 0; i < sec.practiceSteps.length; i++) {
    const step = sec.practiceSteps[i];
    const primary = step.acceptedMoves[0];
    for (const alt of step.acceptedMoves) {
      const altClone = new Chess(chess.fen());
      assert(tryMove(altClone, alt), `Secret ${sec.id} step ${i} invalid alt "${alt}"`);
    }
    assert(tryMove(chess, primary), `Secret ${sec.id} step ${i} invalid move "${primary}"`);
    if (step.autoReply && i + 1 < sec.practiceSteps.length) {
      assert(tryMove(chess, step.autoReply), `Secret ${sec.id} step ${i} invalid autoReply "${step.autoReply}"`);
    }
  }
}

console.log('4. Verifying Memory Lock Decks...');
for (const deck of MEMORY_DECKS) {
  const chess = safeChess(deck.startFen, `Memory ${deck.id}`);
  if (!chess) continue;
  for (let i = 0; i < deck.sequence.length; i++) {
    const step = deck.sequence[i];
    assert(tryMove(chess, step.move), `Memory ${deck.id} step ${i} invalid move "${step.move}"`);
    if (step.reply && i + 1 < deck.sequence.length) {
      assert(tryMove(chess, step.reply), `Memory ${deck.id} step ${i} invalid reply "${step.reply}"`);
    }
  }
}

console.log('5. Verifying Bot Engine & Coach Radar...');
const startFen = new Chess().fen();
const botMove = pickBotMove(startFen, 'club');
assert(Boolean(botMove), 'Bot failed to pick opening move');
const coach = getCoachInsight(startFen);
assert(coach.arrows.length > 0, 'Coach Radar failed to produce insight arrow');

if (errors > 0) {
  console.error(`\nVerification FAILED with ${errors} error(s).`);
  process.exit(1);
} else {
  console.log(
    `\nALL CHECKS PASSED! Verified ${PLACEMENT_PUZZLES.length} placement puzzles, ${LESSONS.length} lessons, ${SECRET_METHODS.length} GM secret modules, and ${MEMORY_DECKS.length} memory decks.`
  );
}
