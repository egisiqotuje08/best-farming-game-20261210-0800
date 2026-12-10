let context = null;
let master = null;
let noiseBuffer = null;

const pentatonic = [523.25, 587.33, 659.25, 783.99, 880.0];

function init() {
  if (context) return context;

  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  context = new AudioContextClass();
  master = context.createGain();
  master.gain.value = 0.22;
  master.connect(context.destination);

  noiseBuffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.24), context.sampleRate);
  const samples = noiseBuffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length);
  }

  return context;
}

function tone(frequency, start, duration, volume = 0.3, waveform = 'sine', bend = 0) {
  if (!context || !master) return;

  const oscillator = context.createOscillator();
  const gain = context.createGain();
  const end = start + duration;

  oscillator.type = waveform;
  oscillator.frequency.setValueAtTime(Math.max(1, frequency), start);
  if (bend) oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, frequency + bend), end);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.018, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  oscillator.connect(gain);
  gain.connect(master);
  oscillator.start(start);
  oscillator.stop(end + 0.025);
}

function noise(start, duration, volume, frequency, endFrequency = frequency) {
  if (!context || !master || !noiseBuffer) return;

  const source = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const gain = context.createGain();
  const end = start + duration;

  source.buffer = noiseBuffer;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(frequency, start);
  filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFrequency), end);
  filter.Q.value = 0.65;

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);

  source.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  source.start(start);
  source.stop(end + 0.02);
}

function play(kind) {
  try {
    const audio = init();
    if (!audio) return;
    if (audio.state === 'suspended') audio.resume().catch(() => {});

    const now = audio.currentTime + 0.008;

    switch (kind) {
      case 'till':
        tone(118, now, 0.13, 0.22, 'triangle', -46);
        noise(now, 0.09, 0.045, 900, 260);
        break;

      case 'plant':
        tone(pentatonic[1], now, 0.12, 0.16);
        tone(pentatonic[3], now + 0.065, 0.2, 0.13);
        break;

      case 'water':
        noise(now, 0.2, 0.09, 1800, 520);
        tone(660, now + 0.015, 0.22, 0.055, 'sine', -190);
        break;

      case 'harvest':
        tone(pentatonic[2], now, 0.2, 0.2);
        tone(pentatonic[4], now + 0.075, 0.32, 0.18);
        tone(pentatonic[3] * 2, now + 0.15, 0.38, 0.075);
        break;

      case 'coin':
        tone(pentatonic[3] * 2, now, 0.12, 0.16, 'sine', 90);
        tone(pentatonic[4] * 2, now + 0.075, 0.19, 0.14, 'sine', 65);
        break;

      case 'day':
        tone(pentatonic[0], now, 0.38, 0.12);
        tone(pentatonic[2], now + 0.12, 0.44, 0.13);
        tone(pentatonic[4], now + 0.24, 0.55, 0.12);
        break;

      case 'win':
        tone(pentatonic[0], now, 0.42, 0.18);
        tone(pentatonic[2], now + 0.11, 0.48, 0.16);
        tone(pentatonic[4], now + 0.22, 0.56, 0.16);
        tone(pentatonic[2] * 2, now + 0.34, 0.72, 0.12);
        break;

      case 'click':
      default:
        tone(pentatonic[1], now, 0.075, 0.085);
        break;
    }
  } catch {
    // Audio is an enhancement; unsupported or blocked playback should never interrupt play.
  }
}

export function createAudio() {
  return { play };
}
