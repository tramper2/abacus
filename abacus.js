/**
 * abacus.js — Interactive Abacus Component
 * Renders an SVG-based soroban (Japanese/Korean 1-5 abacus)
 * with full click interaction and value computation.
 */

'use strict';

/* ===================================================
   ABACUS CONSTANTS
   =================================================== */
const ABACUS_CONFIG = {
  COLS: 7,            // number of rods (columns)
  EARTH_BEADS: 4,     // beads below separator
  HEAVEN_BEADS: 1,    // beads above separator
  BEAD_W: 28,         // bead width (ellipse rx)
  BEAD_H: 14,         // bead half-height (ellipse ry)
  ROD_GAP: 48,        // horizontal gap between rods
  FRAME_PAD_X: 36,    // horizontal padding of frame
  FRAME_PAD_Y: 20,    // vertical padding
  SEP_HEIGHT: 3,      // separator bar height
  SEP_GAP: 10,        // extra gap around separator
};

const C = ABACUS_CONFIG;
const HEAVEN_SECTION_H = 60;        // height of heaven section
const EARTH_SECTION_H  = 4 * (C.BEAD_H * 2 + 6) + 20;  // height of earth section
const SEP_Y = C.FRAME_PAD_Y + HEAVEN_SECTION_H;
const ABACUS_H = C.FRAME_PAD_Y * 2 + HEAVEN_SECTION_H + C.SEP_HEIGHT + EARTH_SECTION_H;
const ABACUS_W = C.FRAME_PAD_X * 2 + (C.COLS - 1) * C.ROD_GAP;

/* ===================================================
   ABACUS CLASS
   =================================================== */
class Abacus {
  /**
   * @param {string} containerId  — id of the DOM element to render into
   * @param {Object} [opts]
   * @param {number} [opts.cols=7]          — number of columns (rods)
   * @param {number} [opts.scale=1]         — SVG scale factor
   * @param {function} [opts.onChange]      — callback(value) when value changes
   * @param {boolean}  [opts.readonly=false] — disable interaction
   */
  constructor(containerId, opts = {}) {
    this.containerId = containerId;
    this.cols   = opts.cols  ?? C.COLS;
    this.scale  = opts.scale ?? 1;
    this.readonly  = opts.readonly  ?? false;
    this.onChange  = opts.onChange  ?? null;

    // State: for each column, track which beads are "active" (pushed toward sep)
    // heavenState[col] = 0 or 1  (heaven bead active if 1)
    // earthState[col]  = 0..4     (how many earth beads are active)
    this.heavenState = new Array(this.cols).fill(0);
    this.earthState  = new Array(this.cols).fill(0);

    this._render();
    this._attachEvents();
  }

  /* ---------- Public API ---------- */

  /** Reset all beads to 0 */
  reset() {
    this.heavenState.fill(0);
    this.earthState.fill(0);
    this._updateAllBeads();
    this._notifyChange();
  }

  /** Get current numeric value */
  getValue() {
    let val = 0;
    for (let c = 0; c < this.cols; c++) {
      const place = Math.pow(10, this.cols - 1 - c);
      const digit = this.heavenState[c] * 5 + this.earthState[c];
      val += digit * place;
    }
    return val;
  }

  /**
   * Set abacus to display a specific value.
   * @param {number} n — non-negative integer
   */
  setValue(n) {
    n = Math.max(0, Math.floor(n));
    for (let c = this.cols - 1; c >= 0; c--) {
      const place = Math.pow(10, this.cols - 1 - c);
      const digit = Math.floor(n / place) % 10;
      this.heavenState[c] = digit >= 5 ? 1 : 0;
      this.earthState[c]  = digit % 5;
    }
    this._updateAllBeads();
  }

  /** Animate showing a target value step by step */
  async animateTo(n, delayMs = 80) {
    this.setValue(n);
    // Simply update — more elaborate animations could be added
    this._updateAllBeads();
  }

  /** Destroy and remove SVG */
  destroy() {
    const el = document.getElementById(this.containerId);
    if (el) el.innerHTML = '';
  }

  /* ---------- SVG Rendering ---------- */

  _render() {
    const el = document.getElementById(this.containerId);
    if (!el) return;

    const w = ABACUS_W;
    const h = ABACUS_H;
    const svgW = w * this.scale;
    const svgH = h * this.scale;

    const svg = this._svg('svg', {
      id: `abacus-svg-${this.containerId}`,
      class: 'abacus-svg',
      viewBox: `0 0 ${w} ${h}`,
      width: svgW,
      height: svgH,
      role: 'img',
      'aria-label': '인터랙티브 주판',
    });

    svg.appendChild(this._buildDefs());
    svg.appendChild(this._buildFrame(w, h));

    this._rodEls  = [];
    this._beadEls = { heaven: [], earth: [] }; // [col][beadIdx]

    for (let c = 0; c < this.cols; c++) {
      this._beadEls.heaven[c] = [];
      this._beadEls.earth[c]  = [];
      const rodX = C.FRAME_PAD_X + c * C.ROD_GAP;
      svg.appendChild(this._buildRod(c, rodX, h));
      svg.appendChild(this._buildHeavenBead(c, rodX));
      for (let b = 0; b < C.EARTH_BEADS; b++) {
        svg.appendChild(this._buildEarthBead(c, b, rodX));
      }
    }

    // Column value labels (ones, tens, hundreds…)
    svg.appendChild(this._buildLabels(w, h));

    el.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'abacus-svg-wrap';
    wrap.appendChild(svg);
    el.appendChild(wrap);
  }

  _buildDefs() {
    const defs = this._svg('defs');
    defs.innerHTML = `
      <linearGradient id="frameGradient" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7a4f2a"/>
        <stop offset="50%" stop-color="#5c3a1e"/>
        <stop offset="100%" stop-color="#3b220e"/>
      </linearGradient>
      <linearGradient id="rodGradient" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#a07810"/>
        <stop offset="50%" stop-color="#e8b422"/>
        <stop offset="100%" stop-color="#a07810"/>
      </linearGradient>
      <radialGradient id="heavenBeadGradient" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#fde68a"/>
        <stop offset="60%" stop-color="#f59e0b"/>
        <stop offset="100%" stop-color="#92400e"/>
      </radialGradient>
      <radialGradient id="heavenBeadActiveGradient" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#fff"/>
        <stop offset="40%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#d97706"/>
      </radialGradient>
      <radialGradient id="earthBeadGradient" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#a5b4fc"/>
        <stop offset="60%" stop-color="#6366f1"/>
        <stop offset="100%" stop-color="#3730a3"/>
      </radialGradient>
      <radialGradient id="earthBeadActiveGradient" cx="35%" cy="30%" r="65%">
        <stop offset="0%" stop-color="#e0e7ff"/>
        <stop offset="40%" stop-color="#818cf8"/>
        <stop offset="100%" stop-color="#4338ca"/>
      </radialGradient>
      <filter id="beadShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="1" dy="2" stdDeviation="2" flood-opacity="0.4"/>
      </filter>
    `;
    return defs;
  }

  _buildFrame(w, h) {
    const g = this._svg('g', { class: 'abacus-frame' });
    // Outer frame
    g.appendChild(this._svg('rect', {
      x: 0, y: 0, width: w, height: h,
      rx: 12, ry: 12,
      class: 'abacus-frame-outer',
    }));
    // Inner recess
    g.appendChild(this._svg('rect', {
      x: 6, y: 6, width: w - 12, height: h - 12,
      rx: 8, ry: 8,
      fill: '#2d1a08', opacity: 0.5,
    }));
    // Separator bar
    g.appendChild(this._svg('rect', {
      x: 8, y: SEP_Y - 1, width: w - 16, height: C.SEP_HEIGHT + 2,
      fill: 'url(#rodGradient)', rx: 2,
      class: 'abacus-separator-line',
    }));
    return g;
  }

  _buildRod(col, x, h) {
    return this._svg('line', {
      class: 'abacus-rod',
      x1: x, y1: C.FRAME_PAD_Y,
      x2: x, y2: h - C.FRAME_PAD_Y,
    });
  }

  _buildHeavenBead(col, x) {
    const rx = C.BEAD_W / 2;
    const ry = C.BEAD_H;
    // Heaven bead: 1 bead above separator
    // Inactive: near top; Active: near separator
    const inactiveY = C.FRAME_PAD_Y + ry + 4;
    const activeY   = SEP_Y - ry - 4;

    const g = this._svg('g', {
      class: 'bead heaven-bead',
      'data-col': col,
      'data-type': 'heaven',
      style: `cursor:${this.readonly ? 'default' : 'pointer'}`,
      transform: `translate(${x}, ${inactiveY})`,
    });
    g.dataset.inactiveY = inactiveY;
    g.dataset.activeY   = activeY;
    g.dataset.col       = col;
    g.dataset.type      = 'heaven';

    g.appendChild(this._svg('ellipse', { rx, ry, class: 'bead-body-heaven', filter: 'url(#beadShadow)' }));
    g.appendChild(this._svg('ellipse', { rx: rx * 0.5, ry: ry * 0.4, cx: -rx * 0.2, cy: -ry * 0.3, class: 'bead-shine' }));
    g.appendChild(this._svg('ellipse', { rx, ry, class: 'bead-rim' }));

    this._beadEls.heaven[col][0] = g;
    return g;
  }

  _buildEarthBead(col, idx, x) {
    const rx = C.BEAD_W / 2;
    const ry = C.BEAD_H;
    const beadSlotH = ry * 2 + 6;
    const earthTop  = SEP_Y + C.SEP_HEIGHT + 6;

    // Inactive: near bottom (each bead stacked from bottom)
    // bead idx=0 is the one closest to separator
    const inactiveY = earthTop + (C.EARTH_BEADS - 1 - idx) * beadSlotH + ry + (EARTH_SECTION_H - C.EARTH_BEADS * beadSlotH) / 2 + 4;
    const activeY   = earthTop + idx * beadSlotH + ry + 4;

    const g = this._svg('g', {
      class: 'bead earth-bead',
      'data-col': col,
      'data-type': 'earth',
      'data-idx': idx,
      style: `cursor:${this.readonly ? 'default' : 'pointer'}`,
      transform: `translate(${x}, ${inactiveY})`,
    });
    g.dataset.inactiveY = inactiveY;
    g.dataset.activeY   = activeY;
    g.dataset.col       = col;
    g.dataset.type      = 'earth';
    g.dataset.idx       = idx;

    g.appendChild(this._svg('ellipse', { rx, ry, class: 'bead-body-earth', filter: 'url(#beadShadow)' }));
    g.appendChild(this._svg('ellipse', { rx: rx * 0.5, ry: ry * 0.4, cx: -rx * 0.2, cy: -ry * 0.3, class: 'bead-shine' }));
    g.appendChild(this._svg('ellipse', { rx, ry, class: 'bead-rim' }));

    this._beadEls.earth[col][idx] = g;
    return g;
  }

  _buildLabels(w, h) {
    const g = this._svg('g', { class: 'abacus-labels' });
    const labels = ['백만', '십만', '만', '천', '백', '십', '일'];
    for (let c = 0; c < this.cols; c++) {
      const x = C.FRAME_PAD_X + c * C.ROD_GAP;
      const t = this._svg('text', {
        x, y: h - 6,
        'text-anchor': 'middle',
        fill: 'rgba(255,255,255,0.3)',
        'font-size': '8',
        'font-family': 'Noto Sans KR, sans-serif',
      });
      t.textContent = labels[c] || '';
      g.appendChild(t);
    }
    return g;
  }

  /* ---------- Events ---------- */

  _attachEvents() {
    if (this.readonly) return;
    const el = document.getElementById(this.containerId);
    if (!el) return;

    el.addEventListener('click', (e) => {
      const bead = e.target.closest('.bead');
      if (!bead) return;
      const col  = parseInt(bead.dataset.col);
      const type = bead.dataset.type;

      if (type === 'heaven') {
        this._toggleHeavenBead(col);
      } else {
        const idx = parseInt(bead.dataset.idx);
        this._toggleEarthBead(col, idx);
      }

      this._notifyChange();
    });
  }

  _toggleHeavenBead(col) {
    this.heavenState[col] = this.heavenState[col] === 0 ? 1 : 0;
    this._updateHeavenBead(col);
  }

  _toggleEarthBead(col, clickedIdx) {
    // Clicking bead at idx:
    // if currently earthState[col] > clickedIdx → we're activating bead (push UP)
    //   → set earthState = clickedIdx + 1
    // else → deactivate, set to clickedIdx
    const cur = this.earthState[col];
    if (cur <= clickedIdx) {
      this.earthState[col] = clickedIdx + 1;
    } else {
      this.earthState[col] = clickedIdx;
    }
    this._updateEarthBeads(col);
  }

  /* ---------- DOM Updates ---------- */

  _updateAllBeads() {
    for (let c = 0; c < this.cols; c++) {
      this._updateHeavenBead(c);
      this._updateEarthBeads(c);
    }
  }

  _updateHeavenBead(col) {
    const g = this._beadEls.heaven[col]?.[0];
    if (!g) return;
    const isActive = this.heavenState[col] === 1;
    const y = isActive ? parseFloat(g.dataset.activeY) : parseFloat(g.dataset.inactiveY);
    const x = C.FRAME_PAD_X + col * C.ROD_GAP;
    g.setAttribute('transform', `translate(${x}, ${y})`);
    g.classList.toggle('bead-active', isActive);
  }

  _updateEarthBeads(col) {
    const activeCount = this.earthState[col]; // 0..4
    for (let b = 0; b < C.EARTH_BEADS; b++) {
      const g = this._beadEls.earth[col]?.[b];
      if (!g) continue;
      const isActive = b < activeCount;
      const y = isActive ? parseFloat(g.dataset.activeY) : parseFloat(g.dataset.inactiveY);
      const x = C.FRAME_PAD_X + col * C.ROD_GAP;
      g.setAttribute('transform', `translate(${x}, ${y})`);
      g.classList.toggle('bead-active', isActive);
    }
  }

  /* ---------- Helpers ---------- */

  _notifyChange() {
    if (this.onChange) {
      this.onChange(this.getValue());
    }
  }

  _svg(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, v);
    }
    return el;
  }
}

/* ===================================================
   MINI ABACUS (Hero Preview — decorative, 5-col)
   =================================================== */
function createMiniAbacus(containerId) {
  return new Abacus(containerId, {
    cols: 5,
    scale: 0.85,
    onChange: (val) => {
      const el = document.getElementById('hero-display');
      if (el) {
        el.textContent = val.toLocaleString('ko-KR');
        el.style.animation = 'none';
        requestAnimationFrame(() => { el.style.animation = ''; });
      }
    },
  });
}

// Export for use in other modules
window.Abacus = Abacus;
window.createMiniAbacus = createMiniAbacus;
