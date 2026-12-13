// Lightweight Web Audio API sound synthesizer for game-like UI feedback.
// Gracefully no-ops in environments without Web Audio (such as Jest/jsdom).

let audioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.09, type = "sine", delay = 0, gainVal = 0.06) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(gainVal, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  } catch {
    // Ignore audio errors if browser blocks autoplay before user gesture
  }
}

export function playClickSfx(enabled = true) {
  if (!enabled) return;
  playTone(540, 0.045, "triangle", 0, 0.035);
}

export function playCoinSfx(enabled = true) {
  if (!enabled) return;
  playTone(784, 0.09, "sine", 0, 0.05);
  playTone(1046.5, 0.14, "sine", 0.07, 0.06);
}

export function playExpenseSfx(enabled = true) {
  if (!enabled) return;
  playTone(440, 0.07, "triangle", 0, 0.045);
  playTone(349, 0.1, "triangle", 0.06, 0.04);
}

export function playLevelUpSfx(enabled = true) {
  if (!enabled) return;
  playTone(523.25, 0.1, "sine", 0, 0.05);
  playTone(659.25, 0.1, "sine", 0.08, 0.05);
  playTone(783.99, 0.12, "sine", 0.16, 0.055);
  playTone(1046.5, 0.22, "triangle", 0.24, 0.06);
}
