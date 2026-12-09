// Procedural nocturnal ambient soundscape inspired by Plan8's audio toggle.
// Muted until explicitly enabled by the visitor; ducks cleanly during voice demos.

export function createAmbientAudio() {
  let ctx = null;
  let masterGain = null;
  let isPlaying = false;
  let nodes = [];

  function init() {
    if (ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    ctx = new AudioCtx();
    masterGain = ctx.createGain();
    masterGain.gain.value = 0.0001;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 340;
    lowpass.Q.value = 1.1;

    // Warm nocturnal root + fifth drone (D2 + A2 + subtle high harmonic)
    const freqs = [73.42, 110.0, 146.83];
    const gains = [0.16, 0.08, 0.035];

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      g.gain.value = gains[idx];
      osc.connect(g);
      g.connect(lowpass);
      osc.start();
      nodes.push(osc);
    });

    // Slow breathing LFO on filter cutoff
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(lowpass.frequency);
    lfo.start();
    nodes.push(lfo);

    lowpass.connect(masterGain);
    masterGain.connect(ctx.destination);
  }

  function setEnabled(next) {
    init();
    if (!ctx || !masterGain) return false;
    if (ctx.state === 'suspended') ctx.resume();
    isPlaying = Boolean(next);
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(isPlaying ? 0.22 : 0.0001, now, 0.35);
    return isPlaying;
  }

  function duck(dimmed) {
    if (!ctx || !masterGain || !isPlaying) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setTargetAtTime(dimmed ? 0.04 : 0.22, now, 0.25);
  }

  return {
    toggle() {
      return setEnabled(!isPlaying);
    },
    isPlaying() {
      return isPlaying;
    },
    duck,
  };
}
