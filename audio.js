const audioCache = new Map();
let audioContext = null;
let ambientFileAudio = null;
let ambientSynth = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) audioContext = new AudioContextClass();
  return audioContext;
}

export function unlockAudio() {
  const ctx = getAudioContext();
  if (ctx?.state === "suspended") ctx.resume().catch(() => {});
}

function nowish(ctx) {
  return ctx.currentTime + 0.01;
}

function makeGain(ctx, volume) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0001), ctx.currentTime + 0.04);
  gain.connect(ctx.destination);
  return gain;
}

const fishToneMap = {
  betta: [392, 523.25, 659.25],
  bream: [220, 293.66, 349.23],
  classic: [587.33, 783.99, 987.77],
  roundfish: [246.94, 261.63, 329.63],
  neon_tetra: [880, 1174.66, 1318.51],
  oranda: [329.63, 392, 493.88],
  remora: [174.61, 233.08, 261.63],
  silver: [493.88, 659.25, 739.99],
  shark: [110, 146.83, 196],
  pyjama_shark: [98, 146.83, 220]
};

export function playSynthFish(fishId = "classic", { volume = 0.22, duration = 0.55 } = {}) {
  const ctx = getAudioContext();
  if (!ctx) return;
  unlockAudio();

  const tones = fishToneMap[fishId] || fishToneMap.classic;
  const gain = makeGain(ctx, volume);
  const start = nowish(ctx);

  tones.forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    osc.type = index === 0 ? "sine" : "triangle";
    osc.frequency.setValueAtTime(frequency, start + index * 0.055);
    osc.frequency.exponentialRampToValueAtTime(frequency * 1.015, start + duration);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(900 + index * 350, start);
    osc.connect(filter);
    filter.connect(gain);
    osc.start(start + index * 0.055);
    osc.stop(start + duration + index * 0.055);
  });

  gain.gain.setValueAtTime(volume, start + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration + 0.18);
  window.setTimeout(() => gain.disconnect(), (duration + 0.4) * 1000);
}

export function playFeedChime({ volume = 0.28 } = {}) {
  const ctx = getAudioContext();
  if (!ctx) return;
  unlockAudio();

  const gain = makeGain(ctx, volume);
  const start = nowish(ctx);
  [523.25, 659.25, 783.99, 1046.5].forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, start + index * 0.09);
    osc.connect(gain);
    osc.start(start + index * 0.09);
    osc.stop(start + index * 0.09 + 0.18);
  });
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.75);
  window.setTimeout(() => gain.disconnect(), 1000);
}

function playAudioFile(path, { volume = 0.45, loop = false, onFailure } = {}) {
  if (!path) {
    onFailure?.();
    return null;
  }

  try {
    let audio = audioCache.get(path);
    if (!audio) {
      audio = new Audio(path);
      audio.preload = "auto";
      audioCache.set(path, audio);
    }

    audio.pause();
    audio.currentTime = 0;
    audio.loop = loop;
    audio.volume = volume;

    let failed = false;
    const fail = () => {
      if (failed) return;
      failed = true;
      onFailure?.();
    };

    audio.onerror = fail;
    const promise = audio.play();
    if (promise?.catch) promise.catch(fail);

    return audio;
  } catch {
    onFailure?.();
    return null;
  }
}

export function playSoftSound(path, { volume = 0.45, loop = false, fishId = "classic", fallback = true } = {}) {
  unlockAudio();
  return playAudioFile(path, {
    volume,
    loop,
    onFailure: fallback ? () => playSynthFish(fishId, { volume: Math.min(volume, 0.28) }) : undefined
  });
}

export function playFishSound(fish, { volume = 0.36 } = {}) {
  const fishId = fish?.id || "classic";
  const preferredPath = fish?.soundPath || "/sounds/fish_tap.mp3";

  // Every fish has a shared uploaded tap sound now. If a future per-fish file is missing,
  // fall back to the shared tap before falling back to the synthesized bloop.
  if (preferredPath !== "/sounds/fish_tap.mp3") {
    return playAudioFile(preferredPath, {
      volume,
      loop: false,
      onFailure: () => playSoftSound("/sounds/fish_tap.mp3", { volume, fishId, fallback: true })
    });
  }

  return playSoftSound("/sounds/fish_tap.mp3", {
    volume,
    fishId,
    fallback: true
  });
}

function startSynthAmbient({ volume = 0.08 } = {}) {
  const ctx = getAudioContext();
  if (!ctx) return null;
  unlockAudio();

  const output = ctx.createGain();
  output.gain.setValueAtTime(0.0001, ctx.currentTime);
  output.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 1.2);
  output.connect(ctx.destination);

  const low = ctx.createOscillator();
  const shimmer = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  low.type = "sine";
  low.frequency.setValueAtTime(82.41, ctx.currentTime);
  shimmer.type = "triangle";
  shimmer.frequency.setValueAtTime(164.81, ctx.currentTime);
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(0.08, ctx.currentTime);
  lfoGain.gain.setValueAtTime(35, ctx.currentTime);
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(540, ctx.currentTime);

  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  low.connect(filter);
  shimmer.connect(filter);
  filter.connect(output);

  low.start();
  shimmer.start();
  lfo.start();

  return {
    stop() {
      const end = ctx.currentTime + 0.8;
      output.gain.exponentialRampToValueAtTime(0.0001, end);
      window.setTimeout(() => {
        low.stop();
        shimmer.stop();
        lfo.stop();
        output.disconnect();
      }, 900);
    }
  };
}

export function startAmbientSound({ volume = 0.18 } = {}) {
  stopAmbientSound();
  unlockAudio();

  ambientFileAudio = playAudioFile("/sounds/ambient.mp3", {
    volume,
    loop: true,
    onFailure: () => {
      ambientFileAudio = null;
      ambientSynth = startSynthAmbient({ volume: Math.min(volume * 0.55, 0.09) });
    }
  });

  return ambientFileAudio || ambientSynth;
}

export function stopAmbientSound() {
  if (ambientFileAudio) {
    ambientFileAudio.pause();
    ambientFileAudio.currentTime = 0;
    ambientFileAudio = null;
  }

  if (ambientSynth) {
    ambientSynth.stop();
    ambientSynth = null;
  }
}

export function playPillBottleSound({ volume = 0.55 } = {}) {
  unlockAudio();
  return playAudioFile("/sounds/pill_bottle.wav", {
    volume,
    loop: false,
    onFailure: () => {
      const ctx = getAudioContext();
      if (!ctx) return;
      const gain = makeGain(ctx, Math.min(volume, 0.28));
      const start = nowish(ctx);
      [1800, 1350, 920, 1600, 740].forEach((frequency, index) => {
        const osc = ctx.createOscillator();
        osc.type = "square";
        osc.frequency.setValueAtTime(frequency, start + index * 0.055);
        osc.connect(gain);
        osc.start(start + index * 0.055);
        osc.stop(start + index * 0.055 + 0.035);
      });
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
      window.setTimeout(() => gain.disconnect(), 520);
    }
  });
}

export function playCrunchSound({ volume = 0.62 } = {}) {
  unlockAudio();
  return playAudioFile("/sounds/crunch.wav", {
    volume,
    loop: false,
    onFailure: () => {
      const ctx = getAudioContext();
      if (!ctx) return;
      const gain = makeGain(ctx, Math.min(volume, 0.32));
      const start = nowish(ctx);
      const bufferSize = ctx.sampleRate * 0.32;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i += 1) {
        const decay = 1 - i / bufferSize;
        data[i] = (Math.random() * 2 - 1) * decay * decay;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1200, start);
      filter.frequency.exponentialRampToValueAtTime(360, start + 0.28);
      noise.connect(filter);
      filter.connect(gain);
      noise.start(start);
      noise.stop(start + 0.34);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.36);
      window.setTimeout(() => gain.disconnect(), 520);
    }
  });
}
