/* ECE Lab — Complete Single-Source-of-Truth Experiment Definitions (Experiments 1 to 16)
 * Subject: Electronic Circuits Lab (SBTET Andhra Pradesh Diploma ECE)
 * Each experiment object drives: Aim/Apparatus, Component Visualisations, Schematic & Wiring Tutorial,
 * Procedure/Observation Table/Calculations/Viva, and Live Numerical Simulation.
 */
(function (root) {
  'use strict';

  var EXPS = {};

  function fmtR(v) { return v >= 1000 ? (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + ' kΩ' : v + ' Ω'; }
  function fmtC(v) {
    if (v >= 1e-6) return (v * 1e6).toFixed(2).replace(/\.00$/, '') + ' µF';
    return (v * 1e9).toFixed(1).replace(/\.0$/, '') + ' nF';
  }
  function fmtF(v) { return v >= 1000 ? (v / 1000).toFixed(2) + ' kHz' : v.toFixed(1) + ' Hz'; }
  function fmtT(v) {
    if (!v) return '—';
    if (v >= 1) return v.toFixed(3) + ' s';
    if (v >= 1e-3) return (v * 1e3).toFixed(3) + ' ms';
    return (v * 1e6).toFixed(1) + ' µs';
  }
  function okRel(meas, theo, tolPct) {
    if (meas === null || meas === undefined || isNaN(meas)) return false;
    if (theo === 0) return Math.abs(meas) <= 0.1;
    return Math.abs((meas - theo) / theo) * 100 <= tolPct;
  }

  /* =========================================================================
   * EXPERIMENT 1: POSITIVE AND NEGATIVE CLIPPER CIRCUITS
   * ========================================================================= */
  EXPS[1] = {
    id: 1,
    section: 'I. Wave shaping circuits',
    shortTitle: 'Positive and negative diode clippers',
    aim: 'Construct different positive and negative clipper circuits and obtain output waveforms with sinusoidal input.',
    apparatus: [
      { item: 'Silicon PN junction diode', spec: '1N4007 (Vf ≈ 0.7 V)', qty: 1 },
      { item: 'Carbon film resistor', spec: '1 kΩ, 1/4 W (Brown-Black-Red)', qty: 1 },
      { item: 'Function generator', spec: '1 Hz – 1 MHz, 0–10 Vpk sine', qty: 1 },
      { item: 'Dual-trace CRO', spec: '20 MHz / 30 MHz with 10x/1x probes', qty: 1 },
      { item: 'Variable DC supply (for biased clipper)', spec: '0–30 V regulated', qty: 1 },
      { item: 'Breadboard & connecting wires', spec: 'Standard 840-point', qty: 1 }
    ],
    components: [
      { type: 'resistor', value: 1000, name: 'Resistor R = 1 kΩ', role: 'Limits diode forward current to about (Vm − 0.7)/R when the diode conducts.' },
      { type: 'diode', name: 'Diode D (1N4007)', role: 'Conducts during one half-cycle to clamp or block voltage above/below ±0.7 V.' },
      { type: 'funcgen', name: 'Function Generator', role: 'Supplies 1 kHz, 5 V peak (10 Vp-p) sinusoidal input Vin.' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Displays Vin on CH1 and clipped Vout on CH2 simultaneously in DC coupling.' },
      { type: 'dcsupply', name: 'DC Supply (Vref)', role: 'Optional bias voltage to shift the clipping level to Vref + 0.7 V.' },
      { type: 'breadboard', name: 'Breadboard', role: 'Holds R and D with common ground rail shared by generator and CRO.' }
    ],
    schematic: {
      title: 'Shunt Positive Diode Clipper',
      viewBox: '0 0 600 240',
      parts: [
        { kind: 'source', x: 70, y: 120, label: 'Vin (5Vpk)', dy: -26 },
        { kind: 'resistor', x: 220, y: 70, label: 'R = 1 kΩ', dy: -16 },
        { kind: 'diode', x: 360, y: 125, rot: 90, label: 'D (1N4007)', dx: 52, dy: 4 },
        { kind: 'terminal', x: 500, y: 70, label: 'Vout (CH2)', dy: -14 },
        { kind: 'terminal', x: 500, y: 185, label: 'GND', dy: 18 },
        { kind: 'node', x: 360, y: 70 },
        { kind: 'node', x: 360, y: 185 },
        { kind: 'gnd', x: 220, y: 185 }
      ],
      wires: [
        { step: 0, points: '70,104 70,70 190,70' },
        { step: 1, points: '250,70 360,70 360,99' },
        { step: 2, points: '360,151 360,185 70,185 70,136' },
        { step: 3, points: '360,70 500,70' },
        { step: 3, points: '360,185 500,185' }
      ]
    },
    steps: [
      { from: 'Func Gen (+)', to: 'R (left lead)', text: 'Connect the function generator live terminal to one end of the 1 kΩ resistor R.' },
      { from: 'R (right lead)', to: 'Diode Anode (A)', text: 'Connect the other end of R to the diode anode (unbanded end) for a positive shunt clipper. Reverse the diode for a negative shunt clipper.' },
      { from: 'Diode Cathode (K)', to: 'Ground rail', text: 'Connect the diode cathode (silver band) and function generator black lead to the common ground rail.' },
      { from: 'Node (R–D) & GND', to: 'CRO CH2 & CH1', text: 'Connect CRO CH1 across Vin and CH2 across the diode (Vout to GND). Keep both CRO channels in DC coupling.' }
    ],
    theory: 'A clipper removes (clips) the portion of an input waveform above or below a chosen reference level without distorting the remaining part. In a positive shunt clipper, the silicon diode conducts during the positive half-cycle once Vin exceeds Vf ≈ 0.7 V, holding Vout near +0.7 V; during the negative half-cycle the diode is reverse-biased and Vout follows Vin. Reversing the diode clips the negative half-cycle at −0.7 V. Adding a DC bias Vref in series with the diode shifts the clipping level to Vref + 0.7 V.',
    formulas: 'Positive shunt clipper: Vout,max ≈ +Vf (0.7 V), Vout,min = −Vm  |  Negative shunt: Vout,max = +Vm, Vout,min ≈ −0.7 V  |  Biased positive: Vout,max ≈ Vref + 0.7 V  |  Series negative clipper: Vout,max ≈ Vm − 0.7 V, Vout,min = 0 V',
    procedureSteps: [
      'Check the diode using a multimeter in diode-test mode (expect ~0.6–0.7 V forward, OL reverse).',
      'Wire the positive shunt clipper on the breadboard using R = 1 kΩ and 1N4007.',
      'Set the function generator to a 1 kHz sine wave, 5 V peak (10 Vp-p), 0 V DC offset.',
      'Set CRO CH1 and CH2 to 2 V/div, DC coupling, Time/div = 0.5 ms/div, Trigger on CH1 rising at 0 V.',
      'Observe Vin (CH1) and Vout (CH2); measure positive and negative peaks using the graticule or cursors.',
      'Reverse the diode to build the negative shunt clipper, then test series and biased configurations.'
    ],
    whatToVary: [
      'Clipper topology: positive shunt, negative shunt, positive series, negative series, biased positive.',
      'Input amplitude Vm from 1 Vpk to 8 Vpk in 1 V steps (note that no clipping occurs if Vm < 0.7 V).',
      'Bias reference voltage Vref from 0 V to 4 V in 0.5 V steps (for biased clipper).',
      'Series resistor R (470 Ω to 4.7 kΩ) to observe slight change in forward drop I·Ron.'
    ],
    whatToObserve: [
      'Positive shunt clipper: top of the sine wave is flat at approximately +0.7 V to +0.75 V; negative half-cycle reaches −5.0 V cleanly.',
      'Negative shunt clipper: bottom is flat near −0.7 V; positive half-cycle reaches +5.0 V.',
      'Series clippers: one entire half-cycle sits at 0 V while the passing half-cycle is reduced by ~0.7 V.'
    ],
    obsColumns: ['Clipper type', 'Vin peak (V)', 'Vref (V)', 'Vout max (V)', 'Vout min (V)'],
    workedExample: 'Default positive shunt clipper: Vin = 5 Vpk sine (1 kHz), R = 1 kΩ, Si diode Vf ≈ 0.7 V.\nPeak forward current If ≈ (5 − 0.7) / 1000 = 4.3 mA.\nTheoretical: Vout,max ≈ +0.70 V, Vout,min = −5.00 V.\nSimulated (with Ron = 15 Ω): Vout,max = +0.744 V (+0.044 V above 0.70 V due to If·Ron), Vout,min = −5.000 V.',
    expectedResult: 'Positive and negative shunt, series, and biased clippers flatten the selected half-cycle at ±0.7 V (or Vref + 0.7 V) while passing the opposite half-cycle undistorted.',
    conclusion: 'Diode clipping levels match theoretical predictions within ~0.05 V once silicon forward voltage drop and bulk resistance are accounted for.',
    viva: [
      { q: 'Why does a positive shunt clipper clip at +0.7 V instead of 0 V?', a: 'A silicon diode requires roughly 0.7 V forward bias (barrier potential) before it conducts appreciable current.' },
      { q: 'What is the purpose of the series resistor R in a shunt clipper?', a: 'It drops the excess input voltage (Vin − Vout) and limits the forward current through the diode so the diode is not damaged.' },
      { q: 'What happens if R is made very small (say 10 Ω)?', a: 'Excessive forward current flows through the diode and loads down the function generator (typically 50 Ω output impedance).' },
      { q: 'Why must the CRO be in DC coupling mode for clipper and clamper experiments?', a: 'Clipped and clamped waveforms have a non-zero DC average. AC coupling blocks DC and shifts the trace vertically, giving wrong peak readings.' },
      { q: 'How do you convert a positive shunt clipper into a negative shunt clipper?', a: 'Simply reverse the diode orientation so its cathode connects to the output node and its anode connects to ground.' },
      { q: 'What is the difference between a series clipper and a shunt clipper?', a: 'In a series clipper the diode is in series with the load (blocking one half-cycle); in a shunt clipper the diode is across the output (shorting one half-cycle to ground/Vref).' }
    ],
    modelAssumptions: 'Silicon diode model: knee Vf = 0.68 V, forward bulk resistance Ron = 15 Ω (gives ~0.74 V at 4.3 mA), reverse leakage Roff = 10 MΩ.',
    simDefaults: { mode: 'pos_shunt', freq: 1000, amp: 5, wave: 'sine', R: 1000, vrefPos: 2.0 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 2, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Clipper Circuit Configuration',
        items: [
          { key: 'mode', label: 'Topology', type: 'select', options: [
            { value: 'pos_shunt', label: 'Positive shunt clipper' },
            { value: 'neg_shunt', label: 'Negative shunt clipper' },
            { value: 'pos_series', label: 'Positive series clipper' },
            { value: 'neg_series', label: 'Negative series clipper' },
            { value: 'biased_pos', label: 'Biased positive shunt clipper' }
          ]},
          { key: 'R', label: 'Series resistor R', min: 470, max: 4700, step: 100, format: fmtR },
          { key: 'vrefPos', label: 'Bias Vref (biased mode)', min: 0, max: 4, step: 0.5, unit: 'V' }
        ]
      },
      {
        title: 'Function Generator',
        items: [
          { key: 'amp', label: 'Input peak Vm', min: 0.5, max: 8, step: 0.5, unit: 'V' },
          { key: 'freq', label: 'Frequency', min: 200, max: 5000, step: 200, format: fmtF }
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.clipper(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'Vout max', theo: th.vOutMax.toFixed(2) + ' V', meas: m.vOutMax.toFixed(3) + ' V', ok: Math.abs(m.vOutMax - th.vOutMax) <= 0.12, note: 'Includes diode I·Ron drop' },
        { label: 'Vout min', theo: th.vOutMin.toFixed(2) + ' V', meas: m.vOutMin.toFixed(3) + ' V', ok: Math.abs(m.vOutMin - th.vOutMin) <= 0.12, note: 'Unclipped peak or −Vf clamp' },
        { label: 'Vout peak-to-peak', theo: th.vOutPP.toFixed(2) + ' V', meas: m.vOutPP.toFixed(3) + ' V', ok: Math.abs(m.vOutPP - th.vOutPP) <= 0.2 }
      ];
    },
    getObsRow: function (res, p) {
      return [p.mode, p.amp.toFixed(1), p.mode === 'biased_pos' ? p.vrefPos.toFixed(1) : '0', res.measured.vOutMax.toFixed(2), res.measured.vOutMin.toFixed(2)];
    }
  };

  /* =========================================================================
   * EXPERIMENT 2: CLAMPER CIRCUIT
   * ========================================================================= */
  EXPS[2] = {
    id: 2,
    section: 'I. Wave shaping circuits',
    shortTitle: 'Diode clamper circuit (DC restorer)',
    aim: 'Realize a clamper circuit and observe the input and output waveforms on CRO.',
    apparatus: [
      { item: 'Silicon diode', spec: '1N4007 (Vf ≈ 0.7 V)', qty: 1 },
      { item: 'Capacitor', spec: '1 µF (non-polarised or 25 V electrolytic)', qty: 1 },
      { item: 'Resistor', spec: '100 kΩ, 1/4 W (Brown-Black-Yellow)', qty: 1 },
      { item: 'Function generator', spec: '1 kHz, 5 Vpk (10 Vp-p) sine/square', qty: 1 },
      { item: 'Dual-trace CRO', spec: 'DC coupling on both channels', qty: 1 },
      { item: 'Breadboard & leads', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'capacitor', polarized: true, name: 'Capacitor C = 1 µF', role: 'Charges to Vm − Vf during diode conduction and acts as a floating DC battery.' },
      { type: 'diode', name: 'Diode D (1N4007)', role: 'Provides low-resistance charging path to clamp the negative (or positive) peak near 0 V.' },
      { type: 'resistor', value: 100000, name: 'Load Resistor R = 100 kΩ', role: 'Ensures discharge time constant RC = 100 ms >> T (1 ms) so capacitor holds charge.' },
      { type: 'funcgen', name: 'Function Generator', role: 'Provides 1 kHz, 5 Vpk sine or square wave.' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Must be set to DC coupling to observe the vertical DC shift of Vout.' }
    ],
    schematic: {
      title: 'Positive Diode Clamper',
      viewBox: '0 0 600 240',
      parts: [
        { kind: 'source', x: 70, y: 120, label: 'Vin (5Vpk)', dy: -26 },
        { kind: 'capacitor', x: 200, y: 70, label: 'C = 1 µF', dy: -20 },
        { kind: 'diode', x: 330, y: 125, rot: -90, label: 'D (1N4007)', dx: -54, dy: 4 },
        { kind: 'resistor', x: 430, y: 125, rot: 90, label: 'R = 100 kΩ', dx: 54, dy: 4 },
        { kind: 'terminal', x: 520, y: 70, label: 'Vout (CH2)', dy: -14 },
        { kind: 'node', x: 330, y: 70 },
        { kind: 'node', x: 430, y: 70 },
        { kind: 'node', x: 330, y: 185 },
        { kind: 'node', x: 430, y: 185 },
        { kind: 'gnd', x: 250, y: 185 }
      ],
      wires: [
        { step: 0, points: '70,104 70,70 174,70' },
        { step: 1, points: '226,70 330,70 330,99' },
        { step: 2, points: '330,70 430,70 430,95' },
        { step: 3, points: '330,151 330,185 430,185 430,155' },
        { step: 3, points: '70,136 70,185 330,185' },
        { step: 4, points: '430,70 520,70' }
      ]
    },
    steps: [
      { from: 'Func Gen (+)', to: 'C (left plate)', text: 'Connect the function generator output to one lead of the 1 µF capacitor C.' },
      { from: 'C (right plate)', to: 'Diode Cathode (K)', text: 'Connect the other end of C to the diode cathode (banded end) for a positive clamper (reverse diode for negative clamper).' },
      { from: 'Node (C–D)', to: 'R (top lead)', text: 'Connect the 100 kΩ load resistor R in parallel with the diode.' },
      { from: 'Diode Anode (A), R bottom', to: 'Ground rail', text: 'Connect the diode anode, bottom of R, and generator ground to the common ground rail.' },
      { from: 'Node (C–D–R)', to: 'CRO CH2 (DC)', text: 'Connect CRO CH1 to Vin and CH2 to Vout. Switch BOTH channels to DC coupling.' }
    ],
    theory: 'A clamper adds a DC level to an AC signal without changing its peak-to-peak amplitude. During the first negative half-cycle of a positive clamper, the diode conducts and charges C rapidly to Vc ≈ Vm − Vf. Because the discharge time constant RC is much larger than the signal period T (typically RC ≥ 10T), C retains this voltage, shifting the output upward by +(Vm − Vf) so Vout swings from −Vf to +(2Vm − Vf).',
    formulas: 'Positive clamper: Vdc ≈ +(Vm − 0.7 V), Vout,min ≈ −0.7 V, Vout,max ≈ 2Vm − 0.7 V  |  Negative clamper: Vdc ≈ −(Vm − 0.7 V)  |  Design condition: RC ≥ 10·T',
    procedureSteps: [
      'Construct the positive clamper with C = 1 µF, R = 100 kΩ, and diode 1N4007 (cathode to output, anode to ground).',
      'Set the function generator to 1 kHz sine wave, 5 V peak (10 Vp-p).',
      'Set CRO CH1 and CH2 to 5 V/div, DC coupling, Time/div = 0.5 ms/div. Verify the 0 V reference line using GND coupling first, then switch back to DC.',
      'Observe the upward shift of Vout relative to Vin; verify that Vout peak-to-peak remains ~10 V while its negative peak sits near −0.7 V.',
      'Reverse the diode to test the negative clamper, and reduce R or frequency to observe capacitor droop when RC < 10T.'
    ],
    whatToVary: [
      'Clamper polarity: positive clamper vs negative clamper.',
      'Input amplitude Vm (2 Vpk to 8 Vpk) and waveform (sine vs square).',
      'Load resistor R (5 kΩ to 200 kΩ) to see waveform tilt/droop when RC becomes comparable to T.'
    ],
    whatToObserve: [
      'First cycle shows the startup transient as C charges from 0 V; steady state is reached by cycle 2.',
      'In steady state, positive clamper output shifts up by ~4.3 V (swings from −0.7 V to +9.3 V for 5 Vpk input).',
      'Reducing R to 5 kΩ (RC = 5 ms) introduces visible droop because C discharges noticeably between peaks.'
    ],
    obsColumns: ['Mode', 'Vin pk (V)', 'R (kΩ)', 'Vout max (V)', 'Vout min (V)', 'DC shift (V)'],
    workedExample: 'Default positive clamper: Vin = 5 Vpk sine (1 kHz, T = 1 ms), C = 1 µF, R = 100 kΩ.\nRC = 100 ms = 100·T (excellent clamping, negligible droop).\nTheoretical: DC shift ≈ Vm − 0.7 = +4.30 V; Vout,max ≈ 2(5) − 0.7 = +9.30 V; Vout,min ≈ −0.70 V.\nSimulated: DC shift = +4.245 V, Vout,max = +9.243 V (small ~0.05 V difference from source Rs = 50 Ω and diode Ron).',
    expectedResult: 'The sinusoidal input is shifted vertically by approximately ±(Vm − 0.7 V) with peak-to-peak amplitude preserved.',
    conclusion: 'Clamping works accurately when RC >> T and CRO DC coupling is used to preserve the added DC component.',
    viva: [
      { q: 'Why is a clamper also called a DC restorer?', a: 'It restores or inserts a fixed DC reference level into an AC signal whose DC component was lost during capacitive coupling.' },
      { q: 'Why must RC be much greater than the input signal period T?', a: 'So the capacitor does not discharge significantly during the non-conducting interval of the diode; otherwise the output droops.' },
      { q: 'What happens if you view a clamper output with the CRO set to AC coupling?', a: 'The CRO input capacitor blocks the DC shift added by the clamper, making Vout look centered around 0 V like Vin.' },
      { q: 'Does an ideal clamper change the peak-to-peak voltage of the waveform?', a: 'No. It only shifts the entire waveform vertically; Vp-p remains 2Vm.' },
      { q: 'Why is the positive peak of a positive clamper slightly less than 2Vm?', a: 'Because the capacitor only charges to Vm − Vf (losing ~0.7 V across the silicon diode during charging).' }
    ],
    modelAssumptions: 'Includes function generator output resistance Rs = 50 Ω, silicon diode Vf ≈ 0.7 V, and RK4 integration of capacitor voltage from vc(0) = 0 V.',
    simDefaults: { mode: 'positive', freq: 1000, amp: 5, wave: 'sine', R: 100000, C: 1e-6, cycles: 6 },
    croDefaults: { ch1VDiv: 5, ch2VDiv: 5, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Clamper Circuit',
        items: [
          { key: 'mode', label: 'Clamper type', type: 'select', options: [
            { value: 'positive', label: 'Positive clamper (shifts UP)' },
            { value: 'negative', label: 'Negative clamper (shifts DOWN)' }
          ]},
          { key: 'R', label: 'Load resistor R', min: 5000, max: 200000, step: 5000, format: fmtR },
          { key: 'C', label: 'Capacitor C', type: 'select', numeric: true, options: [
            { value: 0.1e-6, label: '0.1 µF' },
            { value: 0.47e-6, label: '0.47 µF' },
            { value: 1e-6, label: '1 µF' },
            { value: 4.7e-6, label: '4.7 µF' }
          ]}
        ]
      },
      {
        title: 'Function Generator',
        items: [
          { key: 'wave', label: 'Waveform', type: 'select', options: ['sine', 'square'] },
          { key: 'amp', label: 'Input peak Vm', min: 2, max: 8, step: 0.5, unit: 'V' },
          { key: 'freq', label: 'Frequency', min: 200, max: 5000, step: 200, format: fmtF }
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.clamper(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'DC shift (average)', theo: th.dcShift.toFixed(2) + ' V', meas: m.dcShift.toFixed(3) + ' V', ok: Math.abs(m.dcShift - th.dcShift) <= 0.25, note: 'Approx ±(Vm − 0.7 V)' },
        { label: 'Vout max', theo: th.vOutMax.toFixed(2) + ' V', meas: m.vOutMax.toFixed(3) + ' V', ok: Math.abs(m.vOutMax - th.vOutMax) <= 0.3 },
        { label: 'Vout min', theo: th.vOutMin.toFixed(2) + ' V', meas: m.vOutMin.toFixed(3) + ' V', ok: Math.abs(m.vOutMin - th.vOutMin) <= 0.3 }
      ];
    },
    getObsRow: function (res, p) {
      return [p.mode, p.amp.toFixed(1), (p.R / 1000).toFixed(0), res.measured.vOutMax.toFixed(2), res.measured.vOutMin.toFixed(2), res.measured.dcShift.toFixed(2)];
    }
  };

  /* =========================================================================
   * EXPERIMENT 3: 741 INVERTING, NON-INVERTING & VOLTAGE FOLLOWER
   * ========================================================================= */
  EXPS[3] = {
    id: 3,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'IC 741 Inverting, non-inverting amplifier & voltage follower',
    aim: 'Implement and test 741 op-amp as (a) inverting amplifier, (b) non-inverting amplifier, (c) voltage follower (buffer). Observe waveforms.',
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741 (uA741, 8-pin DIP)', qty: 1 },
      { item: 'Resistors', spec: 'R1 = 1 kΩ, Rf = 10 kΩ (and 4.7 kΩ / 22 kΩ)', qty: 2 },
      { item: 'Dual regulated DC supply', spec: '±12 V (or ±15 V)', qty: 1 },
      { item: 'Function generator', spec: '1 kHz, 0.5 Vpk sine', qty: 1 },
      { item: 'Dual-trace CRO', spec: '20 MHz+', qty: 1 },
      { item: 'Breadboard & wires', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'High-gain differential amplifier; negative feedback from pin 6 to pin 2 sets exact voltage gain.' },
      { type: 'resistor', value: 1000, name: 'Input Resistor R1 = 1 kΩ', role: 'Sets input current Vin/R1 in inverting mode and feedback divider in non-inverting mode.' },
      { type: 'resistor', value: 10000, name: 'Feedback Resistor Rf = 10 kΩ', role: 'Determines closed-loop gain (−Rf/R1 or 1 + Rf/R1).' },
      { type: 'dcsupply', name: 'Dual DC Supply (±12 V)', role: 'Powers Pin 7 (+Vcc) and Pin 4 (−Vcc) relative to circuit GND.' },
      { type: 'funcgen', name: 'Function Generator', role: 'Applies small-signal sine input (0.5 Vpk, 1 kHz) without saturating output.' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Compares Vin (CH1) and Vout (CH2) to verify gain magnitude and 180° / 0° phase.' }
    ],
    schematic: {
      title: 'IC 741 Inverting Amplifier (default wiring)',
      viewBox: '0 0 620 260',
      parts: [
        { kind: 'source', x: 70, y: 120, label: 'Vin', dy: -24 },
        { kind: 'resistor', x: 185, y: 120, label: 'R1 = 1 kΩ', dy: -16 },
        { kind: 'resistor', x: 340, y: 50, label: 'Rf = 10 kΩ', dy: -14 },
        { kind: 'opamp', x: 340, y: 136, label: '' },
        { kind: 'terminal', x: 520, y: 136, label: 'Vout (Pin 6)', dy: -14 },
        { kind: 'node', x: 255, y: 120 },
        { kind: 'node', x: 430, y: 136 },
        { kind: 'gnd', x: 255, y: 195 },
        { kind: 'gnd', x: 70, y: 195 }
      ],
      wires: [
        { step: 0, points: '70,136 70,195' },
        { step: 0, points: '306,152 255,152 255,195' },
        { step: 1, points: '70,104 70,120 155,120' },
        { step: 1, points: '215,120 306,120' },
        { step: 2, points: '255,120 255,50 310,50' },
        { step: 2, points: '370,50 430,50 430,136 376,136' },
        { step: 3, points: '430,136 520,136' }
      ]
    },
    steps: [
      { from: 'Power supply ±12 V & Pin 3', to: 'Pin 7 (+12 V), Pin 4 (−12 V), GND', text: 'Place IC 741 across the breadboard trench. Connect Pin 7 to +12 V, Pin 4 to −12 V, and Pin 3 (non-inverting) to GND (for inverting mode).' },
      { from: 'Func Gen (+)', to: 'R1 → Pin 2 (Inverting in)', text: 'Connect Vin through R1 (1 kΩ) to Pin 2. (For non-inverting mode, ground R1 left end and apply Vin to Pin 3.)' },
      { from: 'Pin 2', to: 'Rf → Pin 6 (Output)', text: 'Connect feedback resistor Rf (10 kΩ) between Pin 2 and Pin 6. (For voltage follower, short Pin 6 directly to Pin 2 and feed Vin to Pin 3.)' },
      { from: 'Pin 6 & Vin', to: 'CRO CH2 & CH1', text: 'Connect CRO CH1 to Vin and CH2 to Pin 6 (Vout) with shared ground.' }
    ],
    theory: 'With negative feedback, the high open-loop gain of IC 741 forces the differential input (V+ − V−) nearly to zero (virtual short). In inverting mode, Pin 3 is grounded so Pin 2 acts as a virtual ground and Av = −Rf/R1 (180° phase shift). In non-inverting mode, Vin goes to Pin 3 and Av = 1 + Rf/R1 (0° phase shift). Setting Rf = 0 and R1 = ∞ gives a unity-gain voltage follower (Av = 1) with very high input impedance and low output impedance.',
    formulas: 'Inverting: Av = −Rf / R1  |  Non-inverting: Av = 1 + (Rf / R1)  |  Voltage follower: Av = 1  |  Closed-loop bandwidth: f_3dB = GBW / (1 + Rf/R1)',
    procedureSteps: [
      'Power IC 741 with ±12 V (Pin 7 = +12 V, Pin 4 = −12 V) and verify power rails before turning on input.',
      'Wire Part (a) Inverting Amplifier with R1 = 1 kΩ, Rf = 10 kΩ (expected Av = −10).',
      'Set function generator to 1 kHz sine, 0.5 V peak (1 Vp-p). Set CRO CH1 = 0.5 V/div, CH2 = 2 V/div, Time/div = 0.5 ms/div.',
      'Measure Vin,pp and Vout,pp and verify 180° phase inversion on the CRO.',
      'Rewire for Part (b) Non-Inverting Amplifier (expected Av = +11, in-phase) and Part (c) Voltage Follower (expected Av = +1, in-phase).',
      'Increase Vin amplitude above 1.2 Vpk to observe rail saturation near ±10.5 V, and increase frequency above 50 kHz to observe slew-rate / bandwidth limits.'
    ],
    whatToVary: [
      'Amplifier mode: Inverting, Non-inverting, Voltage follower.',
      'Feedback resistor Rf (1 kΩ to 22 kΩ) and input resistor R1 (1 kΩ to 10 kΩ).',
      'Input amplitude (0.2 Vpk to 3 Vpk) to test linear range vs rail clipping.',
      'Input frequency (200 Hz to 100 kHz) to observe GBW roll-off and 0.5 V/µs slew-rate distortion.'
    ],
    whatToObserve: [
      'Inverting mode: Vout is 180° out of phase with Vin and 10× larger (10 Vp-p for 1 Vp-p input).',
      'Non-inverting mode: Vout is in phase with Vin and 11× larger (11 Vp-p for 1 Vp-p input).',
      'Follower mode: Vout tracks Vin identically (Av = +1).',
      'Above ±10.5 V output (for ±12 V rails), peaks flatten sharply due to 741 saturation.'
    ],
    obsColumns: ['Mode', 'R1 (kΩ)', 'Rf (kΩ)', 'Vin p-p (V)', 'Vout p-p (V)', 'Measured Av', 'Theoretical Av'],
    workedExample: 'Default ±12 V supply, 1 kHz, Vin = 0.5 Vpk (1.0 Vp-p), R1 = 1 kΩ, Rf = 10 kΩ:\n(a) Inverting: Av = −10k/1k = −10.0  →  Simulated Av = −9.999 (Vout = 10.0 Vp-p, 180° phase).\n(b) Non-inverting: Av = 1 + 10k/1k = +11.0  →  Simulated Av = +10.999 (Vout = 11.0 Vp-p, 0° phase).\n(c) Follower: Av = +1.0  →  Simulated Av = +1.000.',
    expectedResult: 'Measured closed-loop voltage gains match −Rf/R1, 1 + Rf/R1, and +1 within 1% in the linear mid-band region.',
    conclusion: 'Negative feedback stabilizes IC 741 gain strictly by external resistor ratios, up to the limits imposed by supply rails, GBW (1 MHz), and slew rate (0.5 V/µs).',
    viva: [
      { q: 'What is a virtual ground in an inverting amplifier?', a: 'Because Pin 3 is grounded and AOL is very large (~2×10⁵), Pin 2 stays at ~0 V (ground potential) even though it is not physically connected to ground.' },
      { q: 'Why does the output clip around ±10.5 V when powered from ±12 V?', a: 'The internal bipolar output stage of IC 741 requires roughly 1.5 V to 2 V of headroom below each supply rail.' },
      { q: 'Why is a voltage follower useful if its voltage gain is only 1?', a: 'It provides very high input impedance and very low output impedance, acting as a buffer that prevents a low-resistance load from loading down a high-impedance source.' },
      { q: 'What happens to closed-loop bandwidth when you increase gain?', a: 'Since GBW is constant (~1 MHz for 741), higher closed-loop gain reduces the −3 dB bandwidth proportionally (f_3dB = GBW / noise gain).' },
      { q: 'What is slew rate in IC 741?', a: 'The maximum rate of change of output voltage, ~0.5 V/µs. If 2π·f·Vpk exceeds 0.5 V/µs, a sine output distorts into a triangle wave.' }
    ],
    simDefaults: { mode: 'inverting', freq: 1000, amp: 0.5, wave: 'sine', R1: 1000, Rf: 10000, vcc: 12 },
    croDefaults: { ch1VDiv: 0.5, ch2VDiv: 2, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: '741 Amplifier Mode & Resistors',
        items: [
          { key: 'mode', label: 'Configuration', type: 'select', options: [
            { value: 'inverting', label: '(a) Inverting amplifier' },
            { value: 'non_inverting', label: '(b) Non-inverting amplifier' },
            { value: 'follower', label: '(c) Voltage follower (buffer)' }
          ]},
          { key: 'R1', label: 'Input resistor R1', min: 1000, max: 10000, step: 1000, format: fmtR },
          { key: 'Rf', label: 'Feedback resistor Rf', min: 1000, max: 22000, step: 1000, format: fmtR }
        ]
      },
      {
        title: 'Function Generator & DC Supply',
        items: [
          { key: 'amp', label: 'Input peak Vin', min: 0.2, max: 3.0, step: 0.1, unit: 'V' },
          { key: 'freq', label: 'Frequency', min: 200, max: 100000, step: 200, format: fmtF },
          { key: 'vcc', label: 'Dual supply ±Vcc', type: 'select', numeric: true, options: [
            { value: 12, label: '±12 V (Vsat ±10.5 V)' },
            { value: 15, label: '±15 V (Vsat ±13.5 V)' },
            { value: 9, label: '±9 V (Vsat ±7.5 V)' }
          ]}
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.opampAmp(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      var okG = okRel(m.gain, th.gain, 2.5);
      return [
        { label: 'Voltage gain Av', theo: th.gain.toFixed(2) + ' V/V', meas: m.gain.toFixed(3) + ' V/V', ok: okG, note: okG ? 'Matches ideal ratio' : 'Reduced by saturation, GBW, or slew rate' },
        { label: 'Vout p-p', theo: th.vOutPP.toFixed(2) + ' V', meas: m.vOutPP.toFixed(3) + ' V', ok: okRel(m.vOutPP, th.vOutPP, 3) },
        { label: 'Closed-loop BW', theo: fmtF(th.bandwidthHz), meas: '741 GBW = 1 MHz', ok: true }
      ];
    },
    getObsRow: function (res, p) {
      return [p.mode, (p.R1 / 1000).toFixed(1), (p.Rf / 1000).toFixed(1), res.measured.vInPP.toFixed(2), res.measured.vOutPP.toFixed(2), res.measured.gain.toFixed(2), res.theoretical.gain.toFixed(2)];
    }
  };

  /* =========================================================================
   * EXPERIMENT 4: 741 SUMMER, DIFFERENTIATOR & INTEGRATOR
   * ========================================================================= */
  EXPS[4] = {
    id: 4,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'IC 741 Summer, differentiator & integrator',
    aim: 'Implement and test 741 operation amplifier as (a) summer, (b) differentiator, (c) integrator.',
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741 (uA741)', qty: 1 },
      { item: 'Resistors', spec: '1 kΩ, 10 kΩ (×3), 100 kΩ', qty: 5 },
      { item: 'Capacitors', spec: '10 nF (0.01 µF), 1 nF (0.001 µF)', qty: 2 },
      { item: 'Dual DC supply', spec: '±12 V + variable DC inputs for summer', qty: 1 },
      { item: 'Function generator & CRO', spec: '1 kHz sine/triangle/square', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'Performs weighted inversion, time differentiation, or time integration via its feedback network.' },
      { type: 'resistor', value: 10000, name: 'Resistors R1, R2, Rf (10 kΩ)', role: 'Set summer weights (−Rf/R1, −Rf/R2) or differentiator/integrator time constants.' },
      { type: 'resistor', value: 100000, name: 'Stabilising Resistor (100 kΩ / 1 kΩ)', role: '100 kΩ across integrator C prevents DC drift; 1 kΩ in series with differentiator C limits high-frequency noise.' },
      { type: 'capacitor', polarized: false, name: 'Capacitor C = 10 nF (103)', role: 'Provides reactive current i = C·dV/dt in input (differentiator) or feedback (integrator).' },
      { type: 'dcsupply', name: 'Dual DC Supply (±12 V)', role: 'Powers IC 741 pins 7 and 4.' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Verifies triangle→square (differentiator) and square→triangle (integrator) wave conversions.' }
    ],
    schematic: {
      title: 'IC 741 Practical Integrator (switch parts for Summer / Differentiator)',
      viewBox: '0 0 620 260',
      parts: [
        { kind: 'source', x: 70, y: 125, label: 'Vin', dy: -24 },
        { kind: 'resistor', x: 185, y: 125, label: 'R = 10 kΩ', dy: -16 },
        { kind: 'capacitor', x: 340, y: 66, label: 'C = 10 nF', dy: -18 },
        { kind: 'resistor', x: 340, y: 24, label: 'Rf = 100 kΩ', dy: -11 },
        { kind: 'opamp', x: 340, y: 141, label: '' },
        { kind: 'terminal', x: 525, y: 141, label: 'Vout (Pin 6)', dy: -14 },
        { kind: 'node', x: 255, y: 125 },
        { kind: 'node', x: 435, y: 141 },
        { kind: 'gnd', x: 255, y: 200 },
        { kind: 'gnd', x: 70, y: 200 }
      ],
      wires: [
        { step: 0, points: '70,141 70,200' },
        { step: 0, points: '306,157 255,157 255,200' },
        { step: 1, points: '70,109 70,125 155,125' },
        { step: 1, points: '215,125 306,125' },
        { step: 2, points: '255,125 255,66 314,66' },
        { step: 2, points: '366,66 435,66 435,141 376,141' },
        { step: 3, points: '255,66 255,24 310,24' },
        { step: 3, points: '370,24 435,24 435,66' },
        { step: 4, points: '435,141 525,141' }
      ]
    },
    steps: [
      { from: 'Supply ±12 V & Pin 3', to: 'Pin 7 (+12 V), Pin 4 (−12 V), GND', text: 'Power IC 741 and ground Pin 3 (non-inverting input).' },
      { from: 'Input source(s)', to: 'Pin 2 via R (or C+Rs)', text: 'For Summer: connect V1 via R1 and V2 via R2 to Pin 2. For Integrator: Vin via R=10 kΩ. For Differentiator: Vin via Rs=1 kΩ in series with C=10 nF.' },
      { from: 'Pin 2', to: 'Pin 6 (main feedback)', text: 'For Summer/Differentiator: connect Rf = 10 kΩ. For Integrator: connect C = 10 nF.' },
      { from: 'Pin 2', to: 'Pin 6 (practical stability element)', text: 'For Integrator: add Rf = 100 kΩ across C to stop DC drift. For Differentiator: add Cf = 1 nF across Rf to suppress high-frequency noise.' },
      { from: 'Pin 6 & Vin', to: 'CRO CH2 & CH1', text: 'Observe Vin and Vout on CRO in DC coupling.' }
    ],
    theory: 'An op-amp summer adds weighted input voltages at the virtual ground node: Vo = −(Rf/R1·V1 + Rf/R2·V2). A practical differentiator uses Rs in series with C and Cf across Rf to limit high-frequency gain and noise, giving Vo = −Rf·C·dVin/dt for f << min(fa, fb). A practical integrator adds a parallel feedback resistor Rf across C (corner fc = 1/(2πRfC)); without Rf, even a 2 mV input offset integrates steadily until Vout hits a supply rail.',
    formulas: 'Summer: Vo = −(Rf/R1·V1 + Rf/R2·V2)  |  Differentiator: Vo = −Rf·C·dVin/dt (working band f << 1/(2πRsC) = 15.9 kHz)  |  Integrator: Vo = −(1/RC)∫Vin dt, fc = 1/(2πRfC) = 159 Hz (working band f >> fc)',
    procedureSteps: [
      'Part (a) Summer: Wire R1 = R2 = Rf = 10 kΩ. Apply V1 = 1 V DC and V2 = 2 V DC; measure Vo = −3.0 V on CRO/multimeter.',
      'Part (b) Practical Differentiator: Wire Rs = 1 kΩ, C = 10 nF, Rf = 10 kΩ, Cf = 1 nF. Apply 1 kHz, 1 Vpk triangle wave. Set CRO CH1 = 1 V/div, CH2 = 0.2 V/div, Time/div = 0.5 ms/div. Observe ±0.4 V square wave.',
      'Part (c) Practical Integrator: Wire R = 10 kΩ, C = 10 nF, Rf = 100 kΩ. Apply 1 kHz, 2 Vpk square wave. Set CRO CH1 = 2 V/div, CH2 = 5 V/div. Observe 10 Vp-p triangle wave.',
      'Temporarily disconnect Rf in the integrator simulator to observe DC offset drift toward rail saturation.'
    ],
    whatToVary: [
      'Sub-circuit selector: (a) Summer, (b) Practical Differentiator, (c) Practical Integrator.',
      'Summer: V1, V2 voltages and Rf.',
      'Differentiator: input frequency (200 Hz to 10 kHz), waveform (triangle/sine), and Rf.',
      'Integrator: input frequency (200 Hz to 5 kHz), waveform (square/sine), and toggle Rf ON/OFF to observe drift.'
    ],
    whatToObserve: [
      'Summer: DC output equals −(V1 + V2) when R1 = R2 = Rf.',
      'Differentiator: triangle input produces a clean inverted square wave of amplitude 4·f·Vp·Rf·C.',
      'Integrator: square input produces an inverted triangle wave of Vp-p = Vp / (2·f·R·C). Turning Rf OFF causes steady DC drift.'
    ],
    obsColumns: ['Sub-circuit', 'Input setting', 'Freq (Hz)', 'Theoretical Vout', 'Measured Vout'],
    workedExample: '(a) Summer (R1=R2=Rf=10 kΩ, V1=1 V, V2=2 V): Vo = −(1+2) = −3.00 V (Sim: −3.000 V).\n(b) Differentiator (triangle 1 kHz, 1 Vpk, Rf=10 kΩ, C=10 nF): Vpk = 4·f·Vp·Rf·C = 4×1000×1×10⁻⁴ = 0.400 V (Sim: 0.4004 V).\n(c) Integrator (square 1 kHz, ±2 V, R=10 kΩ, C=10 nF, Rf=100 kΩ): Vpp = 2/(2×1000×10⁻⁴) = 10.00 V (Sim: 10.14 V; slight exponential curvature from fc = 159 Hz).',
    expectedResult: 'Summer outputs the inverted sum; differentiator converts triangle to square; integrator converts square to triangle.',
    conclusion: 'Practical stability components (Rs, Cf in differentiator; Rf in integrator) are essential to prevent noise instability and offset saturation in real 741 circuits.',
    viva: [
      { q: 'Why does an ideal op-amp integrator saturate even with zero AC input?', a: 'Any tiny DC input offset voltage (Vos ~ 2 mV in IC 741) is integrated continuously as −(Vos/RC)·t until Vout hits ±Vsat.' },
      { q: 'What is the role of Rf across the capacitor in a practical integrator?', a: 'It limits the DC gain to −Rf/R, preventing offset saturation, while allowing clean integration for frequencies f >> fc = 1/(2πRfC).' },
      { q: 'Why do we add Rs in series with C in a practical differentiator?', a: 'Because ideal differentiator gain (−2πfRfC) grows infinitely with frequency, amplifying high-frequency noise and causing oscillation. Rs caps high-frequency gain at Rf/Rs.' },
      { q: 'What waveform do you get when you integrate a square wave?', a: 'A triangular wave (with 180° inverted slope for an inverting integrator).' },
      { q: 'What waveform do you get when you differentiate a triangular wave?', a: 'A square wave, because the derivative of a constant positive/negative linear slope is a constant negative/positive voltage.' }
    ],
    simDefaults: { part: 'integ', v1: 1.0, v2: 2.0, freq: 1000, amp: 2.0, wave: 'square', R: 10000, Rf: 10000, C: 10e-9, useRf: true, vcc: 12 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 5, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Experiment 4 Part Selector',
        items: [
          { key: 'part', label: 'Sub-circuit', type: 'select', options: [
            { value: 'summer', label: '(a) Summing amplifier (DC)' },
            { value: 'diff', label: '(b) Practical differentiator' },
            { value: 'integ', label: '(c) Practical integrator' }
          ]},
          { key: 'useRf', label: 'Include integrator Rf (100 kΩ) to prevent drift', type: 'checkbox' }
        ]
      },
      {
        title: 'Inputs & Components',
        items: [
          { key: 'v1', label: 'Summer V1 (DC)', min: -4, max: 4, step: 0.5, unit: 'V' },
          { key: 'v2', label: 'Summer V2 (DC)', min: -4, max: 4, step: 0.5, unit: 'V' },
          { key: 'wave', label: 'AC Waveform (b/c)', type: 'select', options: ['square', 'triangle', 'sine'] },
          { key: 'amp', label: 'AC Amplitude (b/c)', min: 0.5, max: 4, step: 0.5, unit: 'V' },
          { key: 'freq', label: 'Frequency (b/c)', min: 200, max: 8000, step: 200, format: fmtF }
        ]
      }
    ],
    runSim: function (p, SE) {
      if (p.part === 'summer') return SE.Simulators.opampSummer({ v1: p.v1, v2: p.v2, isDC: true, R1: 10000, R2: 10000, Rf: 10000, vcc: p.vcc });
      if (p.part === 'diff') return SE.Simulators.opampDifferentiator({ freq: p.freq, amp: p.amp, wave: p.wave === 'square' ? 'triangle' : p.wave, Rs: 1000, C: 10e-9, Rf: 10000, Cf: 1e-9, vcc: p.vcc });
      return SE.Simulators.opampIntegrator({ freq: p.freq, amp: p.amp, wave: p.wave, R: 10000, C: 10e-9, Rf: 100000, useRf: p.useRf, vcc: p.vcc });
    },
    compare: function (res, p) {
      var m = res.measured, th = res.theoretical;
      if (p.part === 'summer') {
        return [{ label: 'Vout (DC)', theo: th.vOutVal.toFixed(2) + ' V', meas: m.vOutVal.toFixed(3) + ' V', ok: Math.abs(m.vOutVal - th.vOutVal) <= 0.1, note: 'Vo = −(V1 + V2)' }];
      }
      if (p.part === 'diff') {
        return [{ label: 'Vout peak', theo: th.vOutPeak.toFixed(3) + ' V', meas: m.vOutPeak.toFixed(3) + ' V', ok: okRel(m.vOutPeak, th.vOutPeak, 8), note: 'fa = fb = 15.9 kHz' }];
      }
      return [
        { label: 'Vout p-p', theo: th.vOutPP.toFixed(2) + ' V', meas: m.vOutPP.toFixed(2) + ' V', ok: okRel(m.vOutPP, th.vOutPP, 8), note: p.useRf ? 'fc = 159 Hz' : 'Drifting (Rf off)' },
        { label: 'DC offset average', theo: '0.00 V', meas: m.vOutAvg.toFixed(2) + ' V', ok: Math.abs(m.vOutAvg) < 0.8, note: p.useRf ? 'Stabilized by Rf' : 'Offset integrating to rail' }
      ];
    },
    getObsRow: function (res, p) {
      if (p.part === 'summer') return ['Summer', 'V1=' + p.v1 + 'V, V2=' + p.v2 + 'V', 'DC', res.theoretical.vOutVal.toFixed(2) + ' V', res.measured.vOutVal.toFixed(2) + ' V'];
      if (p.part === 'diff') return ['Differentiator', p.amp + ' Vpk', String(p.freq), res.theoretical.vOutPeak.toFixed(3) + ' Vpk', res.measured.vOutPeak.toFixed(3) + ' Vpk'];
      return ['Integrator', p.amp + ' Vpk ' + p.wave, String(p.freq), res.theoretical.vOutPP.toFixed(2) + ' Vpp', res.measured.vOutPP.toFixed(2) + ' Vpp'];
    }
  };

  root.Circuits = root.Circuits || {};
  root.Circuits['electronic-circuits-lab'] = {
    id: 'electronic-circuits-lab',
    title: 'Electronic Circuits Lab',
    experiments: EXPS
  };
}(typeof self !== 'undefined' ? self : this));

/* =========================================================================
 * STAGE 3: EXPERIMENTS 5 TO 10 (IC 741 MULTIVIBRATORS, SCHMITT, OSCILLATORS)
 * ========================================================================= */
(function (root) {
  'use strict';
  var EXPS = root.Circuits['electronic-circuits-lab'].experiments;

  function fmtR(v) { return v >= 1000 ? (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + ' kΩ' : v + ' Ω'; }
  function fmtC(v) {
    if (v >= 1e-6) return (v * 1e6).toFixed(2).replace(/\.00$/, '') + ' µF';
    return (v * 1e9).toFixed(1).replace(/\.0$/, '') + ' nF';
  }
  function fmtF(v) { return v >= 1000 ? (v / 1000).toFixed(2) + ' kHz' : v.toFixed(1) + ' Hz'; }
  function fmtT(v) {
    if (!v) return '—';
    if (v >= 1) return v.toFixed(3) + ' s';
    if (v >= 1e-3) return (v * 1e3).toFixed(3) + ' ms';
    return (v * 1e6).toFixed(1) + ' µs';
  }
  function okRel(meas, theo, tolPct) {
    if (meas === null || meas === undefined || isNaN(meas)) return false;
    return Math.abs((meas - theo) / theo) * 100 <= tolPct;
  }

  /* --- EXPERIMENT 5: OP-AMP MONOSTABLE MULTIVIBRATOR --- */
  EXPS[5] = {
    id: 5,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'Op-amp monostable multivibrator',
    aim: 'Implement monostable using op-amp and observe output waveform on CRO.',
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741', qty: 1 },
      { item: 'Resistors', spec: 'R = 10 kΩ, R1 = 10 kΩ, R2 = 10 kΩ', qty: 3 },
      { item: 'Capacitor', spec: 'C = 0.1 µF (104)', qty: 1 },
      { item: 'Clamping diode D1', spec: '1N4148 / 1N4007', qty: 1 },
      { item: 'Trigger network (optional external)', spec: 'Ct = 1 nF, Rt = 10 kΩ, D2 = 1N4148', qty: 1 },
      { item: 'Dual DC supply (±12 V), Function Gen & CRO', spec: 'Standard lab bench', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'Acts as regenerative comparator holding +Vsat stably and flipping to −Vsat for duration T on trigger.' },
      { type: 'resistor', value: 10000, name: 'Timing & Feedback Resistors (10 kΩ)', role: 'R sets discharge rate; R1 and R2 set feedback fraction β = R2/(R1+R2) = 0.5.' },
      { type: 'capacitor', polarized: false, name: 'Timing Capacitor C = 0.1 µF', role: 'Discharges from +Vf toward −Vsat until crossing −β·Vsat, defining pulse width T.' },
      { type: 'diode', name: 'Clamping Diode D1', role: 'Clamps capacitor voltage at +Vf ≈ +0.7 V during the stable state so V+ > V−.' },
      { type: 'dcsupply', name: 'Dual DC Supply (±12 V)', role: 'Powers Pin 7 (+12 V) and Pin 4 (−12 V).' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Displays capacitor ramp Vc (CH1) and negative output pulse Vout (CH2).' }
    ],
    schematic: {
      title: 'IC 741 Monostable Multivibrator',
      viewBox: '0 0 640 280',
      parts: [
        { kind: 'opamp', x: 340, y: 140 },
        { kind: 'resistor', x: 340, y: 50, label: 'R = 10 kΩ', dy: -14 },
        { kind: 'capacitor', x: 210, y: 175, rot: 90, label: 'C = 0.1 µF', dx: -48, dy: 4 },
        { kind: 'diode', x: 130, y: 175, rot: 90, label: 'D1', dx: -24, dy: 4 },
        { kind: 'resistor', x: 430, y: 215, label: 'R1 = 10 kΩ', dy: -14 },
        { kind: 'resistor', x: 310, y: 215, label: 'R2 = 10 kΩ', dy: -14 },
        { kind: 'terminal', x: 540, y: 140, label: 'Vout (Pin 6)', dy: -14 },
        { kind: 'node', x: 210, y: 124 },
        { kind: 'node', x: 370, y: 215 },
        { kind: 'node', x: 480, y: 140 },
        { kind: 'gnd', x: 210, y: 245 }
      ],
      wires: [
        { step: 0, points: '210,124 306,124' },
        { step: 0, points: '210,124 210,50 310,50' },
        { step: 0, points: '370,50 480,50 480,140 376,140' },
        { step: 1, points: '210,124 210,149' },
        { step: 1, points: '210,201 210,245' },
        { step: 2, points: '210,124 130,124 130,149' },
        { step: 2, points: '130,201 130,245 210,245' },
        { step: 3, points: '480,140 480,215 460,215' },
        { step: 3, points: '400,215 340,215' },
        { step: 3, points: '280,215 210,215 210,245' },
        { step: 3, points: '370,215 370,156 306,156' },
        { step: 4, points: '480,140 540,140' }
      ]
    },
    steps: [
      { from: 'Pin 6 (Output)', to: 'R (10 kΩ) → Pin 2 (Inv in)', text: 'Power IC 741 (±12 V) and connect timing resistor R between Pin 6 and Pin 2.' },
      { from: 'Pin 2', to: 'C (0.1 µF) → GND', text: 'Connect timing capacitor C from Pin 2 to common ground.' },
      { from: 'Pin 2 (Anode)', to: 'D1 (Cathode) → GND', text: 'Connect clamping diode D1 across C with anode at Pin 2 and cathode at GND so Vc clamps near +0.7 V in the stable state.' },
      { from: 'Pin 6 → R1 → Pin 3 → R2 → GND', to: 'Positive feedback divider', text: 'Wire R1 (10 kΩ) from Pin 6 to Pin 3 and R2 (10 kΩ) from Pin 3 to GND (β = 0.5). Apply negative trigger pulses to Pin 3.' },
      { from: 'Pin 2 & Pin 6', to: 'CRO CH1 & CH2', text: 'Observe Vc on CH1 (2 V/div) and output pulse Vout on CH2 (5 V/div) in DC coupling.' }
    ],
    theory: 'In the stable state, Vout = +Vsat and V+ = +β·Vsat. Diode D1 clamps Vc at +Vf ≈ +0.7 V (< +β·Vsat). A negative trigger pulse pulls V+ momentarily below +Vf, flipping Vout to −Vsat. D1 turns off and C discharges exponentially from +Vf toward −Vsat until Vc crosses −β·Vsat, returning Vout to +Vsat. Neglecting Vf gives T_ideal = R·C·ln(1/(1−β)); including the real 0.7 V clamp gives T_diode = R·C·ln((1 + Vf/Vsat)/(1−β)), which is ~9% longer.',
    formulas: 'β = R2 / (R1 + R2)  |  Diode neglected: T_ideal = R·C·ln(1 / (1 − β))  |  Actual circuit with D1 clamp: T = R·C·ln((1 + Vf/Vsat) / (1 − β))',
    procedureSteps: [
      'Wire the 741 monostable with R = 10 kΩ, C = 0.1 µF, R1 = R2 = 10 kΩ, and D1 = 1N4148 across C.',
      'Power with ±12 V (Vsat ≈ ±10.5 V). Verify resting output at Pin 6 is ~+10.5 V and Pin 2 is clamped at ~+0.7 V.',
      'Apply a negative trigger pulse (e.g., 200 Hz square wave differentiated via 1 nF/10 kΩ and negative-passing diode) to Pin 3.',
      'Set CRO CH1 (Vc) = 2 V/div, CH2 (Vout) = 5 V/div, Time/div = 0.5 ms/div, DC coupling, trigger on CH2 falling edge.',
      'Measure pulse width T on CH2 using cursors and compare against both T_ideal and T_diode.'
    ],
    whatToVary: [
      'Timing resistor R from 5 kΩ to 47 kΩ.',
      'Timing capacitor C (0.047 µF, 0.1 µF, 0.22 µF).',
      'Feedback resistor R2 (5 kΩ to 22 kΩ) to vary β = R2/(R1+R2).'
    ],
    whatToObserve: [
      'Output rests at +Vsat (+10.5 V), drops sharply to −10.5 V when triggered, and returns to +10.5 V after time T.',
      'Capacitor Vc starts at ~+0.7 V (clamped by D1), ramps down exponentially to −β·Vsat (−5.25 V), then recovers back to +0.7 V.'
    ],
    obsColumns: ['R (kΩ)', 'C (µF)', 'β', 'T ideal (ms)', 'T with D1 (ms)', 'Measured T (ms)'],
    workedExample: 'Default: R = 10 kΩ, C = 0.1 µF (RC = 1.00 ms), R1 = R2 = 10 kΩ (β = 0.5), ±12 V (Vsat = 10.5 V, Vf ≈ 0.70 V).\nDiode-neglected: T_ideal = 1.00 ms × ln(2) = 0.693 ms.\nIncluding D1 clamp: T_diode = 1.00 ms × ln((1 + 0.70/10.5) / 0.5) = 0.757 ms (+9.2% longer).\nSimulated: T_meas = 0.786 ms (small extra ~29 µs from finite 741 slew rate 0.5 V/µs during ±10.5 V transitions).',
    expectedResult: 'Each negative trigger produces a single clean negative pulse of width T ≈ R·C·ln((1 + Vf/Vsat)/(1−β)).',
    conclusion: 'The clamping diode drop (~0.7 V) and 741 slew rate explain why measured monostable pulse width exceeds the simplified RC·ln(1/(1−β)) formula by ~9–12%.',
    viva: [
      { q: 'Why is diode D1 connected across capacitor C in an op-amp monostable?', a: 'It clamps Vc at +0.7 V during the stable state so the capacitor cannot charge above +β·Vsat and self-oscillate.' },
      { q: 'Why is the measured pulse width longer than RC·ln(1/(1−β))?', a: 'Because C begins discharging from +Vf (+0.7 V) instead of 0 V, adding ~9% to T, plus ~20–40 µs of 741 slew-rate transition time.' },
      { q: 'How many stable states does a monostable multivibrator have?', a: 'One stable state (+Vsat) and one quasi-stable state (−Vsat) that lasts for duration T.' },
      { q: 'What happens if β is made too small so β·Vsat < 0.7 V?', a: 'V+ falls below the 0.7 V diode clamp voltage, so the circuit cannot hold its stable state reliably.' },
      { q: 'What is recovery time in a monostable?', a: 'The time required after the pulse ends for C to recharge back from −β·Vsat to +Vf before the next trigger can produce a full-width pulse.' }
    ],
    simDefaults: { R: 10000, C: 0.1e-6, R1: 10000, R2: 10000, vcc: 12 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 5, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Monostable Timing & Feedback',
        items: [
          { key: 'R', label: 'Timing resistor R', min: 5000, max: 47000, step: 1000, format: fmtR },
          { key: 'C', label: 'Timing capacitor C', type: 'select', numeric: true, options: [
            { value: 0.047e-6, label: '0.047 µF' },
            { value: 0.1e-6, label: '0.1 µF' },
            { value: 0.22e-6, label: '0.22 µF' }
          ]},
          { key: 'R2', label: 'Feedback resistor R2 (R1=10 kΩ)', min: 5000, max: 22000, step: 1000, format: fmtR },
          { key: 'vcc', label: 'Dual supply ±Vcc', type: 'select', numeric: true, options: [
            { value: 12, label: '±12 V' }, { value: 15, label: '±15 V' }
          ]}
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.opampMonostable(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'Pulse width T (with D1 clamp)', theo: fmtT(th.pulseWidthDiode), meas: fmtT(m.pulseWidth), ok: okRel(m.pulseWidth, th.pulseWidthDiode, 5), note: 'Includes Vf=' + m.vfClamp.toFixed(2) + ' V & 741 slew rate' },
        { label: 'Simplified T = RC·ln(1/(1−β))', theo: fmtT(th.pulseWidthIdeal), meas: fmtT(m.pulseWidth), ok: false, note: 'Neglects 0.7 V diode clamp (~9% shorter)' }
      ];
    },
    getObsRow: function (res, p) {
      return [(p.R / 1000).toFixed(0), (p.C * 1e6).toFixed(3), res.theoretical.beta.toFixed(2), (res.theoretical.pulseWidthIdeal * 1e3).toFixed(3), (res.theoretical.pulseWidthDiode * 1e3).toFixed(3), (res.measured.pulseWidth * 1e3).toFixed(3)];
    }
  };

  /* --- EXPERIMENT 6: OP-AMP ASTABLE MULTIVIBRATOR --- */
  EXPS[6] = {
    id: 6,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'Op-amp astable multivibrator (square-wave generator)',
    aim: 'Implement astable multivibrator using op-amp and observe output waveform on CRO.',
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741', qty: 1 },
      { item: 'Resistors', spec: 'R = 10 kΩ, R1 = 10 kΩ, R2 = 10 kΩ', qty: 3 },
      { item: 'Capacitor', spec: 'C = 0.1 µF (104)', qty: 1 },
      { item: 'Dual DC supply (±12 V) & Dual-trace CRO', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'Switches continuously between +Vsat and −Vsat without any external trigger.' },
      { type: 'resistor', value: 10000, name: 'Resistors R, R1, R2 (10 kΩ)', role: 'R controls charge/discharge time; R1 and R2 set switching thresholds ±β·Vsat.' },
      { type: 'capacitor', polarized: false, name: 'Timing Capacitor C = 0.1 µF', role: 'Charges and discharges exponentially between −β·Vsat and +β·Vsat.' },
      { type: 'dcsupply', name: 'Dual DC Supply (±12 V)', role: 'Powers Pin 7 (+12 V) and Pin 4 (−12 V).' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Displays exponential capacitor wave Vc (CH1) and square wave Vout (CH2).' }
    ],
    schematic: {
      title: 'IC 741 Astable Multivibrator',
      viewBox: '0 0 640 270',
      parts: [
        { kind: 'opamp', x: 320, y: 135 },
        { kind: 'resistor', x: 320, y: 45, label: 'R = 10 kΩ', dy: -14 },
        { kind: 'capacitor', x: 190, y: 170, rot: 90, label: 'C = 0.1 µF', dx: -48, dy: 4 },
        { kind: 'resistor', x: 420, y: 210, label: 'R1 = 10 kΩ', dy: -14 },
        { kind: 'resistor', x: 300, y: 210, label: 'R2 = 10 kΩ', dy: -14 },
        { kind: 'terminal', x: 540, y: 135, label: 'Vout (Pin 6)', dy: -14 },
        { kind: 'node', x: 190, y: 119 },
        { kind: 'node', x: 360, y: 210 },
        { kind: 'node', x: 475, y: 135 },
        { kind: 'gnd', x: 190, y: 240 }
      ],
      wires: [
        { step: 0, points: '190,119 286,119' },
        { step: 0, points: '190,119 190,45 290,45' },
        { step: 0, points: '350,45 475,45 475,135 356,135' },
        { step: 1, points: '190,119 190,144' },
        { step: 1, points: '190,196 190,240' },
        { step: 2, points: '475,135 475,210 450,210' },
        { step: 2, points: '390,210 330,210' },
        { step: 2, points: '270,210 190,210 190,240' },
        { step: 2, points: '360,210 360,151 286,151' },
        { step: 3, points: '475,135 540,135' }
      ]
    },
    steps: [
      { from: 'Pin 6 (Output)', to: 'R (10 kΩ) → Pin 2 (Inv in)', text: 'Power IC 741 (±12 V) and wire negative feedback timing resistor R from Pin 6 to Pin 2.' },
      { from: 'Pin 2', to: 'C (0.1 µF) → GND', text: 'Connect timing capacitor C from Pin 2 to ground.' },
      { from: 'Pin 6 → R1 → Pin 3 → R2 → GND', to: 'Positive feedback divider', text: 'Wire R1 (10 kΩ) from Pin 6 to Pin 3 and R2 (10 kΩ) from Pin 3 to ground.' },
      { from: 'Pin 2 & Pin 6', to: 'CRO CH1 & CH2', text: 'Connect CRO CH1 to Pin 2 (Vc) and CH2 to Pin 6 (Vout). No function generator is needed.' }
    ],
    theory: 'An op-amp astable multivibrator is a free-running relaxation oscillator with no stable state. Positive feedback via R1 and R2 sets thresholds ±β·Vsat. Capacitor C charges toward +Vsat through R until Vc reaches +β·Vsat, flipping Vout to −Vsat; C then discharges toward −Vsat until crossing −β·Vsat, repeating indefinitely with 50% duty cycle.',
    formulas: 'β = R2 / (R1 + R2)  |  T = 2·R·C·ln((1 + β) / (1 − β))  |  f = 1 / T  (For R1 = R2, β = 0.5 and T = 2.197·R·C)',
    procedureSteps: [
      'Wire the 741 astable circuit with R = 10 kΩ, C = 0.1 µF, R1 = R2 = 10 kΩ.',
      'Apply ±12 V DC supply to Pins 7 and 4.',
      'Set CRO CH1 (Vc) = 2 V/div, CH2 (Vout) = 5 V/div, Time/div = 0.5 ms/div, DC coupling.',
      'Measure period T, frequency f = 1/T, duty cycle, and capacitor peak voltages ±β·Vsat.'
    ],
    whatToVary: [
      'Timing resistor R (2.2 kΩ to 47 kΩ).',
      'Timing capacitor C (0.01 µF, 0.047 µF, 0.1 µF, 0.22 µF).',
      'Feedback resistor R2 (4.7 kΩ to 22 kΩ) to vary β.'
    ],
    whatToObserve: [
      'CH2 displays a symmetrical 50% duty-cycle square wave swinging between +10.5 V and −10.5 V.',
      'CH1 displays a smooth exponential triangle-like wave oscillating between −5.25 V and +5.25 V (±β·Vsat).'
    ],
    obsColumns: ['R (kΩ)', 'C (µF)', 'β', 'Theo f (Hz)', 'Meas f (Hz)', 'Vc peak (V)'],
    workedExample: 'Default: R = 10 kΩ, C = 0.1 µF (RC = 1 ms), R1 = R2 = 10 kΩ (β = 0.5).\nT_theo = 2 × 1 ms × ln(1.5 / 0.5) = 2 × ln(3) = 2.197 ms  →  f_theo = 455.1 Hz.\nSimulated: f_meas = 441.9 Hz (−2.9% due to finite 741 slew rate 0.5 V/µs adding ~42 µs per cycle for ±10.5 V swings), Vc peak = ±5.25 V.',
    expectedResult: 'Free-running symmetrical square wave at Pin 6 and exponential capacitor ramp at Pin 2 matching T = 2·R·C·ln((1+β)/(1−β)).',
    conclusion: 'Frequency is inversely proportional to R and C and independent of supply voltage (except for minor slew-rate delay at higher frequencies).',
    viva: [
      { q: 'Why does an astable multivibrator need no external input signal?', a: 'Positive feedback forces Vout to saturate immediately on power-up, and the RC negative feedback continually reverses the state.' },
      { q: 'Does the theoretical frequency depend on Vcc?', a: 'No; both the charging target (±Vsat) and switching thresholds (±β·Vsat) scale proportionally with Vsat, so Vsat cancels out.' },
      { q: 'What happens to frequency if R2 is increased while R1 is fixed?', a: 'β increases, so C must charge across a wider voltage band (±β·Vsat), increasing period T and lowering frequency f.' },
      { q: 'Why is the measured frequency slightly lower than 1/(2RC·ln((1+β)/(1−β)))?', a: 'IC 741 has a finite slew rate of 0.5 V/µs, so each 21 V transition takes ~42 µs, lengthening the period.' },
      { q: 'How can you make the duty cycle asymmetrical (not 50%)?', a: 'Replace R with two parallel diode-resistor branches so C charges through Ra and discharges through a different resistor Rb.' }
    ],
    simDefaults: { R: 10000, C: 0.1e-6, R1: 10000, R2: 10000, vcc: 12 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 5, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Astable Timing & Feedback',
        items: [
          { key: 'R', label: 'Timing resistor R', min: 2200, max: 47000, step: 1000, format: fmtR },
          { key: 'C', label: 'Timing capacitor C', type: 'select', numeric: true, options: [
            { value: 0.01e-6, label: '0.01 µF' },
            { value: 0.047e-6, label: '0.047 µF' },
            { value: 0.1e-6, label: '0.1 µF' },
            { value: 0.22e-6, label: '0.22 µF' }
          ]},
          { key: 'R2', label: 'Feedback resistor R2 (R1=10 kΩ)', min: 4700, max: 22000, step: 1000, format: fmtR }
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.opampAstable(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'Frequency f', theo: fmtF(th.freq), meas: fmtF(m.freq), ok: okRel(m.freq, th.freq, 4), note: 'Slightly lower due to 741 slew rate' },
        { label: 'Period T', theo: fmtT(th.period), meas: fmtT(m.period), ok: okRel(m.period, th.period, 4) },
        { label: 'Vc peak (±β·Vsat)', theo: th.vCapPeak.toFixed(2) + ' V', meas: m.vCapPeak.toFixed(2) + ' V', ok: Math.abs(m.vCapPeak - th.vCapPeak) <= 0.25 }
      ];
    },
    getObsRow: function (res, p) {
      return [(p.R / 1000).toFixed(1), (p.C * 1e6).toFixed(3), res.theoretical.beta.toFixed(2), res.theoretical.freq.toFixed(1), res.measured.freq ? res.measured.freq.toFixed(1) : '—', res.measured.vCapPeak.toFixed(2)];
    }
  };

  /* --- EXPERIMENT 7: MULTI-TONE BELL USING IC 741 --- */
  EXPS[7] = {
    id: 7,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'Multi-tone bell using IC 741 op-amp',
    aim: 'Construct multi tone bell using IC 741 op-amp and observe the changes in the tone and the output of the bell.',
    notice: 'The syllabus line is brief ("Construct multi tone bell using IC 741 op-amp"). Here it is implemented as an IC 741 astable audio oscillator whose timing resistor R is switch-selected across 4 discrete values (10 kΩ, 6.8 kΩ, 4.7 kΩ, 3.3 kΩ) driving a small speaker/buzzer. Check your college lab manual in case your bench uses a two-op-amp dual-tone or potentiometer-swept bell circuit.',
    audioBell: true,
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741', qty: 1 },
      { item: 'Tone-select resistors', spec: '10 kΩ, 6.8 kΩ, 4.7 kΩ, 3.3 kΩ (plus R1=R2=10 kΩ)', qty: 6 },
      { item: 'Capacitor', spec: 'C = 0.1 µF (104)', qty: 1 },
      { item: 'Rotary/push-button switches & 8 Ω speaker (with 100 Ω series R / coupling C)', spec: 'Audio output', qty: 1 },
      { item: 'Dual DC supply (±12 V) & CRO', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'Generates audible square-wave tones in astable configuration.' },
      { type: 'resistor', value: 4700, name: 'Switched Timing Resistors (R_tone)', role: 'Selecting different R values changes f = 1/(2.197·R·C), producing distinct musical/bell pitches.' },
      { type: 'capacitor', polarized: false, name: 'Timing Capacitor C = 0.1 µF', role: 'Sets the audio frequency range (~450 Hz to ~1.4 kHz).' },
      { type: 'pot', name: 'Tone Selector / Potentiometer', role: 'Switches between discrete tone resistors (or sweeps pitch continuously).' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Measures frequency shift on Pin 6 as each tone switch is selected.' }
    ],
    schematic: {
      title: 'IC 741 Multi-Tone Bell (Switch-Selected Timing Resistor)',
      viewBox: '0 0 640 270',
      parts: [
        { kind: 'opamp', x: 310, y: 135 },
        { kind: 'resistor', x: 310, y: 45, label: 'R_tone (SW1–SW4)', dy: -14 },
        { kind: 'capacitor', x: 185, y: 170, rot: 90, label: 'C = 0.1 µF', dx: -48, dy: 4 },
        { kind: 'resistor', x: 405, y: 210, label: 'R1 = 10 kΩ', dy: -14 },
        { kind: 'resistor', x: 285, y: 210, label: 'R2 = 10 kΩ', dy: -14 },
        { kind: 'speaker', x: 545, y: 135, label: 'Speaker / CRO', dy: -28 },
        { kind: 'node', x: 185, y: 119 },
        { kind: 'node', x: 345, y: 210 },
        { kind: 'node', x: 465, y: 135 },
        { kind: 'gnd', x: 185, y: 240 }
      ],
      wires: [
        { step: 0, points: '185,119 276,119' },
        { step: 0, points: '185,119 185,45 280,45' },
        { step: 0, points: '340,45 465,45 465,135 346,135' },
        { step: 1, points: '185,119 185,144' },
        { step: 1, points: '185,196 185,240' },
        { step: 2, points: '465,135 465,210 435,210' },
        { step: 2, points: '375,210 315,210' },
        { step: 2, points: '255,210 185,210 185,240' },
        { step: 2, points: '345,210 345,151 276,151' },
        { step: 3, points: '465,135 533,135' }
      ]
    },
    steps: [
      { from: 'Pin 6', to: 'Selector Switch → R_tone → Pin 2', text: 'Wire the tone-select resistors (10 kΩ, 6.8 kΩ, 4.7 kΩ, 3.3 kΩ) via switches between Pin 6 and Pin 2.' },
      { from: 'Pin 2', to: 'C (0.1 µF) → GND', text: 'Connect timing capacitor C from Pin 2 to ground.' },
      { from: 'Pin 6 → R1 → Pin 3 → R2 → GND', to: 'Positive feedback', text: 'Wire R1 = 10 kΩ and R2 = 10 kΩ to establish β = 0.5.' },
      { from: 'Pin 6', to: 'Series 100 Ω + 10 µF → Speaker & CRO', text: 'AC-couple the speaker (with a 100 Ω current-limiting resistor so the 741 is not overloaded) and probe Pin 6 on CRO CH2.' }
    ],
    theory: 'An op-amp astable multivibrator generates an audible square wave whose pitch is f = 1 / (2·R·C·ln((1+β)/(1−β))). By switching different timing resistors R into the negative feedback loop, the period T changes proportionally to R, creating multiple distinct bell tones from a single IC 741.',
    formulas: 'For R1 = R2 (β = 0.5):  f = 1 / (2.197 · R_tone · C)  |  Tone 1 (10 kΩ): 455 Hz, Tone 2 (6.8 kΩ): 669 Hz, Tone 3 (4.7 kΩ): 968 Hz, Tone 4 (3.3 kΩ): 1379 Hz',
    procedureSteps: [
      'Assemble the 741 astable circuit with R1 = R2 = 10 kΩ and C = 0.1 µF.',
      'Connect the 4 tone-select resistors (10 kΩ, 6.8 kΩ, 4.7 kΩ, 3.3 kΩ) through selector switches.',
      'Connect CRO CH2 to Pin 6 (5 V/div, 0.5 ms/div) and couple the speaker via a 100 Ω resistor and 10 µF capacitor.',
      'Select each tone position, listen to the pitch change, and record the measured frequency on the CRO.'
    ],
    whatToVary: [
      'Tone switch position: Tone 1 (10 kΩ), Tone 2 (6.8 kΩ), Tone 3 (4.7 kΩ), Tone 4 (3.3 kΩ).',
      'Timing capacitor C (0.047 µF to 0.22 µF) to shift the entire octave range.'
    ],
    whatToObserve: [
      'Selecting a smaller timing resistor R compresses the CRO square wave horizontally and raises the audible bell pitch.',
      'Output amplitude stays constant at ±10.5 V across all tones.'
    ],
    obsColumns: ['Tone switch', 'R_tone (kΩ)', 'C (µF)', 'Theo f (Hz)', 'Meas f (Hz)'],
    workedExample: 'With R1 = R2 = 10 kΩ (β = 0.5) and C = 0.1 µF:\nTone 1 (R = 10 kΩ): f_theo = 455.1 Hz (Sim: 441.9 Hz).\nTone 3 (R = 4.7 kΩ): f_theo = 968.3 Hz (Sim: ~935 Hz).\nTone 4 (R = 3.3 kΩ): f_theo = 1379.1 Hz (Sim: ~1310 Hz; slew rate becomes slightly more noticeable at higher pitch).',
    expectedResult: 'Four distinct audible tones are produced with frequencies inversely proportional to the selected timing resistor.',
    conclusion: 'A single IC 741 astable circuit with switched timing resistors acts as a simple multi-tone bell.',
    viva: [
      { q: 'Why should an 8 Ω speaker NOT be connected directly to IC 741 Pin 6?', a: 'IC 741 output current is limited to ~25 mA; an 8 Ω load would short-circuit the output and collapse the oscillation. Always use a series resistor (~100 Ω) or transistor buffer.' },
      { q: 'Why does a square wave sound harsher than a sine wave of the same frequency?', a: 'A square wave contains strong odd harmonics (3f, 5f, 7f...) in addition to the fundamental frequency.' },
      { q: 'How does decreasing R affect the pitch of the bell?', a: 'Decreasing R decreases the RC time constant, shortening period T and raising the pitch (higher frequency).' },
      { q: 'What is the human audible frequency range?', a: 'Approximately 20 Hz to 20 kHz, with bell tones typically clearest between 400 Hz and 2.5 kHz.' },
      { q: 'How could you make the bell automatically alternate between two tones?', a: 'Use a second low-frequency astable oscillator (around 2–4 Hz) to switch or modulate the timing network of the audio oscillator.' }
    ],
    simDefaults: { R: 10000, C: 0.1e-6, R1: 10000, R2: 10000, vcc: 12 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 5, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Multi-Tone Bell Switches',
        items: [
          { key: 'R', label: 'Tone switch (R_tone)', type: 'select', numeric: true, options: [
            { value: 10000, label: 'Tone 1 — 10 kΩ (~455 Hz, low)' },
            { value: 6800, label: 'Tone 2 — 6.8 kΩ (~669 Hz, mid-low)' },
            { value: 4700, label: 'Tone 3 — 4.7 kΩ (~968 Hz, mid-high)' },
            { value: 3300, label: 'Tone 4 — 3.3 kΩ (~1379 Hz, high)' }
          ]},
          { key: 'C', label: 'Octave capacitor C', type: 'select', numeric: true, options: [
            { value: 0.047e-6, label: '0.047 µF (high octave)' },
            { value: 0.1e-6, label: '0.1 µF (standard)' },
            { value: 0.22e-6, label: '0.22 µF (low octave)' }
          ]}
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.opampAstable(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'Bell tone frequency', theo: fmtF(th.freq), meas: fmtF(m.freq), ok: okRel(m.freq, th.freq, 6), note: '741 slew rate slightly lowers high tones' },
        { label: 'Period T', theo: fmtT(th.period), meas: fmtT(m.period), ok: okRel(m.period, th.period, 6) }
      ];
    },
    getObsRow: function (res, p) {
      return ['R=' + fmtR(p.R), (p.R / 1000).toFixed(1), (p.C * 1e6).toFixed(3), res.theoretical.freq.toFixed(1), res.measured.freq ? res.measured.freq.toFixed(1) : '—'];
    }
  };

  /* --- EXPERIMENT 8: SCHMITT TRIGGER USING OP-AMP --- */
  EXPS[8] = {
    id: 8,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'Inverting Schmitt trigger (regenerative comparator)',
    aim: 'Implement Schmitt trigger using op-amp and observe output waveform on CRO.',
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741', qty: 1 },
      { item: 'Resistors', spec: 'R1 = 20 kΩ (or 22 kΩ), R2 = 10 kΩ', qty: 2 },
      { item: 'Dual DC supply (±12 V)', spec: 'Regulated', qty: 1 },
      { item: 'Function generator & Dual-trace CRO (with X-Y mode)', spec: '500 Hz, 8 Vpk sine', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'Operates open-loop with positive feedback to snap cleanly between +Vsat and −Vsat.' },
      { type: 'resistor', value: 20000, name: 'Feedback Resistor R1 = 20 kΩ', role: 'Feeds a fraction β = R2/(R1+R2) of Vout back to Pin 3.' },
      { type: 'resistor', value: 10000, name: 'Divider Resistor R2 = 10 kΩ', role: 'Sets β = 1/3 so UTP = +3.5 V and LTP = −3.5 V at ±12 V rails.' },
      { type: 'funcgen', name: 'Function Generator', role: 'Supplies 500 Hz, 8 Vpk sine wave (exceeding ±3.5 V thresholds) to Pin 2.' },
      { type: 'cro', name: 'Dual-Trace CRO (Y-T & X-Y)', role: 'Shows sine→square conversion in Y-T mode and the hysteresis loop in X-Y mode.' }
    ],
    schematic: {
      title: 'IC 741 Inverting Schmitt Trigger',
      viewBox: '0 0 620 260',
      parts: [
        { kind: 'source', x: 75, y: 120, label: 'Vin (8Vpk)', dy: -24 },
        { kind: 'opamp', x: 310, y: 136 },
        { kind: 'resistor', x: 400, y: 205, label: 'R1 = 20 kΩ', dy: -14 },
        { kind: 'resistor', x: 250, y: 205, label: 'R2 = 10 kΩ', dy: -14 },
        { kind: 'terminal', x: 525, y: 136, label: 'Vout (CH2)', dy: -14 },
        { kind: 'node', x: 325, y: 205 },
        { kind: 'node', x: 465, y: 136 },
        { kind: 'gnd', x: 75, y: 205 },
        { kind: 'gnd', x: 185, y: 225 }
      ],
      wires: [
        { step: 0, points: '75,104 75,120 276,120' },
        { step: 0, points: '75,136 75,205' },
        { step: 1, points: '465,136 465,205 430,205' },
        { step: 1, points: '370,205 280,205' },
        { step: 1, points: '220,205 185,205 185,225' },
        { step: 2, points: '325,205 325,152 276,152' },
        { step: 3, points: '346,136 525,136' }
      ]
    },
    steps: [
      { from: 'Func Gen (+)', to: 'Pin 2 (Inverting input)', text: 'Power IC 741 (±12 V) and apply Vin directly to Pin 2 (inverting input).' },
      { from: 'Pin 6 → R1 → node → R2 → GND', to: 'Voltage divider', text: 'Connect R1 (20 kΩ) from Pin 6 to a breadboard node, and R2 (10 kΩ) from that node to GND.' },
      { from: 'Divider node (R1–R2)', to: 'Pin 3 (Non-inverting input)', text: 'Wire the R1–R2 junction to Pin 3 to create positive feedback.' },
      { from: 'Vin & Pin 6', to: 'CRO CH1 (X) & CH2 (Y)', text: 'Connect CH1 to Vin and CH2 to Pin 6. View time waveforms first, then switch CRO to X-Y mode to display the hysteresis loop.' }
    ],
    theory: 'An inverting Schmitt trigger uses positive feedback (β = R2/(R1+R2)) to create two distinct switching thresholds: Upper Trigger Point UTP = +β·Vsat and Lower Trigger Point LTP = −β·Vsat. Once Vin rises past UTP, Vout snaps to −Vsat and will not switch back until Vin falls below LTP. The deadband VH = UTP − LTP = 2·β·Vsat provides strong noise immunity.',
    formulas: 'β = R2 / (R1 + R2)  |  UTP = +β·Vsat  |  LTP = −β·Vsat  |  Hysteresis VH = UTP − LTP = 2·β·Vsat',
    procedureSteps: [
      'Wire the inverting Schmitt trigger with R1 = 20 kΩ, R2 = 10 kΩ (β = 1/3) and ±12 V supply (Vsat ≈ ±10.5 V).',
      'Set function generator to 500 Hz sine wave, 8 V peak (16 Vp-p).',
      'Set CRO CH1 = 2 V/div, CH2 = 5 V/div, Time/div = 0.5 ms/div, DC coupling.',
      'Observe the inverted square wave on CH2 switching at Vin = +3.5 V (falling edge) and −3.5 V (rising edge).',
      'Click the X-Y button on the CRO to observe the rectangular hysteresis transfer loop and measure UTP, LTP, and VH with cursors.'
    ],
    whatToVary: [
      'Feedback resistor R2 (4.7 kΩ to 20 kΩ) to widen or narrow the hysteresis loop.',
      'Input peak amplitude (2 Vpk to 10 Vpk) — notice switching stops if Vpk < UTP.',
      'CRO Y-T mode vs X-Y mode (transfer characteristic).'
    ],
    whatToObserve: [
      'In Y-T mode, Vout switches sharply from +10.5 V to −10.5 V when Vin crosses +3.5 V going up, and back to +10.5 V when Vin crosses −3.5 V going down.',
      'In X-Y mode, a clean rectangular hysteresis loop of width ~7.0 V and height 21 V appears.'
    ],
    obsColumns: ['R1 (kΩ)', 'R2 (kΩ)', 'Theo UTP (V)', 'Meas UTP (V)', 'Theo VH (V)', 'Meas VH (V)'],
    workedExample: 'Default: R1 = 20 kΩ, R2 = 10 kΩ → β = 10/30 = 0.333; ±12 V rails → Vsat = 10.5 V.\nTheoretical: UTP = +3.50 V, LTP = −3.50 V, Hysteresis VH = 7.00 V.\nSimulated (500 Hz, 8 Vpk): UTP = +3.63 V, Hysteresis = 7.26 V (tiny +0.13 V lag while 741 slews away from +Vsat at 0.5 V/µs).',
    expectedResult: 'Clean square-wave squaring of sinusoidal input with symmetrical hysteresis loop of width 2·β·Vsat.',
    conclusion: 'Positive feedback establishes predictable upper and lower trigger thresholds that reject input noise inside the hysteresis band.',
    viva: [
      { q: 'What is hysteresis in a Schmitt trigger and why is it useful?', a: 'Hysteresis is the voltage difference (UTP − LTP) between upward and downward switching thresholds. It prevents false multiple triggering on noisy signals.' },
      { q: 'Why does a Schmitt trigger use positive feedback instead of negative feedback?', a: 'Positive feedback reinforces any transition, snapping Vout rapidly to ±Vsat and locking in the new threshold.' },
      { q: 'What happens if the input sine amplitude is smaller than UTP?', a: 'Vin never crosses the threshold, so Vout remains stuck at +Vsat or −Vsat with no switching.' },
      { q: 'How do you display the hysteresis loop on a CRO?', a: 'Switch the CRO to X-Y mode with Vin on CH1 (X-axis) and Vout on CH2 (Y-axis), both in DC coupling.' },
      { q: 'How can you make the hysteresis window narrower?', a: 'Decrease β = R2/(R1+R2) by reducing R2 or increasing R1.' }
    ],
    simDefaults: { freq: 500, amp: 8.0, wave: 'sine', R1: 20000, R2: 10000, vcc: 12 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 5, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Schmitt Trigger Thresholds',
        items: [
          { key: 'R1', label: 'Feedback resistor R1', min: 10000, max: 47000, step: 2000, format: fmtR },
          { key: 'R2', label: 'Divider resistor R2', min: 4700, max: 22000, step: 1000, format: fmtR },
          { key: 'vcc', label: 'Dual supply ±Vcc', type: 'select', numeric: true, options: [
            { value: 12, label: '±12 V (Vsat ±10.5 V)' }, { value: 15, label: '±15 V (Vsat ±13.5 V)' }
          ]}
        ]
      },
      {
        title: 'Function Generator (Try X-Y mode on CRO!)',
        items: [
          { key: 'amp', label: 'Input peak Vin', min: 2, max: 10, step: 0.5, unit: 'V' },
          { key: 'freq', label: 'Frequency', min: 100, max: 2000, step: 100, format: fmtF }
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.schmittTrigger(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'UTP (+β·Vsat)', theo: '+' + th.utp.toFixed(2) + ' V', meas: m.utp !== null ? '+' + m.utp.toFixed(2) + ' V' : 'No switch', ok: m.utp !== null && Math.abs(m.utp - th.utp) <= 0.25, note: 'Small slew lag at higher freq' },
        { label: 'LTP (−β·Vsat)', theo: th.ltp.toFixed(2) + ' V', meas: m.ltp !== null ? m.ltp.toFixed(2) + ' V' : 'No switch', ok: m.ltp !== null && Math.abs(m.ltp - th.ltp) <= 0.25 },
        { label: 'Hysteresis VH', theo: th.hysteresis.toFixed(2) + ' V', meas: m.hysteresis.toFixed(2) + ' V', ok: Math.abs(m.hysteresis - th.hysteresis) <= 0.45 }
      ];
    },
    getObsRow: function (res, p) {
      return [(p.R1 / 1000).toFixed(0), (p.R2 / 1000).toFixed(0), res.theoretical.utp.toFixed(2), res.measured.utp !== null ? res.measured.utp.toFixed(2) : '—', res.theoretical.hysteresis.toFixed(2), res.measured.hysteresis.toFixed(2)];
    }
  };

  /* --- EXPERIMENT 9: RC PHASE-SHIFT OSCILLATOR --- */
  EXPS[9] = {
    id: 9,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'RC phase-shift oscillator using IC 741',
    aim: 'Implement RC-phase shift oscillator circuit using op-amp and observe output waveform on CRO.',
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741', qty: 1 },
      { item: 'Matched RC ladder resistors', spec: 'R = 10 kΩ (×3)', qty: 3 },
      { item: 'Matched RC ladder capacitors', spec: 'C = 10 nF (0.01 µF, ×3)', qty: 3 },
      { item: 'Feedback potentiometer / resistor', spec: 'Rf = 470 kΩ pot (set ~310 kΩ)', qty: 1 },
      { item: 'Dual DC supply (±12 V) & CRO', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'Inverting amplifier providing 180° phase shift and gain |A| = Rf/R ≥ 29.' },
      { type: 'resistor', value: 10000, name: 'Ladder Resistors R (3 × 10 kΩ)', role: 'Form three cascaded high-pass RC sections contributing the remaining 180° phase shift.' },
      { type: 'capacitor', polarized: false, name: 'Ladder Capacitors C (3 × 10 nF)', role: 'Set oscillation frequency f = 1 / (2π·R·C·√6) ≈ 650 Hz.' },
      { type: 'pot', name: 'Feedback Potentiometer Rf (~310 kΩ)', role: 'Tuned just above 29·R (290 kΩ) to satisfy the Barkhausen criterion cleanly.' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Shows startup growth, sinusoidal output at Pin 6, and RC feedback signal.' }
    ],
    schematic: {
      title: 'IC 741 3-Section RC Phase-Shift Oscillator',
      viewBox: '0 0 640 270',
      parts: [
        { kind: 'opamp', x: 470, y: 120 },
        { kind: 'resistor', x: 470, y: 40, label: 'Rf = 310 kΩ', dy: -12 },
        { kind: 'resistor', x: 355, y: 104, label: 'R3 = 10 kΩ', dy: -14 },
        { kind: 'capacitor', x: 265, y: 104, label: 'C3', dy: -18 },
        { kind: 'capacitor', x: 175, y: 104, label: 'C2', dy: -18 },
        { kind: 'capacitor', x: 85, y: 104, label: 'C1', dy: -18 },
        { kind: 'resistor', x: 220, y: 165, rot: 90, label: 'R2', dx: 22, dy: 4 },
        { kind: 'resistor', x: 130, y: 165, rot: 90, label: 'R1', dx: 22, dy: 4 },
        { kind: 'terminal', x: 580, y: 120, label: 'Vout (Pin 6)', dy: -14 },
        { kind: 'gnd', x: 220, y: 225 },
        { kind: 'gnd', x: 420, y: 175 }
      ],
      wires: [
        { step: 0, points: '436,136 420,136 420,175' },
        { step: 0, points: '385,104 436,104' },
        { step: 0, points: '405,104 405,40 440,40' },
        { step: 0, points: '500,40 540,40 540,120 506,120' },
        { step: 1, points: '540,120 540,245 45,245 45,104 59,104' },
        { step: 2, points: '111,104 149,104' },
        { step: 2, points: '201,104 239,104' },
        { step: 2, points: '291,104 325,104' },
        { step: 3, points: '130,104 130,135' },
        { step: 3, points: '130,195 130,225 220,225' },
        { step: 3, points: '220,104 220,135' },
        { step: 3, points: '220,195 220,225' },
        { step: 4, points: '540,120 580,120' }
      ]
    },
    steps: [
      { from: 'IC 741 Pins 3, 2, 6', to: 'Inverting amplifier stage', text: 'Power IC 741 (±12 V), ground Pin 3, connect R3 (10 kΩ) to Pin 2, and wire Rf (470 kΩ pot set to ~310 kΩ) from Pin 2 to Pin 6.' },
      { from: 'Pin 6 (Output)', to: 'C1 (left plate)', text: 'Feed Pin 6 back to the input of the 3-section RC ladder (C1).' },
      { from: 'C1 → C2 → C3 → R3', to: 'Cascaded capacitors', text: 'Connect the three 10 nF capacitors in series to R3 (which terminates at virtual ground Pin 2).' },
      { from: 'Nodes (C1–C2) & (C2–C3)', to: 'R1 & R2 → GND', text: 'Connect R1 (10 kΩ) and R2 (10 kΩ) from the two intermediate ladder nodes to ground.' },
      { from: 'Pin 6', to: 'CRO CH2', text: 'Slowly increase Rf above 290 kΩ until a steady sine wave builds up on the CRO.' }
    ],
    theory: 'To sustain sinusoidal oscillation (Barkhausen criterion), total loop phase shift must be 0° (or 360°) and loop gain |A·β| ≥ 1. The inverting 741 provides 180° shift; three matched RC sections provide the other 180° at f = 1/(2π·R·C·√6), where ladder attenuation is 1/29. Thus Rf/R must be at least 29 to start oscillations, with rail saturation limiting final amplitude.',
    formulas: 'f = 1 / (2·π·R·C·√6)  |  Minimum gain for startup: |Av| = Rf / R ≥ 29',
    procedureSteps: [
      'Wire the 3-section RC ladder (3 × 10 kΩ, 3 × 10 nF) and inverting 741 with 470 kΩ pot as Rf.',
      'Power with ±12 V. Set CRO CH2 = 2 V/div (or 5 V/div), Time/div = 2 ms/div, AC/DC coupling.',
      'Start with Rf = 250 kΩ (|A| = 25, no sustained oscillation) and slowly raise Rf past 290 kΩ to ~310 kΩ.',
      'Observe exponential startup growth and measure steady-state frequency using cursors.'
    ],
    whatToVary: [
      'Feedback resistance Rf from 250 kΩ (decays) through 310 kΩ (clean growth) to 400 kΩ (heavy rail clipping).',
      'Ladder capacitor C (4.7 nF, 10 nF, 22 nF) to change oscillation frequency.'
    ],
    whatToObserve: [
      'Below Rf = 290 kΩ, any initial disturbance dies out.',
      'At Rf = 310 kΩ (|A| = 31), oscillation builds up cleanly near 633–650 Hz.',
      'At Rf ≥ 350 kΩ, output grows rapidly into ±10.5 V rail clipping and frequency drops slightly due to harmonics.'
    ],
    obsColumns: ['R (kΩ)', 'C (nF)', 'Rf (kΩ)', 'Gain Rf/R', 'Theo f (Hz)', 'Meas f (Hz)'],
    workedExample: 'Default: R = 10 kΩ, C = 10 nF, Rf = 310 kΩ (|A| = 31 > 29).\nTheoretical: f = 1 / (2π × 10⁴ × 10⁻⁸ × √6) = 649.75 Hz.\nSimulated: f = 633.1 Hz (−2.6%, caused by exact pole shift when closed-loop gain K = 31 exceeds the marginal threshold 29).',
    expectedResult: 'Sustained sinusoidal oscillations start once Rf/R ≥ 29 at frequency close to 1/(2π·R·C·√6).',
    conclusion: 'The 3-stage RC phase-shift oscillator verifies both the frequency equation and the Barkhausen gain threshold of 29.',
    viva: [
      { q: 'State the Barkhausen criteria for sustained oscillation.', a: 'Loop gain magnitude |A·β| = 1 and total loop phase shift = 0° or 360° at the oscillation frequency.' },
      { q: 'Why do we use at least three RC sections instead of two?', a: 'Each RC section gives at most 90° phase shift (approaching 90° only at zero/infinite frequency), so two sections can never reach 180° at a finite frequency; three sections give 180° comfortably.' },
      { q: 'Why must Rf/R be slightly greater than 29 in practice?', a: 'At exactly 29 the poles lie on the jω axis and oscillations cannot grow from noise; setting Rf/R ≈ 30–32 ensures reliable startup.' },
      { q: 'What happens if Rf/R is made much larger than 29 (e.g., 45)?', a: 'The output clips heavily against ±Vsat, turning the sine wave into a distorted clipped wave and lowering the frequency slightly.' },
      { q: 'Why is this oscillator mainly used for audio frequencies?', a: 'At high frequencies, 741 gain-bandwidth product and stray capacitances introduce extra phase shift; at very low frequencies, large bulky capacitors are needed.' }
    ],
    simDefaults: { R: 10000, C: 10e-9, Rf: 310000, vcc: 12 },
    croDefaults: { ch1VDiv: 0.5, ch2VDiv: 2, tDiv: 2e-3 },
    controlGroups: [
      {
        title: 'RC Phase-Shift Network & Gain',
        items: [
          { key: 'Rf', label: 'Feedback resistor Rf (min 290 kΩ)', min: 240000, max: 420000, step: 10000, format: fmtR },
          { key: 'R', label: 'Ladder resistor R (×3)', min: 4700, max: 22000, step: 1000, format: fmtR },
          { key: 'C', label: 'Ladder capacitor C (×3)', type: 'select', numeric: true, options: [
            { value: 4.7e-9, label: '4.7 nF' },
            { value: 10e-9, label: '10 nF' },
            { value: 22e-9, label: '22 nF' }
          ]}
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.rcPhaseShift(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'Frequency f', theo: fmtF(th.freq), meas: m.freq ? fmtF(m.freq) : 'No oscillation', ok: m.freq && okRel(m.freq, th.freq, 5), note: m.gainRatio < 29 ? 'Gain < 29 (decays)' : 'Slight downward shift when |A| > 29' },
        { label: 'Loop gain |A| = Rf/R', theo: '≥ 29.0', meas: m.gainRatio.toFixed(1), ok: m.gainRatio >= 29 }
      ];
    },
    getObsRow: function (res, p) {
      return [(p.R / 1000).toFixed(1), (p.C * 1e9).toFixed(1), (p.Rf / 1000).toFixed(0), (p.Rf / p.R).toFixed(1), res.theoretical.freq.toFixed(1), res.measured.freq ? res.measured.freq.toFixed(1) : '—'];
    }
  };

  /* --- EXPERIMENT 10: WIEN BRIDGE OSCILLATOR --- */
  EXPS[10] = {
    id: 10,
    section: 'II. Operational amplifier circuits (IC 741)',
    shortTitle: 'Wien bridge oscillator using IC 741',
    aim: 'Implement Wien bridge oscillator circuit using op-amp and observe output waveform on CRO.',
    apparatus: [
      { item: 'Op-amp IC', spec: 'IC 741', qty: 1 },
      { item: 'Matched resistors & capacitors', spec: 'R = 10 kΩ (×2), C = 10 nF (×2)', qty: 4 },
      { item: 'Gain resistors', spec: 'R1 = 10 kΩ, Rf = 22 kΩ (or 47 kΩ pot)', qty: 2 },
      { item: 'Amplitude stabilisation diodes (optional)', spec: '2 × 1N4148 anti-parallel', qty: 2 },
      { item: 'Dual DC supply (±12 V) & CRO', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'IC 741 Op-Amp', role: 'Non-inverting amplifier with small-signal gain Av = 1 + Rf/R1 ≥ 3.' },
      { type: 'resistor', value: 10000, name: 'Bridge Resistors R (2 × 10 kΩ)', role: 'Form the series and parallel arms of the Wien lead-lag bridge.' },
      { type: 'capacitor', polarized: false, name: 'Bridge Capacitors C (2 × 10 nF)', role: 'Set resonant frequency f = 1/(2π·R·C) = 1.59 kHz where phase shift is 0°.' },
      { type: 'resistor', value: 22000, name: 'Feedback Resistor Rf = 22 kΩ', role: 'With R1 = 10 kΩ gives Av = 3.2 (> 3) so oscillations start reliably.' },
      { type: 'diode', name: 'Stabilisation Diodes (1N4148 ×2)', role: 'Anti-parallel diodes gently lower feedback gain as amplitude grows, preventing harsh rail clipping.' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Observes startup growth and low-distortion sine wave at Pin 6.' }
    ],
    schematic: {
      title: 'IC 741 Wien Bridge Oscillator',
      viewBox: '0 0 640 280',
      parts: [
        { kind: 'opamp', x: 350, y: 120 },
        { kind: 'resistor', x: 350, y: 38, label: 'Rf = 22 kΩ', dy: -12 },
        { kind: 'resistor', x: 245, y: 38, label: 'R1 = 10 kΩ', dy: -12 },
        { kind: 'resistor', x: 430, y: 210, label: 'R (series)', dy: -14 },
        { kind: 'capacitor', x: 325, y: 210, label: 'C (series)', dy: -18 },
        { kind: 'resistor', x: 185, y: 210, rot: 90, label: 'R (par)', dx: -36, dy: 4 },
        { kind: 'capacitor', x: 245, y: 210, rot: 90, label: 'C (par)', dx: 36, dy: 4 },
        { kind: 'terminal', x: 550, y: 120, label: 'Vout (Pin 6)', dy: -14 },
        { kind: 'gnd', x: 185, y: 262 },
        { kind: 'gnd', x: 195, y: 80 }
      ],
      wires: [
        { step: 0, points: '316,104 295,104 295,38 320,38' },
        { step: 0, points: '380,38 485,38 485,120 386,120' },
        { step: 0, points: '295,38 275,38' },
        { step: 0, points: '215,38 195,38 195,80' },
        { step: 1, points: '485,120 485,210 460,210' },
        { step: 1, points: '400,210 351,210' },
        { step: 1, points: '299,210 245,210 245,136 316,136' },
        { step: 2, points: '245,210 185,210 185,180' },
        { step: 2, points: '185,240 185,262 245,262 245,236' },
        { step: 2, points: '245,184 245,210' },
        { step: 3, points: '485,120 550,120' }
      ]
    },
    steps: [
      { from: 'Pin 2, Pin 6, GND', to: 'Non-inverting amp (R1=10 kΩ, Rf=22 kΩ)', text: 'Power IC 741 (±12 V). Connect R1 from Pin 2 to GND and Rf from Pin 6 to Pin 2 (gain Av = 3.2).' },
      { from: 'Pin 6', to: 'Series R–C → Pin 3 (+)', text: 'Wire the series arm (R = 10 kΩ in series with C = 10 nF) from Pin 6 to Pin 3.' },
      { from: 'Pin 3 (+)', to: 'Parallel R‖C → GND', text: 'Wire the parallel arm (R = 10 kΩ in parallel with C = 10 nF) from Pin 3 to GND.' },
      { from: 'Pin 6 & Pin 3', to: 'CRO CH2 & CH1', text: 'Observe V+ on CH1 and the clean sine wave Vout on CH2 (0° phase difference at resonance).' }
    ],
    theory: 'The Wien bridge combines a series RC and parallel RC network connected to the non-inverting input (+). At f = 1/(2π·R·C), its phase shift is exactly 0° and its transmission ratio is β = 1/3. Therefore the non-inverting amplifier needs gain Av = 1 + Rf/R1 ≥ 3 (Rf/R1 ≥ 2) to start oscillating. Soft amplitude stabilisation (anti-parallel diodes or a lamp) reduces gain smoothly back to 3.0 as amplitude grows, yielding a clean low-distortion sine wave.',
    formulas: 'f = 1 / (2·π·R·C)  |  Startup condition: Av = 1 + Rf/R1 ≥ 3  (Rf/R1 ≥ 2)',
    procedureSteps: [
      'Wire the Wien bridge oscillator with R = 10 kΩ (×2), C = 10 nF (×2), R1 = 10 kΩ, Rf = 22 kΩ.',
      'Power with ±12 V. Set CRO CH1 = 1 V/div, CH2 = 2 V/div, Time/div = 0.5 ms/div.',
      'Verify Vout (CH2) and V+ (CH1) are in phase (0° shift) and measure frequency f = 1/T.',
      'Toggle diode amplitude stabilisation OFF in the simulator to see how amplitude grows into ±10.5 V rail clipping without stabilisation.'
    ],
    whatToVary: [
      'Feedback resistor Rf (15 kΩ to 30 kΩ) to test below and above the Av = 3 threshold.',
      'Bridge R (4.7 kΩ to 22 kΩ) and C (4.7 nF, 10 nF, 22 nF) to tune frequency.',
      'Amplitude stabilisation checkbox (ON = clean soft-limited sine; OFF = rail clipping).'
    ],
    whatToObserve: [
      'When Rf < 20 kΩ (Av < 3), oscillations die out.',
      'At Rf = 22 kΩ with stabilisation ON, output grows smoothly and settles to a clean sine wave near 1.59 kHz.',
      'With stabilisation OFF, output clips flat at ±10.5 V.'
    ],
    obsColumns: ['R (kΩ)', 'C (nF)', 'Rf (kΩ)', 'Av = 1+Rf/R1', 'Theo f (Hz)', 'Meas f (Hz)'],
    workedExample: 'Default: R = 10 kΩ, C = 10 nF, R1 = 10 kΩ, Rf = 22 kΩ (Av = 3.2 > 3).\nTheoretical: f = 1 / (2π × 10⁴ × 10⁻⁸) = 1591.5 Hz.\nSimulated (with soft diode limiter): f = 1568 Hz (−1.5%, clean sine wave without rail clipping).',
    expectedResult: 'Clean, low-distortion sinusoidal output at f ≈ 1/(2π·R·C) in phase with V+.',
    conclusion: 'The Wien bridge oscillator achieves high spectral purity when gain is set just above 3 and stabilized softly before reaching the op-amp rails.',
    viva: [
      { q: 'Why must the non-inverting amplifier gain be at least 3 in a Wien bridge oscillator?', a: 'At the resonant frequency f = 1/(2πRC), the Wien lead-lag network attenuates the signal to 1/3, so Av ≥ 3 is required to achieve loop gain ≥ 1.' },
      { q: 'What is the phase shift of the Wien network at the oscillation frequency?', a: 'Exactly 0°, which matches the 0° phase shift of the non-inverting op-amp.' },
      { q: 'What stabilises the amplitude of a practical Wien bridge oscillator?', a: 'A nonlinear element such as anti-parallel diodes across part of Rf, a JFET AGC, or a positive-temperature-coefficient lamp in place of R1 that lowers gain back to 3 as amplitude rises.' },
      { q: 'Why does the Wien bridge oscillator produce a cleaner sine wave than a rail-limited RC phase-shift oscillator?', a: 'Because soft amplitude stabilisation keeps the op-amp in its linear region rather than slamming into hard ±Vsat rail saturation.' },
      { q: 'How do you tune a Wien bridge oscillator smoothly across a frequency band?', a: 'Use a dual-gang potentiometer (varying both R resistors together) or dual-gang variable capacitor.' }
    ],
    simDefaults: { R: 10000, C: 10e-9, R1: 10000, Rf: 22000, stabilize: true, vcc: 12 },
    croDefaults: { ch1VDiv: 1, ch2VDiv: 2, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'Wien Bridge Network & Stabilisation',
        items: [
          { key: 'Rf', label: 'Feedback resistor Rf (min 20 kΩ)', min: 15000, max: 30000, step: 1000, format: fmtR },
          { key: 'R', label: 'Bridge resistor R (×2)', min: 4700, max: 22000, step: 1000, format: fmtR },
          { key: 'C', label: 'Bridge capacitor C (×2)', type: 'select', numeric: true, options: [
            { value: 4.7e-9, label: '4.7 nF' },
            { value: 10e-9, label: '10 nF' },
            { value: 22e-9, label: '22 nF' }
          ]},
          { key: 'stabilize', label: 'Diode amplitude stabilisation ON', type: 'checkbox' }
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.wienBridge(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'Frequency f', theo: fmtF(th.freq), meas: m.freq ? fmtF(m.freq) : 'No oscillation', ok: m.freq && okRel(m.freq, th.freq, 4), note: m.smallSigGain < 3 ? 'Gain < 3 (cannot start)' : 'Matches 1/(2πRC)' },
        { label: 'Small-signal gain Av', theo: '≥ 3.00', meas: m.smallSigGain.toFixed(2), ok: m.smallSigGain >= 3 }
      ];
    },
    getObsRow: function (res, p) {
      return [(p.R / 1000).toFixed(1), (p.C * 1e9).toFixed(1), (p.Rf / 1000).toFixed(0), (1 + p.Rf / p.R1).toFixed(2), res.theoretical.freq.toFixed(1), res.measured.freq ? res.measured.freq.toFixed(1) : '—'];
    }
  };
}(typeof self !== 'undefined' ? self : this));

/* =========================================================================
 * STAGE 4 & 5: EXPERIMENTS 11–12 (555 TIMER) AND 13–16 (PSPICE SIMULATION)
 * ========================================================================= */
(function (root) {
  'use strict';
  var EXPS = root.Circuits['electronic-circuits-lab'].experiments;

  function fmtR(v) { return v >= 1000 ? (v / 1000).toFixed(v % 1000 === 0 ? 0 : 1) + ' kΩ' : v + ' Ω'; }
  function fmtF(v) { return v >= 1000 ? (v / 1000).toFixed(2) + ' kHz' : v.toFixed(2) + ' Hz'; }
  function fmtT(v) {
    if (!v) return '—';
    if (v >= 1) return v.toFixed(3) + ' s';
    if (v >= 1e-3) return (v * 1e3).toFixed(3) + ' ms';
    return (v * 1e6).toFixed(1) + ' µs';
  }
  function okRel(meas, theo, tolPct) {
    if (meas === null || meas === undefined || isNaN(meas)) return false;
    return Math.abs((meas - theo) / theo) * 100 <= tolPct;
  }

  /* --- EXPERIMENT 11: 555 ASTABLE MULTIVIBRATOR --- */
  EXPS[11] = {
    id: 11,
    section: 'III. 555 timer',
    shortTitle: 'Astable multivibrator using IC 555',
    aim: 'Construct astable multivibrator using 555 IC and observe output waveform on CRO.',
    apparatus: [
      { item: 'Timer IC', spec: 'IC 555 (NE555, 8-pin DIP)', qty: 1 },
      { item: 'Resistors', spec: 'R1 = 10 kΩ, R2 = 10 kΩ', qty: 2 },
      { item: 'Capacitors', spec: 'C = 0.1 µF (timing), C_ctrl = 0.01 µF (Pin 5)', qty: 2 },
      { item: 'Regulated DC supply', spec: '+5 V (or +9 V / +12 V)', qty: 1 },
      { item: 'Dual-trace CRO & breadboard', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'ic555', name: 'IC 555 Timer', role: 'Internal 1/3 Vcc & 2/3 Vcc comparators, SR flip-flop, and discharge transistor generate free-running pulses.' },
      { type: 'resistor', value: 10000, name: 'Resistors R1 & R2 (10 kΩ)', role: 'C charges through R1+R2 (THIGH) and discharges through R2 into Pin 7 (TLOW).' },
      { type: 'capacitor', polarized: false, name: 'Timing Capacitor C = 0.1 µF', role: 'Swings exponentially between Vcc/3 and 2Vcc/3 on Pins 2 and 6.' },
      { type: 'dcsupply', name: 'DC Power Supply (+5 V)', role: 'Powers Pin 8 (Vcc) and Pin 4 (Reset tied HIGH).' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Shows capacitor ramp (CH1) and Pin 3 rectangular output (CH2) in DC coupling.' }
    ],
    schematic: {
      title: 'IC 555 Astable Multivibrator',
      viewBox: '0 0 640 280',
      parts: [
        { kind: 'ic555', x: 340, y: 140 },
        { kind: 'resistor', x: 165, y: 80, rot: 90, label: 'R1 = 10 kΩ', dx: -48, dy: 4 },
        { kind: 'resistor', x: 165, y: 155, rot: 90, label: 'R2 = 10 kΩ', dx: -48, dy: 4 },
        { kind: 'capacitor', x: 165, y: 222, rot: 90, label: 'C = 0.1 µF', dx: -48, dy: 4 },
        { kind: 'capacitor', x: 460, y: 215, rot: 90, label: '0.01 µF', dx: 42, dy: 4 },
        { kind: 'terminal', x: 540, y: 140, label: 'Vout (Pin 3)', dy: -14 },
        { kind: 'gnd', x: 165, y: 262 },
        { kind: 'gnd', x: 460, y: 262 }
      ],
      wires: [
        { step: 0, points: '165,30 460,30' },
        { step: 0, points: '165,30 165,50' },
        { step: 0, points: '298,112 245,112 245,30' },
        { step: 0, points: '382,112 420,112 420,30' },
        { step: 1, points: '165,110 165,125' },
        { step: 1, points: '165,118 298,132' },
        { step: 2, points: '165,185 165,196' },
        { step: 2, points: '165,190 250,190 250,152 298,152' },
        { step: 2, points: '250,172 298,172' },
        { step: 3, points: '165,248 165,262' },
        { step: 3, points: '382,180 420,180 420,262 460,262' },
        { step: 3, points: '382,160 460,160 460,189' },
        { step: 3, points: '460,241 460,262' },
        { step: 4, points: '382,140 540,140' }
      ]
    },
    steps: [
      { from: '+Vcc rail (+5 V)', to: 'Pin 8 (Vcc), Pin 4 (Reset), R1 top', text: 'Connect Pin 8 and Pin 4 to +5 V, and place R1 (10 kΩ) from +5 V down to Pin 7.' },
      { from: 'Node (R1–R2)', to: 'Pin 7 (Discharge)', text: 'Connect the junction of R1 and R2 to Pin 7 (Discharge).' },
      { from: 'Node (R2–C)', to: 'Pin 6 (Threshold) & Pin 2 (Trigger)', text: 'Short Pin 6 and Pin 2 together and connect them to the junction of R2 and timing capacitor C (0.1 µF).' },
      { from: 'Pin 1, C bottom, Pin 5 cap', to: 'Ground rail', text: 'Connect Pin 1 and C bottom to GND. Place a 0.01 µF bypass capacitor from Pin 5 (Control Voltage) to GND.' },
      { from: 'Pin 2/6 & Pin 3', to: 'CRO CH1 & CH2', text: 'Probe Vc on CH1 (1 V/div) and Vout (Pin 3) on CH2 (2 V/div), DC coupling, Time/div = 0.5 ms/div.' }
    ],
    theory: 'In astable mode, Pin 2 and Pin 6 are tied across capacitor C. On power-up, C charges from 0 toward Vcc through (R1 + R2). When Vc hits 2Vcc/3, the upper comparator resets the internal flip-flop, turning output LOW and turning ON the Pin 7 discharge transistor so C discharges through R2 until Vc drops to Vcc/3. The lower comparator then sets the flip-flop HIGH, repeating indefinitely with duty cycle D = (R1 + R2)/(R1 + 2R2) > 50%.',
    formulas: 'T_high = 0.693·(R1 + R2)·C  |  T_low = 0.693·R2·C  |  T = 0.693·(R1 + 2R2)·C  |  f = 1.44 / ((R1 + 2R2)·C)  |  Duty = (R1 + R2) / (R1 + 2R2)',
    procedureSteps: [
      'Wire IC 555 with R1 = 10 kΩ, R2 = 10 kΩ, C = 0.1 µF, and +5 V DC supply.',
      'Set CRO CH1 (Vc) = 1 V/div, CH2 (Vout) = 2 V/div, Time/div = 0.5 ms/div, DC coupling.',
      'Verify that Vc swings cleanly between Vcc/3 (1.67 V) and 2Vcc/3 (3.33 V).',
      'Measure T_high, T_low, period T, frequency f, and duty cycle using cursors.'
    ],
    whatToVary: [
      'Resistors R1 (2.2 kΩ to 47 kΩ) and R2 (2.2 kΩ to 47 kΩ) — observe how making R2 >> R1 pushes duty cycle close to 50%.',
      'Timing capacitor C (0.01 µF, 0.047 µF, 0.1 µF, 0.47 µF).',
      'Supply Vcc (+5 V, +9 V, +12 V) — verify frequency stays nearly constant while capacitor thresholds scale as Vcc/3 and 2Vcc/3.'
    ],
    whatToObserve: [
      'CH1 shows an exponential sawtooth-like wave bounded tightly between Vcc/3 and 2Vcc/3.',
      'CH2 shows a rectangular pulse train (0.1 V to ~3.8 V at 5 V supply) with 66.7% duty cycle for R1 = R2.'
    ],
    obsColumns: ['R1 (kΩ)', 'R2 (kΩ)', 'C (µF)', 'Theo f (Hz)', 'Meas f (Hz)', 'Theo Duty (%)', 'Meas Duty (%)'],
    workedExample: 'Default: R1 = 10 kΩ, R2 = 10 kΩ, C = 0.1 µF, Vcc = 5 V.\nT_high = 0.693 × 20k × 0.1 µF = 1.386 ms;  T_low = 0.693 × 10k × 0.1 µF = 0.693 ms.\nT = 2.079 ms  →  f_theo = 480.9 Hz;  Duty_theo = 20k/30k = 66.7%.\nSimulated: f_meas = 479.1 Hz (−0.37%), Duty_meas = 66.63%, Vc swings 1.67 V to 3.33 V.',
    expectedResult: 'Free-running rectangular output at Pin 3 with frequency 1.44/((R1+2R2)C) and duty cycle (R1+R2)/(R1+2R2).',
    conclusion: 'The 555 astable frequency is independent of supply voltage because internal comparator thresholds track Vcc ratiometrically.',
    viva: [
      { q: 'Why is the standard 555 astable duty cycle always greater than 50%?', a: 'Because C charges through (R1 + R2) during T_high and discharges only through R2 during T_low, so T_high > T_low always.' },
      { q: 'How can you get a 50% (or < 50%) duty cycle from a 555 astable?', a: 'Place a diode in parallel with R2 (cathode toward Pin 6) so C charges through R1 only and discharges through R2 only; setting R1 = R2 gives ~50% duty.' },
      { q: 'Why does a 555 astable frequency stay almost constant if Vcc changes from 5 V to 12 V?', a: 'The internal three-5 kΩ divider sets thresholds at Vcc/3 and 2Vcc/3, so Vcc cancels out of the RC charging logarithm.' },
      { q: 'Why should R1 never be reduced to 0 Ω (or below ~1 kΩ)?', a: 'When Pin 7 discharge transistor turns ON, it shorts Pin 7 to GND; too small an R1 draws excessive current straight from Vcc and can burn the IC.' },
      { q: 'What is the purpose of the 0.01 µF capacitor on Pin 5?', a: 'It filters power-supply noise from the internal 2Vcc/3 reference node so comparator switching points stay stable.' }
    ],
    simDefaults: { R1: 10000, R2: 10000, C: 0.1e-6, vcc: 5 },
    croDefaults: { ch1VDiv: 1, ch2VDiv: 2, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: '555 Astable Timing & Supply',
        items: [
          { key: 'R1', label: 'Resistor R1', min: 1000, max: 47000, step: 1000, format: fmtR },
          { key: 'R2', label: 'Resistor R2', min: 2000, max: 47000, step: 1000, format: fmtR },
          { key: 'C', label: 'Capacitor C', type: 'select', numeric: true, options: [
            { value: 0.01e-6, label: '0.01 µF' },
            { value: 0.047e-6, label: '0.047 µF' },
            { value: 0.1e-6, label: '0.1 µF' },
            { value: 0.47e-6, label: '0.47 µF' }
          ]},
          { key: 'vcc', label: 'Supply Vcc', type: 'select', numeric: true, options: [
            { value: 5, label: '+5 V' }, { value: 9, label: '+9 V' }, { value: 12, label: '+12 V' }
          ]}
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.timer555Astable(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'Frequency f', theo: fmtF(th.freq), meas: fmtF(m.freq), ok: okRel(m.freq, th.freq, 2.5), note: 'Includes discharge BJT Rsat = 15 Ω' },
        { label: 'Duty cycle', theo: th.duty.toFixed(1) + '%', meas: m.duty ? m.duty.toFixed(1) + '%' : '—', ok: m.duty && Math.abs(m.duty - th.duty) <= 1.5 },
        { label: 'Vc swing (Vcc/3 to 2Vcc/3)', theo: th.vCapMin.toFixed(2) + ' – ' + th.vCapMax.toFixed(2) + ' V', meas: m.vCapMin.toFixed(2) + ' – ' + m.vCapMax.toFixed(2) + ' V', ok: true }
      ];
    },
    getObsRow: function (res, p) {
      return [(p.R1 / 1000).toFixed(0), (p.R2 / 1000).toFixed(0), (p.C * 1e6).toFixed(3), res.theoretical.freq.toFixed(1), res.measured.freq ? res.measured.freq.toFixed(1) : '—', res.theoretical.duty.toFixed(1), res.measured.duty ? res.measured.duty.toFixed(1) : '—'];
    }
  };

  /* --- EXPERIMENT 12: 8-LED SEQUENCER USING IC 555 + CD4017 --- */
  EXPS[12] = {
    id: 12,
    section: 'III. 555 timer',
    shortTitle: '8-LED sequencer using IC 555 and CD4017',
    aim: 'Construct LED sequencer using IC 555 and observe output waveform on CRO. Observe the sequence of running LEDs (use 8 LEDs).',
    ledSequencer: true,
    apparatus: [
      { item: 'Timer IC', spec: 'IC 555 (NE555)', qty: 1 },
      { item: 'Decade counter IC', spec: 'CD4017 (16-pin DIP)', qty: 1 },
      { item: 'LEDs & current-limiting resistor(s)', spec: '8 × 5 mm Red LEDs, 330 Ω', qty: 8 },
      { item: '555 timing parts', spec: 'R1 = 10 kΩ, R2 = 47 kΩ (or 100 kΩ pot), C = 4.7 µF', qty: 3 },
      { item: 'DC supply (+5 V to +9 V) & Dual-trace CRO', spec: 'Standard', qty: 1 }
    ],
    components: [
      { type: 'ic555', name: 'IC 555 Timer', role: 'Generates low-frequency clock pulses (~3 Hz) at Pin 3 to step the counter.' },
      { type: 'cd4017', name: 'CD4017 Decade Counter', role: 'Advances one active-HIGH decoded output per rising clock edge; Q8 (Pin 9) wired to Reset (Pin 15) creates an 8-LED loop.' },
      { type: 'led', name: '8 × LEDs (Q0 to Q7)', role: 'Connected to CD4017 pins 3, 2, 4, 7, 10, 1, 5, 6 through a 330 Ω current-limiting resistor to GND.' },
      { type: 'resistor', value: 47000, name: 'Clock Resistor R2 = 47 kΩ', role: 'Adjusts running speed of the LED chaser.' },
      { type: 'capacitor', polarized: true, name: 'Electrolytic Capacitor C = 4.7 µF', role: 'Sets visible human-eye stepping speed (~2–3 LEDs/sec).' },
      { type: 'cro', name: 'Dual-Trace CRO', role: 'Displays 555 clock (CH1) alongside decoded output Q0 or Q1 (CH2) showing divide-by-8 timing.' }
    ],
    schematic: {
      title: '555 Clock + CD4017 8-LED Sequencer (Q8 → Reset)',
      viewBox: '0 0 640 270',
      parts: [
        { kind: 'ic555', x: 150, y: 135 },
        { kind: 'cd4017', x: 375, y: 135 },
        { kind: 'led', x: 525, y: 80, label: 'LED1–LED8 (Q0–Q7)', dy: -16 },
        { kind: 'resistor', x: 525, y: 165, rot: 90, label: '330 Ω', dx: 34, dy: 4 },
        { kind: 'gnd', x: 525, y: 230 },
        { kind: 'gnd', x: 280, y: 230 }
      ],
      wires: [
        { step: 0, points: '192,135 280,135 280,99 331,99' },
        { step: 1, points: '331,123 280,123 280,230' },
        { step: 1, points: '331,173 280,173' },
        { step: 2, points: '419,147 450,147 450,215 305,215 305,147 331,147' },
        { step: 3, points: '419,123 470,123 470,80 503,80' },
        { step: 3, points: '547,80 565,80 565,120 525,120 525,135' },
        { step: 3, points: '525,195 525,230' }
      ]
    },
    steps: [
      { from: 'IC 555 Pin 3 (Output)', to: 'CD4017 Pin 14 (Clock)', text: 'Build the 555 astable (R1=10 kΩ, R2=47 kΩ, C=4.7 µF, +5 V) and wire Pin 3 to CD4017 Pin 14.' },
      { from: 'CD4017 Pin 16, Pin 8, Pin 13', to: '+5 V & GND', text: 'Connect Pin 16 (Vdd) to +5 V, Pin 8 (Vss) to GND, and Pin 13 (Clock Enable) to GND to enable counting.' },
      { from: 'CD4017 Pin 9 (Q8)', to: 'CD4017 Pin 15 (Reset)', text: 'Wire Q8 (Pin 9) directly to Reset (Pin 15) so the counter resets immediately after LED 8 (Q7), cycling cleanly over 8 LEDs.' },
      { from: 'Q0..Q7 (Pins 3, 2, 4, 7, 10, 1, 5, 6)', to: '8 LEDs → 330 Ω → GND', text: 'Connect the anodes of LED 1–LED 8 to Q0–Q7 in exact datasheet pin order, and tie their cathodes through a shared 330 Ω resistor to GND (only 1 LED is ON at a time).' }
    ],
    theory: 'The 555 astable supplies a regular clock pulse train to CD4017 Pin 14. CD4017 is a 5-stage Johnson counter with 10 decoded one-hot outputs (Q0–Q9). On each rising clock edge, the active HIGH output shifts to the next pin. Tying Q8 (Pin 9) to asynchronous Reset (Pin 15) truncates the sequence to 8 states (Q0 → Q7 → Q0), so each LED lights once every 8 clock periods (f_LED = f_clk / 8).',
    formulas: 'f_clk = 1.44 / ((R1 + 2·R2)·C)  |  LED step rate = f_clk  |  Each LED repeat frequency: f_Q0 = f_clk / 8',
    procedureSteps: [
      'Wire the 555 astable with R1 = 10 kΩ, R2 = 47 kΩ, C = 4.7 µF at +5 V (f_clk ≈ 2.95 Hz).',
      'Wire CD4017 power (Pin 16 = +5 V, Pin 8 = GND), Pin 13 = GND, and Pin 9 (Q8) → Pin 15 (Reset).',
      'Connect 8 LEDs to Q0–Q7 (Pins 3, 2, 4, 7, 10, 1, 5, 6) with a 330 Ω cathode resistor to GND.',
      'Observe the running LED sequence (LED 1 through LED 8 repeating smoothly).',
      'Connect CRO CH1 to 555 Pin 3 (Clock) and CH2 to CD4017 Pin 3 (Q0), Time/div = 500 ms/div, and verify Q0 pulses HIGH for 1 clock period out of every 8.'
    ],
    whatToVary: [
      '555 resistor R2 (10 kΩ to 100 kΩ) to speed up or slow down the LED chaser.',
      'Timing capacitor C (1 µF, 4.7 µF, 10 µF).',
      'CRO CH2 probe between Q0 (Pin 3) and Q1 (Pin 2) to verify 1-clock phase shift.'
    ],
    whatToObserve: [
      'LEDs light one at a time in strict order Q0 → Q1 → Q2 → Q3 → Q4 → Q5 → Q6 → Q7 → Q0.',
      'CRO shows 555 clock on CH1 and a 12.5% duty-cycle pulse on Q0 (CH2) at exactly f_clk / 8.'
    ],
    obsColumns: ['R2 (kΩ)', 'C (µF)', 'Theo f_clk (Hz)', 'Meas f_clk (Hz)', 'Meas f_Q0 (Hz)', 'Sequence count'],
    workedExample: 'Default: R1 = 10 kΩ, R2 = 47 kΩ, C = 4.7 µF, Vcc = 5 V.\nf_clk = 1.44 / ((10k + 94k) × 4.7 µF) = 2.95 Hz (step time ≈ 0.34 s/LED).\nf_Q0 = 2.95 / 8 = 0.369 Hz (full 8-LED sweep every 2.71 s).\nSimulated: f_clk = 2.915 Hz, f_Q0 = 0.364 Hz, exact 8-LED sequence.',
    expectedResult: 'Eight LEDs sequence smoothly in order at the 555 clock rate, with each output pulsing at f_clk / 8.',
    conclusion: 'Combining a 555 astable clock with a CD4017 Johnson counter (Q8→Reset) produces an adjustable-speed 8-channel LED sequencer.',
    viva: [
      { q: 'Why do we connect Q8 (Pin 9) to Reset (Pin 15) on CD4017 for 8 LEDs?', a: 'CD4017 normally counts 0 to 9 (10 states). Connecting Q8 to active-HIGH Reset forces an immediate reset on count 8, restricting active outputs to Q0–Q7.' },
      { q: 'What happens if CD4017 Pin 13 (Clock Enable) is left floating or tied HIGH?', a: 'Pin 13 is active-LOW; if HIGH, the counter freezes and ignores clock pulses. Leaving CMOS inputs floating causes erratic noise triggering.' },
      { q: 'Why can all 8 LEDs share a single 330 Ω current-limiting resistor?', a: 'CD4017 outputs are one-hot decoded, meaning only one LED is ON at any instant, so current never splits unevenly between LEDs.' },
      { q: 'On which clock edge does CD4017 advance?', a: 'On the positive (rising) edge of the clock at Pin 14.' },
      { q: 'What is the duty cycle of each individual LED output Q0..Q7?', a: '1/8 = 12.5% (HIGH for 1 clock cycle, LOW for 7 clock cycles).' }
    ],
    simDefaults: { R1: 10000, R2: 47000, C: 4.7e-6, vcc: 5, cycles: 18 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 2, tDiv: 500e-3 },
    controlGroups: [
      {
        title: '555 Clock Speed & Supply',
        items: [
          { key: 'R2', label: 'Speed resistor R2', min: 10000, max: 100000, step: 5000, format: fmtR },
          { key: 'C', label: 'Clock capacitor C', type: 'select', numeric: true, options: [
            { value: 1e-6, label: '1 µF (fast)' },
            { value: 4.7e-6, label: '4.7 µF (medium)' },
            { value: 10e-6, label: '10 µF (slow)' }
          ]},
          { key: 'vcc', label: 'Supply Vcc / Vdd', type: 'select', numeric: true, options: [
            { value: 5, label: '+5 V' }, { value: 9, label: '+9 V' }
          ]}
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.ledSequencer(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: '555 Clock frequency', theo: fmtF(th.clockFreq), meas: fmtF(m.clockFreq), ok: okRel(m.clockFreq, th.clockFreq, 3) },
        { label: 'Q0 repeat frequency (f/8)', theo: fmtF(th.q0Freq), meas: m.q0Freq ? fmtF(m.q0Freq) : '—', ok: m.q0Freq && okRel(m.q0Freq, th.q0Freq, 3.5), note: 'Q8→Reset gives mod-8 count' }
      ];
    },
    getObsRow: function (res, p) {
      return [(p.R2 / 1000).toFixed(0), (p.C * 1e6).toFixed(1), res.theoretical.clockFreq.toFixed(2), res.measured.clockFreq ? res.measured.clockFreq.toFixed(2) : '—', res.measured.q0Freq ? res.measured.q0Freq.toFixed(3) : '—', '8 LEDs'];
    }
  };

  /* --- EXPERIMENT 13: PSPICE DOUBLE-SIDED CLIPPER --- */
  EXPS[13] = {
    id: 13,
    section: 'IV. PSpice or equivalent software simulation',
    shortTitle: 'PSpice simulation: double-sided diode clipper',
    isPSpice: true,
    aim: 'Simulate double-sided clipper using diodes.',
    apparatus: [
      { item: 'PC with PSpice / OrCAD Capture (or LTspice/Multisim)', spec: 'Student / Lab edition', qty: 1 },
      { item: 'PSpice Parts', spec: 'VSIN, R (1 kΩ), 2 × D1N4148, 2 × VDC (2 V), 0 (GND)', qty: 1 }
    ],
    components: [
      { type: 'diode', name: 'D1 & D2 (PSpice: D1N4148)', role: 'Two antiparallel biased diode branches clip both positive and negative peaks symmetrically.' },
      { type: 'resistor', value: 1000, name: 'R1 = 1 kΩ (PSpice: R)', role: 'Drops excess voltage when either D1 or D2 conducts.' },
      { type: 'funcgen', name: 'Source VSIN', role: 'PSpice sinusoidal voltage source: VOFF=0, VAMPL=6 V, FREQ=1 kHz.' },
      { type: 'dcsupply', name: 'Bias Sources V1, V2 (VDC)', role: 'Set positive (+2 V) and negative (−2 V) clipping references.' }
    ],
    schematic: {
      title: 'PSpice Double-Sided Biased Clipper (D1N4148)',
      viewBox: '0 0 620 260',
      parts: [
        { kind: 'source', x: 70, y: 130, label: 'VSIN (6Vpk)', dy: -26 },
        { kind: 'resistor', x: 195, y: 70, label: 'R1 = 1k', dy: -16 },
        { kind: 'diode', x: 320, y: 115, rot: 90, label: 'D1 (1N4148)', dx: -52, dy: 4 },
        { kind: 'vdc', x: 320, y: 185, label: 'V1=2V', dx: -38, dy: 4 },
        { kind: 'diode', x: 430, y: 115, rot: -90, label: 'D2 (1N4148)', dx: 52, dy: 4 },
        { kind: 'vdc', x: 430, y: 185, rot: 180, label: 'V2=2V', dx: 38, dy: 4 },
        { kind: 'terminal', x: 540, y: 70, label: 'V(out) Probe', dy: -14 },
        { kind: 'gnd', x: 260, y: 230 }
      ],
      wires: [
        { step: 0, points: '70,114 70,70 165,70' },
        { step: 1, points: '225,70 320,70 320,89' },
        { step: 1, points: '320,141 320,169' },
        { step: 2, points: '320,70 430,70 430,89' },
        { step: 2, points: '430,141 430,169' },
        { step: 3, points: '70,146 70,220 430,220 430,201' },
        { step: 3, points: '320,201 320,220' },
        { step: 4, points: '430,70 540,70' }
      ]
    },
    steps: [
      { from: 'Place Part: VSIN & R', to: 'Schematic canvas', text: 'Create a new Analog/Mixed A/D project. Place VSIN (VOFF=0, VAMPL=6V, FREQ=1k) and R (1k).' },
      { from: 'Node Vout', to: 'D1 (D1N4148) → V1 (VDC = 2V) → 0', text: 'Place positive-clipping branch: D1 anode to Vout, cathode to +V1 (2 V), −V1 to ground symbol 0.' },
      { from: 'Node Vout', to: 'D2 (D1N4148) → V2 (VDC = 2V) → 0', text: 'Place negative-clipping branch: D2 cathode to Vout, anode to −V2 (2 V), +V2 to ground 0.' },
      { from: 'Ground symbol 0', to: 'All return nodes', text: 'Place the PSpice "0" (CAPSYM/SOURCE) ground symbol on the bottom rail (required by SPICE).' },
      { from: 'PSpice → New Simulation Profile', to: 'Time Domain (Transient)', text: 'Set Run to time = 3ms, Maximum step size = 5us, place Voltage Probes on Vin and Vout, and click Run.' }
    ],
    theory: 'A double-sided clipper (slicer) limits both positive and negative excursions of a signal. During the positive half-cycle, D1 conducts once Vin > Vref+ + Vf, clipping Vout at +(Vref+ + 0.7 V). During the negative half-cycle, D2 conducts once Vin < −(Vref− + Vf), clipping Vout at −(Vref− + 0.7 V). Between the two limits, both diodes are OFF and Vout = Vin.',
    formulas: 'Vout,max ≈ +(Vref+ + 0.7 V)  |  Vout,min ≈ −(Vref− + 0.7 V)  |  For Vref+ = Vref− = 2 V: Vout clipped to ±2.7 V',
    procedureSteps: [
      'Open OrCAD Capture / PSpice, start an Analog project, and place VSIN, R, 2×D1N4148, 2×VDC, and ground 0.',
      'Set VSIN: VOFF = 0, VAMPL = 6 V, FREQ = 1 kHz; R = 1 kΩ; Vref+ = 2 V, Vref− = 2 V.',
      'Configure Simulation Profile: Analysis Type = Time Domain (Transient), Run to time = 3 ms, Max step size = 5 µs.',
      'Place Voltage/Level Markers on Vin and Vout, run simulation, and use Probe cursors to measure Vout,max and Vout,min.'
    ],
    whatToVary: [
      'Positive bias Vref+ (0 V to 5 V) and negative bias Vref− (0 V to 5 V) for symmetrical or asymmetrical clipping.',
      'Input amplitude VAMPL (2 V to 10 V).'
    ],
    whatToObserve: [
      'Both positive and negative peaks of the 6 Vpk sine wave are sliced cleanly at +2.73 V and −2.73 V, producing a quasi-trapezoidal/square waveform.'
    ],
    obsColumns: ['VAMPL (V)', 'Vref+ (V)', 'Vref− (V)', 'Theo Vmax (V)', 'Meas Vmax (V)', 'Meas Vmin (V)'],
    workedExample: 'Default: VSIN = 6 Vpk (1 kHz), R = 1 kΩ, Vref+ = 2.0 V, Vref− = 2.0 V.\nTheoretical: Vout,max ≈ +2.70 V, Vout,min ≈ −2.70 V.\nSimulated: Vout,max = +2.728 V, Vout,min = −2.728 V (+28 mV above 2.70 V from diode Ron at 3.3 mA).',
    expectedResult: 'Probe plot shows both peaks flattened symmetrically at ±(Vref + 0.7 V).',
    conclusion: 'PSpice transient simulation accurately models both diode threshold drops and asymmetrical bias levels.',
    viva: [
      { q: 'Why must a SPICE schematic always contain a ground node named "0"?', a: 'The SPICE nodal solver requires a reference node 0 to build a non-singular conductance matrix; without it, simulation fails with floating-node errors.' },
      { q: 'Why do we specify a Maximum Step Size in PSpice Transient Analysis?', a: 'To prevent the simulator from taking overly coarse time steps that make sine waves look jagged or miss fast switching corners.' },
      { q: 'How do you create an asymmetrical double-sided clipper?', a: 'Set Vref+ and Vref− to different DC voltages (e.g., Vref+ = 3 V and Vref− = 1 V).' },
      { q: 'What happens in a double-sided clipper if VAMPL < Vref + 0.7 V?', a: 'Neither diode ever forward-biases, so Vout simply equals Vin with no clipping.' },
      { q: 'Where are double-sided clippers used in real electronics?', a: 'In input over-voltage protection (ESD clamping), FM amplitude limiters, and converting sine waves into approximate square waves.' }
    ],
    simDefaults: { mode: 'double_sided', freq: 1000, amp: 6, wave: 'sine', R: 1000, vrefPos: 2.0, vrefNeg: 2.0 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 2, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'PSpice Transient & Component Parameters',
        items: [
          { key: 'amp', label: 'VSIN VAMPL', min: 1, max: 10, step: 0.5, unit: 'V' },
          { key: 'vrefPos', label: 'V1 (Vref+)', min: 0, max: 5, step: 0.5, unit: 'V' },
          { key: 'vrefNeg', label: 'V2 (Vref−)', min: 0, max: 5, step: 0.5, unit: 'V' },
          { key: 'R', label: 'Resistor R1', min: 470, max: 4700, step: 200, format: fmtR }
        ]
      }
    ],
    runSim: function (p, SE) { return SE.Simulators.clipper(p); },
    compare: function (res) {
      var m = res.measured, th = res.theoretical;
      return [
        { label: 'V(out) max', theo: '+' + th.vOutMax.toFixed(2) + ' V', meas: '+' + m.vOutMax.toFixed(3) + ' V', ok: Math.abs(m.vOutMax - th.vOutMax) <= 0.12 },
        { label: 'V(out) min', theo: th.vOutMin.toFixed(2) + ' V', meas: m.vOutMin.toFixed(3) + ' V', ok: Math.abs(m.vOutMin - th.vOutMin) <= 0.12 }
      ];
    },
    getObsRow: function (res, p) {
      return [p.amp.toFixed(1), p.vrefPos.toFixed(1), p.vrefNeg.toFixed(1), res.theoretical.vOutMax.toFixed(2), res.measured.vOutMax.toFixed(2), res.measured.vOutMin.toFixed(2)];
    }
  };

  /* --- EXPERIMENT 14: PSPICE SUMMER, DIFFERENTIATOR, INTEGRATOR & SCALE CHANGER --- */
  EXPS[14] = {
    id: 14,
    section: 'IV. PSpice or equivalent software simulation',
    shortTitle: 'PSpice simulation: summer, differentiator, integrator & scale changer',
    isPSpice: true,
    notice: 'Part (d) "scale changer" is implemented as an inverting (or non-inverting) uA741 amplifier that multiplies an input signal by a chosen scale factor k = −Rf/R1 (default Rf = 47 kΩ, R1 = 10 kΩ → k = −4.7). Confirm with your lab manual if a specific scale factor is prescribed.',
    aim: 'Simulate (a) summer, (b) differentiator, (c) integrator and (d) scale changer using op-amp.',
    apparatus: [
      { item: 'PC with PSpice / OrCAD Capture', spec: 'Analog simulation', qty: 1 },
      { item: 'PSpice Parts', spec: 'uA741, R, C, VDC (±12 V), VSIN, VPULSE, 0 (GND)', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'uA741 (EVAL library)', role: 'Macromodel of IC 741 including GBW, slew rate, and supply rail limits.' },
      { type: 'resistor', value: 47000, name: 'Scaling & Feedback Resistors (R)', role: 'Set exact gain/scale factor −Rf/R1 (e.g., 47 kΩ / 10 kΩ = −4.7) or RC constants.' },
      { type: 'capacitor', polarized: false, name: 'Capacitor (C)', role: '10 nF for differentiator/integrator; 1 nF Cf for practical differentiator stability.' },
      { type: 'dcsupply', name: 'Rail Sources V+ / V− (VDC)', role: 'Two 12 V VDC sources powering uA741 Pin 7 (+12 V) and Pin 4 (−12 V).' }
    ],
    schematic: {
      title: 'PSpice uA741 Scale Changer (switch parts for a/b/c)',
      viewBox: '0 0 620 260',
      parts: [
        { kind: 'source', x: 70, y: 120, label: 'VSIN (1Vpk)', dy: -24 },
        { kind: 'resistor', x: 185, y: 120, label: 'R1 = 10k', dy: -16 },
        { kind: 'resistor', x: 340, y: 50, label: 'Rf = 47k', dy: -14 },
        { kind: 'opamp', x: 340, y: 136 },
        { kind: 'terminal', x: 520, y: 136, label: 'V(out) Probe', dy: -14 },
        { kind: 'gnd', x: 255, y: 195 },
        { kind: 'gnd', x: 70, y: 195 }
      ],
      wires: [
        { step: 0, points: '70,136 70,195' },
        { step: 0, points: '306,152 255,152 255,195' },
        { step: 1, points: '70,104 70,120 155,120' },
        { step: 1, points: '215,120 306,120' },
        { step: 2, points: '255,120 255,50 310,50' },
        { step: 2, points: '370,50 430,50 430,136 376,136' },
        { step: 3, points: '430,136 520,136' }
      ]
    },
    steps: [
      { from: 'Place uA741 + two VDC (12V)', to: 'Pins 7 (+12V), 4 (−12V), 3 (0)', text: 'Place uA741 from EVAL library, wire ±12 V supplies to Pins 7 and 4, and connect Pin 3 to ground 0.' },
      { from: 'Input source (VSIN / VPULSE / VDC)', to: 'Input branch → Pin 2', text: 'For (a) Summer: two VDC/VSIN via R1, R2; (b) Diff: VPULSE triangle via Rs=1k + C=10n; (c) Integ: VPULSE square via R=10k; (d) Scale changer: VSIN via R1=10k.' },
      { from: 'Pin 2', to: 'Feedback network → Pin 6', text: 'Wire Rf (10k for summer/diff, 47k for scale changer, or 10nF ‖ 100k for integrator) between Pin 2 and Pin 6.' },
      { from: 'Simulation Profile', to: 'Transient (Run 3–5 ms, Max step 5 µs)', text: 'Add Voltage Probes on input and Pin 6, run Transient Analysis, and verify output against formulas in Probe.' }
    ],
    theory: 'A scale changer is an op-amp amplifier whose feedback ratio Rf/R1 scales an input signal by a precise constant k = −Rf/R1 (inverting) or k = 1 + Rf/R1 (non-inverting). Together with the summer, practical differentiator, and practical integrator, these four circuits form the building blocks of analog computing.',
    formulas: '(a) Summer: Vo = −(Rf/R1·V1 + Rf/R2·V2)  |  (b) Diff: Vo = −Rf·C·dVin/dt  |  (c) Integ: Vo = −(1/RC)∫Vin dt  |  (d) Scale changer: Vo = −(Rf/R1)·Vin',
    procedureSteps: [
      'Build each of the 4 circuits in PSpice Capture using uA741 powered by ±12 V VDC sources.',
      'For (d) Scale changer: set VSIN = 1 Vpk, 1 kHz, R1 = 10 kΩ, Rf = 47 kΩ (k = −4.7).',
      'Set Transient Profile: Run to time = 4 ms, Maximum step size = 5 µs.',
      'Place Voltage Markers at Vin and Vout, run PSpice, and measure Vout/Vin in Probe.'
    ],
    whatToVary: [
      'Sub-circuit selector: (a) Summer, (b) Differentiator, (c) Integrator, (d) Scale changer.',
      'Scale changer feedback resistor Rf (10 kΩ to 100 kΩ) to vary scale factor k = −Rf/R1.',
      'Input amplitude and frequency.'
    ],
    whatToObserve: [
      'Scale changer outputs an inverted sine wave scaled by −Rf/R1 (−4.7 Vpk for 1 Vpk input) until reaching ±10.5 V saturation.',
      'Summer, differentiator, and integrator produce exact analog-computing waveforms matching Experiment 4.'
    ],
    obsColumns: ['Part (a/b/c/d)', 'Parameters', 'Theoretical Vout', 'Probe Vout', 'Status'],
    workedExample: 'Part (d) Scale Changer default: Vin = 1.0 Vpk (1 kHz), R1 = 10 kΩ, Rf = 47 kΩ.\nTheoretical scale factor k = −47k / 10k = −4.70  →  Vout = 4.70 Vpk (9.40 Vp-p), 180° inverted.\nSimulated: k = −4.700 (exact match within 0.01%).',
    expectedResult: 'All four uA741 analog-computing circuits match their closed-form transfer equations in PSpice Transient Probe.',
    conclusion: 'PSpice uA741 macromodel simulation reproduces both ideal linear scaling and real-world rail clipping and integrator drift.',
    viva: [
      { q: 'What is a scale changer in analog electronics?', a: 'An inverting (or non-inverting) amplifier whose resistor ratio multiplies an input voltage by a constant factor k.' },
      { q: 'How do you generate a triangular wave in PSpice using VPULSE?', a: 'Set TR (rise time) = T/2, TF (fall time) = T/2, PW (pulse width) = 1 ns, and PER = T.' },
      { q: 'How do you generate a square wave in PSpice using VPULSE?', a: 'Set V1 = −Vp, V2 = +Vp, TR = TF = 100 ns, PW = T/2, and PER = T.' },
      { q: 'What happens in PSpice if you forget the DC power supplies on uA741 Pins 7 and 4?', a: 'The op-amp output stays at 0 V (or fails to converge) because the macromodel requires active ±Vcc rails.' },
      { q: 'Why is the scale changer output limited to about ±10.5 V when ±12 V rails are used?', a: 'Because the uA741 macromodel models the real output stage saturation ~1.5 V inside each supply rail.' }
    ],
    simDefaults: { part: 'scale', R1: 10000, Rf: 47000, amp: 1.0, freq: 1000, v1: 1.0, v2: 2.0, useRf: true, vcc: 12 },
    croDefaults: { ch1VDiv: 1, ch2VDiv: 2, tDiv: 0.5e-3 },
    controlGroups: [
      {
        title: 'PSpice Exp 14 Circuit Selector',
        items: [
          { key: 'part', label: 'Sub-circuit', type: 'select', options: [
            { value: 'scale', label: '(d) Scale changer (−Rf/R1)' },
            { value: 'summer', label: '(a) Summing amplifier' },
            { value: 'diff', label: '(b) Practical differentiator' },
            { value: 'integ', label: '(c) Practical integrator' }
          ]},
          { key: 'Rf', label: 'Scale changer Rf (R1=10k)', min: 10000, max: 100000, step: 5000, format: fmtR },
          { key: 'amp', label: 'Input amplitude', min: 0.5, max: 3.0, step: 0.5, unit: 'V' },
          { key: 'freq', label: 'Frequency', min: 500, max: 5000, step: 500, format: fmtF }
        ]
      }
    ],
    runSim: function (p, SE) {
      if (p.part === 'scale') return SE.Simulators.opampAmp({ mode: 'inverting', freq: p.freq, amp: p.amp, R1: p.R1, Rf: p.Rf, vcc: p.vcc });
      if (p.part === 'summer') return SE.Simulators.opampSummer({ v1: p.v1, v2: p.v2, isDC: true, R1: 10000, R2: 10000, Rf: 10000, vcc: p.vcc });
      if (p.part === 'diff') return SE.Simulators.opampDifferentiator({ freq: p.freq, amp: p.amp, wave: 'triangle', Rs: 1000, C: 10e-9, Rf: 10000, Cf: 1e-9, vcc: p.vcc });
      return SE.Simulators.opampIntegrator({ freq: p.freq, amp: p.amp, wave: 'square', R: 10000, C: 10e-9, Rf: 100000, useRf: true, vcc: p.vcc });
    },
    compare: function (res, p) {
      var m = res.measured, th = res.theoretical;
      if (p.part === 'scale') {
        return [
          { label: 'Scale factor k = −Rf/R1', theo: th.gain.toFixed(2), meas: m.gain.toFixed(3), ok: okRel(m.gain, th.gain, 2.5) },
          { label: 'V(out) p-p', theo: th.vOutPP.toFixed(2) + ' V', meas: m.vOutPP.toFixed(2) + ' V', ok: okRel(m.vOutPP, th.vOutPP, 3) }
        ];
      }
      if (p.part === 'summer') return [{ label: 'V(out) DC', theo: th.vOutVal.toFixed(2) + ' V', meas: m.vOutVal.toFixed(3) + ' V', ok: Math.abs(m.vOutVal - th.vOutVal) <= 0.1 }];
      if (p.part === 'diff') return [{ label: 'V(out) peak', theo: th.vOutPeak.toFixed(3) + ' V', meas: m.vOutPeak.toFixed(3) + ' V', ok: okRel(m.vOutPeak, th.vOutPeak, 8) }];
      return [{ label: 'V(out) p-p', theo: th.vOutPP.toFixed(2) + ' V', meas: m.vOutPP.toFixed(2) + ' V', ok: okRel(m.vOutPP, th.vOutPP, 8) }];
    },
    getObsRow: function (res, p) {
      if (p.part === 'scale') return ['(d) Scale', 'Rf=' + fmtR(p.Rf), res.theoretical.gain.toFixed(2) + 'x', res.measured.gain.toFixed(2) + 'x', 'OK'];
      if (p.part === 'summer') return ['(a) Summer', '1V + 2V', '-3.00 V', res.measured.vOutVal.toFixed(2) + ' V', 'OK'];
      if (p.part === 'diff') return ['(b) Diff', p.freq + ' Hz', res.theoretical.vOutPeak.toFixed(3) + ' Vpk', res.measured.vOutPeak.toFixed(3) + ' Vpk', 'OK'];
      return ['(c) Integ', p.freq + ' Hz', res.theoretical.vOutPP.toFixed(2) + ' Vpp', res.measured.vOutPP.toFixed(2) + ' Vpp', 'OK'];
    }
  };

  /* --- EXPERIMENT 15: PSPICE OP-AMP MONOSTABLE MULTIVIBRATOR --- */
  EXPS[15] = {
    id: 15,
    section: 'IV. PSpice or equivalent software simulation',
    shortTitle: 'PSpice simulation: op-amp monostable multivibrator',
    isPSpice: true,
    aim: 'Simulate monostable multivibrator using op-amp.',
    apparatus: [
      { item: 'PC with PSpice / OrCAD Capture', spec: 'Transient analysis', qty: 1 },
      { item: 'PSpice Parts', spec: 'uA741, R (10k ×3), C (0.1u), D1N4148, VPULSE (trigger), 2×VDC (12V), 0', qty: 1 }
    ],
    components: [
      { type: 'ic741', name: 'uA741 Op-Amp', role: 'Monostable comparator switching from +Vsat to −Vsat on negative VPULSE trigger.' },
      { type: 'diode', name: 'D1N4148 Clamping Diode', role: 'Clamps timing capacitor voltage at +0.7 V during resting state.' },
      { type: 'resistor', value: 10000, name: 'R, R1, R2 (10 kΩ)', role: 'Set RC time constant (1 ms) and β = 0.5.' },
      { type: 'capacitor', polarized: false, name: 'C = 0.1 µF', role: 'Timing capacitor discharging from +Vf to −β·Vsat.' }
    ],
    schematic: EXPS[5].schematic,
    steps: [
      { from: 'Place uA741 + ±12 V VDC', to: 'Capture schematic', text: 'Place uA741 and connect Pin 7 to +12 V and Pin 4 to −12 V.' },
      { from: 'Pin 6 → R (10k) → Pin 2', to: 'C (0.1u) ‖ D1N4148 → 0', text: 'Wire timing resistor R, capacitor C, and clamping diode D1N4148 (anode at Pin 2, cathode at 0).' },
      { from: 'Pin 6 → R1 (10k) → Pin 3 → R2 (10k) → 0', to: 'Feedback divider + VPULSE', text: 'Wire R1 and R2 and couple a negative VPULSE trigger (V1=0, V2=−10V, TD=0.5ms, PW=50us) to Pin 3.' },
      { from: 'Simulation Profile', to: 'Transient: Run 4ms, Max step 2us', text: 'Enable Skip initial bias point (or set IC=0.7V on C if needed), place probes on Vc and Vout, and run Probe.' }
    ],
    theory: 'Identical governing equations to Experiment 5, verified in PSpice Transient Analysis. PSpice uses a real Shockley diode model (D1N4148, Vf ≈ 0.7 V) and real uA741 macromodel, so Probe directly reveals the ~9% pulse-width increase over the diode-neglected formula T = RC·ln(1/(1−β)).',
    formulas: 'T_ideal = R·C·ln(1 / (1 − β))  |  T_with_diode = R·C·ln((1 + Vf/Vsat) / (1 − β))',
    procedureSteps: [
      'Capture the uA741 monostable schematic with R = 10 kΩ, C = 0.1 µF, R1 = R2 = 10 kΩ, D1N4148, and ±12 V rails.',
      'Set Transient Profile: Run to time = 4 ms, Maximum step size = 2 µs.',
      'Place Voltage Probes on Pin 2 (Vc) and Pin 6 (Vout) and run simulation.',
      'Use Probe Cursors (Toggle Cursor button) to measure pulse width T between 0 V crossings of V(out).'
    ],
    whatToVary: [
      'Timing resistor R (5 kΩ to 33 kΩ).',
      'Timing capacitor C (0.047 µF, 0.1 µF, 0.22 µF).',
      'Feedback resistor R2 (5 kΩ to 22 kΩ).'
    ],
    whatToObserve: [
      'V(out) drops cleanly from +10.5 V to −10.5 V at the trigger instant and returns to +10.5 V after ~0.786 ms.',
      'V(c) ramps downward from +0.7 V to −5.25 V during the pulse.'
    ],
    obsColumns: ['R (kΩ)', 'C (µF)', 'T_ideal (ms)', 'T_diode (ms)', 'Probe T (ms)'],
    workedExample: 'Default: R = 10 kΩ, C = 0.1 µF, R1 = R2 = 10 kΩ (β = 0.5), ±12 V.\nT_ideal = 0.693 ms;  T_diode = 0.757 ms;  Probe measured T = 0.786 ms (diode clamp + uA741 slew rate).',
    expectedResult: 'Probe displays a crisp negative output pulse matching the diode-corrected formula within 4%.',
    conclusion: 'PSpice transient analysis highlights practical diode clamping and op-amp slew-rate effects.',
    viva: EXPS[5].viva,
    simDefaults: { R: 10000, C: 0.1e-6, R1: 10000, R2: 10000, vcc: 12 },
    croDefaults: { ch1VDiv: 2, ch2VDiv: 5, tDiv: 0.5e-3 },
    controlGroups: EXPS[5].controlGroups,
    runSim: function (p, SE) { return SE.Simulators.opampMonostable(p); },
    compare: EXPS[5].compare,
    getObsRow: function (res, p) {
      return [(p.R / 1000).toFixed(0), (p.C * 1e6).toFixed(3), (res.theoretical.pulseWidthIdeal * 1e3).toFixed(3), (res.theoretical.pulseWidthDiode * 1e3).toFixed(3), (res.measured.pulseWidth * 1e3).toFixed(3)];
    }
  };

  /* --- EXPERIMENT 16: PSPICE 555 ASTABLE MULTIVIBRATOR --- */
  EXPS[16] = {
    id: 16,
    section: 'IV. PSpice or equivalent software simulation',
    shortTitle: 'PSpice simulation: 555 IC astable multivibrator',
    isPSpice: true,
    aim: 'Simulate astable multivibrator using 555 IC.',
    apparatus: [
      { item: 'PC with PSpice / OrCAD Capture', spec: 'Transient analysis', qty: 1 },
      { item: 'PSpice Parts', spec: '555D (or 555B in ANL_MISC), R1 (10k), R2 (10k), C1 (0.1u), C2 (0.01u), VDC (5V), 0', qty: 1 }
    ],
    components: [
      { type: 'ic555', name: '555D (ANL_MISC library)', role: 'SPICE behavioural/transistor model of the 555 timer IC.' },
      { type: 'resistor', value: 10000, name: 'R1 & R2 (10 kΩ)', role: 'Control T_high, T_low, frequency, and duty cycle.' },
      { type: 'capacitor', polarized: false, name: 'C1 = 0.1 µF & C2 = 0.01 µF', role: 'C1 sets oscillation period; C2 bypasses Control Voltage Pin 5.' },
      { type: 'dcsupply', name: 'VDC = +5 V', role: 'Supplies VCC (Pin 8) and RESET (Pin 4).' }
    ],
    schematic: EXPS[11].schematic,
    steps: [
      { from: 'Place 555D + VDC (5V)', to: 'Pins 8 & 4 → +5 V, Pin 1 → 0', text: 'Place 555D from ANL_MISC library, power Pins 8 and 4 with +5 V VDC, and ground Pin 1.' },
      { from: '+5 V → R1 (10k) → Pin 7 → R2 (10k) → Pin 6/2', to: 'Timing network', text: 'Wire R1 and R2 in series, connect their junction to Pin 7, and tie Pins 6 and 2 to the bottom of R2.' },
      { from: 'Pin 6/2 → C1 (0.1u) → 0', to: 'Pin 5 → C2 (0.01u) → 0', text: 'Place timing capacitor C1 (set initial condition IC=0V if desired) and Pin 5 bypass capacitor C2.' },
      { from: 'Simulation Profile', to: 'Transient: Run 8ms, Max step 2us', text: 'Place Voltage Probes on Pin 2/6 (Vc) and Pin 3 (Vout), click Run, and measure f, T_high, T_low in Probe.' }
    ],
    theory: 'Simulating the 555 astable in PSpice confirms the startup charge from 0 V to 2Vcc/3 on the first cycle, followed by steady-state oscillation between Vcc/3 (1.67 V) and 2Vcc/3 (3.33 V) with f = 1.44/((R1+2R2)C) and duty = (R1+R2)/(R1+2R2).',
    formulas: 'T_high = 0.693·(R1 + R2)·C  |  T_low = 0.693·R2·C  |  f = 1.44 / ((R1 + 2R2)·C)  |  Duty = (R1 + R2) / (R1 + 2R2)',
    procedureSteps: [
      'Build the 555D astable schematic with R1 = 10 kΩ, R2 = 10 kΩ, C1 = 0.1 µF, C2 = 0.01 µF, and VDC = 5 V.',
      'Set Transient Simulation Profile: Run to time = 8 ms, Maximum step size = 2 µs.',
      'Place Voltage Probes on C1 (Pin 2/6) and Output (Pin 3) and run simulation.',
      'Skip the first startup cycle in Probe and use cursors on cycles 2–4 to measure T_high, T_low, f, and duty cycle.'
    ],
    whatToVary: EXPS[11].whatToVary,
    whatToObserve: [
      'First cycle starts from 0 V and takes slightly longer to reach 2Vcc/3 (3.33 V).',
      'Steady cycles oscillate cleanly between 1.67 V and 3.33 V at 479.1 Hz and 66.6% duty cycle.'
    ],
    obsColumns: EXPS[11].obsColumns,
    workedExample: EXPS[11].workedExample,
    expectedResult: 'Probe waveforms match f = 480.9 Hz and 66.7% duty cycle within 1%.',
    conclusion: 'PSpice transient simulation accurately predicts both power-on transient and steady-state 555 astable behaviour.',
    viva: EXPS[11].viva,
    simDefaults: { R1: 10000, R2: 10000, C: 0.1e-6, vcc: 5 },
    croDefaults: { ch1VDiv: 1, ch2VDiv: 2, tDiv: 0.5e-3 },
    controlGroups: EXPS[11].controlGroups,
    runSim: function (p, SE) { return SE.Simulators.timer555Astable(p); },
    compare: EXPS[11].compare,
    getObsRow: EXPS[11].getObsRow
  };
}(typeof self !== 'undefined' ? self : this));
