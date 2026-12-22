// Lightweight synthesized Web Audio micro UI clicks (zero network payload, muted by default)

let soundEnabled = false;
let audioCtx: AudioContext | null = null;

export type MicroSoundKind = 'tap' | 'filter' | 'open' | 'toggle';

export function isMicroSoundEnabled(): boolean {
  return soundEnabled;
}

export function setMicroSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (enabled) {
    playMicroSound('toggle');
  }
}

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextCtor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function playMicroSound(kind: MicroSoundKind = 'tap'): void {
  if (!soundEnabled) return;
  try {
    const ctx = getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    if (kind === 'filter') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.028);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      osc.start(now);
      osc.stop(now + 0.032);
      return;
    }

    if (kind === 'open') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.04);
      gain.gain.setValueAtTime(0.03, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
      return;
    }

    if (kind === 'toggle') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.045);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
      osc.start(now);
      osc.stop(now + 0.055);
      return;
    }

    // Default ultra-subtle soft tap
    osc.type = 'sine';
    osc.frequency.setValueAtTime(560, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.02);
    gain.gain.setValueAtTime(0.026, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
    osc.start(now);
    osc.stop(now + 0.024);
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}
