(() => {
  if (window.__YTVC_UI_MOUNTED__) return;
  window.__YTVC_UI_MOUNTED__ = true;

  function initUI() {
    const engine = window.__YTVC_ENGINE__;
    if (!engine || !document.body) {
      setTimeout(initUI, 200);
      return;
    }

    const style = document.createElement('style');
    style.textContent = `
      #ytvc-root {
        position: fixed;
        bottom: 88px;
        right: 20px;
        z-index: 2147483647;
        font-family: "Roboto", "YouTube Sans", system-ui, -apple-system, sans-serif;
        color: #f1f1f1;
        user-select: none;
      }
      #ytvc-pill {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 9px 15px;
        border-radius: 999px;
        background: rgba(24, 24, 27, 0.92);
        backdrop-filter: blur(14px);
        border: 1px solid rgba(255, 255, 255, 0.16);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
        cursor: pointer;
        font-size: 13px;
        font-weight: 600;
        transition: transform 0.15s ease, border-color 0.15s ease, background 0.15s ease;
      }
      #ytvc-pill:hover {
        transform: translateY(-2px);
        border-color: rgba(255, 59, 92, 0.7);
        background: rgba(34, 34, 38, 0.96);
      }
      #ytvc-pill.active-fx {
        border-color: #ff3b5c;
        box-shadow: 0 0 18px rgba(255, 59, 92, 0.35);
      }
      #ytvc-pill-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #71717a;
      }
      #ytvc-pill.active-fx #ytvc-pill-dot {
        background: #ff3b5c;
        box-shadow: 0 0 8px #ff3b5c;
      }
      #ytvc-panel {
        display: none;
        width: 340px;
        max-height: calc(100vh - 120px);
        overflow-y: auto;
        margin-bottom: 10px;
        padding: 14px;
        border-radius: 16px;
        background: rgba(18, 18, 20, 0.95);
        backdrop-filter: blur(18px);
        border: 1px solid rgba(255, 255, 255, 0.14);
        box-shadow: 0 16px 48px rgba(0, 0, 0, 0.7);
      }
      #ytvc-panel.open {
        display: block;
      }
      #ytvc-panel::-webkit-scrollbar {
        width: 6px;
      }
      #ytvc-panel::-webkit-scrollbar-thumb {
        background: rgba(255, 255, 255, 0.2);
        border-radius: 3px;
      }
      .ytvc-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 10px;
      }
      .ytvc-title {
        font-size: 15px;
        font-weight: 700;
        letter-spacing: 0.2px;
      }
      .ytvc-actions {
        display: flex;
        gap: 6px;
      }
      .ytvc-btn {
        border: 1px solid rgba(255, 255, 255, 0.15);
        background: rgba(255, 255, 255, 0.08);
        color: #f1f1f1;
        border-radius: 8px;
        padding: 4px 9px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        transition: background 0.12s ease;
      }
      .ytvc-btn:hover {
        background: rgba(255, 255, 255, 0.18);
      }
      .ytvc-btn.bypassed {
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(239, 68, 68, 0.6);
        color: #fca5a5;
      }
      .ytvc-btn.on {
        background: rgba(34, 197, 94, 0.2);
        border-color: rgba(34, 197, 94, 0.55);
        color: #86efac;
      }
      #ytvc-viz {
        width: 100%;
        height: 36px;
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.35);
        margin-bottom: 12px;
        display: block;
      }
      .ytvc-section-label {
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: #a1a1aa;
        margin: 8px 0 6px;
        font-weight: 600;
      }
      .ytvc-presets {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        margin-bottom: 10px;
      }
      .ytvc-preset-btn {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 10px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.05);
        color: #e4e4e7;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
        text-align: left;
        transition: all 0.12s ease;
      }
      .ytvc-preset-btn:hover {
        background: rgba(255, 255, 255, 0.12);
      }
      .ytvc-preset-btn.selected {
        background: rgba(255, 59, 92, 0.22);
        border-color: #ff3b5c;
        color: #ffffff;
        font-weight: 600;
      }
      .ytvc-preset-custom {
        justify-content: space-between;
        padding-right: 6px;
      }
      .ytvc-preset-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .ytvc-preset-del {
        border: none;
        background: rgba(255, 255, 255, 0.08);
        color: #a1a1aa;
        border-radius: 5px;
        width: 18px;
        height: 18px;
        line-height: 16px;
        text-align: center;
        font-size: 11px;
        cursor: pointer;
        flex-shrink: 0;
        padding: 0;
      }
      .ytvc-preset-del:hover {
        background: rgba(239, 68, 68, 0.35);
        color: #fecaca;
      }
      .ytvc-save-row {
        display: flex;
        gap: 6px;
        margin-bottom: 10px;
      }
      .ytvc-save-input {
        flex: 1;
        min-width: 0;
        padding: 6px 9px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.06);
        color: #f4f4f5;
        font-size: 12px;
        outline: none;
      }
      .ytvc-save-input:focus {
        border-color: #ff3b5c;
      }
      .ytvc-save-btn {
        padding: 6px 11px;
        border-radius: 8px;
        border: 1px solid rgba(255, 59, 92, 0.65);
        background: rgba(255, 59, 92, 0.25);
        color: #ffffff;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }
      .ytvc-save-btn:hover {
        background: rgba(255, 59, 92, 0.42);
      }
      .ytvc-slider-row {
        margin-bottom: 8px;
      }
      .ytvc-slider-head {
        display: flex;
        justify-content: space-between;
        font-size: 12px;
        color: #d4d4d8;
        margin-bottom: 2px;
      }
      .ytvc-slider-val {
        color: #ff6b81;
        font-variant-numeric: tabular-nums;
        font-weight: 600;
      }
      .ytvc-range {
        width: 100%;
        accent-color: #ff3b5c;
        cursor: pointer;
        height: 4px;
      }
      .ytvc-toggles {
        display: flex;
        gap: 8px;
        margin-top: 8px;
      }
      .ytvc-toggle-btn {
        flex: 1;
        padding: 7px;
        border-radius: 8px;
        border: 1px solid rgba(255, 255, 255, 0.12);
        background: rgba(255, 255, 255, 0.05);
        color: #d4d4d8;
        font-size: 12px;
        font-weight: 500;
        cursor: pointer;
      }
      .ytvc-toggle-btn.active {
        background: rgba(255, 59, 92, 0.25);
        border-color: #ff3b5c;
        color: #fff;
      }
    `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'ytvc-root';

    const panel = document.createElement('div');
    panel.id = 'ytvc-panel';

    // Header
    const header = document.createElement('div');
    header.className = 'ytvc-header';
    const title = document.createElement('div');
    title.className = 'ytvc-title';
    title.textContent = '🎙️ Voice Changer Studio';
    const actions = document.createElement('div');
    actions.className = 'ytvc-actions';

    const bypassBtn = document.createElement('button');
    bypassBtn.className = 'ytvc-btn on';
    bypassBtn.textContent = 'FX ON';
    bypassBtn.onclick = () => engine.toggleBypass();

    const resetBtn = document.createElement('button');
    resetBtn.className = 'ytvc-btn';
    resetBtn.textContent = 'Reset';
    resetBtn.onclick = () => engine.setPreset('normal');

    const closeBtn = document.createElement('button');
    closeBtn.className = 'ytvc-btn';
    closeBtn.textContent = '✕';
    closeBtn.onclick = () => panel.classList.remove('open');

    actions.append(bypassBtn, resetBtn, closeBtn);
    header.append(title, actions);
    panel.appendChild(header);

    // Visualizer
    const canvas = document.createElement('canvas');
    canvas.id = 'ytvc-viz';
    canvas.width = 310;
    canvas.height = 36;
    panel.appendChild(canvas);

    // Presets
    const presetLabel = document.createElement('div');
    presetLabel.className = 'ytvc-section-label';
    presetLabel.textContent = 'Voice Presets';
    panel.appendChild(presetLabel);

    const presetGrid = document.createElement('div');
    presetGrid.className = 'ytvc-presets';
    let presetButtons = {};

    function renderPresetBoard() {
      while (presetGrid.firstChild) {
        presetGrid.removeChild(presetGrid.firstChild);
      }
      presetButtons = {};

      for (const [id, preset] of Object.entries(engine.PRESETS)) {
        const btn = document.createElement('button');
        btn.className = 'ytvc-preset-btn';
        btn.textContent = `${preset.emoji} ${preset.name}`;
        btn.onclick = () => engine.setPreset(id);
        presetButtons[id] = btn;
        presetGrid.appendChild(btn);
      }

      const customPresets = engine.getCustomPresets ? engine.getCustomPresets() : {};
      for (const [id, preset] of Object.entries(customPresets)) {
        const btn = document.createElement('button');
        btn.className = 'ytvc-preset-btn ytvc-preset-custom';
        const lbl = document.createElement('span');
        lbl.className = 'ytvc-preset-label';
        lbl.textContent = `${preset.emoji || '🎛️'} ${preset.name}`;

        const del = document.createElement('span');
        del.className = 'ytvc-preset-del';
        del.textContent = '×';
        del.title = 'Remove from board';
        del.onclick = (e) => {
          e.stopPropagation();
          engine.deleteCustomPreset(id);
        };

        btn.append(lbl, del);
        btn.onclick = () => engine.setPreset(id);
        presetButtons[id] = btn;
        presetGrid.appendChild(btn);
      }
    }

    renderPresetBoard();
    panel.appendChild(presetGrid);

    // Save custom voice to board
    const saveRow = document.createElement('div');
    saveRow.className = 'ytvc-save-row';
    const saveInput = document.createElement('input');
    saveInput.type = 'text';
    saveInput.className = 'ytvc-save-input';
    saveInput.placeholder = 'Name custom voice...';
    saveInput.maxLength = 24;

    const saveBtn = document.createElement('button');
    saveBtn.className = 'ytvc-save-btn';
    saveBtn.textContent = '+ Save to Board';

    function handleSaveToBoard() {
      engine.saveCustomPreset(saveInput.value);
      saveInput.value = '';
    }
    saveBtn.onclick = handleSaveToBoard;
    saveInput.onkeydown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSaveToBoard();
      }
    };

    saveRow.append(saveInput, saveBtn);
    panel.appendChild(saveRow);

    // Sliders
    const customLabel = document.createElement('div');
    customLabel.className = 'ytvc-section-label';
    customLabel.textContent = 'Fine Tune';
    panel.appendChild(customLabel);

    const sliderDefs = [
      { key: 'pitch', label: 'Pitch Shift', min: -12, max: 12, step: 0.5, fmt: (v) => `${v > 0 ? '+' : ''}${v.toFixed(1)} st` },
      { key: 'speed', label: 'Speed', min: 0.5, max: 1.5, step: 0.05, fmt: (v) => `${v.toFixed(2)}x` },
      { key: 'ringMix', label: 'Robotize (Ring Mod)', min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'reverb', label: 'Reverb', min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'echo', label: 'Echo', min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'distortion', label: 'Grit / Distortion', min: 0, max: 1, step: 0.02, fmt: (v) => `${Math.round(v * 100)}%` },
      { key: 'bass', label: 'Bass EQ', min: -12, max: 12, step: 1, fmt: (v) => `${v > 0 ? '+' : ''}${v} dB` },
      { key: 'treble', label: 'Treble EQ', min: -12, max: 12, step: 1, fmt: (v) => `${v > 0 ? '+' : ''}${v} dB` },
    ];

    const sliderRefs = {};
    for (const def of sliderDefs) {
      const row = document.createElement('div');
      row.className = 'ytvc-slider-row';

      const head = document.createElement('div');
      head.className = 'ytvc-slider-head';
      const lbl = document.createElement('span');
      lbl.textContent = def.label;
      const valSpan = document.createElement('span');
      valSpan.className = 'ytvc-slider-val';
      head.append(lbl, valSpan);

      const input = document.createElement('input');
      input.type = 'range';
      input.className = 'ytvc-range';
      input.min = String(def.min);
      input.max = String(def.max);
      input.step = String(def.step);
      input.oninput = () => {
        engine.updateParams({ [def.key]: parseFloat(input.value) });
      };

      row.append(head, input);
      panel.appendChild(row);
      sliderRefs[def.key] = { input, valSpan, fmt: def.fmt };
    }

    // Toggles
    const toggles = document.createElement('div');
    toggles.className = 'ytvc-toggles';

    const radioBtn = document.createElement('button');
    radioBtn.className = 'ytvc-toggle-btn';
    radioBtn.textContent = '📻 Radio Filter';
    radioBtn.onclick = () => engine.updateParams({ radio: !engine.getState().radio });

    const eightDBtn = document.createElement('button');
    eightDBtn.className = 'ytvc-toggle-btn';
    eightDBtn.textContent = '🎧 8D Auto-Pan';
    eightDBtn.onclick = () => engine.updateParams({ eightD: !engine.getState().eightD });

    toggles.append(radioBtn, eightDBtn);
    panel.appendChild(toggles);

    // Floating pill
    const pill = document.createElement('div');
    pill.id = 'ytvc-pill';
    const dot = document.createElement('span');
    dot.id = 'ytvc-pill-dot';
    const pillText = document.createElement('span');
    pill.append(dot, pillText);
    pill.onclick = () => panel.classList.toggle('open');

    root.append(panel, pill);
    document.body.appendChild(root);

    function syncUI(st) {
      renderPresetBoard();
      const customPresets = engine.getCustomPresets ? engine.getCustomPresets() : {};
      const activePreset = engine.PRESETS[st.presetId] || customPresets[st.presetId];
      const label = activePreset ? `${activePreset.emoji || '🎛️'} ${activePreset.name}` : '🎛️ Custom';
      pillText.textContent = st.bypass ? `Bypassed (${label})` : `Voice: ${label}`;
      const isEffectActive = !st.bypass && st.presetId !== 'normal';
      pill.classList.toggle('active-fx', isEffectActive);

      bypassBtn.textContent = st.bypass ? 'BYPASSED' : 'FX ON';
      bypassBtn.className = st.bypass ? 'ytvc-btn bypassed' : 'ytvc-btn on';

      for (const [id, btn] of Object.entries(presetButtons)) {
        btn.classList.toggle('selected', st.presetId === id);
      }

      for (const [key, ref] of Object.entries(sliderRefs)) {
        const v = st[key];
        ref.input.value = String(v);
        ref.valSpan.textContent = ref.fmt(v);
      }

      radioBtn.classList.toggle('active', !!st.radio);
      eightDBtn.classList.toggle('active', !!st.eightD);
    }

    syncUI(engine.getState());
    engine.subscribe(syncUI);

    // Spectrum visualizer loop
    const ctx2d = canvas.getContext('2d');
    const freqData = new Uint8Array(64);
    function drawViz() {
      requestAnimationFrame(drawViz);
      if (!panel.classList.contains('open')) return;
      ctx2d.clearRect(0, 0, canvas.width, canvas.height);
      const ok = engine.getFrequencyData(freqData);
      if (!ok) return;
      const barCount = 32;
      const barW = canvas.width / barCount;
      for (let i = 0; i < barCount; i++) {
        const v = freqData[i] / 255;
        const h = Math.max(2, v * (canvas.height - 4));
        ctx2d.fillStyle = v > 0.7 ? '#ff3b5c' : '#fb7185';
        ctx2d.fillRect(i * barW + 2, canvas.height - h, barW - 4, h);
      }
    }
    drawViz();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }
})();
