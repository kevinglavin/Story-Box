/* Original one-shot lock sound. The player and the exported preview use the same PCM. */
(() => {
  'use strict';
  if (!window.StoryBoxTiming) return;
  const sampleRate = 44100;
  const timing = window.StoryBoxTiming;
  const regularLatch = timing.latchMs / 1000;
  const shortLatch = 0.018;
  const clips = new Map();
  let context = null;
  let playing = null;
  let hapticsUntil = 0;
  let generation = 0;

  function makeLockSound(short) {
    if (clips.has(short)) return clips.get(short);
    const latch = short ? shortLatch : regularLatch;
    const samples = new Float32Array(Math.ceil((latch + 0.61) * sampleRate));
    const tau = 2 * Math.PI;
    let seed = 0x42726173;
    function noise() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 2147483648 - 1;
    }

    // A strike excites several unequal resonances in the bolt and its brass plate.
    function strike(at, force, modes, noiseDecay) {
      const start = Math.round(at * sampleRate);
      const duration = Math.max(noiseDecay, ...modes.map(mode => mode[2])) * 6;
      const frames = Math.min(samples.length - start, Math.ceil(duration * sampleRate));
      let prior = 0;
      for (let i = 0; i < frames; i++) {
        const t = i / sampleRate;
        const raw = noise();
        let pressure = (raw - prior * 0.71) * 0.32 * Math.exp(-t / noiseDecay);
        prior = raw;
        for (const [frequency, amplitude, decay] of modes) {
          pressure += amplitude * Math.sin(tau * frequency * t) * Math.exp(-t / decay);
        }
        samples[start + i] += force * Math.min(1, t / 0.0009) * pressure;
      }
    }

    if (!short) {
      // A touch on the handle, then the blade slides in and its shoulder meets the lock.
      strike(0.008, 0.34, [[940, 0.45, 0.012], [2270, 0.46, 0.018], [3990, 0.15, 0.01]], 0.006);
      const seat = timing.insertEndMs / 1000;
      // The tip reaches the mouth about 42% of the way through the insertion shot.
      const slideStart = (timing.insertStartMs + 0.42 * (timing.insertEndMs - timing.insertStartMs)) / 1000;
      const slideFrame = Math.round(slideStart * sampleRate);
      const slideLength = Math.round((seat - slideStart) * sampleRate);
      let friction = 0;
      for (let i = 0; i < slideLength; i++) {
        const u = i / slideLength;
        friction += 0.19 * (noise() - friction);
        const glide = Math.sin(Math.PI * u) ** 1.5;
        samples[slideFrame + i] += 0.16 * friction * glide;
      }
      strike(seat, 0.38, [[685, 0.52, 0.014], [1490, 0.42, 0.015], [2580, 0.26, 0.009]], 0.004);

      // The turn is a separate movement, with four pin clicks as the blade rolls.
      const turnStart = timing.turnStartMs / 1000;
      const turnLength = regularLatch - turnStart;
      const rubStart = Math.round(turnStart * sampleRate);
      const rub = Math.round(turnLength * sampleRate);
      friction = 0;
      for (let i = 0; i < rub; i++) {
        const progress = i / rub;
        friction += 0.27 * (noise() - friction);
        // The cylinder accelerates and eases into the final detent.
        const sweep = progress * progress * (3 - 2 * progress);
        const ridges = 0.23 + 0.77 * Math.pow(Math.max(0, Math.cos(tau * 15 * sweep)), 3);
        samples[rubStart + i] += 0.11 * friction * ridges * Math.sin(Math.PI * progress);
      }
      const pins = [[0.29, 1870, 0.21], [0.47, 2130, 0.24], [0.66, 1640, 0.23], [0.86, 1820, 0.28]];
      for (const [fraction, frequency, force] of pins) {
        strike(turnStart + turnLength * fraction, force, [[frequency, 0.53, 0.013], [frequency * 1.62, 0.34, 0.009]], 0.004);
      }
    }
    // The latch has a dry midrange knock for small speakers and a short hollow body tone.
    strike(latch, 0.92, [[267, 0.61, 0.039], [693, 0.42, 0.026], [1425, 0.33, 0.024], [2910, 0.15, 0.012]], 0.007);
    strike(latch + 0.034, 0.49, [[352, 0.56, 0.028], [887, 0.31, 0.033], [1980, 0.23, 0.017]], 0.006);
    strike(latch + 0.067, 0.17, [[780, 0.47, 0.064], [1177, 0.45, 0.080]], 0.005);

    // Two early room reflections place the release just beyond the face of the box.
    const dry = samples.slice();
    const release = Math.floor(latch * sampleRate);
    for (const [delay, gain] of [[0.049, 0.13], [0.092, 0.065]]) {
      const shift = Math.round(delay * sampleRate);
      for (let i = release; i + shift < samples.length; i++) samples[i + shift] += dry[i] * gain;
    }
    let peak = 0;
    for (const v of samples) peak = Math.max(peak, Math.abs(v));
    const level = 0.71 / peak;
    for (let i = 0; i < samples.length; i++) samples[i] *= level;
    clips.set(short, samples);
    return samples;
  }

  function hasNativeHaptics() {
    return Boolean(window.AndroidHaptics && typeof window.AndroidHaptics.vibrate === 'function');
  }

  function supportsHaptics() {
    return typeof navigator.vibrate === 'function' || hasNativeHaptics();
  }

  function leverScore() {
    if(clips.has('levers'))return clips.get('levers');
    const samples=new Float32Array(Math.ceil((timing.durationMs-timing.sceneStartMs)*sampleRate/1000));
    function note(at,frequency,endFrequency,decay,level,buzzy=false) {
      const start=Math.round(at*sampleRate/1000);
      const length=Math.min(samples.length-start,Math.ceil(decay*5*sampleRate));
      let phase=0;
      for(let i=0;i<length;i++){
        const s=i/sampleRate;
        phase+=2*Math.PI*(endFrequency+(frequency-endFrequency)*Math.exp(-s/decay))/sampleRate;
        const tone=Math.sin(phase)+(buzzy ? .28*Math.sin(3*phase) : 0);
        samples[start+i]+=level*Math.min(1,s/.003)*Math.exp(-s/decay)*tone;
      }
    }
    // A loose bell rattles twice. The second mechanism gives a brief descending buzz.
    const bell=timing.leverClankMs,zap=timing.leverZapMs,reveal=timing.leverRevealMs;
    note(bell,371,365,.11,.26);note(bell,1173,1164,.047,.105);
    note(bell+88,543,530,.065,.16);note(bell+150,755,748,.033,.09);
    note(zap,765,146,.052,.21,true);note(zap+68,381,92,.036,.15,true);
    // The third lever releases a catch, followed by a warm, rising two-note chime.
    note(reveal,220,109,.021,.19);note(reveal+38,494,494,.14,.17);
    note(reveal+127,740,740,.16,.16);note(reveal+128,1480,1480,.075,.047);
    clips.set('levers',samples);return samples;
  }
  function score(short,leversOnly) {
    if(short)return makeLockSound(true);
    if(leversOnly)return leverScore();
    if(!clips.has('entrance')){
      const offset=Math.round(timing.sceneStartMs*sampleRate/1000),levers=leverScore();
      const samples=new Float32Array(offset+levers.length);
      samples.set(makeLockSound(false));samples.set(levers,offset);
      clips.set('entrance',samples);
    }
    return clips.get('entrance');
  }
  function stopHaptics() {
    if (hapticsUntil > performance.now()) {
      if (hasNativeHaptics()) {
        try { window.AndroidHaptics.cancel(); } catch {}
      } else if (typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(0); } catch {}
      }
    }
    hapticsUntil = 0;
  }
  function stopSound() {
    const cue = playing;
    playing = null;
    if (!cue?.source) return;
    const now = context.currentTime;
    cue.gain.gain.setValueAtTime(cue.gain.gain.value, now);
    cue.gain.gain.linearRampToValueAtTime(0, now + 0.009);
    try { cue.source.stop(now + 0.010); } catch {}
  }
  function stop() {
    generation++;
    stopSound();
    stopHaptics();
  }

  function startSound(short, activationTime, leversOnly) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    const cue = {source:null, gain:null};
    playing = cue;
    try {
      context ??= new Audio();
      const resume = context.state === 'running' ? null : context.resume();
      const samples = score(short,leversOnly);
      function play() {
        if (playing !== cue) return;
        const elapsed = Math.max(0, (performance.now() - activationTime) / 1000);
        // Keep a reduced-motion click intact if the device wakes its audio engine slowly.
        // Discard a late release rather than interrupting someone who has begun writing.
        if (elapsed >= (short ? 0.30 : samples.length/sampleRate) || document.hidden) { playing = null; return; }
        const offset = short ? 0 : elapsed;
        const buffer = context.createBuffer(1, samples.length, sampleRate);
        buffer.getChannelData(0).set(samples);
        cue.source = context.createBufferSource();
        cue.gain = context.createGain();
        cue.source.buffer = buffer;
        cue.source.connect(cue.gain);
        cue.gain.connect(context.destination);
        cue.source.onended = () => {
          cue.source.disconnect();
          cue.gain.disconnect();
          if (playing === cue) playing = null;
        };
        cue.source.start(0, offset);
      }
      if (resume) Promise.resolve(resume).then(play).catch(() => { if (playing === cue) playing = null; });
      else play();
    } catch { if (playing === cue) playing = null; }
  }

  function start({sound = true, haptics = true, short = false, leversOnly = false} = {}) {
    stop();
    const id = generation;
    const activationTime = performance.now();
    if (!leversOnly && haptics && supportsHaptics()) {
      // Request both pulses during the user's activation. The second coincides with the bolt.
      const pattern = short ? 24 : [12, Math.round(regularLatch * 1000) - 12, 26];
      try {
        let ok = false;
        if (hasNativeHaptics()) {
          ok = Boolean(window.AndroidHaptics.vibrate(JSON.stringify(Array.isArray(pattern) ? pattern : [pattern])));
        } else if (typeof navigator.vibrate === 'function') {
          ok = Boolean(navigator.vibrate(pattern));
        }
        if (ok) hapticsUntil = activationTime + (short ? 24 : regularLatch * 1000 + 26);
      } catch {}
    }
    if (sound) startSound(Boolean(short), activationTime,leversOnly);
    return () => { if (generation === id) stop(); };
  }

  async function renderWav({short = false,leversOnly = false} = {}) {
    const samples = score(Boolean(short),leversOnly);
    const bytes = new Uint8Array(44 + samples.length * 2);
    const view = new DataView(bytes.buffer);
    function tag(offset, text) {
      for (let i=0; i<text.length; i++) bytes[offset+i] = text.charCodeAt(i);
    }
    tag(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true);
    tag(8, 'WAVE'); tag(12, 'fmt '); view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true); view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true); view.setUint16(34, 16, true);
    tag(36, 'data'); view.setUint32(40, samples.length * 2, true);
    for (let i=0; i<samples.length; i++) view.setInt16(44 + i * 2, Math.round(samples[i] * 32767), true);
    return bytes;
  }
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',() => { if (document.hidden) stop(); });
  window.StoryBoxFeedback = Object.freeze({start,stop,stopSound,stopHaptics,supportsHaptics,renderWav});
})();
