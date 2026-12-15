// The Clockmaker's Attic — all sound is WebAudio synthesis, no audio files.
// A soft chime on a find, a gentle buzz on a miss, a tick when time runs low,
// a little fanfare on a cleared scene, and a quiet ambient pad you can mute.

export function createSoundboard() {
  let ctx = null;
  let muted = false;
  let padNodes = null;

  function ensureContext() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function tone(freq, startAt, dur, type, gain, slideTo) {
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startAt);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, startAt + dur);
    g.gain.setValueAtTime(0.0001, startAt);
    g.gain.exponentialRampToValueAtTime(gain, startAt + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, startAt + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(startAt + dur + 0.05);
  }

  function unlock() {
    const ac = ensureContext();
    if (ac && ac.state === 'suspended') ac.resume();
    if (ac && !padNodes) startPad();
  }

  // A slow, warm two-note pad with a gentle swell — the attic's own hum.
  function startPad() {
    if (!ctx || padNodes) return;
    const master = ctx.createGain();
    master.gain.value = 0.0;
    master.connect(ctx.destination);
    const freqs = [110, 164.81, 220];
    const oscs = freqs.map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 2 ? 'sine' : 'triangle';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 2 ? 0.05 : 0.035;
      o.connect(g);
      g.connect(master);
      o.start();
      return o;
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.08;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.018;
    lfo.connect(lfoGain);
    lfoGain.connect(master.gain);
    lfo.start();
    master.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 2.5);
    padNodes = { master, oscs, lfo };
  }

  function setMuted(value) {
    muted = value;
    if (padNodes && ctx) {
      padNodes.master.gain.setTargetAtTime(muted ? 0 : 0.045, ctx.currentTime, 0.1);
    }
  }

  function isMuted() {
    return muted;
  }

  function playDing() {
    const ac = ensureContext();
    if (!ac || muted) return;
    const t = ac.currentTime;
    tone(880, t, 0.35, 'sine', 0.22);
    tone(1318.5, t + 0.07, 0.45, 'sine', 0.16);
  }

  function playBuzz() {
    const ac = ensureContext();
    if (!ac || muted) return;
    const t = ac.currentTime;
    tone(160, t, 0.22, 'sawtooth', 0.07, 110);
  }

  function playClick() {
    const ac = ensureContext();
    if (!ac || muted) return;
    tone(520, ac.currentTime, 0.07, 'triangle', 0.1);
  }

  function playTick() {
    const ac = ensureContext();
    if (!ac || muted) return;
    tone(1200, ac.currentTime, 0.05, 'square', 0.05);
  }

  function playHint() {
    const ac = ensureContext();
    if (!ac || muted) return;
    const t = ac.currentTime;
    tone(660, t, 0.18, 'sine', 0.14);
    tone(990, t + 0.09, 0.24, 'sine', 0.12);
  }

  function playFanfare() {
    const ac = ensureContext();
    if (!ac || muted) return;
    const t = ac.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => tone(f, t + i * 0.11, 0.4, 'triangle', 0.16));
    tone(1046.5, t + 0.48, 0.7, 'sine', 0.18);
  }

  function playWin() {
    const ac = ensureContext();
    if (!ac || muted) return;
    const t = ac.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
    notes.forEach((f, i) => tone(f, t + i * 0.13, 0.5, 'triangle', 0.15));
  }

  return { unlock, setMuted, isMuted, playDing, playBuzz, playClick, playTick, playHint, playFanfare, playWin };
}
