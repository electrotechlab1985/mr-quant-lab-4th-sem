/* ECE Lab — Dual-Trace CRO Emulator & PSpice Probe Plotter
 * Zero dependencies, HiDPI Canvas, mouse + touch draggable cursors.
 */
(function (root) {
  'use strict';

  var VOLTS_PER_DIV = [0.1, 0.2, 0.5, 1, 2, 5, 10];
  var TIME_PER_DIV = [
    10e-6, 20e-6, 50e-6, 100e-6, 200e-6, 500e-6,
    1e-3, 2e-3, 5e-3, 10e-3, 20e-3, 50e-3, 100e-3, 200e-3, 500e-3
  ];

  function fmtEng(v, unit) {
    if (v === null || v === undefined || isNaN(v)) return '—';
    var a = Math.abs(v);
    if (a === 0) return '0 ' + unit;
    if (a >= 1e6) return (v / 1e6).toFixed(2) + ' M' + unit;
    if (a >= 1e3) return (v / 1e3).toFixed(2) + ' k' + unit;
    if (a >= 1) return v.toFixed(2) + ' ' + unit;
    if (a >= 1e-3) return (v * 1e3).toFixed(2) + ' m' + unit;
    if (a >= 1e-6) return (v * 1e6).toFixed(1) + ' µ' + unit;
    return (v * 1e9).toFixed(1) + ' n' + unit;
  }

  function nearestIndex(list, val) {
    var best = 0, bestErr = Infinity;
    for (var i = 0; i < list.length; i++) {
      var err = Math.abs(Math.log(list[i]) - Math.log(Math.max(val, 1e-12)));
      if (err < bestErr) { bestErr = err; best = i; }
    }
    return best;
  }

  function CRO(container, options) {
    this.el = typeof container === 'string' ? document.querySelector(container) : container;
    this.opts = options || {};
    this.probeMode = !!this.opts.probeMode;

    this.state = {
      running: true,
      singleShot: false,
      xyMode: !!this.opts.xyMode,
      ch1: {
        on: true,
        label: this.opts.ch1Label || 'CH1',
        vDiv: this.opts.ch1VDiv || 2,
        coupling: 'DC',
        pos: 0 // divisions (-4..+4)
      },
      ch2: {
        on: true,
        label: this.opts.ch2Label || 'CH2',
        vDiv: this.opts.ch2VDiv || 2,
        coupling: 'DC',
        pos: 0
      },
      tDiv: this.opts.tDiv || 0.5e-3,
      trig: {
        source: 0, // 0 = CH1, 1 = CH2
        edge: 'rising',
        level: 0
      },
      cursors: {
        enabled: true,
        t1: 0.25, // normalized 0..1 across 10 horizontal divs
        t2: 0.75,
        v1: 0.25, // normalized 0..1 top..bottom across 8 vertical divs
        v2: 0.75,
        vChannel: 1 // 0 = CH1, 1 = CH2
      }
    };

    this.defaults = JSON.parse(JSON.stringify(this.state));
    this.data = null; // { t: [], channels: [{name, data}, ...] }
    this.dragging = null;

    this._buildUI();
    this._bindEvents();
    this.draw();
  }

  CRO.prototype._buildUI = function () {
    var s = this.state;
    var title = this.probeMode ? 'PSpice Probe Plot Window' : 'Dual-Trace CRO (8 x 10 div)';

    var vOpts = VOLTS_PER_DIV.map(function (v) {
      return '<option value="' + v + '">' + v + ' V/div</option>';
    }).join('');

    var tOpts = TIME_PER_DIV.map(function (t) {
      return '<option value="' + t + '">' + fmtEng(t, 's/div') + '</option>';
    }).join('');

    this.el.innerHTML =
      '<div class="cro-shell">' +
        '<div class="cro-header">' +
          '<span><strong>' + title + '</strong></span>' +
          '<div class="btn-group">' +
            '<button type="button" data-act="run" class="active">Run</button>' +
            '<button type="button" data-act="single">Single</button>' +
            '<button type="button" data-act="xy"' + (s.xyMode ? ' class="active"' : '') + '>X-Y</button>' +
            '<button type="button" data-act="cursors" class="active">Cursors</button>' +
            '<button type="button" data-act="reset">Reset</button>' +
          '</div>' +
        '</div>' +
        '<div class="cro-canvas-wrap">' +
          '<canvas class="cro-canvas" width="600" height="400" aria-label="Oscilloscope waveform display"></canvas>' +
        '</div>' +
        '<div class="cro-readout-bar" data-role="readout"></div>' +
        '<div class="cro-controls">' +
          '<div class="cro-panel-box">' +
            '<h4 class="ch1-text">CH1: <span data-role="ch1-name">' + s.ch1.label + '</span></h4>' +
            '<div class="ctrl-row"><label>Show</label><input type="checkbox" data-bind="ch1.on" checked></div>' +
            '<div class="ctrl-row"><label>V/div</label><select data-bind="ch1.vDiv">' + vOpts + '</select></div>' +
            '<div class="ctrl-row"><label>Coupling</label><select data-bind="ch1.coupling"><option>DC</option><option>AC</option><option>GND</option></select></div>' +
            '<div class="ctrl-row"><label>Pos</label><input type="range" min="-3.5" max="3.5" step="0.25" value="0" data-bind="ch1.pos"></div>' +
          '</div>' +
          '<div class="cro-panel-box">' +
            '<h4 class="ch2-text">CH2: <span data-role="ch2-name">' + s.ch2.label + '</span></h4>' +
            '<div class="ctrl-row"><label>Show</label><input type="checkbox" data-bind="ch2.on" checked></div>' +
            '<div class="ctrl-row"><label>V/div</label><select data-bind="ch2.vDiv">' + vOpts + '</select></div>' +
            '<div class="ctrl-row"><label>Coupling</label><select data-bind="ch2.coupling"><option>DC</option><option>AC</option><option>GND</option></select></div>' +
            '<div class="ctrl-row"><label>Pos</label><input type="range" min="-3.5" max="3.5" step="0.25" value="0" data-bind="ch2.pos"></div>' +
          '</div>' +
          '<div class="cro-panel-box">' +
            '<h4>Timebase & Trigger</h4>' +
            '<div class="ctrl-row"><label>Time/div</label><select data-bind="tDiv">' + tOpts + '</select></div>' +
            '<div class="ctrl-row"><label>Trig src</label><select data-bind="trig.source"><option value="0">CH1</option><option value="1">CH2</option></select></div>' +
            '<div class="ctrl-row"><label>Slope</label><select data-bind="trig.edge"><option value="rising">Rising</option><option value="falling">Falling</option></select></div>' +
            '<div class="ctrl-row"><label>Level</label><input type="range" min="-10" max="10" step="0.2" value="0" data-bind="trig.level"></div>' +
          '</div>' +
          '<div class="cro-panel-box">' +
            '<h4 class="cursor-text">Cursors (drag on screen)</h4>' +
            '<div class="ctrl-row"><label>V-cursor ch</label><select data-bind="cursors.vChannel"><option value="0">CH1</option><option value="1" selected>CH2</option></select></div>' +
            '<div style="font-size:0.74rem;color:#b7d6c1;line-height:1.35;">Drag dashed cyan vertical lines for ΔT & 1/ΔT, horizontal lines for ΔV.</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    this.canvas = this.el.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.readoutEl = this.el.querySelector('[data-role="readout"]');
    this._syncControlsFromState();
  };

  CRO.prototype._syncControlsFromState = function () {
    var s = this.state;
    var setVal = function (el, sel, val) {
      var node = el.querySelector(sel);
      if (!node) return;
      if (node.type === 'checkbox') node.checked = !!val;
      else node.value = String(val);
    };
    setVal(this.el, '[data-bind="ch1.on"]', s.ch1.on);
    setVal(this.el, '[data-bind="ch1.vDiv"]', VOLTS_PER_DIV[nearestIndex(VOLTS_PER_DIV, s.ch1.vDiv)]);
    setVal(this.el, '[data-bind="ch1.coupling"]', s.ch1.coupling);
    setVal(this.el, '[data-bind="ch1.pos"]', s.ch1.pos);
    setVal(this.el, '[data-bind="ch2.on"]', s.ch2.on);
    setVal(this.el, '[data-bind="ch2.vDiv"]', VOLTS_PER_DIV[nearestIndex(VOLTS_PER_DIV, s.ch2.vDiv)]);
    setVal(this.el, '[data-bind="ch2.coupling"]', s.ch2.coupling);
    setVal(this.el, '[data-bind="ch2.pos"]', s.ch2.pos);
    setVal(this.el, '[data-bind="tDiv"]', TIME_PER_DIV[nearestIndex(TIME_PER_DIV, s.tDiv)]);
    setVal(this.el, '[data-bind="trig.source"]', s.trig.source);
    setVal(this.el, '[data-bind="trig.edge"]', s.trig.edge);
    setVal(this.el, '[data-bind="trig.level"]', s.trig.level);
    setVal(this.el, '[data-bind="cursors.vChannel"]', s.cursors.vChannel);

    var runBtn = this.el.querySelector('[data-act="run"]');
    runBtn.textContent = s.running ? 'Pause' : 'Run';
    runBtn.classList.toggle('active', s.running);
    this.el.querySelector('[data-act="xy"]').classList.toggle('active', s.xyMode);
    this.el.querySelector('[data-act="cursors"]').classList.toggle('active', s.cursors.enabled);
  };

  CRO.prototype._bindEvents = function () {
    var self = this;

    this.el.addEventListener('change', function (e) {
      var bind = e.target.getAttribute('data-bind');
      if (!bind) return;
      var val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
      self._setBound(bind, val);
      self.draw();
    });

    this.el.addEventListener('input', function (e) {
      var bind = e.target.getAttribute('data-bind');
      if (!bind || e.target.type !== 'range') return;
      self._setBound(bind, parseFloat(e.target.value));
      self.draw();
    });

    this.el.addEventListener('click', function (e) {
      var act = e.target.getAttribute('data-act');
      if (!act) return;
      if (act === 'run') {
        self.state.running = !self.state.running;
        self.state.singleShot = false;
      } else if (act === 'single') {
        self.state.singleShot = true;
        self.state.running = false;
        if (self.opts.onSingleShot) self.opts.onSingleShot();
      } else if (act === 'xy') {
        self.state.xyMode = !self.state.xyMode;
      } else if (act === 'cursors') {
        self.state.cursors.enabled = !self.state.cursors.enabled;
      } else if (act === 'reset') {
        self.state = JSON.parse(JSON.stringify(self.defaults));
      }
      self._syncControlsFromState();
      self.draw();
    });

    // Pointer dragging for cursors (works on both mouse and touch screens)
    var getNorm = function (ev) {
      var rect = self.canvas.getBoundingClientRect();
      return {
        nx: Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width)),
        ny: Math.max(0, Math.min(1, (ev.clientY - rect.top) / rect.height))
      };
    };

    this.canvas.addEventListener('pointerdown', function (ev) {
      if (!self.state.cursors.enabled) return;
      var p = getNorm(ev);
      var c = self.state.cursors;
      var candidates = [
        { id: 't1', dist: Math.abs(p.nx - c.t1) },
        { id: 't2', dist: Math.abs(p.nx - c.t2) },
        { id: 'v1', dist: Math.abs(p.ny - c.v1) },
        { id: 'v2', dist: Math.abs(p.ny - c.v2) }
      ];
      candidates.sort(function (a, b) { return a.dist - b.dist; });
      if (candidates[0].dist < 0.06) {
        self.dragging = candidates[0].id;
        self.canvas.setPointerCapture(ev.pointerId);
      }
    });

    this.canvas.addEventListener('pointermove', function (ev) {
      if (!self.dragging) return;
      var p = getNorm(ev);
      if (self.dragging === 't1' || self.dragging === 't2') {
        self.state.cursors[self.dragging] = p.nx;
      } else {
        self.state.cursors[self.dragging] = p.ny;
      }
      self.draw();
    });

    var endDrag = function () { self.dragging = null; };
    this.canvas.addEventListener('pointerup', endDrag);
    this.canvas.addEventListener('pointercancel', endDrag);
  };

  CRO.prototype._setBound = function (path, val) {
    var parts = path.split('.');
    var numFields = ['vDiv', 'pos', 'tDiv', 'source', 'level', 'vChannel'];
    var last = parts[parts.length - 1];
    if (numFields.indexOf(last) !== -1) val = parseFloat(val);
    if (parts.length === 1) this.state[parts[0]] = val;
    else this.state[parts[0]][parts[1]] = val;
  };

  CRO.prototype.setData = function (simResult, forceUpdate) {
    if (!this.state.running && !forceUpdate && !this.state.singleShot) return;
    this.data = simResult;
    if (simResult && simResult.channels) {
      if (simResult.channels[0]) {
        this.state.ch1.label = simResult.channels[0].name || 'CH1';
        var n1 = this.el.querySelector('[data-role="ch1-name"]');
        if (n1) n1.textContent = this.state.ch1.label;
      }
      if (simResult.channels[1]) {
        this.state.ch2.label = simResult.channels[1].name || 'CH2';
        var n2 = this.el.querySelector('[data-role="ch2-name"]');
        if (n2) n2.textContent = this.state.ch2.label;
      }
    }
    this.draw();
  };

  CRO.prototype.autoScale = function (simResult) {
    if (!simResult || !simResult.t || simResult.t.length < 2) return;
    var span = simResult.t[simResult.t.length - 1] - simResult.t[0];
    this.state.tDiv = TIME_PER_DIV[nearestIndex(TIME_PER_DIV, span / 10)];
    for (var ch = 0; ch < 2; ch++) {
      if (!simResult.channels[ch]) continue;
      var arr = simResult.channels[ch].data;
      var mx = 0;
      for (var i = 0; i < arr.length; i++) {
        var a = Math.abs(arr[i]);
        if (a > mx) mx = a;
      }
      var targetVDiv = Math.max(0.1, mx / 3.0);
      var picked = VOLTS_PER_DIV[nearestIndex(VOLTS_PER_DIV, targetVDiv)];
      if (ch === 0) this.state.ch1.vDiv = picked;
      else this.state.ch2.vDiv = picked;
    }
    this.defaults = JSON.parse(JSON.stringify(this.state));
    this._syncControlsFromState();
  };

  CRO.prototype._applyCoupling = function (arr, coupling) {
    if (coupling === 'GND') return arr.map(function () { return 0; });
    if (coupling === 'AC') {
      var s = 0;
      for (var i = 0; i < arr.length; i++) s += arr[i];
      var mean = s / arr.length;
      return arr.map(function (v) { return v - mean; });
    }
    return arr;
  };

  CRO.prototype._findTriggerTime = function (t, chData) {
    if (!chData || t.length < 4) return t[0] || 0;
    var lvl = this.state.trig.level;
    var rising = this.state.trig.edge === 'rising';
    var span = t[t.length - 1] - t[0];
    var viewT = this.state.tDiv * 10;
    // Search in first half so we have enough waveform after trigger
    var maxT = t[0] + Math.max(0, span - viewT * 0.8);
    for (var i = 1; i < t.length && t[i] <= maxT; i++) {
      if (rising && chData[i - 1] < lvl && chData[i] >= lvl) {
        var f = (lvl - chData[i - 1]) / (chData[i] - chData[i - 1] || 1e-12);
        return t[i - 1] + f * (t[i] - t[i - 1]);
      }
      if (!rising && chData[i - 1] > lvl && chData[i] <= lvl) {
        var f2 = (lvl - chData[i - 1]) / (chData[i] - chData[i - 1] || 1e-12);
        return t[i - 1] + f2 * (t[i] - t[i - 1]);
      }
    }
    return t[0];
  };

  CRO.prototype.draw = function () {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var cssW = this.canvas.clientWidth || 600;
    var cssH = Math.round(cssW * 0.64);
    if (this.canvas.width !== cssW * dpr || this.canvas.height !== cssH * dpr) {
      this.canvas.width = cssW * dpr;
      this.canvas.height = cssH * dpr;
    }

    var ctx = this.ctx;
    ctx.save();
    ctx.scale(dpr, dpr);
    var W = cssW, H = cssH;

    // Screen background (Midnight Blue instrument surface)
    ctx.fillStyle = '#050B16';
    ctx.fillRect(0, 0, W, H);

    // 10 x 8 graticule
    var cols = 10, rows = 8;
    ctx.strokeStyle = '#152540';
    ctx.lineWidth = 1;
    for (var c = 1; c < cols; c++) {
      var x = (c / cols) * W;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (var r = 1; r < rows; r++) {
      var y = (r / rows) * H;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Center axes & subdivisions
    ctx.strokeStyle = '#26416B';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2);
    ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H);
    ctx.stroke();

    // Fine tick marks along center axes
    ctx.lineWidth = 1;
    for (var tx = 0; tx <= cols * 5; tx++) {
      var px = (tx / (cols * 5)) * W;
      ctx.beginPath(); ctx.moveTo(px, H / 2 - 3); ctx.lineTo(px, H / 2 + 3); ctx.stroke();
    }
    for (var ty = 0; ty <= rows * 5; ty++) {
      var py = (ty / (rows * 5)) * H;
      ctx.beginPath(); ctx.moveTo(W / 2 - 3, py); ctx.lineTo(W / 2 + 3, py); ctx.stroke();
    }

    var s = this.state;
    var viewT = s.tDiv * cols;

    if (this.data && this.data.t && this.data.channels) {
      var t = this.data.t;
      var ch1Raw = this.data.channels[0] ? this.data.channels[0].data : null;
      var ch2Raw = this.data.channels[1] ? this.data.channels[1].data : null;
      var ch1 = ch1Raw ? this._applyCoupling(ch1Raw, s.ch1.coupling) : null;
      var ch2 = ch2Raw ? this._applyCoupling(ch2Raw, s.ch2.coupling) : null;

      if (s.xyMode && ch1 && ch2) {
        // X-Y Mode: CH1 on X, CH2 on Y
        ctx.strokeStyle = '#4dff88';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (var i = 0; i < t.length; i++) {
          var gx = W / 2 + (ch1[i] / s.ch1.vDiv) * (W / cols);
          var gy = H / 2 - ((ch2[i] / s.ch2.vDiv) + s.ch2.pos) * (H / rows);
          if (i === 0) ctx.moveTo(gx, gy);
          else ctx.lineTo(gx, gy);
        }
        ctx.stroke();
      } else {
        var trigData = (s.trig.source === 1 && ch2) ? ch2 : ch1;
        var t0 = this._findTriggerTime(t, trigData);

        var plotTrace = function (arr, cfg, color) {
          if (!arr || !cfg.on) return;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          var started = false;
          for (var j = 0; j < t.length; j++) {
            var dt = t[j] - t0;
            if (dt < -viewT * 0.05 || dt > viewT * 1.05) continue;
            var xx = (dt / viewT) * W;
            var yy = H / 2 - ((arr[j] / cfg.vDiv) + cfg.pos) * (H / rows);
            if (!started) { ctx.moveTo(xx, yy); started = true; }
            else ctx.lineTo(xx, yy);
          }
          ctx.stroke();
        };

        plotTrace(ch1, s.ch1, '#4dff88');
        plotTrace(ch2, s.ch2, '#ffb84d');

        // Trigger level indicator arrow on right margin
        var tCfg = s.trig.source === 1 ? s.ch2 : s.ch1;
        var trigY = H / 2 - ((s.trig.level / tCfg.vDiv) + tCfg.pos) * (H / rows);
        if (trigY >= 0 && trigY <= H) {
          ctx.fillStyle = '#ff6b6b';
          ctx.beginPath();
          ctx.moveTo(W, trigY);
          ctx.lineTo(W - 8, trigY - 4);
          ctx.lineTo(W - 8, trigY + 4);
          ctx.closePath();
          ctx.fill();
        }
      }
    }

    // Cursors
    if (s.cursors.enabled) {
      var cur = s.cursors;
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = '#6ee7ff';

      var x1 = cur.t1 * W, x2 = cur.t2 * W;
      var y1 = cur.v1 * H, y2 = cur.v2 * H;
      ctx.beginPath();
      ctx.moveTo(x1, 0); ctx.lineTo(x1, H);
      ctx.moveTo(x2, 0); ctx.lineTo(x2, H);
      ctx.moveTo(0, y1); ctx.lineTo(W, y1);
      ctx.moveTo(0, y2); ctx.lineTo(W, y2);
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = '#6ee7ff';
      ctx.font = '11px ui-monospace, monospace';
      ctx.fillText('T1', x1 + 3, 12);
      ctx.fillText('T2', x2 + 3, 12);
      ctx.fillText('V1', 4, y1 - 3);
      ctx.fillText('V2', 4, y2 - 3);
      ctx.restore();
    }

    // Corner scale labels
    ctx.fillStyle = '#91A1B8';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText(
      (s.xyMode ? 'X-Y Mode' : fmtEng(s.tDiv, 's/div')) +
      '  |  CH1: ' + s.ch1.vDiv + 'V/div (' + s.ch1.coupling + ')' +
      '  |  CH2: ' + s.ch2.vDiv + 'V/div (' + s.ch2.coupling + ')',
      8, H - 8
    );

    ctx.restore();
    this._updateReadout();
  };

  CRO.prototype._updateReadout = function () {
    var s = this.state;
    var viewT = s.tDiv * 10;
    var html = '';
    if (s.cursors.enabled) {
      var c = s.cursors;
      var vCfg = c.vChannel === 0 ? s.ch1 : s.ch2;
      var v1 = ((0.5 - c.v1) * 8 - vCfg.pos) * vCfg.vDiv;
      var v2 = ((0.5 - c.v2) * 8 - vCfg.pos) * vCfg.vDiv;
      var dV = Math.abs(v1 - v2);
      if (s.xyMode) {
        var x1 = (c.t1 - 0.5) * 10 * s.ch1.vDiv;
        var x2 = (c.t2 - 0.5) * 10 * s.ch1.vDiv;
        html += '<span class="cursor-text">ΔX: ' + Math.abs(x2 - x1).toFixed(2) + ' V</span>';
        html += '<span class="cursor-text">ΔY: ' + dV.toFixed(2) + ' V</span>';
      } else {
        var dT = Math.abs(c.t2 - c.t1) * viewT;
        var invT = dT > 1e-12 ? 1 / dT : 0;
        html += '<span class="cursor-text">ΔT: ' + fmtEng(dT, 's') + '</span>';
        html += '<span class="cursor-text">1/ΔT: ' + fmtEng(invT, 'Hz') + '</span>';
        html += '<span class="cursor-text">ΔV (' + (c.vChannel === 0 ? 'CH1' : 'CH2') + '): ' + dV.toFixed(2) + ' V</span>';
      }
    } else {
      html = '<span>Cursors off</span>';
    }
    this.readoutEl.innerHTML = html;
  };

  root.CROEmulator = CRO;
}(typeof self !== 'undefined' ? self : this));
