/* ECE Lab — Shared Numerical Circuit Simulation Engine
 * Plain ES5/ES6 JavaScript, zero dependencies, works offline in browser and Node.js.
 * Fixed-step RK4 and trapezoidal numerical integration with real device models:
 *   - Silicon diode (Vf ~ 0.7 V, Ron = 15 ohm, Roff = 10 Mohm, C1 smooth knee)
 *   - IC 741 op-amp (AOL = 2e5, GBW = 1 MHz, SR = 0.5 V/us, Vsat = Vcc +/- 1.5 V)
 *   - IC 555 timer (1/3 Vcc & 2/3 Vcc comparators, SR flip-flop, discharge BJT)
 *   - CD4017 decade counter (rising-edge clock, async active-high reset)
 */
(function (root, factory) {
  var mod = factory();
  root.SimEngine = mod;
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  var TWO_PI = 2 * Math.PI;

  /* =========================================================================
   * 1. DEVICE MODELS & CONSTANTS
   * ========================================================================= */
  var MODELS = {
    diodeSi: {
      name: 'Silicon diode (1N4007 / 1N4148)',
      vf: 0.68,        // knee voltage (gives ~0.70 V at 1-2 mA)
      ron: 15,         // forward bulk resistance (ohm)
      roff: 1e7,       // reverse leakage resistance (ohm)
      smooth: 0.015    // smooth knee width (V)
    },
    opamp741: {
      name: 'IC 741 (uA741)',
      aol: 2e5,
      gbw: 1e6,        // Hz
      sr: 0.5e6,       // V/s (0.5 V/us)
      headroom: 1.5,   // V below each supply rail (e.g. +/-12V -> +/-10.5V)
      vos: 0.002       // typical 2 mV input offset voltage
    },
    timer555: {
      name: 'IC 555 (NE555)',
      vohDrop: 1.2,    // bipolar output high drop below Vcc
      vol: 0.1,        // output low saturation voltage
      rDisch: 15       // discharge transistor on-resistance (ohm)
    }
  };

  function softplus(x, w) {
    var z = x / w;
    if (z > 40) return x;
    if (z < -40) return 0;
    return w * Math.log(1 + Math.exp(z));
  }

  function sigmoid(x, w) {
    var z = x / w;
    if (z > 40) return 1;
    if (z < -40) return 0;
    return 1 / (1 + Math.exp(-z));
  }

  function diodeCurrent(vd, opts) {
    var m = opts || MODELS.diodeSi;
    var vf = m.vf !== undefined ? m.vf : 0.68;
    var ron = m.ron !== undefined ? m.ron : 15;
    var roff = m.roff !== undefined ? m.roff : 1e7;
    var w = m.smooth !== undefined ? m.smooth : 0.015;
    var iFwd = softplus(vd - vf, w) / ron;
    var iLeak = vd / roff;
    var iZener = 0;
    if (m.vz && m.vz > 0) {
      var rz = m.rz || 10;
      iZener = -softplus(-vd - m.vz, w) / rz;
    }
    return iFwd + iLeak + iZener;
  }

  function diodeConductance(vd, opts) {
    var m = opts || MODELS.diodeSi;
    var vf = m.vf !== undefined ? m.vf : 0.68;
    var ron = m.ron !== undefined ? m.ron : 15;
    var roff = m.roff !== undefined ? m.roff : 1e7;
    var w = m.smooth !== undefined ? m.smooth : 0.015;
    var g = sigmoid(vd - vf, w) / ron + 1 / roff;
    if (m.vz && m.vz > 0) {
      var rz = m.rz || 10;
      g += sigmoid(-vd - m.vz, w) / rz;
    }
    return g;
  }

  /* Solve f(x) = 0 with Newton-Raphson */
  function solveNewton(f, df, x0, tol, maxIter) {
    var x = x0;
    var eps = tol || 1e-9;
    var n = maxIter || 30;
    for (var i = 0; i < n; i++) {
      var fx = f(x);
      if (Math.abs(fx) < eps) return x;
      var dfx = df(x);
      if (Math.abs(dfx) < 1e-18) break;
      var step = fx / dfx;
      if (step > 5) step = 5;
      if (step < -5) step = -5;
      x -= step;
      if (Math.abs(step) < eps) return x;
    }
    return x;
  }

  /* RK4 step for state array y */
  function rk4Step(y, t, dt, derivFn) {
    var n = y.length;
    var k1 = derivFn(t, y);
    var y2 = new Array(n);
    for (var i = 0; i < n; i++) y2[i] = y[i] + 0.5 * dt * k1[i];
    var k2 = derivFn(t + 0.5 * dt, y2);
    var y3 = new Array(n);
    for (i = 0; i < n; i++) y3[i] = y[i] + 0.5 * dt * k2[i];
    var k3 = derivFn(t + 0.5 * dt, y3);
    var y4 = new Array(n);
    for (i = 0; i < n; i++) y4[i] = y[i] + dt * k3[i];
    var k4 = derivFn(t + dt, y4);
    var out = new Array(n);
    for (i = 0; i < n; i++) {
      out[i] = y[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    }
    return out;
  }

  /* Semi-implicit trapezoidal step for 741 op-amp:
   * vd = a - b * vo  (for negative feedback b > 0; for comparator/pos feedback b = 0)
   * Enforces AOL, GBW (1 MHz), Slew Rate (0.5 V/us), and Rail Saturation.
   */
  function stepOpAmp741(vo, a, b, dt, vccPos, vccNeg, flags, model) {
    var m = model || MODELS.opamp741;
    var wt = TWO_PI * m.gbw;
    var wp = wt / m.aol;
    var sr = m.sr;
    var vSatPos = vccPos - m.headroom;
    var vSatNeg = vccNeg + m.headroom;

    var voNext;
    if (b > 0) {
      var lam = wt * b + wp;
      var num = vo * (1 - 0.5 * dt * lam) + dt * wt * a;
      var den = 1 + 0.5 * dt * lam;
      voNext = num / den;
    } else {
      var vd = a - b * vo;
      var dv = wt * vd - wp * vo;
      if (dv > sr) { dv = sr; if (flags) flags.slewLimited = true; }
      if (dv < -sr) { dv = -sr; if (flags) flags.slewLimited = true; }
      voNext = vo + dv * dt;
    }

    var rate = (voNext - vo) / dt;
    if (rate > sr) {
      voNext = vo + sr * dt;
      if (flags) flags.slewLimited = true;
    } else if (rate < -sr) {
      voNext = vo - sr * dt;
      if (flags) flags.slewLimited = true;
    }

    if (voNext >= vSatPos) {
      voNext = vSatPos;
      if (flags) flags.clipped = true;
    } else if (voNext <= vSatNeg) {
      voNext = vSatNeg;
      if (flags) flags.clipped = true;
    }
    return voNext;
  }

  /* =========================================================================
   * 2. FUNCTION GENERATOR
   * ========================================================================= */
  function evalWave(type, t, freq, amp, offset, phase) {
    var f = freq || 1000;
    var a = amp !== undefined ? amp : 1;
    var dc = offset || 0;
    var ph = phase || 0;
    var cyc = (t * f + ph / TWO_PI) % 1;
    if (cyc < 0) cyc += 1;
    if (type === 'square') {
      return dc + (cyc < 0.5 ? a : -a);
    }
    if (type === 'triangle') {
      // -a to +a linear triangle starting at 0 going up
      var tri;
      if (cyc < 0.25) tri = 4 * cyc;
      else if (cyc < 0.75) tri = 2 - 4 * cyc;
      else tri = 4 * cyc - 4;
      return dc + a * tri;
    }
    return dc + a * Math.sin(TWO_PI * f * t + ph);
  }

  /* =========================================================================
   * 3. WAVEFORM MEASUREMENT UTILITIES (measured strictly from simulated arrays)
   * ========================================================================= */
  function measureWaveform(t, y, startFraction) {
    var n = t.length;
    var i0 = Math.floor(n * (startFraction !== undefined ? startFraction : 0.25));
    if (i0 < 0) i0 = 0;
    if (i0 >= n - 2) i0 = 0;

    var vMax = -Infinity, vMin = Infinity, sum = 0, sumSq = 0, count = 0;
    for (var i = i0; i < n; i++) {
      var v = y[i];
      if (v > vMax) vMax = v;
      if (v < vMin) vMin = v;
      sum += v;
      sumSq += v * v;
      count++;
    }
    var vAvg = count > 0 ? sum / count : 0;
    var vRms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    var vpp = vMax - vMin;

    // Detect rising & falling crossings around midpoint with 10% hysteresis
    var mid = 0.5 * (vMax + vMin);
    var hyst = Math.max(0.08 * vpp, 1e-4);
    var rising = [];
    var falling = [];
    var state = y[i0] >= mid ? 1 : 0;

    for (i = i0 + 1; i < n; i++) {
      if (state === 0 && y[i] >= mid + hyst) {
        // interpolate exact crossing of mid backwards
        var j = i;
        while (j > i0 && y[j] > mid) j--;
        var dy = y[j + 1] - y[j];
        var frac = Math.abs(dy) > 1e-12 ? (mid - y[j]) / dy : 0.5;
        rising.push(t[j] + frac * (t[j + 1] - t[j]));
        state = 1;
      } else if (state === 1 && y[i] <= mid - hyst) {
        var k = i;
        while (k > i0 && y[k] < mid) k--;
        var dy2 = y[k + 1] - y[k];
        var frac2 = Math.abs(dy2) > 1e-12 ? (mid - y[k]) / dy2 : 0.5;
        falling.push(t[k] + frac2 * (t[k + 1] - t[k]));
        state = 0;
      }
    }

    var period = null, freq = null, tHigh = null, tLow = null, duty = null;
    if (vpp > 1e-3 && rising.length >= 2) {
      var pSum = 0;
      for (i = 1; i < rising.length; i++) pSum += (rising[i] - rising[i - 1]);
      period = pSum / (rising.length - 1);
      freq = period > 0 ? 1 / period : null;

      // Measure high time from each rising edge to next falling edge
      var hSum = 0, hCount = 0;
      for (i = 0; i < rising.length; i++) {
        for (var fIdx = 0; fIdx < falling.length; fIdx++) {
          if (falling[fIdx] > rising[i]) {
            var dtH = falling[fIdx] - rising[i];
            if (dtH < period * 0.999) {
              hSum += dtH;
              hCount++;
            }
            break;
          }
        }
      }
      if (hCount > 0) {
        tHigh = hSum / hCount;
        tLow = period - tHigh;
        duty = (tHigh / period) * 100;
      }
    }

    return {
      vMax: vMax,
      vMin: vMin,
      vpp: vpp,
      vAvg: vAvg,
      vRms: vRms,
      period: period,
      freq: freq,
      tHigh: tHigh,
      tLow: tLow,
      duty: duty,
      risingEdges: rising,
      fallingEdges: falling
    };
  }

  /* Signed gain (detects inversion via correlation over steady-state window) */
  function measureSignedGain(t, vin, vout, startFraction) {
    var mIn = measureWaveform(t, vin, startFraction);
    var mOut = measureWaveform(t, vout, startFraction);
    if (mIn.vpp < 1e-6) return 0;
    var mag = mOut.vpp / mIn.vpp;
    var i0 = Math.floor(t.length * (startFraction !== undefined ? startFraction : 0.25));
    var corr = 0;
    for (var i = i0; i < t.length; i++) {
      corr += (vin[i] - mIn.vAvg) * (vout[i] - mOut.vAvg);
    }
    return corr < 0 ? -mag : mag;
  }

  /* Downsample arrays for fast CRO plotting while preserving peaks */
  function downsample(t, arrays, maxPoints) {
    var n = t.length;
    var cap = maxPoints || 1600;
    if (n <= cap) return { t: t, signals: arrays };
    var step = n / cap;
    var tOut = [];
    var sOut = arrays.map(function () { return []; });
    for (var i = 0; i < cap; i++) {
      var idx = Math.floor(i * step);
      tOut.push(t[idx]);
      for (var k = 0; k < arrays.length; k++) {
        sOut[k].push(arrays[k][idx]);
      }
    }
    return { t: tOut, signals: sOut };
  }

  /* =========================================================================
   * 4. CIRCUIT SIMULATORS (SINGLE NUMERICAL ENGINE FOR ALL 16 EXPERIMENTS)
   * ========================================================================= */
  var Simulators = {};

  /* --- A. Diode Clippers (Exp 1 & Exp 13) ---
   * Modes: 'pos_shunt', 'neg_shunt', 'pos_series', 'neg_series', 'biased_pos', 'double_sided'
   */
  Simulators.clipper = function (p) {
    var mode = p.mode || 'pos_shunt';
    var freq = p.freq || 1000;
    var amp = p.amp !== undefined ? p.amp : 5;
    var wave = p.wave || 'sine';
    var R = p.R || 1000;
    var vrefPos = p.vrefPos !== undefined ? p.vrefPos : 2.0;
    var vrefNeg = p.vrefNeg !== undefined ? p.vrefNeg : 2.0;
    var cycles = p.cycles || 3;
    var totalT = cycles / freq;
    var steps = 1200;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vin = new Array(steps + 1);
    var vout = new Array(steps + 1);
    var vo = 0;

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      t[i] = ti;
      var vi = evalWave(wave, ti, freq, amp, p.offset || 0);
      vin[i] = vi;

      if (mode === 'pos_shunt') {
        // R from vi to vo; diode from vo to GND (anode at vo)
        vo = solveNewton(
          function (x) { return (x - vi) / R + diodeCurrent(x); },
          function (x) { return 1 / R + diodeConductance(x); },
          vo
        );
      } else if (mode === 'neg_shunt') {
        // R from vi to vo; diode from GND to vo (anode at GND)
        vo = solveNewton(
          function (x) { return (x - vi) / R - diodeCurrent(-x); },
          function (x) { return 1 / R + diodeConductance(-x); },
          vo
        );
      } else if (mode === 'pos_series') {
        // Diode cathode at vi, anode at vo (blocks positive half-cycle); R from vo to GND
        vo = solveNewton(
          function (x) { return x / R + diodeCurrent(x - vi); },
          function (x) { return 1 / R + diodeConductance(x - vi); },
          vo
        );
      } else if (mode === 'neg_series') {
        // Diode anode at vi, cathode at vo (blocks negative half-cycle); R from vo to GND
        vo = solveNewton(
          function (x) { return x / R - diodeCurrent(vi - x); },
          function (x) { return 1 / R + diodeConductance(vi - x); },
          vo
        );
      } else if (mode === 'biased_pos') {
        // Shunt diode in series with +vrefPos: clips positive peak at vrefPos + Vf
        vo = solveNewton(
          function (x) { return (x - vi) / R + diodeCurrent(x - vrefPos); },
          function (x) { return 1 / R + diodeConductance(x - vrefPos); },
          vo
        );
      } else if (mode === 'double_sided') {
        // D1 + vrefPos clips positive; D2 + (-vrefNeg) clips negative
        vo = solveNewton(
          function (x) {
            return (x - vi) / R + diodeCurrent(x - vrefPos) - diodeCurrent(-vrefNeg - x);
          },
          function (x) {
            return 1 / R + diodeConductance(x - vrefPos) + diodeConductance(-vrefNeg - x);
          },
          vo
        );
      }
      vout[i] = vo;
    }

    var mIn = measureWaveform(t, vin, 0.25);
    var mOut = measureWaveform(t, vout, 0.25);
    var vf = 0.7;
    var theoPos, theoNeg;
    if (mode === 'pos_shunt') {
      theoPos = Math.min(amp, vf);
      theoNeg = -amp;
    } else if (mode === 'neg_shunt') {
      theoPos = amp;
      theoNeg = Math.max(-amp, -vf);
    } else if (mode === 'pos_series') {
      theoPos = 0;
      theoNeg = -(Math.max(0, amp - vf));
    } else if (mode === 'neg_series') {
      theoPos = Math.max(0, amp - vf);
      theoNeg = 0;
    } else if (mode === 'biased_pos') {
      theoPos = Math.min(amp, vrefPos + vf);
      theoNeg = -amp;
    } else {
      theoPos = Math.min(amp, vrefPos + vf);
      theoNeg = Math.max(-amp, -(vrefNeg + vf));
    }

    var warnings = [];
    if (mode === 'double_sided' && amp <= Math.min(vrefPos, vrefNeg) + vf) {
      warnings.push('Input peak is below the clipping threshold (Vref + 0.7 V); no clipping occurs.');
    }

    return {
      t: t,
      channels: [
        { name: 'Vin', unit: 'V', data: vin },
        { name: 'Vout', unit: 'V', data: vout }
      ],
      measured: {
        vInPeak: mIn.vMax,
        vOutMax: mOut.vMax,
        vOutMin: mOut.vMin,
        vOutPP: mOut.vpp
      },
      theoretical: {
        vOutMax: theoPos,
        vOutMin: theoNeg,
        vOutPP: theoPos - theoNeg
      },
      warnings: warnings
    };
  };

  /* --- B. Diode Clamper (Exp 2) ---
   * Modes: 'positive', 'negative'
   * Integrates capacitor voltage vc(t) with RK4 through series source Rs=50 ohm,
   * real silicon diode, and load resistor R, showing startup transient and steady state.
   */
  Simulators.clamper = function (p) {
    var mode = p.mode || 'positive';
    var freq = p.freq || 1000;
    var amp = p.amp !== undefined ? p.amp : 5;
    var wave = p.wave || 'sine';
    var R = p.R || 100000;     // 100 kOhm
    var C = p.C || 1e-6;       // 1 uF (RC = 100 ms >> T = 1 ms)
    var Rs = 50;               // function generator output impedance
    var cycles = p.cycles || 6;
    var totalT = cycles / freq;
    var stepsPerCycle = 400;
    var steps = cycles * stepsPerCycle;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vin = new Array(steps + 1);
    var vout = new Array(steps + 1);
    // State: vc = voltage across capacitor (left plate minus right plate)
    // Node equation at right plate (vo): (vi - vc - vo)/Rs = vo/R + i_diode(vo)
    var vc = 0;

    function solveVo(vi, vcVal, guess) {
      return solveNewton(
        function (vo) {
          var iD = (mode === 'positive') ? -diodeCurrent(-vo) : diodeCurrent(vo);
          return (vo + vcVal - vi) / Rs + vo / R + iD;
        },
        function (vo) {
          var gD = (mode === 'positive') ? diodeConductance(-vo) : diodeConductance(vo);
          return 1 / Rs + 1 / R + gD;
        },
        guess
      );
    }

    var voGuess = 0;
    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      var vi = evalWave(wave, ti, freq, amp, p.offset || 0);
      voGuess = solveVo(vi, vc, voGuess);
      t[i] = ti;
      vin[i] = vi;
      vout[i] = voGuess;

      if (i < steps) {
        // RK4 on vc: d(vc)/dt = (vi - vc - vo) / (Rs * C)
        var fDeriv = function (tt, yArr) {
          var v_i = evalWave(wave, tt, freq, amp, p.offset || 0);
          var v_o = solveVo(v_i, yArr[0], voGuess);
          return [(v_i - yArr[0] - v_o) / (Rs * C)];
        };
        vc = rk4Step([vc], ti, dt, fDeriv)[0];
      }
    }

    // Measure on last 2 cycles (steady state)
    var mOut = measureWaveform(t, vout, (cycles - 2) / cycles);
    var vf = 0.7;
    var shiftTheo = mode === 'positive' ? (amp - vf) : -(amp - vf);
    var theoMax = mode === 'positive' ? (2 * amp - vf) : vf;
    var theoMin = mode === 'positive' ? -vf : -(2 * amp - vf);
    var rcRatio = (R * C) * freq; // RC / T

    var warnings = [];
    if (rcRatio < 10) {
      warnings.push('Time constant RC (' + (R * C * 1e3).toFixed(2) + ' ms) is less than 10x input period; noticeable droop/tilt occurs.');
    }

    return {
      t: t,
      channels: [
        { name: 'Vin', unit: 'V', data: vin },
        { name: 'Vout', unit: 'V', data: vout }
      ],
      measured: {
        vOutMax: mOut.vMax,
        vOutMin: mOut.vMin,
        dcShift: mOut.vAvg,
        vOutPP: mOut.vpp
      },
      theoretical: {
        vOutMax: theoMax,
        vOutMin: theoMin,
        dcShift: shiftTheo,
        vOutPP: 2 * amp
      },
      warnings: warnings
    };
  };

  /* --- C. IC 741 Amplifiers & Scale Changer (Exp 3a, 3b, 3c & Exp 14d) ---
   * Modes: 'inverting', 'non_inverting', 'follower'
   */
  Simulators.opampAmp = function (p) {
    var mode = p.mode || 'inverting';
    var freq = p.freq || 1000;
    var amp = p.amp !== undefined ? p.amp : 0.5;
    var wave = p.wave || 'sine';
    var R1 = p.R1 || 1000;
    var Rf = p.Rf || 10000;
    var vcc = p.vcc || 12;
    var cycles = p.cycles || 3;
    var totalT = cycles / freq;
    var steps = Math.max(1200, Math.ceil(totalT / 2e-6));
    if (steps > 6000) steps = 6000;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vin = new Array(steps + 1);
    var vout = new Array(steps + 1);
    var vo = 0;
    var flags = { clipped: false, slewLimited: false };

    // Feedback factor b and input scaling alpha so vd = alpha*vi - b*vo
    var alpha, b, theoGain;
    if (mode === 'inverting') {
      alpha = -Rf / (R1 + Rf);
      b = R1 / (R1 + Rf);
      theoGain = -Rf / R1;
    } else if (mode === 'non_inverting') {
      alpha = 1;
      b = R1 / (R1 + Rf);
      theoGain = 1 + Rf / R1;
    } else {
      alpha = 1;
      b = 1;
      theoGain = 1;
    }

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      var vi = evalWave(wave, ti, freq, amp, p.offset || 0);
      t[i] = ti;
      vin[i] = vi;
      if (i === 0) {
        // Initialize near steady state for clean starting frame
        vo = Math.max(-(vcc - 1.5), Math.min(vcc - 1.5, theoGain * vi));
      } else {
        vo = stepOpAmp741(vo, alpha * vi, b, dt, vcc, -vcc, flags);
      }
      vout[i] = vo;
    }

    var ds = downsample(t, [vin, vout], 1400);
    var mIn = measureWaveform(t, vin, 0.25);
    var mOut = measureWaveform(t, vout, 0.25);
    var measGain = measureSignedGain(t, vin, vout, 0.25);
    var vSat = vcc - MODELS.opamp741.headroom;
    var bw = MODELS.opamp741.gbw * b;

    var warnings = [];
    if (flags.clipped) {
      warnings.push('Output saturated at +/-' + vSat.toFixed(1) + ' V (741 headroom 1.5 V below +/-' + vcc + ' V rails). Reduce input amplitude or gain.');
    }
    if (flags.slewLimited) {
      warnings.push('Slew-rate limiting (741 SR = 0.5 V/us). Waveform distorts toward a triangle at high frequency/amplitude.');
    }
    if (freq > bw * 0.5) {
      warnings.push('Input frequency approaches closed-loop -3 dB bandwidth (~' + (bw / 1000).toFixed(1) + ' kHz); gain rolls off.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vin', unit: 'V', data: ds.signals[0] },
        { name: 'Vout', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        gain: measGain,
        vInPP: mIn.vpp,
        vOutPP: mOut.vpp,
        vOutPeak: Math.max(Math.abs(mOut.vMax), Math.abs(mOut.vMin))
      },
      theoretical: {
        gain: theoGain,
        vOutPP: Math.abs(theoGain) * mIn.vpp,
        vOutPeak: Math.abs(theoGain) * amp,
        bandwidthHz: bw
      },
      warnings: warnings
    };
  };

  /* --- D. Op-Amp Summing Amplifier (Exp 4a & Exp 14a) --- */
  Simulators.opampSummer = function (p) {
    var v1 = p.v1 !== undefined ? p.v1 : 1.0;
    var v2 = p.v2 !== undefined ? p.v2 : 2.0;
    var f1 = p.f1 !== undefined ? p.f1 : 1000;
    var f2 = p.f2 !== undefined ? p.f2 : 1000;
    var isDC = !!p.isDC;
    var R1 = p.R1 || 10000;
    var R2 = p.R2 || 10000;
    var Rf = p.Rf || 10000;
    var vcc = p.vcc || 12;

    var freqRef = Math.max(f1 || 1000, f2 || 1000);
    var totalT = 3 / freqRef;
    var steps = 1200;
    var dt = totalT / steps;

    var g1 = 1 / R1, g2 = 1 / R2, gf = 1 / Rf;
    var gSum = g1 + g2 + gf;
    var b = gf / gSum;
    var theoPeak = -(Rf / R1 * v1 + Rf / R2 * v2);

    var t = new Array(steps + 1);
    var s1 = new Array(steps + 1);
    var s2 = new Array(steps + 1);
    var vout = new Array(steps + 1);
    var vo = 0;
    var flags = { clipped: false, slewLimited: false };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      var x1 = isDC ? v1 : evalWave('sine', ti, f1, v1, 0);
      var x2 = isDC ? v2 : evalWave('sine', ti, f2, v2, 0);
      var a = -(x1 * g1 + x2 * g2) / gSum;
      if (i === 0) {
        vo = Math.max(-(vcc - 1.5), Math.min(vcc - 1.5, -(Rf / R1 * x1 + Rf / R2 * x2)));
      } else {
        vo = stepOpAmp741(vo, a, b, dt, vcc, -vcc, flags);
      }
      t[i] = ti;
      s1[i] = x1;
      s2[i] = x2;
      vout[i] = vo;
    }

    var mOut = measureWaveform(t, vout, 0.25);
    var warnings = [];
    if (flags.clipped) {
      warnings.push('Output saturated at +/-' + (vcc - 1.5).toFixed(1) + ' V.');
    }

    return {
      t: t,
      channels: [
        { name: 'V1 (CH1)', unit: 'V', data: s1 },
        { name: 'Vout (CH2)', unit: 'V', data: vout },
        { name: 'V2', unit: 'V', data: s2 }
      ],
      measured: {
        vOutVal: isDC ? mOut.vAvg : (theoPeak < 0 ? -Math.max(Math.abs(mOut.vMax), Math.abs(mOut.vMin)) : Math.max(Math.abs(mOut.vMax), Math.abs(mOut.vMin))),
        vOutPP: mOut.vpp,
        vOutAvg: mOut.vAvg
      },
      theoretical: {
        vOutVal: theoPeak,
        vOutPP: isDC ? 0 : 2 * Math.abs(theoPeak)
      },
      warnings: warnings
    };
  };

  /* --- E. Practical Differentiator (Exp 4b & Exp 14b) ---
   * Input: Rs in series with C; Feedback: Rf in parallel with Cf.
   */
  Simulators.opampDifferentiator = function (p) {
    var freq = p.freq || 1000;
    var amp = p.amp !== undefined ? p.amp : 1.0;
    var wave = p.wave || 'triangle';
    var Rs = p.Rs || 1000;      // 1 kOhm
    var C = p.C || 10e-9;       // 10 nF  -> fa = 1/(2*pi*Rs*C) = 15.9 kHz
    var Rf = p.Rf || 10000;     // 10 kOhm -> Rf*C = 100 us
    var Cf = p.Cf || 1e-9;      // 1 nF   -> fb = 1/(2*pi*Rf*Cf) = 15.9 kHz
    var vcc = p.vcc || 12;
    var cycles = p.cycles || 3;
    var totalT = cycles / freq;

    // Choose dt small enough for fastest RC time constant
    var tauMin = Math.min(Rs * C, Rf * Cf, Rs * Cf);
    var dtTarget = Math.min(totalT / 1500, tauMin * 0.25);
    var steps = Math.ceil(totalT / dtTarget);
    if (steps > 16000) steps = 16000;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vin = new Array(steps + 1);
    var vout = new Array(steps + 1);

    var uc = 0, uf = 0, vo = 0;
    var flags = { clipped: false, slewLimited: false };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      var vi = evalWave(wave, ti, freq, amp, 0);
      t[i] = ti;
      vin[i] = vi;
      vout[i] = vo;

      if (i < steps) {
        // RK4 for [uc, uf] while updating op-amp vo via trapezoidal
        var deriv = function (tt, st) {
          var v_i = evalWave(wave, tt, freq, amp, 0);
          var vm = vo + st[1];
          var iIn = (v_i - vm - st[0]) / Rs;
          var iRf = st[1] / Rf;
          return [iIn / C, (iIn - iRf) / Cf];
        };
        var nextSt = rk4Step([uc, uf], ti, dt, deriv);
        uc = nextSt[0];
        uf = nextSt[1];
        vo = stepOpAmp741(vo, -uf, 1, dt, vcc, -vcc, flags);
      }
    }

    var ds = downsample(t, [vin, vout], 1400);
    var mOut = measureWaveform(t, vout, 0.35);
    var fa = 1 / (TWO_PI * Rs * C);
    var fb = 1 / (TWO_PI * Rf * Cf);
    var fMaxWork = Math.min(fa, fb);

    var theoPeak;
    if (wave === 'triangle') {
      // slope = +/- 4 * f * amp
      theoPeak = 4 * freq * amp * Rf * C;
    } else if (wave === 'sine') {
      theoPeak = TWO_PI * freq * amp * Rf * C;
    } else {
      theoPeak = vcc - 1.5; // square wave impulses saturate
    }

    var warnings = [];
    if (freq > fMaxWork * 0.5) {
      warnings.push('Input frequency exceeds safe differentiating band (f << ' + (fMaxWork / 1000).toFixed(1) + ' kHz); Rs and Cf attenuate high frequencies.');
    }
    if (flags.clipped) {
      warnings.push('Output saturated at +/-' + (vcc - 1.5).toFixed(1) + ' V.');
    }
    if (flags.slewLimited) {
      warnings.push('741 slew rate (0.5 V/us) limits sharp output transitions.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vin', unit: 'V', data: ds.signals[0] },
        { name: 'Vout', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        vOutPeak: 0.5 * mOut.vpp,
        vOutPP: mOut.vpp
      },
      theoretical: {
        vOutPeak: theoPeak,
        vOutPP: 2 * theoPeak,
        faHz: fa,
        fbHz: fb
      },
      warnings: warnings
    };
  };

  /* --- F. Practical Integrator (Exp 4c & Exp 14c) ---
   * Input R, feedback C in parallel with optional Rf.
   * Includes realistic 741 input offset Vos = 2 mV to demonstrate drift when Rf is omitted.
   */
  Simulators.opampIntegrator = function (p) {
    var freq = p.freq || 1000;
    var amp = p.amp !== undefined ? p.amp : 2.0;
    var wave = p.wave || 'square';
    var R = p.R || 10000;       // 10 kOhm
    var C = p.C || 10e-9;       // 10 nF -> RC = 100 us
    var Rf = p.Rf || 100000;    // 100 kOhm -> fc = 1/(2*pi*Rf*C) = 159 Hz
    var useRf = p.useRf !== undefined ? p.useRf : true;
    var vcc = p.vcc || 12;
    var cycles = p.cycles || 5;
    var totalT = cycles / freq;
    var steps = 2000;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vin = new Array(steps + 1);
    var vout = new Array(steps + 1);

    var vos = useRf ? 0 : MODELS.opamp741.vos * 25; // exaggerate slightly when Rf=off so drift is visible in 5 cycles
    var uf = 0, vo = 0;
    var flags = { clipped: false, slewLimited: false };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      var vi = evalWave(wave, ti, freq, amp, p.offset || 0);
      t[i] = ti;
      vin[i] = vi;
      vout[i] = vo;

      if (i < steps) {
        var deriv = function (tt, st) {
          var v_i = evalWave(wave, tt, freq, amp, p.offset || 0);
          var vm = vo + st[0];
          var iIn = (v_i - vm) / R;
          var iRf = useRf ? (st[0] / Rf) : 0;
          return [(iIn - iRf) / C];
        };
        uf = rk4Step([uf], ti, dt, deriv)[0];
        vo = stepOpAmp741(vo, vos - uf, 1, dt, vcc, -vcc, flags);
      }
    }

    var ds = downsample(t, [vin, vout], 1400);
    var mOut = measureWaveform(t, vout, 0.4);
    var fc = useRf ? 1 / (TWO_PI * Rf * C) : 0;
    var theoPP;
    if (wave === 'square') {
      // Exact steady-state peak-to-peak for ideal integrator on +/-amp square wave: amp / (2*f*R*C)
      theoPP = amp / (2 * freq * R * C);
    } else if (wave === 'sine') {
      // |H(jw)| = (Rf/R) / sqrt(1 + (w*Rf*C)^2)  ~ 1/(w*R*C) for f >> fc
      var w = TWO_PI * freq;
      var gainMag = useRf ? (Rf / R) / Math.sqrt(1 + Math.pow(w * Rf * C, 2)) : 1 / (w * R * C);
      theoPP = 2 * amp * gainMag;
    } else {
      theoPP = amp / (4 * freq * R * C);
    }

    var warnings = [];
    if (!useRf) {
      warnings.push('Feedback resistor Rf is disconnected: input offset voltage integrates continuously, causing output DC drift toward saturation.');
    } else if (freq < fc * 3) {
      warnings.push('Input frequency (' + freq + ' Hz) is close to corner frequency fc = ' + fc.toFixed(1) + ' Hz; circuit acts more like an inverting amplifier than a pure integrator.');
    }
    if (flags.clipped) {
      warnings.push('Output saturated at +/-' + (vcc - 1.5).toFixed(1) + ' V.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vin', unit: 'V', data: ds.signals[0] },
        { name: 'Vout', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        vOutPP: mOut.vpp,
        vOutAvg: mOut.vAvg
      },
      theoretical: {
        vOutPP: theoPP,
        fcHz: fc
      },
      warnings: warnings
    };
  };

  /* --- G. Op-Amp Monostable Multivibrator (Exp 5 & Exp 15) ---
   * Clamping diode D1 across C (anode at v-, cathode at GND) clamps vC to +Vf in stable state.
   * Trigger pulse pulls v+ negative momentarily, flipping vo to -Vsat for pulse width T.
   */
  Simulators.opampMonostable = function (p) {
    var R = p.R || 10000;       // 10 kOhm
    var C = p.C || 0.1e-6;      // 0.1 uF -> RC = 1 ms
    var R1 = p.R1 || 10000;     // 10 kOhm
    var R2 = p.R2 || 10000;     // 10 kOhm -> beta = 0.5
    var vcc = p.vcc || 12;
    var vSat = vcc - MODELS.opamp741.headroom;
    var beta = R2 / (R1 + R2);
    var tIdeal = R * C * Math.log(1 / (1 - beta));
    var tTrig = Math.max(tIdeal * 0.5, 0.3e-3);
    var totalT = Math.max(tIdeal * 4.5, 4e-3);
    var steps = 3000;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vTrig = new Array(steps + 1);
    var vCap = new Array(steps + 1);
    var vout = new Array(steps + 1);

    // Stable initial state: vo = +vSat, vc clamped by D1 at ~ +0.7 V
    var vo = vSat;
    var vc = solveNewton(
      function (x) { return (x - vSat) / R + diodeCurrent(x); },
      function (x) { return 1 / R + diodeConductance(x); },
      0.7
    );
    var vfInit = vc;
    var trigWidth = Math.min(tIdeal * 0.08, 0.08e-3);
    var flags = { clipped: false, slewLimited: false };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      // Negative trigger pulse at t = tTrig
      var trigPulse = (ti >= tTrig && ti <= tTrig + trigWidth) ? -vSat : 0;
      t[i] = ti;
      vTrig[i] = trigPulse;
      vCap[i] = vc;
      vout[i] = vo;

      if (i < steps) {
        var deriv = function (tt, st) {
          var iR = (vo - st[0]) / R;
          var iD = diodeCurrent(st[0]); // anode at v-, cathode at GND
          return [(iR - iD) / C];
        };
        vc = rk4Step([vc], ti, dt, deriv)[0];
        var vPlus = beta * vo + trigPulse;
        vo = stepOpAmp741(vo, vPlus - vc, 0, dt, vcc, -vcc, flags);
      }
    }

    // Measure actual pulse width (time vo spends < 0)
    var tStart = null, tEnd = null;
    for (var k = 1; k <= steps; k++) {
      if (tStart === null && vout[k - 1] >= 0 && vout[k] < 0) {
        var f1 = (0 - vout[k - 1]) / (vout[k] - vout[k - 1]);
        tStart = t[k - 1] + f1 * dt;
      } else if (tStart !== null && tEnd === null && vout[k - 1] < 0 && vout[k] >= 0) {
        var f2 = (0 - vout[k - 1]) / (vout[k] - vout[k - 1]);
        tEnd = t[k - 1] + f2 * dt;
      }
    }
    var measT = (tStart !== null && tEnd !== null) ? (tEnd - tStart) : 0;
    var tWithDiode = R * C * Math.log((1 + vfInit / vSat) / (1 - beta));
    var ds = downsample(t, [vCap, vout, vTrig], 1400);

    var warnings = [];
    if (beta * vSat <= vfInit + 0.2) {
      warnings.push('Feedback fraction beta*Vsat is too close to the 0.7 V diode clamp; increase R2/(R1+R2) for reliable monostable operation.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vc (Capacitor)', unit: 'V', data: ds.signals[0] },
        { name: 'Vout (Pulse)', unit: 'V', data: ds.signals[1] },
        { name: 'Trigger', unit: 'V', data: ds.signals[2] }
      ],
      measured: {
        pulseWidth: measT,
        vfClamp: vfInit,
        vSat: vSat
      },
      theoretical: {
        pulseWidthIdeal: tIdeal,
        pulseWidthDiode: tWithDiode,
        beta: beta
      },
      warnings: warnings
    };
  };

  /* --- H. Op-Amp Astable Multivibrator & Multi-Tone Bell (Exp 6 & Exp 7) --- */
  Simulators.opampAstable = function (p) {
    var R = p.R || 10000;       // 10 kOhm
    var C = p.C || 0.1e-6;      // 0.1 uF
    var R1 = p.R1 || 10000;     // 10 kOhm
    var R2 = p.R2 || 10000;     // 10 kOhm -> beta = 0.5
    var vcc = p.vcc || 12;
    var vSat = vcc - MODELS.opamp741.headroom;
    var beta = R2 / (R1 + R2);
    var theoT = 2 * R * C * Math.log((1 + beta) / (1 - beta));
    var theoF = 1 / theoT;

    var cycles = p.cycles || 4;
    var totalT = cycles * theoT;
    var steps = 2400;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vCap = new Array(steps + 1);
    var vout = new Array(steps + 1);
    var vo = vSat;
    var vc = 0;
    var flags = { clipped: false, slewLimited: false };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      t[i] = ti;
      vCap[i] = vc;
      vout[i] = vo;
      if (i < steps) {
        var deriv = function (tt, st) { return [(vo - st[0]) / (R * C)]; };
        vc = rk4Step([vc], ti, dt, deriv)[0];
        vo = stepOpAmp741(vo, beta * vo - vc, 0, dt, vcc, -vcc, flags);
      }
    }

    var ds = downsample(t, [vCap, vout], 1400);
    var mOut = measureWaveform(t, vout, 0.25);
    var mCap = measureWaveform(t, vCap, 0.25);

    var warnings = [];
    if (theoF > 15000) {
      warnings.push('At high frequency, 741 slew rate (0.5 V/us) adds finite transition time, lengthening period T compared to the ideal formula.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vc (Capacitor)', unit: 'V', data: ds.signals[0] },
        { name: 'Vout (Square)', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        period: mOut.period,
        freq: mOut.freq,
        duty: mOut.duty,
        vCapPeak: mCap.vMax,
        vOutPeak: mOut.vMax
      },
      theoretical: {
        period: theoT,
        freq: theoF,
        duty: 50,
        vCapPeak: beta * vSat,
        vOutPeak: vSat,
        beta: beta
      },
      warnings: warnings
    };
  };

  /* --- I. Inverting Schmitt Trigger (Exp 8) ---
   * Positive feedback R1 (vo->v+), R2 (v+->GND). Input vin to v-.
   * UTP = +beta*Vsat, LTP = -beta*Vsat, Hysteresis = 2*beta*Vsat.
   */
  Simulators.schmittTrigger = function (p) {
    var freq = p.freq || 500;
    var amp = p.amp !== undefined ? p.amp : 8.0;
    var wave = p.wave || 'sine';
    var R1 = p.R1 || 20000;     // 20 kOhm
    var R2 = p.R2 || 10000;     // 10 kOhm -> beta = 1/3
    var vcc = p.vcc || 12;
    var vSat = vcc - MODELS.opamp741.headroom;
    var beta = R2 / (R1 + R2);
    var theoUTP = beta * vSat;
    var theoLTP = -beta * vSat;

    var cycles = p.cycles || 3;
    var totalT = cycles / freq;
    var steps = 2400;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vin = new Array(steps + 1);
    var vout = new Array(steps + 1);
    var vo = vSat;
    var flags = { clipped: false, slewLimited: false };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      var vi = evalWave(wave, ti, freq, amp, p.offset || 0);
      t[i] = ti;
      vin[i] = vi;
      vout[i] = vo;
      if (i < steps) {
        vo = stepOpAmp741(vo, beta * vo - vi, 0, dt, vcc, -vcc, flags);
      }
    }

    // Measure actual UTP (vin when vo starts falling from +Vsat) and LTP (vin when vo starts rising from -Vsat)
    var utpList = [], ltpList = [];
    var i0 = Math.floor(steps * 0.2);
    var hiTh = 0.92 * vSat, loTh = -0.92 * vSat;
    for (var k = i0 + 1; k <= steps; k++) {
      if (vout[k - 1] >= hiTh && vout[k] < hiTh) utpList.push(vin[k]);
      if (vout[k - 1] <= loTh && vout[k] > loTh) ltpList.push(vin[k]);
    }
    var avg = function (arr) {
      if (!arr.length) return null;
      var s = 0; for (var q = 0; q < arr.length; q++) s += arr[q];
      return s / arr.length;
    };
    var measUTP = avg(utpList);
    var measLTP = avg(ltpList);
    var measHyst = (measUTP !== null && measLTP !== null) ? (measUTP - measLTP) : 0;

    var ds = downsample(t, [vin, vout], 1400);
    var warnings = [];
    if (amp <= theoUTP) {
      warnings.push('Input peak (' + amp.toFixed(1) + ' V) does not exceed UTP (' + theoUTP.toFixed(2) + ' V); output will not switch.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vin (CH1 / X)', unit: 'V', data: ds.signals[0] },
        { name: 'Vout (CH2 / Y)', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        utp: measUTP,
        ltp: measLTP,
        hysteresis: measHyst,
        vSat: vSat
      },
      theoretical: {
        utp: theoUTP,
        ltp: theoLTP,
        hysteresis: 2 * theoUTP,
        beta: beta
      },
      warnings: warnings
    };
  };

  /* --- J. RC Phase-Shift Oscillator (Exp 9) ---
   * 3-section high-pass RC ladder + inverting 741 amplifier (Rf/R >= 29).
   * Exact f = 1 / (2 * pi * R * C * sqrt(6)).
   * Starts from 1 mV perturbation and shows natural exponential build-up to saturation.
   */
  Simulators.rcPhaseShift = function (p) {
    var R = p.R || 10000;       // 10 kOhm
    var C = p.C || 10e-9;       // 10 nF -> f = 649.7 Hz
    var Rf = p.Rf || 310000;    // 330 kOhm -> |A| = 33 (> 29)
    var vcc = p.vcc || 12;
    var theoF = 1 / (TWO_PI * R * C * Math.sqrt(6));
    var gainRatio = Rf / R;

    var cycles = p.cycles || 24;
    var totalT = cycles / theoF;
    var vSatPos = vcc - MODELS.opamp741.headroom;
    var vSatNeg = -vSatPos;
    var steps = Math.min(8000, Math.max(3600, cycles * 220));
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vout = new Array(steps + 1);
    var vfb = new Array(steps + 1);

    // State: [u1, u2, u3] capacitor voltages across C1, C2, C3
    var st = [0.6, 0, 0];
    var flags = { clipped: false, slewLimited: false };

    function getVo(y) {
      // Exact inverting op-amp virtual ground solution: v- = 0 => vo = (Rf/(R+Rf))*(u1+u2+u3)
      var raw = (Rf / (R + Rf)) * (y[0] + y[1] + y[2]);
      if (raw >= vSatPos) { flags.clipped = true; return vSatPos; }
      if (raw <= vSatNeg) { flags.clipped = true; return vSatNeg; }
      return raw;
    }

    var deriv = function (tt, y) {
      var voCur = getVo(y);
      var vv1 = voCur - y[0];
      var vv2 = vv1 - y[1];
      var vv3 = vv2 - y[2];
      var vm = (vv3 * Rf + voCur * R) / (R + Rf);
      var iR3 = (vv3 - vm) / R;
      var iR2 = vv2 / R;
      var iR1 = vv1 / R;
      var iC3 = iR3;
      var iC2 = iR2 + iC3;
      var iC1 = iR1 + iC2;
      return [iC1 / C, iC2 / C, iC3 / C];
    };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      var voCur = getVo(st);
      t[i] = ti;
      vout[i] = voCur;
      vfb[i] = voCur - st[0] - st[1] - st[2];

      if (i < steps) {
        st = rk4Step(st, ti, dt, deriv);
      }
    }

    var ds = downsample(t, [vfb, vout], 1500);
    var mOut = measureWaveform(t, vout, 0.65);

    var warnings = [];
    if (gainRatio < 29) {
      warnings.push('Loop gain |A| = Rf/R = ' + gainRatio.toFixed(1) + ' is below the Barkhausen minimum of 29; oscillations decay and will not sustain.');
    } else if (mOut.vpp < 0.2) {
      warnings.push('Gain is only marginally above 29; oscillation build-up is very slow.');
    } else if (gainRatio > 38) {
      warnings.push('Gain Rf/R = ' + gainRatio.toFixed(1) + ' is well above 29; strong rail saturation flattens the peaks and slightly lowers frequency.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vfb (RC out)', unit: 'V', data: ds.signals[0] },
        { name: 'Vout', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        freq: mOut.freq,
        period: mOut.period,
        vOutPP: mOut.vpp,
        gainRatio: gainRatio
      },
      theoretical: {
        freq: theoF,
        period: 1 / theoF,
        minGain: 29
      },
      warnings: warnings
    };
  };

  /* --- K. Wien Bridge Oscillator (Exp 10) ---
   * Series R-C and parallel R-C lead-lag network; non-inverting 741 with gain 1 + Rf/R1 >= 3.
   * Includes optional anti-parallel diode soft limiter across part of Rf for clean amplitude stabilisation.
   */
  Simulators.wienBridge = function (p) {
    var R = p.R || 10000;       // 10 kOhm
    var C = p.C || 10e-9;       // 10 nF -> f = 1591.5 Hz
    var R1 = p.R1 || 10000;     // 10 kOhm
    var Rf = p.Rf || 22000;     // 22 kOhm -> Av = 1 + 2.2 = 3.2 (> 3)
    var stabilize = p.stabilize !== undefined ? p.stabilize : true;
    var vcc = p.vcc || 12;
    var theoF = 1 / (TWO_PI * R * C);
    var smallSigGain = 1 + Rf / R1;

    var cycles = p.cycles || 18;
    var totalT = cycles / theoF;
    var steps = Math.min(12000, Math.max(4000, cycles * 300));
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vplusArr = new Array(steps + 1);
    var vout = new Array(steps + 1);

    // State: [us (series C voltage), vp (parallel RC voltage)]
    var st = [0, 0.01];
    var vo = 0.03;
    var flags = { clipped: false, slewLimited: false };

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      t[i] = ti;
      vplusArr[i] = st[1];
      vout[i] = vo;

      if (i < steps) {
        var deriv = function (tt, y) {
          var us = y[0], vp = y[1];
          var is = (vo - vp - us) / R;
          return [is / C, (is - vp / R) / C];
        };
        st = rk4Step(st, ti, dt, deriv);

        // Effective feedback resistance with soft diode amplitude stabilisation:
        // Anti-parallel diodes across upper 25% of Rf smoothly lower Rf when |vo| > 2.5 V
        var rfEff = Rf;
        if (stabilize) {
          var vExcess = Math.max(0, Math.abs(vo) - 2.8);
          rfEff = Rf / (1 + 0.12 * vExcess * vExcess);
        }
        var b = R1 / (R1 + rfEff);
        vo = stepOpAmp741(vo, st[1], b, dt, vcc, -vcc, flags);
      }
    }

    var ds = downsample(t, [vplusArr, vout], 1500);
    var mOut = measureWaveform(t, vout, 0.65);

    var warnings = [];
    if (smallSigGain < 3.0) {
      warnings.push('Amplifier gain Av = 1 + Rf/R1 = ' + smallSigGain.toFixed(2) + ' is below 3; oscillations cannot start.');
    } else if (!stabilize && flags.clipped) {
      warnings.push('Diode amplitude stabilisation is OFF: output grows until 741 rail saturation clips the sine wave.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'V+ (Wien node)', unit: 'V', data: ds.signals[0] },
        { name: 'Vout', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        freq: mOut.freq,
        period: mOut.period,
        vOutPP: mOut.vpp,
        smallSigGain: smallSigGain
      },
      theoretical: {
        freq: theoF,
        period: 1 / theoF,
        minGain: 3.0
      },
      warnings: warnings
    };
  };

  /* --- L. 555 Timer Astable Multivibrator (Exp 11 & Exp 16) ---
   * Real internal 1/3 Vcc & 2/3 Vcc comparators, SR flip-flop, and discharge transistor.
   */
  Simulators.timer555Astable = function (p) {
    var R1 = p.R1 || 10000;     // 10 kOhm
    var R2 = p.R2 || 10000;     // 10 kOhm
    var C = p.C || 0.1e-6;      // 0.1 uF
    var vcc = p.vcc || 5;
    var vLower = vcc / 3;
    var vUpper = (2 * vcc) / 3;
    var vOH = Math.max(0.5, vcc - MODELS.timer555.vohDrop);
    var vOL = MODELS.timer555.vol;
    var rDisch = MODELS.timer555.rDisch;

    var theoTHigh = 0.693147 * (R1 + R2) * C;
    var theoTLow = 0.693147 * R2 * C;
    var theoT = theoTHigh + theoTLow;
    var theoF = 1 / theoT;
    var theoDuty = ((R1 + R2) / (R1 + 2 * R2)) * 100;

    var cycles = p.cycles || 4;
    var totalT = cycles * theoT;
    var steps = 3200;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var vCap = new Array(steps + 1);
    var vout = new Array(steps + 1);

    // Start from vc = 0 (power-on) so students can see initial charge from 0 to 2/3 Vcc,
    // followed by steady oscillation between 1/3 Vcc and 2/3 Vcc
    var vc = 0;
    var q = 1; // Flip-flop output HIGH initially since vc < 1/3 Vcc

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      t[i] = ti;
      vCap[i] = vc;
      vout[i] = q ? vOH : vOL;

      if (i < steps) {
        var deriv = function (tt, st) {
          if (q === 1) {
            // Charging from Vcc through R1 + R2
            return [(vcc - st[0]) / ((R1 + R2) * C)];
          } else {
            // Discharging to GND through R2 + rDisch (pin 7 saturation)
            return [-st[0] / ((R2 + rDisch) * C)];
          }
        };
        vc = rk4Step([vc], ti, dt, deriv)[0];
        if (q === 1 && vc >= vUpper) {
          q = 0;
        } else if (q === 0 && vc <= vLower) {
          q = 1;
        }
      }
    }

    var ds = downsample(t, [vCap, vout], 1500);
    // Measure strictly after first cycle (steady state between Vcc/3 and 2Vcc/3)
    var mOut = measureWaveform(t, vout, 0.30);
    var mCap = measureWaveform(t, vCap, 0.30);

    var warnings = [];
    if (R1 < 1000) {
      warnings.push('R1 < 1 kOhm draws excessive current through the pin 7 discharge transistor when output is LOW.');
    }

    return {
      t: ds.t,
      channels: [
        { name: 'Vc (Pin 2/6)', unit: 'V', data: ds.signals[0] },
        { name: 'Vout (Pin 3)', unit: 'V', data: ds.signals[1] }
      ],
      measured: {
        freq: mOut.freq,
        period: mOut.period,
        tHigh: mOut.tHigh,
        tLow: mOut.tLow,
        duty: mOut.duty,
        vCapMin: mCap.vMin,
        vCapMax: mCap.vMax
      },
      theoretical: {
        freq: theoF,
        period: theoT,
        tHigh: theoTHigh,
        tLow: theoTLow,
        duty: theoDuty,
        vCapMin: vLower,
        vCapMax: vUpper
      },
      warnings: warnings
    };
  };

  /* --- M. 555 + CD4017 8-LED Sequencer (Exp 12) ---
   * 555 astable drives CD4017 Pin 14 (CLK); Q8 (Pin 9) wired to Reset (Pin 15)
   * so outputs Q0..Q7 sequence 8 LEDs cleanly.
   */
  Simulators.ledSequencer = function (p) {
    var R1 = p.R1 || 10000;
    var R2 = p.R2 || 47000;
    var C = p.C || 4.7e-6;      // ~2.96 Hz clock by default (good visible LED speed)
    var vcc = p.vcc || 5;
    var vLower = vcc / 3;
    var vUpper = (2 * vcc) / 3;
    var vOH = Math.max(0.5, vcc - MODELS.timer555.vohDrop);
    var vOL = MODELS.timer555.vol;

    var theoTHigh = 0.693147 * (R1 + R2) * C;
    var theoTLow = 0.693147 * R2 * C;
    var theoT = theoTHigh + theoTLow;
    var theoF = 1 / theoT;

    var cycles = p.cycles || 10;
    var totalT = cycles * theoT;
    var steps = 2400;
    var dt = totalT / steps;

    var t = new Array(steps + 1);
    var clk = new Array(steps + 1);
    var q0 = new Array(steps + 1);
    var q1 = new Array(steps + 1);
    var ledIndex = new Array(steps + 1);

    var vc = vLower;
    var q555 = 1;
    var prevClk = 1;
    var count = 0; // CD4017 state 0..7 (Q8 resets immediately to 0)

    for (var i = 0; i <= steps; i++) {
      var ti = i * dt;
      t[i] = ti;
      clk[i] = q555 ? vOH : vOL;
      q0[i] = (count === 0) ? vcc : 0;
      q1[i] = (count === 1) ? vcc : 0;
      ledIndex[i] = count;

      if (i < steps) {
        var deriv = function (tt, st) {
          if (q555 === 1) return [(vcc - st[0]) / ((R1 + R2) * C)];
          return [-st[0] / ((R2 + MODELS.timer555.rDisch) * C)];
        };
        vc = rk4Step([vc], ti, dt, deriv)[0];
        if (q555 === 1 && vc >= vUpper) q555 = 0;
        else if (q555 === 0 && vc <= vLower) q555 = 1;

        // CD4017 advances on rising edge of CLK; Q8 -> RESET wraps 8 -> 0
        if (prevClk === 0 && q555 === 1) {
          count = (count + 1) % 8;
        }
        prevClk = q555;
      }
    }

    var ds = downsample(t, [clk, q0, q1], 1400);
    var mClk = measureWaveform(t, clk, 0.1);
    var mQ0 = measureWaveform(t, q0, 0.05);

    return {
      t: ds.t,
      channels: [
        { name: '555 Clock (Pin 3)', unit: 'V', data: ds.signals[0] },
        { name: 'CD4017 Q0 (Pin 3)', unit: 'V', data: ds.signals[1] },
        { name: 'CD4017 Q1 (Pin 2)', unit: 'V', data: ds.signals[2] }
      ],
      ledTimeline: { t: t, index: ledIndex },
      measured: {
        clockFreq: mClk.freq,
        clockPeriod: mClk.period,
        q0Freq: mQ0.freq,
        sequenceLength: 8
      },
      theoretical: {
        clockFreq: theoF,
        clockPeriod: theoT,
        q0Freq: theoF / 8,
        sequenceLength: 8
      },
      warnings: []
    };
  };

  /* Format engineering units nicely */
  function fmtUnit(val, unit, decimals) {
    if (val === null || val === undefined || isNaN(val)) return '—';
    var d = decimals !== undefined ? decimals : 2;
    var abs = Math.abs(val);
    if (abs === 0) return '0 ' + (unit || '');
    if (abs >= 1e6) return (val / 1e6).toFixed(d) + ' M' + (unit || '');
    if (abs >= 1e3) return (val / 1e3).toFixed(d) + ' k' + (unit || '');
    if (abs >= 1) return val.toFixed(d) + ' ' + (unit || '');
    if (abs >= 1e-3) return (val * 1e3).toFixed(d) + ' m' + (unit || '');
    if (abs >= 1e-6) return (val * 1e6).toFixed(d) + ' µ' + (unit || '');
    if (abs >= 1e-9) return (val * 1e9).toFixed(d) + ' n' + (unit || '');
    return val.toExponential(d) + ' ' + (unit || '');
  }

  return {
    MODELS: MODELS,
    diodeCurrent: diodeCurrent,
    diodeConductance: diodeConductance,
    solveNewton: solveNewton,
    rk4Step: rk4Step,
    stepOpAmp741: stepOpAmp741,
    evalWave: evalWave,
    measureWaveform: measureWaveform,
    measureSignedGain: measureSignedGain,
    fmtUnit: fmtUnit,
    Simulators: Simulators
  };
}));
