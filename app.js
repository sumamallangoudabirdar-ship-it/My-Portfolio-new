/* ==========================================================================
   LEAFGUARD AI — PLANT FOLIAGE SEGMENTATION & CNN API CLIENT
   Real HSV chlorophyll / chlorosis / necrosis segmentation on Canvas +
   optional Python Flask + CNN API (http://127.0.0.1:5003).
========================================================================== */

(() => {
  'use strict';

  const API_BASE = 'http://127.0.0.1:5003/api';
  const HISTORY_KEY = 'leafguard-ai-history-v1';

  const state = {
    sourceImage: null,
    fileName: '',
    sensitivity: 2, // 1=Conservative, 2=Standard, 3=High
    backendOnline: false,
    history: []
  };

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));

  const toastEl = $('#lg-toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2800);
  }

  function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === rn) h = ((gn - bn) / d) % 6;
      else if (max === gn) h = (bn - rn) / d + 2;
      else h = (rn - gn) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function analyzeAndSegmentLeaf() {
    if (!state.sourceImage) return null;

    const origCanvas = $('#lg-canvas-orig');
    const maskCanvas = $('#lg-canvas-mask');
    const oCtx = origCanvas.getContext('2d', { willReadFrequently: true });
    const mCtx = maskCanvas.getContext('2d', { willReadFrequently: true });

    const cw = origCanvas.width;
    const ch = origCanvas.height;
    oCtx.clearRect(0, 0, cw, ch);
    mCtx.clearRect(0, 0, cw, ch);

    const scale = Math.min(cw / state.sourceImage.width, ch / state.sourceImage.height);
    const dw = Math.round(state.sourceImage.width * scale);
    const dh = Math.round(state.sourceImage.height * scale);
    const dx = Math.round((cw - dw) / 2);
    const dy = Math.round((ch - dh) / 2);

    oCtx.drawImage(state.sourceImage, dx, dy, dw, dh);
    const srcData = oCtx.getImageData(dx, dy, dw, dh);
    const outData = new ImageData(dw, dh);
    const s = srcData.data;
    const d = outData.data;

    let leafPixels = 0;
    let healthyCount = 0;
    let chlorosisCount = 0;
    let necroticCount = 0;

    // Sensitivity adjustment for brown/yellow lesion detection
    const yellowHueMax = state.sensitivity === 1 ? 62 : state.sensitivity === 2 ? 70 : 78;

    for (let i = 0; i < s.length; i += 4) {
      const r = s[i];
      const g = s[i + 1];
      const b = s[i + 2];
      const { h, s: sat, v } = rgbToHsv(r, g, b);

      // Separate background (very dark or neutral gray/white) from botanical tissue
      const isFoliage = sat > 0.14 && v > 0.12 && v < 0.96;

      if (!isFoliage) {
        d[i] = Math.round(r * 0.4);
        d[i + 1] = Math.round(g * 0.4);
        d[i + 2] = Math.round(b * 0.4);
        d[i + 3] = 255;
        continue;
      }

      leafPixels++;
      if (h >= 78 && h <= 165 && g >= r) {
        healthyCount++;
        // Subtle emerald boost on healthy leaf tissue
        d[i] = Math.min(255, Math.round(r * 0.92));
        d[i + 1] = Math.min(255, Math.round(g * 1.12));
        d[i + 2] = Math.min(255, Math.round(b * 0.95));
      } else if (h >= 36 && h < yellowHueMax) {
        chlorosisCount++;
        // Highlight chlorosis in amber
        d[i] = Math.min(255, Math.round(r * 0.55 + 245 * 0.45));
        d[i + 1] = Math.min(255, Math.round(g * 0.55 + 158 * 0.45));
        d[i + 2] = Math.round(b * 0.4);
      } else {
        necroticCount++;
        // Highlight necrotic lesions in vivid red-orange
        d[i] = Math.min(255, Math.round(r * 0.45 + 239 * 0.55));
        d[i + 1] = Math.round(g * 0.45 + 30);
        d[i + 2] = Math.round(b * 0.45 + 30);
      }
      d[i + 3] = 255;
    }

    mCtx.putImageData(outData, dx, dy);
    $('#lg-empty-orig').hidden = true;
    $('#lg-empty-mask').hidden = true;

    const denom = Math.max(1, leafPixels);
    const healthyPct = ((healthyCount / denom) * 100).toFixed(1);
    const chlorosisPct = ((chlorosisCount / denom) * 100).toFixed(1);
    const necroticPct = ((necroticCount / denom) * 100).toFixed(1);
    const lesionPct = (((chlorosisCount + necroticCount) / denom) * 100).toFixed(1);

    const severity =
      Number(lesionPct) < 8 ? 'Low' : Number(lesionPct) < 25 ? 'Moderate' : 'High';

    $('#lg-dim-badge').textContent = `${state.sourceImage.width}×${state.sourceImage.height}`;
    $('#pill-lesion').textContent = `${lesionPct}%`;
    $('#pill-severity').textContent = severity;

    $('#pct-healthy').textContent = `${healthyPct}%`;
    $('#bar-healthy').style.width = `${healthyPct}%`;
    $('#pct-chlorosis').textContent = `${chlorosisPct}%`;
    $('#bar-chlorosis').style.width = `${chlorosisPct}%`;
    $('#pct-necrotic').textContent = `${necroticPct}%`;
    $('#bar-necrotic').style.width = `${necroticPct}%`;

    const actions = $('#lg-quick-actions');
    if (actions) {
      if (Number(lesionPct) < 8) {
        actions.innerHTML =
          '<li>Low foliar discoloration detected; maintain routine watering and weekly inspection.</li>' +
          '<li>Connect Flask CNN API for pathogen-level verification if spots appear.</li>';
      } else {
        actions.innerHTML =
          `<li>Observed ${lesionPct}% chlorotic/necrotic foliage area (${severity} severity).</li>` +
          '<li>Prune heavily spotted leaves and avoid overhead misting to reduce fungal spread.</li>' +
          '<li>Run the trained Flask CNN backend (port 5003) for species-specific treatment confirmation.</li>';
      }
    }

    return { lesionPct, severity };
  }

  function createSyntheticLeafSample() {
    const c = document.createElement('canvas');
    c.width = 440;
    c.height = 320;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#0c120e';
    ctx.fillRect(0, 0, 440, 320);

    // Leaf shape
    ctx.fillStyle = '#2d8a4e';
    ctx.beginPath();
    ctx.moveTo(220, 34);
    ctx.bezierCurveTo(328, 70, 336, 224, 220, 286);
    ctx.bezierCurveTo(104, 224, 112, 70, 220, 34);
    ctx.fill();

    // Central vein
    ctx.strokeStyle = '#52b778';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(220, 44);
    ctx.lineTo(220, 282);
    ctx.stroke();

    // Synthetic chlorotic halos + necrotic spots
    const spots = [
      { x: 175, y: 128, r: 17 },
      { x: 256, y: 158, r: 21 },
      { x: 186, y: 205, r: 14 }
    ];
    spots.forEach((sp) => {
      ctx.fillStyle = '#eab308';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r + 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#6b3b1f';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    });

    return c;
  }

  async function checkBackend() {
    const dot = $('#lg-api-dot');
    const txt = $('#lg-api-text');
    try {
      const ctrl = new AbortController();
      setTimeout(() => ctrl.abort(), 1400);
      const res = await fetch(`${API_BASE}/health`, { signal: ctrl.signal });
      if (res.ok) {
        state.backendOnline = true;
        if (txt) txt.textContent = 'Flask CNN API Connected';
        $('#lg-cnn-badge').textContent = 'Live CNN API';
        return;
      }
    } catch {}
    state.backendOnline = false;
    if (dot && txt) txt.textContent = 'Client OpenCV Active';
    $('#lg-cnn-badge').textContent = 'Static Mode';
  }

  function renderHistory() {
    const tbody = $('#lg-history-body');
    if (!tbody) return;
    if (state.history.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" class="lg-empty-cell">No scans recorded yet.</td></tr>';
      return;
    }
    tbody.innerHTML = state.history
      .map(
        (h) => `
        <tr>
          <td>${h.name}</td>
          <td>${h.lesionPct}%</td>
          <td>${h.severity}</td>
          <td>${h.diagnosis}</td>
          <td>${h.time}</td>
        </tr>`
      )
      .join('');
  }

  async function handleLeafImage(imgEl, name, rawFile = null) {
    state.sourceImage = imgEl;
    state.fileName = name;
    $('#lg-doc-title').textContent = name;

    const seg = analyzeAndSegmentLeaf();
    let diagnosis = 'Pending CNN Model';
    let confidence = '—';

    if (rawFile && state.backendOnline) {
      try {
        const fd = new FormData();
        fd.append('image', rawFile);
        const res = await fetch(`${API_BASE}/scan`, { method: 'POST', body: fd });
        if (res.ok) {
          const data = await res.json();
          if (data.prediction) diagnosis = data.prediction;
          if (data.confidence != null) confidence = `${data.confidence}%`;
        }
      } catch {}
    }

    $('#lg-disease-name').textContent = diagnosis;
    $('#lg-confidence').textContent = confidence;

    state.history.unshift({
      name,
      lesionPct: seg?.lesionPct || '0.0',
      severity: seg?.severity || 'Low',
      diagnosis,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    });
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, 15)));
    } catch {}
    renderHistory();
    showToast(`Analyzed "${name}" (${seg?.lesionPct}% discolored foliage)`);
  }

  function switchView(name) {
    $$('.lg-nav-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.view === name));
    $$('.lg-view').forEach((v) => {
      const match = v.id === `view-${name}`;
      v.classList.toggle('is-active', match);
      v.hidden = !match;
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    try {
      const saved = localStorage.getItem(HISTORY_KEY);
      if (saved) state.history = JSON.parse(saved) || [];
    } catch {}
    renderHistory();
    checkBackend();

    $$('.lg-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.dataset.view);
        $('#lg-sidebar')?.classList.remove('is-open');
      });
    });

    $('#lg-mobile-btn')?.addEventListener('click', () => {
      $('#lg-sidebar')?.classList.toggle('is-open');
    });

    const dz = $('#lg-dropzone');
    const fi = $('#lg-file-input');
    dz?.addEventListener('click', () => fi?.click());
    dz?.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('is-dragover');
    });
    dz?.addEventListener('dragleave', () => dz.classList.remove('is-dragover'));
    dz?.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('is-dragover');
      const f = e.dataTransfer?.files?.[0];
      if (f) readLeafFile(f);
    });
    fi?.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (f) readLeafFile(f);
      fi.value = '';
    });

    function readLeafFile(file) {
      if (!file.type.startsWith('image/')) {
        showToast('Please upload a valid leaf image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => handleLeafImage(img, file.name, file);
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }

    $('#lg-sample-btn')?.addEventListener('click', () => {
      const c = createSyntheticLeafSample();
      handleLeafImage(c, 'Synthetic_Blight_Leaf.png', null);
    });

    $('#lg-threshold-slider')?.addEventListener('input', (e) => {
      state.sensitivity = Number(e.target.value);
      const labels = { 1: 'Conservative', 2: 'Standard', 3: 'High' };
      $('#val-threshold').textContent = labels[state.sensitivity] || 'Standard';
      analyzeAndSegmentLeaf();
    });

    $('#lg-clear-history')?.addEventListener('click', () => {
      state.history = [];
      try {
        localStorage.removeItem(HISTORY_KEY);
      } catch {}
      renderHistory();
      showToast('Scan log cleared');
    });
  });
})();
