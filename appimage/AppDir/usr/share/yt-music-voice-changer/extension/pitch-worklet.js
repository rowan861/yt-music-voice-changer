// Stereo Dual-Tap Hann-Windowed Pitch Shifter + Ring Modulator AudioWorkletProcessor

class PitchRingProcessor extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      {
        name: 'pitchRatio',
        defaultValue: 1.0,
        minValue: 0.25,
        maxValue: 4.0,
        automationRate: 'k-rate',
      },
      {
        name: 'ringMix',
        defaultValue: 0.0,
        minValue: 0.0,
        maxValue: 1.0,
        automationRate: 'k-rate',
      },
      {
        name: 'ringFreq',
        defaultValue: 65.0,
        minValue: 10.0,
        maxValue: 800.0,
        automationRate: 'k-rate',
      },
    ];
  }

  constructor() {
    super();
    this.bufferSize = 8192;
    this.bufferMask = this.bufferSize - 1;
    this.windowSize = 2048; // ~42.6ms at 48kHz
    this.buffers = [
      new Float32Array(this.bufferSize),
      new Float32Array(this.bufferSize),
    ];
    this.writeIndex = 0;
    this.phase = 0.0;
    this.ringPhase = 0.0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    if (!input || input.length === 0 || !output || output.length === 0) {
      return true;
    }

    const pitchRatio = parameters.pitchRatio[0];
    const ringMix = parameters.ringMix[0];
    const ringFreq = parameters.ringFreq[0];

    const numChannels = Math.min(input.length, output.length, 2);
    const numSamples = output[0].length;
    const bufMask = this.bufferMask;
    const W = this.windowSize;
    const phaseInc = (1.0 - pitchRatio) / W;
    const ringInc = (2.0 * Math.PI * ringFreq) / sampleRate;
    const bypassPitch = Math.abs(pitchRatio - 1.0) < 0.001;

    for (let i = 0; i < numSamples; i++) {
      const wIdx = this.writeIndex;

      // Advance pitch-shift phase
      let pA = this.phase;
      pA += phaseInc;
      if (pA >= 1.0) pA -= 1.0;
      else if (pA < 0.0) pA += 1.0;
      this.phase = pA;

      let pB = pA + 0.5;
      if (pB >= 1.0) pB -= 1.0;

      // Raised-cosine crossfade gains (sum to 1.0)
      const gA = 0.5 * (1.0 - Math.cos(2.0 * Math.PI * pA));
      const gB = 1.0 - gA;

      const delayA = pA * W + 1.0;
      const delayB = pB * W + 1.0;

      // Ring modulator carrier
      let carrier = 1.0;
      if (ringMix > 0.001) {
        carrier = Math.sin(this.ringPhase);
        this.ringPhase += ringInc;
        if (this.ringPhase > 2.0 * Math.PI) {
          this.ringPhase -= 2.0 * Math.PI;
        }
      }

      for (let ch = 0; ch < numChannels; ch++) {
        const inSample = input[ch][i];
        const buf = this.buffers[ch];
        buf[wIdx] = inSample;

        let pitched;
        if (bypassPitch) {
          pitched = inSample;
        } else {
          // Tap A with linear interpolation
          const posA = wIdx - delayA;
          const idxA0 = Math.floor(posA) & bufMask;
          const idxA1 = (idxA0 + 1) & bufMask;
          const fracA = posA - Math.floor(posA);
          const sA = buf[idxA0] + fracA * (buf[idxA1] - buf[idxA0]);

          // Tap B with linear interpolation
          const posB = wIdx - delayB;
          const idxB0 = Math.floor(posB) & bufMask;
          const idxB1 = (idxB0 + 1) & bufMask;
          const fracB = posB - Math.floor(posB);
          const sB = buf[idxB0] + fracB * (buf[idxB1] - buf[idxB0]);

          pitched = sA * gA + sB * gB;
        }

        if (ringMix > 0.001) {
          const modulated = pitched * carrier;
          output[ch][i] = pitched * (1.0 - ringMix) + modulated * ringMix;
        } else {
          output[ch][i] = pitched;
        }
      }

      // If mono input to stereo output, mirror channel 0
      if (numChannels === 1 && output.length > 1) {
        output[1][i] = output[0][i];
      }

      this.writeIndex = (wIdx + 1) & bufMask;
    }

    return true;
  }
}

registerProcessor('pitch-ring-processor', PitchRingProcessor);
