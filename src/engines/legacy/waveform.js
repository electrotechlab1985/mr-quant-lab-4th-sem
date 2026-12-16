/* assets/waveform.js
   Logic-analyzer digital waveform viewer for Verilog HDL Lab.
   Supports 1-bit & multi-bit bus traces, 4-state colours (0/1 green, x red, z violet),
   radix switch (BIN / HEX / DEC), zoom & pan, two cursors (T1/T2 + delta-T),
   and valid IEEE 1364 VCD file download. Zero external dependencies. */
(function (root) {
  'use strict';

  function WaveformViewer(container, opts) {
    this.el = typeof container === 'string' ? document.querySelector(container) : container;
    this.opts = opts || {};
    this.sim = null;
    this.radix = 'hex'; // 'bin' | 'hex' | 'dec'
    this.zoom = 1;
    this.pan = 0;       // 0..1 fraction
    this.cursor1 = 0;
    this.cursor2 = 0;
    this.activeCursor = 1;
    this._renderShell();
  }

  WaveformViewer.prototype._renderShell = function () {
    var self = this;
    this.el.innerHTML =
      '<div class="wf-wrap">' +
        '<div class="wf-toolbar no-print">' +
          '<div class="btn-group">' +
            '<label style="display:inline-flex;align-items:center;gap:0.3rem;font-size:0.8rem;">Radix: ' +
              '<select class="wf-radix"><option value="bin">BIN</option><option value="hex" selected>HEX</option><option value="dec">DEC</option></select>' +
            '</label>' +
            '<button type="button" class="btn btn-sm wf-zin">Zoom +</button>' +
            '<button type="button" class="btn btn-sm wf-zout">Zoom −</button>' +
            '<button type="button" class="btn btn-sm wf-fit">Fit</button>' +
            '<button type="button" class="btn btn-sm wf-panl">&larr;</button>' +
            '<button type="button" class="btn btn-sm wf-panr">&rarr;</button>' +
          '</div>' +
          '<div class="btn-group">' +
            '<button type="button" class="btn btn-sm wf-c1 btn-primary">Move T1</button>' +
            '<button type="button" class="btn btn-sm wf-c2">Move T2</button>' +
            '<button type="button" class="btn btn-sm wf-vcd">Download .VCD</button>' +
          '</div>' +
        '</div>' +
        '<div class="wf-readout mono" style="font-size:0.8rem;padding:0.45rem 0.7rem;background:#0D1729;color:#35C9E8;border:1px solid #20314A;border-bottom:none;border-radius:8px 8px 0 0;">Click waveform to place cursor T1/T2.</div>' +
        '<div class="wf-canvas-wrap" style="overflow-x:auto;background:#050B16;border:1px solid #20314A;border-radius:0 0 8px 8px;">' +
          '<canvas class="wf-canvas" width="760" height="240" style="display:block;width:100%;cursor:crosshair;"></canvas>' +
        '</div>' +
      '</div>';

    this.canvas = this.el.querySelector('.wf-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.readout = this.el.querySelector('.wf-readout');

    this.el.querySelector('.wf-radix').addEventListener('change', function (e) { self.radix = e.target.value; self.draw(); });
    this.el.querySelector('.wf-zin').addEventListener('click', function () { self.zoom = Math.min(16, self.zoom * 1.5); self.draw(); });
    this.el.querySelector('.wf-zout').addEventListener('click', function () { self.zoom = Math.max(1, self.zoom / 1.5); self.pan = Math.min(self.pan, Math.max(0, 1 - 1 / self.zoom)); self.draw(); });
    this.el.querySelector('.wf-fit').addEventListener('click', function () { self.zoom = 1; self.pan = 0; self.draw(); });
    this.el.querySelector('.wf-panl').addEventListener('click', function () { self.pan = Math.max(0, self.pan - 0.15 / self.zoom); self.draw(); });
    this.el.querySelector('.wf-panr').addEventListener('click', function () { self.pan = Math.min(Math.max(0, 1 - 1 / self.zoom), self.pan + 0.15 / self.zoom); self.draw(); });

    var b1 = this.el.querySelector('.wf-c1');
    var b2 = this.el.querySelector('.wf-c2');
    b1.addEventListener('click', function () { self.activeCursor = 1; b1.classList.add('btn-primary'); b2.classList.remove('btn-primary'); });
    b2.addEventListener('click', function () { self.activeCursor = 2; b2.classList.add('btn-primary'); b1.classList.remove('btn-primary'); });

    this.el.querySelector('.wf-vcd').addEventListener('click', function () {
      if (!self.sim || !root.VerilogEngine) return;
      var vcd = root.VerilogEngine.generateVCD(self.sim);
      var fname = (self.sim.topModule || 'sim') + '.vcd';
      if (typeof window !== 'undefined' && typeof window.__MR_QUANT_EXPORT_FILE__ === 'function') {
        window.__MR_QUANT_EXPORT_FILE__(fname, vcd, 'text/plain');
        return;
      }
      var blob = new Blob([vcd], { type: 'text/plain' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    });

    this.canvas.addEventListener('click', function (ev) {
      if (!self.sim) return;
      var rect = self.canvas.getBoundingClientRect();
      var x = (ev.clientX - rect.left) * (self.canvas.width / rect.width);
      var labelW = 118;
      if (x < labelW) return;
      var totalT = Math.max(10, self.sim.endTime || 10);
      var spanT = totalT / self.zoom;
      var startT = self.pan * totalT;
      var t = startT + ((x - labelW) / (self.canvas.width - labelW - 14)) * spanT;
      t = Math.max(0, Math.min(totalT, Math.round(t)));
      if (self.activeCursor === 1) self.cursor1 = t;
      else self.cursor2 = t;
      self.draw();
    });
  };

  WaveformViewer.prototype.setData = function (sim, signalList) {
    this.sim = sim;
    this.signalList = signalList || sim.signalOrder.filter(function (n) {
      var s = sim.signals[n];
      return s && s.isTop && n !== 'i' && n !== 'k';
    });
    var endT = Math.max(10, sim.endTime || 10);
    this.cursor1 = Math.round(endT * 0.2);
    this.cursor2 = Math.round(endT * 0.6);
    this.zoom = 1;
    this.pan = 0;
    this.draw();
  };

  WaveformViewer.prototype._valAt = function (trace, t) {
    if (!trace || !trace.length) return 'x';
    var v = trace[0].bits;
    for (var i = 0; i < trace.length; i++) {
      if (trace[i].t <= t) v = trace[i].bits;
      else break;
    }
    return v;
  };

  WaveformViewer.prototype._fmtBits = function (bits) {
    if (bits.length === 1) return bits;
    if (!root.VerilogEngine) return bits;
    var lv = root.VerilogEngine.makeVal(bits);
    if (this.radix === 'bin') return bits;
    if (this.radix === 'dec') return root.VerilogEngine.formatValue(lv, 'd');
    return '0x' + root.VerilogEngine.formatValue(lv, 'h');
  };

  WaveformViewer.prototype.draw = function () {
    if (!this.sim || !this.ctx) return;
    var sigs = this.signalList || [];
    var rowH = 34;
    var topH = 26;
    var h = topH + Math.max(1, sigs.length) * rowH + 14;
    var w = 760;
    if (this.canvas.height !== h) this.canvas.height = h;
    var ctx = this.ctx;
    var labelW = 118;
    var plotW = w - labelW - 14;

    var totalT = Math.max(10, this.sim.endTime || 10);
    var spanT = totalT / this.zoom;
    var startT = this.pan * totalT;
    var endT = startT + spanT;
    function tToX(t) { return labelW + ((t - startT) / spanT) * plotW; }

    // Background
    ctx.fillStyle = '#050B16';
    ctx.fillRect(0, 0, w, h);

    // Time grid
    ctx.strokeStyle = '#152540';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#91A1B8';
    ctx.font = '11px monospace';
    var ticks = 8;
    for (var tk = 0; tk <= ticks; tk++) {
      var tt = startT + (spanT * tk) / ticks;
      var tx = tToX(tt);
      ctx.beginPath(); ctx.moveTo(tx, topH); ctx.lineTo(tx, h - 6); ctx.stroke();
      ctx.fillText(Math.round(tt) + 'ns', tx - 10, 16);
    }

    // Signals
    for (var i = 0; i < sigs.length; i++) {
      var name = sigs[i];
      var s = this.sim.signals[name];
      if (!s) continue;
      var tr = this.sim.traces[name] || [];
      var yTop = topH + i * rowH + 5;
      var yBot = yTop + rowH - 12;
      var yMid = (yTop + yBot) / 2;

      // Row divider & label
      ctx.strokeStyle = '#0F1D33';
      ctx.beginPath(); ctx.moveTo(0, topH + (i + 1) * rowH); ctx.lineTo(w, topH + (i + 1) * rowH); ctx.stroke();
      ctx.fillStyle = '#E2ECFA';
      ctx.font = 'bold 11px monospace';
      var lbl = s.width > 1 ? (name + '[' + s.msb + ':' + s.lsb + ']') : name;
      ctx.fillText(lbl.slice(0, 15), 8, yMid + 4);

      // Draw segments
      ctx.save();
      ctx.beginPath();
      ctx.rect(labelW, yTop - 3, plotW + 2, rowH);
      ctx.clip();

      for (var k = 0; k < tr.length; k++) {
        var t0 = tr[k].t;
        var t1 = (k + 1 < tr.length) ? tr[k + 1].t : totalT;
        if (t1 < startT || t0 > endT) continue;
        var x0 = tToX(Math.max(t0, startT));
        var x1 = tToX(Math.min(t1, endT));
        var bits = tr[k].bits;
        var hasX = bits.indexOf('x') !== -1;
        var hasZ = bits.indexOf('z') !== -1;
        var col = hasX ? '#ff5c5c' : (hasZ ? '#c084fc' : '#4dff88');

        if (s.width === 1) {
          ctx.strokeStyle = col;
          ctx.lineWidth = 2;
          var yVal = (bits === '1') ? yTop : (bits === '0' ? yBot : yMid);
          if (hasX) {
            ctx.fillStyle = 'rgba(255,92,92,0.22)';
            ctx.fillRect(x0, yTop, Math.max(1, x1 - x0), yBot - yTop);
          }
          ctx.beginPath();
          if (k > 0) {
            var prevB = tr[k - 1].bits;
            var prevY = (prevB === '1') ? yTop : (prevB === '0' ? yBot : yMid);
            ctx.moveTo(x0, prevY);
            ctx.lineTo(x0, yVal);
          } else {
            ctx.moveTo(x0, yVal);
          }
          ctx.lineTo(x1, yVal);
          ctx.stroke();
        } else {
          // Multi-bit bus hexagon
          var dx = Math.min(4, (x1 - x0) / 3);
          ctx.fillStyle = hasX ? 'rgba(255,92,92,0.22)' : (hasZ ? 'rgba(192,132,252,0.18)' : 'rgba(77,255,136,0.12)');
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x0, yMid);
          ctx.lineTo(x0 + dx, yTop);
          ctx.lineTo(x1 - dx, yTop);
          ctx.lineTo(x1, yMid);
          ctx.lineTo(x1 - dx, yBot);
          ctx.lineTo(x0 + dx, yBot);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          if (x1 - x0 > 26) {
            ctx.fillStyle = '#eefcf3';
            ctx.font = '10px monospace';
            ctx.fillText(this._fmtBits(bits), x0 + dx + 3, yMid + 3.5);
          }
        }
      }
      ctx.restore();
    }

    // Cursors T1 (cyan) & T2 (amber)
    var drawCur = function (t, color, tag) {
      if (t < startT || t > endT) return;
      var cx = tToX(t);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath(); ctx.moveTo(cx, topH); ctx.lineTo(cx, h - 4); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.font = 'bold 10px monospace';
      ctx.fillText(tag, cx + 3, topH + 10);
    };
    drawCur(this.cursor1, '#6ee7ff', 'T1');
    drawCur(this.cursor2, '#ffb84d', 'T2');

    // Readout
    var dt = Math.abs(this.cursor2 - this.cursor1);
    var unit = (this.sim.timescale && this.sim.timescale.unit) ? this.sim.timescale.unit.replace(/^\d+/, '') : 'ns';
    var sampleVals = sigs.slice(0, 6).map(function (n) {
      return n + '=' + this._fmtBits(this._valAt(this.sim.traces[n], this.cursor1));
    }, this).join('  ');
    this.readout.textContent = 'T1=' + this.cursor1 + unit + ' | T2=' + this.cursor2 + unit + ' | ΔT=' + dt + unit + '  ||  @T1: ' + sampleVals;
  };

  root.WaveformViewer = WaveformViewer;
}(typeof self !== 'undefined' ? self : this));
