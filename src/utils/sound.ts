// Lightweight Web Audio synthesizer for crisp, tactile chess & gamification sounds
// Zero external audio assets needed; works offline immediately.

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) {
      audioCtx = new Ctx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.14,
  delay = 0,
  endFreq?: number
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const soundFX = {
  move(enabled: boolean) {
    if (!enabled) return;
    playTone(210, 0.075, 'triangle', 0.16, 0, 120);
  },
  capture(enabled: boolean) {
    if (!enabled) return;
    playTone(310, 0.09, 'sawtooth', 0.12, 0, 95);
    playTone(150, 0.08, 'triangle', 0.14, 0.02, 70);
  },
  check(enabled: boolean) {
    if (!enabled) return;
    playTone(540, 0.12, 'triangle', 0.15, 0, 440);
  },
  error(enabled: boolean) {
    if (!enabled) return;
    playTone(190, 0.14, 'sawtooth', 0.09, 0, 130);
    playTone(150, 0.16, 'sawtooth', 0.08, 0.09, 110);
  },
  success(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.12, 'triangle', 0.13, 0);
    playTone(659.25, 0.14, 'triangle', 0.14, 0.07);
    playTone(783.99, 0.22, 'sine', 0.16, 0.14);
  },
  levelUp(enabled: boolean) {
    if (!enabled) return;
    playTone(523.25, 0.11, 'triangle', 0.13, 0);
    playTone(659.25, 0.11, 'triangle', 0.13, 0.08);
    playTone(783.99, 0.12, 'triangle', 0.14, 0.16);
    playTone(1046.5, 0.28, 'sine', 0.17, 0.24);
  },
};
