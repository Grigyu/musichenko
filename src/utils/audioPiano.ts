/**
 * High-fidelity acoustic piano synthesizer using Web Audio API.
 * Generates harmonic overtones, hammer percussive attack, and soundboard resonance.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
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
  'C#4': 277.18,
  D4: 293.66,
  'D#4': 311.13,
  E4: 329.63,
  F4: 349.23,
  'F#4': 369.99,
  G4: 392.00,
  'G#4': 415.30,
  A4: 440.00,
  'A#4': 466.16,
  B4: 493.88,
  C5: 523.25,
  'C#5': 554.37,
  D5: 587.33,
  'D#5': 622.25,
  E5: 659.25,
  F5: 698.46,
  'F#5': 739.99,
  G5: 783.99,
};

export function playPianoNote(noteName: string, duration = 2.4, gainLevel = 0.24): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const freq = NOTE_FREQUENCIES[noteName] || 440;
  const now = ctx.currentTime;

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, now);
  masterGain.gain.linearRampToValueAtTime(gainLevel, now + 0.008);
  masterGain.gain.exponentialRampToValueAtTime(gainLevel * 0.4, now + 0.25);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5.5, now);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.5, now + duration);

  const osc1 = ctx.createOscillator();
  osc1.type = 'triangle';
  osc1.frequency.setValueAtTime(freq, now);

  const osc2 = ctx.createOscillator();
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(freq * 2, now);
  const gain2 = ctx.createGain();
  gain2.gain.value = 0.45;

  const osc3 = ctx.createOscillator();
  osc3.type = 'sine';
  osc3.frequency.setValueAtTime(freq * 3, now);
  const gain3 = ctx.createGain();
  gain3.gain.value = 0.2;

  const bufferSize = Math.floor(ctx.sampleRate * 0.02);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.2));
  }
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = buffer;

  osc1.connect(filter);
  osc2.connect(gain2);
  gain2.connect(filter);
  osc3.connect(gain3);
  gain3.connect(filter);
  noiseSource.connect(masterGain);

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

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
    { note: 'G4', delay: 160 },
    { note: 'D#5', delay: 320 },
    { note: 'G5', delay: 480 },
    { note: 'F5', delay: 720 },
    { note: 'D#5', delay: 960 },
    { note: 'C5', delay: 1200 },
  ];

  notes.forEach(({ note, delay }) => {
    setTimeout(() => {
      playPianoNote(note, 2.5, 0.22);
    }, delay);
  });
}
