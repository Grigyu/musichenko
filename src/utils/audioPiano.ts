/**
 * High-fidelity acoustic piano synthesizer using Web Audio API
 * Generates realistic harmonic overtones, hammer percussive strike, and natural soundboard decay.
 * Zero external audio files required.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export const NOTE_FREQUENCIES: Record<string, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.00,
  A4: 440.00,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
};

export function playPianoNote(noteName: string, duration = 2.4, gainLevel = 0.25): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const freq = NOTE_FREQUENCIES[noteName] || 440;
  const now = ctx.currentTime;

  // Master note gain
  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, now);
  masterGain.gain.linearRampToValueAtTime(gainLevel, now + 0.008);
  masterGain.gain.exponentialRampToValueAtTime(gainLevel * 0.4, now + 0.25);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  // Lowpass filter modeling piano body warmth
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5.5, now);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration);

  // Main fundamental oscillator (sine/triangle combo)
  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  // 2nd harmonic (octave)
  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);
  const gain2 = ctx.createGain();
  gain2.gain.value = 0.45;

  // 3rd harmonic
  const osc3 = ctx.createOscillator();
  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(freq * 3, now);
  const gain3 = ctx.createGain();
  gain3.gain.value = 0.2;

  // Percussive hammer attack noise (short click)
  const bufferSize = ctx.sampleRate * 0.02;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
  }
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = buffer;
  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(gainLevel * 0.15, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

  // Routing
  osc1.connect(filter);
  osc2.connect(gain2);
  gain2.connect(filter);
  osc3.connect(gain3);
  gain3.connect(filter);
  noiseSource.connect(masterGain);

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  // Start & stop
  osc1.start(now);
  osc2.start(now);
  osc3.start(now);
  noiseSource.start(now);

  osc1.stop(now + duration);
  osc2.stop(now + duration);
  osc3.stop(now + duration);
  noiseSource.stop(now + 0.03);
}

export function playLyricalArpeggio(): void {
  const notes = [
    { note: 'C4', delay: 0 },
    { note: 'G4', delay: 180 },
    { note: 'C5', delay: 360 },
    { note: 'E5', delay: 540 },
    { note: 'G5', delay: 720 },
    { note: 'E5', delay: 1100 },
  ];

  notes.forEach(({ note, delay }) => {
    setTimeout(() => {
      playPianoNote(note, 2.5, 0.22);
    }, delay);
  });
}
