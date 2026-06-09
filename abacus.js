/**
 * abacus.js — Interactive Abacus Component (v2)
 * Hexagonal beads, row-based colors, fixed active/inactive positioning.
 */

'use strict';

/* ===================================================
   CONSTANTS
   =================================================== */
const ABACUS_CONFIG = {
  COLS: 7,
  EARTH_BEADS: 4,
  BW: 21,         // bead hex half-width
  BH: 12,         // bead hex half-height
  ROD_GAP: 50,    // horizontal distance between rods
  FPX: 30,        // frame horizontal padding
  FPY: 20,        // frame vertical padding
  SEP_H: 9,       // separator bar height
  BGAP: 4,        // gap between stacked beads
  HEAVEN_H: 72,   // height of heaven section
  EARTH_H: 152,   // height of earth section
  EARTH_PAD: 8,   // padding within earth section (top & bottom)
};

const C      = ABACUS_CONFIG;
const SLOT_H = C.BH * 2 + C.BGAP;      // 28px per bead slot
const SEP_Y  = C.FPY + C.HEAVEN_H;     // y of separator top
const ET     = SEP_Y + C.SEP_H;        // earth section top
const EB     = ET + C.EARTH_H;         // earth section bottom
const AB_H   = EB + C.FPY;            // total SVG height
const AB_W   = C.FPX * 2 + (C.COLS - 1) * C.ROD_GAP;  // total SVG width

// Heaven bead Y positions
const HBY_INACTIVE = C.FPY + C.BH + 8;
const HBY_ACTIVE   = SEP_Y - C.BH - 8;

// Earth bead Y positions (bead index 0 = closest to separator when active)
function earthActiveY(idx)   { return ET + C.EARTH_PAD + idx * SLOT_H + C.BH; }
function earthInactiveY(idx) { return EB - C.EARTH_PAD - (C.EARTH_BEADS - 1 - idx) * SLOT_H - C.BH; }

// Column labels (left → right = high → low)
const COL_LABELS = ['백만','십만','만','천','백','십','일'];

/* ===================================================
   ABACUS CLASS
   =================================================== */
class Abacus {
  /**
   * @param {string} containerId
   * @param {{ cols?:number, scale?:number, onChange?:function, readonly?:boolean }} opts
   */
  constructor(containerId, opts = {}) {
    this.containerId = containerId;
    this.cols     = opts.cols    ?? C.COLS;
    this.scale    = opts.scale   ?? 1;
    this.readonly = opts.readonly ?? false;
    this.onChange = opts.onChange ?? null;

    this.heavenState = new Array(this.cols).fill(0);  // 0|1
    this.earthState  = new Array(this.cols).fill(0);  // 0..4

    this._beadEls = { heaven: [], earth: [] };

    // Instance-specific SVG IDs to prevent conflicts when multiple abacuses coexist on a single-page app.
    this.gid = {
      frame:    `ag_frame_${this.containerId}`,
      rod:      `ag_rod_${this.containerId}`,
      sep:      `ag_sep_${this.containerId}`,
      heaven:   `ag_hb_${this.containerId}`,
      earth:    [
        `ag_eb0_${this.containerId}`,
        `ag_eb1_${this.containerId}`,
        `ag_eb2_${this.containerId}`,
        `ag_eb3_${this.containerId}`
      ],
      shadow:   `ag_shadow_${this.containerId}`,
      glow:     `ag_glow_${this.containerId}`,
    };

    this._render();
    this._attachEvents();
  }

  /* ── Public API ──────────────────────────────── */
  reset() {
    this.heavenState.fill(0);
    this.earthState.fill(0);
    this._updateAll();
    this._notify();
  }

  getValue() {
    let v = 0;
    for (let c = 0; c < this.cols; c++) {
      const p = Math.pow(10, this.cols - 1 - c);
      v += (this.heavenState[c] * 5 + this.earthState[c]) * p;
    }
    return v;
  }

  setValue(n) {
    n = Math.max(0, Math.floor(n));
    for (let c = this.cols - 1; c >= 0; c--) {
      const p = Math.pow(10, this.cols - 1 - c);
      const d = Math.floor(n / p) % 10;
      this.heavenState[c] = d >= 5 ? 1 : 0;
      this.earthState[c]  = d % 5;
    }
    this._updateAll();
  }

  destroy() {
    const el = document.getElementById(this.containerId);
    if (el) el.innerHTML = '';
  }

  /* ── Rendering ────────────────────────────────── */
  _render() {
    const el = document.getElementById(this.containerId);
    if (!el) {
      console.error(`[Abacus] Container element #${this.containerId} not found in _render!`);
      return;
    }

    // Compute actual width/height accounting for column count
    const w = C.FPX * 2 + (this.cols - 1) * C.ROD_GAP;
    const h = AB_H;

    const svg = this._el('svg', {
      id: `svg_${this.containerId}`,
      class: 'abacus-svg',
      viewBox: `0 0 ${w} ${h}`,
      width: w * this.scale,
      height: h * this.scale,
      role: 'img',
      'aria-label': '인터랙티브 주판',
    });

    svg.appendChild(this._buildDefs());
    svg.appendChild(this._buildFrame(w, h));

    for (let c = 0; c < this.cols; c++) {
      this._beadEls.heaven[c] = [];
      this._beadEls.earth[c]  = [];
      const rx = C.FPX + c * C.ROD_GAP;
      svg.appendChild(this._buildRod(rx, h));
      svg.appendChild(this._buildHeavenBead(c, rx));
      for (let b = 0; b < C.EARTH_BEADS; b++) {
        svg.appendChild(this._buildEarthBead(c, b, rx));
      }
    }

    svg.appendChild(this._buildLabels(w, h));

    el.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'abacus-svg-wrap';
    wrap.appendChild(svg);
    el.appendChild(wrap);
  }

  /* ── Defs (gradients + filters) ─────────────── */
  _buildDefs() {
    const defs = this._el('defs');
    defs.innerHTML = `
      <!-- Wooden frame gradient -->
      <linearGradient id="${this.gid.frame}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%"   stop-color="#F0A030"/>
        <stop offset="35%"  stop-color="#C8720A"/>
        <stop offset="70%"  stop-color="#9B4F0A"/>
        <stop offset="100%" stop-color="#6B3005"/>
      </linearGradient>

      <!-- Separator -->
      <linearGradient id="${this.gid.sep}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%"   stop-color="#8B5500"/>
        <stop offset="50%"  stop-color="#D4900A"/>
        <stop offset="100%" stop-color="#8B5500"/>
      </linearGradient>

      <!-- Rod -->
      <linearGradient id="${this.gid.rod}" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%"   stop-color="#7A4A00"/>
        <stop offset="40%"  stop-color="#C4840A"/>
        <stop offset="60%"  stop-color="#C4840A"/>
        <stop offset="100%" stop-color="#7A4A00"/>
      </linearGradient>

      <!-- Heaven bead: Blue -->
      <radialGradient id="${this.gid.heaven}" cx="35%" cy="28%" r="70%">
        <stop offset="0%"   stop-color="#90CAF9"/>
        <stop offset="45%"  stop-color="#1565C0"/>
        <stop offset="100%" stop-color="#0A2A7A"/>
      </radialGradient>

      <!-- Earth bead 0: Green (closest to separator when active) -->
      <radialGradient id="${this.gid.earth[0]}" cx="35%" cy="28%" r="70%">
        <stop offset="0%"   stop-color="#A5D6A7"/>
        <stop offset="45%"  stop-color="#2E7D32"/>
        <stop offset="100%" stop-color="#1A4520"/>
      </radialGradient>

      <!-- Earth bead 1: Yellow-Amber -->
      <radialGradient id="${this.gid.earth[1]}" cx="35%" cy="28%" r="70%">
        <stop offset="0%"   stop-color="#FFE082"/>
        <stop offset="45%"  stop-color="#F9A825"/>
        <stop offset="100%" stop-color="#C67700"/>
      </radialGradient>

      <!-- Earth bead 2: Orange -->
      <radialGradient id="${this.gid.earth[2]}" cx="35%" cy="28%" r="70%">
        <stop offset="0%"   stop-color="#FFAB91"/>
        <stop offset="45%"  stop-color="#E64A19"/>
        <stop offset="100%" stop-color="#8B2500"/>
      </radialGradient>

      <!-- Earth bead 3: Red (farthest from separator when active) -->
      <radialGradient id="${this.gid.earth[3]}" cx="35%" cy="28%" r="70%">
        <stop offset="0%"   stop-color="#EF9A9A"/>
        <stop offset="45%"  stop-color="#C62828"/>
        <stop offset="100%" stop-color="#7F0000"/>
      </radialGradient>

      <!-- Drop shadow for all beads -->
      <filter id="${this.gid.shadow}" x="-25%" y="-25%" width="150%" height="150%">
        <feDropShadow dx="1.5" dy="2.5" stdDeviation="2.5" flood-color="rgba(0,0,0,0.55)"/>
      </filter>

      <!-- Glow for active beads -->
      <filter id="${this.gid.glow}" x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="0" stdDeviation="4" flood-color="rgba(255,255,255,0.45)"/>
        <feDropShadow dx="1" dy="2" stdDeviation="2" flood-color="rgba(0,0,0,0.4)"/>
      </filter>
    `;
    return defs;
  }

  /* ── Frame ────────────────────────────────────── */
  _buildFrame(w, h) {
    const g = this._el('g', { class: 'abacus-frame-g' });

    // Outer frame body
    g.appendChild(this._el('rect', {
      x: 0, y: 0, width: w, height: h, rx: 14, ry: 14,
      fill: `url(#${this.gid.frame})`,
      stroke: '#5A2A00', 'stroke-width': 2,
    }));

    // Inner playing field (dark background)
    const ix = 10, iy = 10;
    g.appendChild(this._el('rect', {
      x: ix, y: iy, width: w - ix*2, height: h - iy*2, rx: 6, ry: 6,
      fill: '#1E0E00', opacity: 0.55,
    }));

    // Separator bar
    g.appendChild(this._el('rect', {
      x: 8, y: SEP_Y, width: w - 16, height: C.SEP_H, rx: 3, ry: 3,
      fill: `url(#${this.gid.sep})`,
      stroke: '#8B5500', 'stroke-width': 1,
    }));

    // Subtle wood grain lines on frame (decorative)
    for (let i = 0; i < 3; i++) {
      const lineY = 4 + i * 3;
      g.appendChild(this._el('line', {
        x1: 14, y1: lineY, x2: w - 14, y2: lineY,
        stroke: 'rgba(255,200,100,0.15)', 'stroke-width': 1,
      }));
      g.appendChild(this._el('line', {
        x1: 14, y1: h - lineY, x2: w - 14, y2: h - lineY,
        stroke: 'rgba(0,0,0,0.2)', 'stroke-width': 1,
      }));
    }

    return g;
  }

  /* ── Rod ──────────────────────────────────────── */
  _buildRod(x, h) {
    return this._el('line', {
      x1: x, y1: C.FPY + 2,
      x2: x, y2: h - C.FPY - 2,
      stroke: `url(#${this.gid.rod})`,
      'stroke-width': 3.5,
      'stroke-linecap': 'round',
    });
  }

  /* ── Bead helpers ─────────────────────────────── */
  // Returns hexagonal path centered at origin
  _hexPath(hw, hh) {
    const cx = hw * 0.52;  // corner x — how "pointy" or "barrel-like"
    return `M ${-hw} 0 L ${-cx} ${-hh} L ${cx} ${-hh} L ${hw} 0 L ${cx} ${hh} L ${-cx} ${hh} Z`;
  }

  // Build a complete bead <g> element
  _makeBead(gradId, inactiveY, activeY, col, type, idx = 0) {
    const hw = C.BW, hh = C.BH;
    const x  = C.FPX + col * C.ROD_GAP;

    const g = this._el('g', {
      class: 'bead bead-inactive',
      style: `cursor:${this.readonly ? 'default' : 'pointer'}`,
      transform: `translate(${x},${inactiveY})`,
    });
    g.setAttribute('data-col', col);
    g.setAttribute('data-type', type);
    g.setAttribute('data-idx', idx);
    g.setAttribute('data-inactive-y', inactiveY);
    g.setAttribute('data-active-y', activeY);
    g.setAttribute('data-x', x);

    // Shadow/glow (applied to body)
    const body = this._el('path', {
      d: this._hexPath(hw, hh),
      fill: `url(#${gradId})`,
      filter: `url(#${this.gid.shadow})`,
      class: 'bead-body',
    });
    g.appendChild(body);

    // Upper-left highlight shine
    const shineHw = hw * 0.46;
    const shineHh = hh * 0.68;
    const shineCx = shineHw * 0.55;
    const shine = this._el('path', {
      d: `M ${-shineHw} 0 L ${-shineCx} ${-shineHh} L ${shineCx} ${-shineHh} L ${shineHw} 0 Z`,
      fill: 'rgba(255,255,255,0.42)',
      class: 'bead-shine',
    });
    g.appendChild(shine);

    // Bottom shadow accent
    const shdHw = hw * 0.35;
    const shdHh = hh * 0.55;
    const shdCx = shdHw * 0.55;
    const bottomShd = this._el('path', {
      d: `M ${-shdHw} 0 L ${-shdCx} ${shdHh} L ${shdCx} ${shdHh} L ${shdHw} 0 Z`,
      fill: 'rgba(0,0,0,0.22)',
      class: 'bead-bottom-shadow',
    });
    g.appendChild(bottomShd);

    return g;
  }

  /* ── Heaven Bead ────────────────────────────────── */
  _buildHeavenBead(col, x) {
    const g = this._makeBead(this.gid.heaven, HBY_INACTIVE, HBY_ACTIVE, col, 'heaven');
    this._beadEls.heaven[col][0] = g;
    return g;
  }

  /* ── Earth Bead ─────────────────────────────────── */
  _buildEarthBead(col, idx, x) {
    const gradId = this.gid.earth[idx] ?? this.gid.earth[3];
    const g = this._makeBead(
      gradId,
      earthInactiveY(idx),
      earthActiveY(idx),
      col, 'earth', idx
    );
    this._beadEls.earth[col][idx] = g;
    return g;
  }

  /* ── Labels ──────────────────────────────────────── */
  _buildLabels(w, h) {
    const g = this._el('g');
    const labels = COL_LABELS.slice(COL_LABELS.length - this.cols);
    for (let c = 0; c < this.cols; c++) {
      const x = C.FPX + c * C.ROD_GAP;
      const t = this._el('text', {
        x, y: h - 5,
        'text-anchor': 'middle',
        fill: 'rgba(255,220,130,0.45)',
        'font-size': '8',
        'font-family': 'Noto Sans KR, sans-serif',
        'font-weight': '500',
      });
      t.textContent = labels[c] || '';
      g.appendChild(t);
    }
    return g;
  }

  /* ── Events ──────────────────────────────────────── */
  _attachEvents() {
    if (this.readonly) return;
    const el = document.getElementById(this.containerId);
    if (!el) {
      console.error(`[Abacus] Container element #${this.containerId} not found in _attachEvents!`);
      return;
    }

    console.log(`[Abacus] Attaching click listener to container #${this.containerId}`);
    el.addEventListener('click', (e) => {
      console.log(`[Abacus] Click detected in #${this.containerId}. Target:`, e.target);
      const bead = e.target.closest('.bead');
      console.log(`[Abacus] Closest bead element:`, bead);
      if (!bead) return;
      const col  = parseInt(bead.getAttribute('data-col'));
      const type = bead.getAttribute('data-type');

      if (type === 'heaven') {
        this.heavenState[col] ^= 1;
        this._updateHeavenBead(col);
      } else {
        const idx = parseInt(bead.getAttribute('data-idx'));
        const cur = this.earthState[col];
        this.earthState[col] = cur <= idx ? idx + 1 : idx;
        this._updateEarthBeads(col);
      }
      this._notify();
    });
  }

  /* ── DOM Updates ─────────────────────────────────── */
  _updateAll() {
    for (let c = 0; c < this.cols; c++) {
      this._updateHeavenBead(c);
      this._updateEarthBeads(c);
    }
  }

  _updateHeavenBead(col) {
    const g = this._beadEls.heaven[col]?.[0];
    if (!g) return;
    const isActive = this.heavenState[col] === 1;
    const y = isActive ? HBY_ACTIVE : HBY_INACTIVE;
    const x = parseFloat(g.getAttribute('data-x'));
    g.setAttribute('transform', `translate(${x},${y})`);
    this._setActiveClass(g, isActive);
  }

  _updateEarthBeads(col) {
    const n = this.earthState[col];
    for (let b = 0; b < C.EARTH_BEADS; b++) {
      const g = this._beadEls.earth[col]?.[b];
      if (!g) continue;
      const isActive = b < n;
      const y = isActive ? earthActiveY(b) : earthInactiveY(b);
      const x = parseFloat(g.getAttribute('data-x'));
      g.setAttribute('transform', `translate(${x},${y})`);
      this._setActiveClass(g, isActive);
    }
  }

  _setActiveClass(g, isActive) {
    if (isActive) {
      g.classList.remove('bead-inactive');
      g.classList.add('bead-active');
      const body = g.querySelector('.bead-body');
      if (body) body.setAttribute('filter', `url(#${this.gid.glow})`);
    } else {
      g.classList.remove('bead-active');
      g.classList.add('bead-inactive');
      const body = g.querySelector('.bead-body');
      if (body) body.setAttribute('filter', `url(#${this.gid.shadow})`);
    }
  }

  /* ── Helpers ──────────────────────────────────────── */
  _notify() {
    if (this.onChange) this.onChange(this.getValue());
  }

  _el(tag, attrs = {}) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }
}

/* ===================================================
   MINI ABACUS (Hero decorative — 5 cols)
   =================================================== */
function createMiniAbacus(containerId) {
  return new Abacus(containerId, {
    cols: 5,
    scale: 0.88,
    onChange: (val) => {
      const el = document.getElementById('hero-display');
      if (el) el.textContent = val.toLocaleString('ko-KR');
    },
  });
}

window.Abacus = Abacus;
window.createMiniAbacus = createMiniAbacus;
