(() => {
  if (window.__YTVC_ENGINE__) return;

  const PRESETS = {
    normal: {
      name: 'Normal',
      emoji: '🎵',
      pitch: 0,
      speed: 1.0,
      ringMix: 0,
      ringFreq: 65,
      reverb: 0,
      echo: 0,
      bass: 0,
      treble: 0,
      distortion: 0,
      radio: false,
      eightD: false,
      wetMix: 1.0,
    },
    chipmunk: {
      name: 'Chipmunk',
      emoji: '🐿️',
      pitch: 7.0,
      speed: 1.0,
      ringMix: 0,
      ringFreq: 65,
      reverb: 0.08,
      echo: 0,
      bass: -4,
      treble: 5,
      distortion: 0,
      radio: false,
      eightD: false,
      wetMix: 1.0,
    },
    deep: {
      name: 'Deep Voice',
      emoji: '🗿',
      pitch: -5.5,
      speed: 1.0,
      ringMix: 0,
      ringFreq: 65,
      reverb: 0.15,
      echo: 0,
      bass: 6,
      treble: -2,
      distortion: 0,
      radio: false,
      eightD: false,
      wetMix: 1.0,
    },
    demon: {
      name: 'Demon',
      emoji: '👹',
      pitch: -9.0,
      speed: 0.95,
      ringMix: 0.15,
      ringFreq: 42,
      reverb: 0.45,
      echo: 0.25,
      bass: 8,
      treble: -4,
      distortion: 0.35,
      radio: false,
      eightD: false,
      wetMix: 1.0,
    },
    nightcore: {
      name: 'Nightcore',
      emoji: '⚡',
      pitch: 3.5,
      speed: 1.18,
      ringMix: 0,
      ringFreq: 65,
      reverb: 0.1,
      echo: 0,
      bass: 3,
      treble: 4,
      distortion: 0,
      radio: false,
      eightD: false,
      wetMix: 1.0,
    },
    vaporwave: {
      name: 'Vaporwave',
      emoji: '🌴',
      pitch: -3.0,
      speed: 0.85,
      ringMix: 0,
      ringFreq: 65,
      reverb: 0.55,
      echo: 0.2,
      bass: 4,
      treble: -5,
      distortion: 0,
      radio: false,
      eightD: false,
      wetMix: 1.0,
    },
    robot: {
      name: 'Robot',
      emoji: '🤖',
      pitch: -1.0,
      speed: 1.0,
      ringMix: 0.72,
      ringFreq: 75,
      reverb: 0.12,
      echo: 0.15,
      bass: 0,
      treble: 3,
      distortion: 0.2,
      radio: false,
      eightD: false,
      wetMix: 1.0,
    },
    alien: {
      name: 'Alien',
      emoji: '👽',
      pitch: 4.5,
      speed: 1.0,
      ringMix: 0.45,
      ringFreq: 180,
      reverb: 0.5,
      echo: 0.45,
      bass: -2,
      treble: 4,
      distortion: 0.1,
      radio: false,
      eightD: true,
      wetMix: 1.0,
    },
    radio: {
      name: 'Lo-Fi Radio',
      emoji: '📻',
      pitch: 0,
      speed: 1.0,
      ringMix: 0,
      ringFreq: 65,
      reverb: 0.15,
      echo: 0.08,
      bass: -6,
      treble: -6,
      distortion: 0.28,
      radio: true,
      eightD: false,
      wetMix: 1.0,
    },
    eightD: {
      name: '8D Concert',
      emoji: '🎧',
      pitch: 0,
      speed: 1.0,
      ringMix: 0,
      ringFreq: 65,
      reverb: 0.48,
      echo: 0.12,
      bass: 3,
      treble: 2,
      distortion: 0,
      radio: false,
      eightD: true,
      wetMix: 1.0,
    },
  };

  const LS_STATE_KEY = 'ytvc_state_v1';
  const LS_PRESETS_KEY = 'ytvc_custom_presets_v1';

  const state = {
    presetId: 'normal',
    bypass: false,
    ...PRESETS.normal,
  };

  let customPresets = {};

  // Hydrate immediately from localStorage so UI & audio start with saved settings right away
  try {
    const rawPresets = window.localStorage.getItem(LS_PRESETS_KEY);
    if (rawPresets) {
      const parsed = JSON.parse(rawPresets);
      if (parsed && typeof parsed === 'object') customPresets = parsed;
    }
    const rawState = window.localStorage.getItem(LS_STATE_KEY);
    if (rawState) {
      const parsedState = JSON.parse(rawState);
      if (parsedState && typeof parsedState === 'object') Object.assign(state, parsedState);
    }
  } catch (_) {}

  let ctx = null;
  let nodes = null;
  let workletUrl = null;
  let workletReady = false;
  let workletLoading = false;
  const attachedElements = new WeakSet();
  const activeMediaElements = new Set();
  const listeners = new Set();

  function makeDistortionCurve(amount) {
    const k = amount * 120;
    const nSamples = 44100;
    const curve = new Float32Array(nSamples);
    const deg = Math.PI / 180;
    for (let i = 0; i < nSamples; ++i) {
      const x = (i * 2) / nSamples - 1;
      if (k <= 0.01) {
        curve[i] = x;
      } else {
        curve[i] = ((3 + k) * x * 20 * deg) / (Math.PI + k * Math.abs(x));
      }
    }
    return curve;
  }

  function createImpulseResponse(audioCtx, duration = 2.2, decay = 2.8) {
    const length = Math.floor(audioCtx.sampleRate * duration);
    const impulse = audioCtx.createBuffer(2, length, audioCtx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    return impulse;
  }

  function ensureContext() {
    if (ctx) return ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx({ latencyHint: 'interactive' });

    const input = ctx.createGain();
    const dryGain = ctx.createGain();
    const wetInput = ctx.createGain();
    const shaper = ctx.createWaveShaper();
    shaper.oversample = '2x';
    shaper.curve = makeDistortionCurve(0);

    const radioHP = ctx.createBiquadFilter();
    radioHP.type = 'highpass';
    radioHP.frequency.value = 20;

    const radioLP = ctx.createBiquadFilter();
    radioLP.type = 'lowpass';
    radioLP.frequency.value = 20000;

    const bassEQ = ctx.createBiquadFilter();
    bassEQ.type = 'lowshelf';
    bassEQ.frequency.value = 120;
    bassEQ.gain.value = 0;

    const trebleEQ = ctx.createBiquadFilter();
    trebleEQ.type = 'highshelf';
    trebleEQ.frequency.value = 4000;
    trebleEQ.gain.value = 0;

    const panner = ctx.createStereoPanner();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.16; // ~6.25s full 8D rotation
    lfoGain.gain.value = 0;
    lfo.connect(lfoGain);
    lfoGain.connect(panner.pan);
    lfo.start();

    const wetOutGain = ctx.createGain();

    // Reverb
    const convolver = ctx.createConvolver();
    convolver.buffer = createImpulseResponse(ctx, 2.2, 2.6);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0;

    // Echo
    const echoDelay = ctx.createDelay(2.0);
    echoDelay.delayTime.value = 0.28;
    const echoFeedback = ctx.createGain();
    echoFeedback.gain.value = 0.35;
    const echoGain = ctx.createGain();
    echoGain.gain.value = 0;
    echoDelay.connect(echoFeedback);
    echoFeedback.connect(echoDelay);

    // Master bus
    const masterOut = ctx.createGain();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.78;

    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -2.0;
    limiter.knee.value = 6.0;
    limiter.ratio.value = 12.0;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.15;

    // Wire dry path
    input.connect(dryGain);
    dryGain.connect(masterOut);

    // Wire wet path (initially direct until AudioWorklet loads)
    input.connect(wetInput);
    wetInput.connect(shaper);
    shaper.connect(radioHP);
    radioHP.connect(radioLP);
    radioLP.connect(bassEQ);
    bassEQ.connect(trebleEQ);
    trebleEQ.connect(panner);

    panner.connect(wetOutGain);
    wetOutGain.connect(masterOut);

    panner.connect(convolver);
    convolver.connect(reverbGain);
    reverbGain.connect(masterOut);

    panner.connect(echoDelay);
    echoDelay.connect(echoGain);
    echoGain.connect(masterOut);

    masterOut.connect(analyser);
    analyser.connect(limiter);
    limiter.connect(ctx.destination);

    nodes = {
      input,
      dryGain,
      wetInput,
      worklet: null,
      shaper,
      radioHP,
      radioLP,
      bassEQ,
      trebleEQ,
      panner,
      lfoGain,
      wetOutGain,
      reverbGain,
      echoGain,
      analyser,
    };

    tryLoadWorklet();
    applyDSPParams();
    return ctx;
  }

  async function tryLoadWorklet() {
    if (!ctx || !workletUrl || workletReady || workletLoading) return;
    workletLoading = true;
    try {
      await ctx.audioWorklet.addModule(workletUrl);
      const workletNode = new AudioWorkletNode(ctx, 'pitch-ring-processor', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        outputChannelCount: [2],
      });
      // Splice workletNode between wetInput and shaper
      nodes.wetInput.disconnect(nodes.shaper);
      nodes.wetInput.connect(workletNode);
      workletNode.connect(nodes.shaper);
      nodes.worklet = workletNode;
      workletReady = true;
      applyDSPParams();
    } catch (err) {
      console.warn('[YTVC] AudioWorklet load failed:', err);
    } finally {
      workletLoading = false;
    }
  }

  function applyDSPParams() {
    if (!ctx || !nodes) return;
    const now = ctx.currentTime;
    const active = !state.bypass;

    const wetLevel = active ? state.wetMix : 0.0;
    const dryLevel = active ? 1.0 - state.wetMix : 1.0;

    nodes.dryGain.gain.setTargetAtTime(dryLevel, now, 0.02);
    nodes.wetOutGain.gain.setTargetAtTime(wetLevel, now, 0.02);

    if (nodes.worklet) {
      const pitchRatio = active ? Math.pow(2, state.pitch / 12) : 1.0;
      const ringMix = active ? state.ringMix : 0.0;
      nodes.worklet.parameters.get('pitchRatio').setTargetAtTime(pitchRatio, now, 0.02);
      nodes.worklet.parameters.get('ringMix').setTargetAtTime(ringMix, now, 0.02);
      nodes.worklet.parameters.get('ringFreq').setTargetAtTime(state.ringFreq, now, 0.02);
    }

    nodes.shaper.curve = makeDistortionCurve(active ? state.distortion : 0);

    nodes.radioHP.frequency.setTargetAtTime(active && state.radio ? 380 : 20, now, 0.03);
    nodes.radioLP.frequency.setTargetAtTime(active && state.radio ? 3000 : 20000, now, 0.03);

    nodes.bassEQ.gain.setTargetAtTime(active ? state.bass : 0, now, 0.02);
    nodes.trebleEQ.gain.setTargetAtTime(active ? state.treble : 0, now, 0.02);

    nodes.reverbGain.gain.setTargetAtTime(active ? state.reverb * 0.9 : 0, now, 0.03);
    nodes.echoGain.gain.setTargetAtTime(active ? state.echo * 0.65 : 0, now, 0.03);

    nodes.lfoGain.gain.setTargetAtTime(active && state.eightD ? 0.85 : 0, now, 0.05);
    if (!active || !state.eightD) {
      nodes.panner.pan.setTargetAtTime(0, now, 0.05);
    }

    // Apply playback speed to all active media elements
    const targetSpeed = active ? state.speed : 1.0;
    for (const el of activeMediaElements) {
      try {
        if (Math.abs(el.playbackRate - targetSpeed) > 0.005) {
          el.playbackRate = targetSpeed;
        }
        // Keep pitch preservation true by default so our AudioWorklet controls pitch cleanly
        if ('preservesPitch' in el) el.preservesPitch = true;
      } catch (_) {}
    }
  }

  function attachMediaElement(el) {
    if (!el || attachedElements.has(el)) return;
    if (!(el instanceof HTMLMediaElement)) return;
    attachedElements.add(el);
    activeMediaElements.add(el);

    try {
      const audioCtx = ensureContext();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
      const source = audioCtx.createMediaElementSource(el);
      source.connect(nodes.input);
      applyDSPParams();
    } catch (err) {
      console.warn('[YTVC] Failed to attach media element:', err);
    }
  }

  // Hook HTMLMediaElement.prototype.play
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    attachMediaElement(this);
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return origPlay.apply(this, args);
  };

  // Also catch media elements via capture-phase events and MutationObserver
  document.addEventListener(
    'play',
    (e) => {
      if (e.target instanceof HTMLMediaElement) {
        attachMediaElement(e.target);
      }
    },
    true
  );

  const obs = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node instanceof HTMLMediaElement) {
          attachMediaElement(node);
        } else if (node.querySelectorAll) {
          node.querySelectorAll('video, audio').forEach(attachMediaElement);
        }
      }
    }
  });
  obs.observe(document.documentElement, { childList: true, subtree: true });

  // Handshake with bridge.js for AudioWorklet URL & saved settings
  window.addEventListener('message', (e) => {
    if (!e.data || typeof e.data !== 'object') return;
    if (e.data.type === 'YTVC_WORKLET_URL' && e.data.url) {
      workletUrl = e.data.url;
      tryLoadWorklet();
    } else if (e.data.type === 'YTVC_LOAD_CUSTOM_PRESETS' && e.data.presets) {
      if (Object.keys(e.data.presets).length > 0) {
        customPresets = { ...customPresets, ...e.data.presets };
        try {
          window.localStorage.setItem(LS_PRESETS_KEY, JSON.stringify(customPresets));
        } catch (_) {}
        notifyListeners();
      }
    } else if (e.data.type === 'YTVC_LOAD_STATE' && e.data.state) {
      Object.assign(state, e.data.state);
      try {
        window.localStorage.setItem(LS_STATE_KEY, JSON.stringify(state));
      } catch (_) {}
      applyDSPParams();
      notifyListeners();
    }
  });
  window.postMessage({ type: 'YTVC_REQUEST_INIT' }, '*');

  function saveState() {
    try {
      window.localStorage.setItem(LS_STATE_KEY, JSON.stringify(state));
    } catch (_) {}
    window.postMessage({ type: 'YTVC_SAVE_STATE', state: { ...state } }, '*');
  }

  function saveCustomPresetsToStorage() {
    try {
      window.localStorage.setItem(LS_PRESETS_KEY, JSON.stringify(customPresets));
    } catch (_) {}
    window.postMessage({ type: 'YTVC_SAVE_CUSTOM_PRESETS', presets: { ...customPresets } }, '*');
  }

  function notifyListeners() {
    for (const cb of listeners) {
      try {
        cb({ ...state });
      } catch (_) {}
    }
  }

  window.__YTVC_ENGINE__ = {
    PRESETS,
    getCustomPresets: () => ({ ...customPresets }),
    getState: () => ({ ...state }),
    setPreset(presetId) {
      const p = PRESETS[presetId] || customPresets[presetId];
      if (!p) return;
      Object.assign(state, p, { presetId, bypass: false });
      applyDSPParams();
      saveState();
      notifyListeners();
    },
    saveCustomPreset(rawName, emoji = '🎛️') {
      const trimmed = (rawName || '').trim();
      const count = Object.keys(customPresets).length + 1;
      const name = trimmed || `My Voice ${count}`;
      const id = `custom_${Date.now()}`;
      customPresets[id] = {
        name,
        emoji,
        pitch: state.pitch,
        speed: state.speed,
        ringMix: state.ringMix,
        ringFreq: state.ringFreq,
        reverb: state.reverb,
        echo: state.echo,
        bass: state.bass,
        treble: state.treble,
        distortion: state.distortion,
        radio: !!state.radio,
        eightD: !!state.eightD,
        wetMix: state.wetMix,
      };
      state.presetId = id;
      state.name = name;
      state.emoji = emoji;
      state.bypass = false;
      applyDSPParams();
      saveCustomPresetsToStorage();
      saveState();
      notifyListeners();
      return id;
    },
    deleteCustomPreset(presetId) {
      if (!customPresets[presetId]) return;
      delete customPresets[presetId];
      if (state.presetId === presetId) {
        state.presetId = 'custom';
      }
      saveCustomPresetsToStorage();
      saveState();
      notifyListeners();
    },
    updateParams(patch) {
      Object.assign(state, patch);
      if (!('presetId' in patch)) {
        state.presetId = 'custom';
      }
      applyDSPParams();
      saveState();
      notifyListeners();
    },
    toggleBypass() {
      state.bypass = !state.bypass;
      applyDSPParams();
      saveState();
      notifyListeners();
    },
    getFrequencyData(targetArray) {
      if (!nodes || !nodes.analyser) return false;
      nodes.analyser.getByteFrequencyData(targetArray);
      return true;
    },
    subscribe(cb) {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
  };
})();
