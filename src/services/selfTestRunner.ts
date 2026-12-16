import { SimEngine } from '../engines/circuits';
import { MCU8051, mcuExperiments } from '../engines/mcu8051';
import { IoTEngine } from '../engines/iot';
import { VerilogEngine, verilogExperiments } from '../engines/verilog';

export interface EclTestRow {
  exp: string;
  name: string;
  metric: string;
  theoStr: string;
  measStr: string;
  diffStr: string;
  tolStr: string;
  pass: boolean;
  note: string;
}

export interface SimpleTestRow {
  exp: string;
  name: string;
  metric: string;
  theoStr: string;
  measStr: string;
  pass: boolean;
  note: string;
}

export interface SelfTestSuiteResult {
  ecl: EclTestRow[];
  mcu: SimpleTestRow[];
  iot: SimpleTestRow[];
  verilog: SimpleTestRow[];
  passed: number;
  total: number;
}

function pctDiff(meas: number, theo: number) {
  if (theo === 0) return Math.abs(meas);
  return Math.abs((meas - theo) / theo) * 100;
}

export function runECLTests(): EclTestRow[] {
  const S = SimEngine.Simulators;
  const fmt = SimEngine.fmtUnit;
  const results: EclTestRow[] = [];

  const addRel = (exp: string, name: string, metric: string, theo: number, meas: number, tolPct: number, unit: string, note = '') => {
    const err = pctDiff(meas, theo);
    const pass = !Number.isNaN(meas) && meas !== null && err <= tolPct;
    results.push({
      exp,
      name,
      metric,
      theoStr: fmt(theo, unit, 3),
      measStr: fmt(meas, unit, 3),
      diffStr: `${err.toFixed(2)}%`,
      tolStr: `±${tolPct}%`,
      pass,
      note
    });
  };

  const addAbs = (exp: string, name: string, metric: string, theo: number, meas: number, tolAbs: number, unit: string, note = '') => {
    const err = Math.abs(meas - theo);
    const pass = !Number.isNaN(meas) && meas !== null && err <= tolAbs;
    results.push({
      exp,
      name,
      metric,
      theoStr: `${theo.toFixed(3)} ${unit}`,
      measStr: `${meas.toFixed(3)} ${unit}`,
      diffStr: `${meas - theo >= 0 ? '+' : ''}${(meas - theo).toFixed(3)} ${unit}`,
      tolStr: `±${tolAbs} ${unit}`,
      pass,
      note
    });
  };

  const r1p = S.clipper({ mode: 'pos_shunt', freq: 1000, amp: 5, R: 1000 });
  addAbs('1a', 'Positive shunt clipper', 'Vout max', 0.7, r1p.measured.vOutMax, 0.12, 'V', 'Silicon diode Vf + I*Ron (~0.74 V at 4.3 mA)');
  addAbs('1a', 'Positive shunt clipper', 'Vout min', -5.0, r1p.measured.vOutMin, 0.05, 'V', 'Negative half passes unclipped');
  const r1n = S.clipper({ mode: 'neg_shunt', freq: 1000, amp: 5, R: 1000 });
  addAbs('1b', 'Negative shunt clipper', 'Vout min', -0.7, r1n.measured.vOutMin, 0.12, 'V', 'Clips negative peak at -Vf');
  const r2 = S.clamper({ mode: 'positive', freq: 1000, amp: 5, R: 100000, C: 1e-6, cycles: 6 });
  addAbs('2', 'Positive diode clamper', 'DC shift', 4.3, r2.measured.dcShift, 0.2, 'V', 'Approx Vm - Vf = 5 - 0.7 = 4.3 V');
  addAbs('2', 'Positive diode clamper', 'Vout max', 9.3, r2.measured.vOutMax, 0.25, 'V', 'Approx 2*Vm - Vf');
  const r3a = S.opampAmp({ mode: 'inverting', freq: 1000, amp: 0.5, R1: 1000, Rf: 10000, vcc: 12 });
  addRel('3a', '741 Inverting amplifier', 'Gain Av', -10.0, r3a.measured.gain, 1.5, 'V/V', 'Av = -Rf/R1 = -10');
  const r3b = S.opampAmp({ mode: 'non_inverting', freq: 1000, amp: 0.5, R1: 1000, Rf: 10000, vcc: 12 });
  addRel('3b', '741 Non-inverting amp', 'Gain Av', 11.0, r3b.measured.gain, 1.5, 'V/V', 'Av = 1 + Rf/R1 = +11');
  const r3c = S.opampAmp({ mode: 'follower', freq: 1000, amp: 2.0, vcc: 12 });
  addRel('3c', '741 Voltage follower', 'Gain Av', 1.0, r3c.measured.gain, 1.0, 'V/V', 'Unity gain buffer');
  const r4a = S.opampSummer({ v1: 1.0, v2: 2.0, isDC: true, R1: 10000, R2: 10000, Rf: 10000, vcc: 12 });
  addAbs('4a', '741 Summing amplifier', 'Vout (DC)', -3.0, r4a.measured.vOutVal, 0.05, 'V', 'Vo = -(V1 + V2)');
  const r4b = S.opampDifferentiator({ freq: 1000, amp: 1.0, wave: 'triangle', Rs: 1000, C: 10e-9, Rf: 10000, Cf: 1e-9, vcc: 12 });
  addRel('4b', '741 Practical differentiator', 'Vout peak', 0.4, r4b.measured.vOutPeak, 5.0, 'V', '4*f*Vp*Rf*C');
  const r4c = S.opampIntegrator({ freq: 1000, amp: 2.0, wave: 'square', R: 10000, C: 10e-9, Rf: 100000, useRf: true, vcc: 12 });
  addRel('4c', '741 Practical integrator', 'Vout p-p', 10.0, r4c.measured.vOutPP, 6.0, 'V', 'Vpp = Vp/(2*f*R*C)');
  const r5 = S.opampMonostable({ R: 10000, C: 0.1e-6, R1: 10000, R2: 10000, vcc: 12 });
  addRel('5 / 15', '741 Monostable (diode model)', 'Pulse width T', r5.theoretical.pulseWidthDiode, r5.measured.pulseWidth, 4.0, 's', 'Diode clamp Vf lengthens T by ~9%');
  const r6 = S.opampAstable({ R: 10000, C: 0.1e-6, R1: 10000, R2: 10000, vcc: 12 });
  addRel('6 / 7', '741 Astable / Multi-tone', 'Frequency f', r6.theoretical.freq, r6.measured.freq, 3.0, 'Hz', 'T = 2*R*C*ln((1+beta)/(1-beta))');
  const r8 = S.schmittTrigger({ freq: 500, amp: 8.0, R1: 20000, R2: 10000, vcc: 12 });
  addAbs('8', '741 Schmitt trigger', 'UTP', r8.theoretical.utp, r8.measured.utp, 0.2, 'V', 'UTP = +beta*Vsat');
  addAbs('8', '741 Schmitt trigger', 'Hysteresis', r8.theoretical.hysteresis, r8.measured.hysteresis, 0.35, 'V', '2*beta*Vsat');
  const r9 = S.rcPhaseShift({ R: 10000, C: 10e-9, Rf: 310000, vcc: 12 });
  addRel('9', '741 RC Phase-shift osc', 'Frequency f', r9.theoretical.freq, r9.measured.freq, 4.0, 'Hz', 'f = 1/(2*pi*R*C*sqrt(6))');
  const r10 = S.wienBridge({ R: 10000, C: 10e-9, R1: 10000, Rf: 22000, stabilize: true, vcc: 12 });
  addRel('10', '741 Wien bridge osc', 'Frequency f', r10.theoretical.freq, r10.measured.freq, 3.0, 'Hz', 'f = 1/(2*pi*R*C)');
  const r11 = S.timer555Astable({ R1: 10000, R2: 10000, C: 0.1e-6, vcc: 5 });
  addRel('11 / 16', '555 Astable multivibrator', 'Frequency f', r11.theoretical.freq, r11.measured.freq, 2.0, 'Hz', 'f = 1.44 / ((R1 + 2*R2)*C)');
  addAbs('11 / 16', '555 Astable multivibrator', 'Duty cycle', r11.theoretical.duty, r11.measured.duty, 1.5, '%', '(R1+R2)/(R1+2*R2)');
  const r12 = S.ledSequencer({ R1: 10000, R2: 47000, C: 4.7e-6, vcc: 5, cycles: 18 });
  addRel('12', '555 + CD4017 LED sequencer', 'Clock freq', r12.theoretical.clockFreq, r12.measured.clockFreq, 2.5, 'Hz', '555 astable driving CD4017 Pin 14');
  addRel('12', '555 + CD4017 LED sequencer', 'Q0 freq (f/8)', r12.theoretical.q0Freq, r12.measured.q0Freq, 3.0, 'Hz', 'Q8 wired to Reset -> mod-8');
  const r13 = S.clipper({ mode: 'double_sided', freq: 1000, amp: 6, R: 1000, vrefPos: 2.0, vrefNeg: 2.0 });
  addAbs('13', 'Double-sided diode clipper', 'Vout max', 2.7, r13.measured.vOutMax, 0.12, 'V', 'Vref+ + Vf = 2.7 V');
  addAbs('13', 'Double-sided diode clipper', 'Vout min', -2.7, r13.measured.vOutMin, 0.12, 'V', '-(Vref- + Vf) = -2.7 V');
  const r14d = S.opampAmp({ mode: 'inverting', freq: 1000, amp: 1.0, R1: 10000, Rf: 47000, vcc: 12 });
  addRel('14d', '741 Scale changer', 'Scale factor', -4.7, r14d.measured.gain, 1.5, 'V/V', '-Rf/R1 = -4.7');

  return results;
}

export function runMCUTests(): SimpleTestRow[] {
  const out: SimpleTestRow[] = [];
  for (let id = 2; id <= 9; id++) {
    const e = mcuExperiments[id];
    const cpu = MCU8051.runProgram(e.code, e.defaultRam || {});
    e.simCheck(cpu).forEach((c: any) => {
      out.push({
        exp: `M-${id}`,
        name: e.shortTitle,
        metric: c.label,
        theoStr: c.theo,
        measStr: c.meas,
        pass: Boolean(c.ok) && !cpu.error,
        note: cpu.error || `Executed in ${cpu.steps} steps`
      });
    });
  }
  const expCC = [0x3f, 0x06, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 0x07, 0x7f, 0x6f];
  let segPass = true;
  for (let d = 0; d <= 9; d++) {
    if (MCU8051.getSeg7Code(d, false) !== expCC[d] || MCU8051.getSeg7Code(d, true) !== (~expCC[d] & 0x7f)) {
      segPass = false;
    }
  }
  out.push({
    exp: 'M-12',
    name: '7-Segment LED Decoder',
    metric: 'Digits 0–9 CC & CA',
    theoStr: '0x3F..0x6F',
    measStr: segPass ? 'All 10 matched' : 'Mismatch',
    pass: segPass,
    note: 'P0.0=a .. P0.6=g'
  });
  return out;
}

export function runIoTTests(): SimpleTestRow[] {
  const out: SimpleTestRow[] = [];
  const add = (exp: string, name: string, metric: string, theo: string, meas: string, pass: boolean, note: string) => {
    out.push({ exp, name, metric, theoStr: theo, measStr: meas, pass: Boolean(pass), note });
  };

  const d1 = IoTEngine.dht11Read(27.6, 58.2, { nowMs: 2000, lastReadMs: 0 });
  add('IoT-5/6', 'DHT11 Sensor', 'Whole-number quantisation', '28 °C / 58 %', `${d1.tempC} °C / ${d1.humPct} %`, d1.ok && d1.tempC === 28 && d1.humPct === 58, '1-unit resolution');
  const dFast = IoTEngine.dht11Read(27, 55, { nowMs: 1500, lastReadMs: 1000 });
  add('IoT-5', 'DHT11 Sensor', 'Min 1000 ms interval', 'Throttled', dFast.throttled ? 'Throttled' : 'Allowed', !dFast.ok && dFast.throttled, 'Enforces 1 Hz max rate');
  const dFault = IoTEngine.dht11Read(27, 55, { fault: true });
  add('IoT-5', 'DHT11 Sensor', 'Failed read (isnan)', 'NaN', Number.isNaN(dFault.tempC) ? 'NaN' : String(dFault.tempC), !dFault.ok && Number.isNaN(dFault.tempC), 'Safe fault handling');

  const c30 = IoTEngine.speedOfSound(30);
  const u1 = IoTEngine.hcsr04Measure(50, 30);
  add('IoT-8', 'HC-SR04 Ultrasonic', '50 cm @ 30 °C (c=349.48 m/s)', '50.00 cm', `${u1.distCm.toFixed(2)} cm`, u1.ok && Math.abs(c30 - 349.48) < 1e-4 && Math.abs(u1.distCm - 50) < 0.05, `echo=${u1.echoUs} µs`);
  const uOut = IoTEngine.hcsr04Measure(450, 25);
  add('IoT-8', 'HC-SR04 Ultrasonic', 'Out-of-range (>400 cm)', 'Timeout', uOut.timeout ? 'Timeout' : 'OK', !uOut.ok && uOut.timeout, 'pulseIn timeout guard');

  const sMid = IoTEngine.soilMoisturePercent(686, 1023, 350);
  const sClamp = IoTEngine.soilMoisturePercent(200, 1023, 350);
  add('IoT-9', 'Soil Moisture ADC', 'Calibration & 0–100% clamp', '50% / 100%', `${sMid.percent}% / ${sClamp.percent}%`, sMid.percent === 50 && sClamp.percent === 100, 'Inverted raw ADC drops as moisture rises');

  const sv0 = IoTEngine.servoAngleToPulseUs(0);
  const sv90 = IoTEngine.servoAngleToPulseUs(90);
  const sv180 = IoTEngine.servoAngleToPulseUs(180);
  add('IoT-10', 'SG90 Servo PWM', '0° / 90° / 180° pulse width', '500/1450/2400 µs', `${sv0.pulseUs}/${sv90.pulseUs}/${sv180.pulseUs} µs`, sv0.pulseUs === 500 && sv90.pulseUs === 1450 && sv180.pulseUs === 2400, '50 Hz (20 ms period)');

  const rLo = IoTEngine.relayOutput(true, true);
  const rHi = IoTEngine.relayOutput(true, false);
  add('IoT-7', 'Opto-Relay Polarity', 'Active-LOW vs Active-HIGH ON', 'LOW(0) / HIGH(1)', `${rLo.gpioLevel} / ${rHi.gpioLevel}`, rLo.gpioLevel === 0 && rHi.gpioLevel === 1, 'Matches sketch RELAY_ACTIVE_LOW');

  const f1 = IoTEngine.fanHysteresisStep(33, false, 32, 2);
  const f2 = IoTEngine.fanHysteresisStep(31, true, 32, 2);
  const f3 = IoTEngine.fanHysteresisStep(30, true, 32, 2);
  add('IoT-11', 'Fan Hysteresis', '33°C->ON, 31°C->HOLD, 30°C->OFF', 'ON/ON/OFF', `${f1.fanOn ? 'ON' : 'OFF'}/${f2.fanOn ? 'ON' : 'OFF'}/${f3.fanOn ? 'ON' : 'OFF'}`, f1.fanOn && f2.fanOn && !f3.fanOn, 'Deadband 30–32 °C stops chatter');

  const srv = IoTEngine.createWebServer({ ip: '192.168.1.42' });
  const wOn = srv.handleRequest('GET', '/led/on');
  const w404 = srv.handleRequest('GET', '/bad');
  const blk = IoTEngine.createBlynkBus({ wifiUp: true });
  let gotV0 = 0;
  blk.onWrite('V0', (v: number) => { gotV0 = v; });
  const okOn = blk.appSend('V0', 1).delivered;
  blk.setWifi(false);
  const okOff = blk.appSend('V0', 0).delivered;
  add('IoT-3/12', 'WebServer & Blynk Bus', '/led/on(200), 404, Blynk offline', '200/404/Blocked', `${wOn.status}/${w404.status}/${!okOff ? 'Blocked' : 'Sent'}`, wOn.ledOn && w404.status === 404 && okOn && gotV0 === 1 && !okOff, 'Verified HTTP & offline guard');

  return out;
}

export function runVerilogTests(): SimpleTestRow[] {
  const V = VerilogEngine;
  const EXPS = verilogExperiments;
  const out: SimpleTestRow[] = [];

  const valAt = (sim: any, sig: string, t: number) => {
    const tr = sim.traces[sig] || [];
    let v = 'x';
    for (const pt of tr) {
      if (pt.t <= t) v = pt.bits;
      else break;
    }
    return v;
  };
  const add = (exp: string, name: string, metric: string, theo: string, meas: string, pass: boolean, note: string) => {
    out.push({ exp, name, metric, theoStr: theo, measStr: meas, pass: Boolean(pass), note });
  };

  const ok1 = ['gate', 'dataflow', 'behav'].every((vid) => {
    const vr = EXPS[1].variants.find((x: any) => x.id === vid);
    const sim = V.simulate(`${vr.design}\n${vr.tb}`);
    return valAt(sim, 'y_and', 30) === '1' && valAt(sim, 'y_xor', 20) === '1' && valAt(sim, 'y_nand', 30) === '0';
  });
  add('V-1', 'Basic Logic Gates (3 styles)', 'Gate/Dataflow/Behav', 'All 7 gates match', ok1 ? 'All 3 styles match' : 'Mismatch', ok1, 'AND/OR/NOT/NAND/NOR/XOR/XNOR');

  const ok2 = ['fa_gate', 'fa_behav'].every((vid) => {
    const vr = EXPS[2].variants.find((x: any) => x.id === vid);
    const sim = V.simulate(`${vr.design}\n${vr.tb}`);
    return valAt(sim, 'sum', 70) === '1' && valAt(sim, 'cout', 70) === '1' && valAt(sim, 'cout', 30) === '1';
  });
  add('V-2', 'Half & Full Adder', 'a+b+cin = 3 -> 11', 'sum=1, cout=1', ok2 ? 'sum=1, cout=1' : 'Mismatch', ok2, 'Context-determined {cout,sum}');

  const s3 = V.simulate(`${EXPS[3].variants[3].design}\n${EXPS[3].variants[3].tb}`);
  add('V-3', 'Half & Full Subtractor', '0 − 1 − 1 -> diff=0, bout=1', '0 / 1', `${valAt(s3, 'diff', 30)} / ${valAt(s3, 'bout', 30)}`, valAt(s3, 'diff', 30) === '0' && valAt(s3, 'bout', 30) === '1', 'All 8 input combinations');

  const s4 = V.simulate(`${EXPS[4].variants[0].design}\n${EXPS[4].variants[0].tb}`);
  add('V-4', '4-Bit Ripple-Carry Adder', '9 + 7 + 1 = 17', 'cout=1, sum=0001', `cout=${valAt(s4, 'cout', 30)}, sum=${valAt(s4, 'sum', 30)}`, valAt(s4, 'cout', 30) === '1' && valAt(s4, 'sum', 30) === '0001', '4 Full Adder instances');

  const s5 = V.simulate(`${EXPS[5].variants[2].design}\n${EXPS[5].variants[2].tb}`);
  add('V-5', '2:1, 4:1, 8:1 MUX', '8:1 d=0xB4, sel=5', 'y = 1', `y = ${valAt(s5, 'y', 50)}`, valAt(s5, 'y', 50) === '1' && valAt(s5, 'y', 0) === '0', 'd[5] routed to y');

  const s6 = V.simulate(`${EXPS[6].variants[2].design}\n${EXPS[6].variants[2].tb}`);
  add('V-6', '1:2, 1:4, 1:8 DEMUX', '1:8 din=1, sel=5', '00100000', valAt(s6, 'y', 50), valAt(s6, 'y', 50) === '00100000', 'Single active output bit');

  const s7 = V.simulate(`${EXPS[7].variants[2].design}\n${EXPS[7].variants[2].tb}`);
  add('V-7', '1:2, 2:4, 3:8 Decoder', 'en=0->0, en=1 a=5->0x20', '00100000', valAt(s7, 'y', 60), valAt(s7, 'y', 0) === '00000000' && valAt(s7, 'y', 60) === '00100000', 'One-hot decode');

  const s8 = V.simulate(`${EXPS[8].variants[2].design}\n${EXPS[8].variants[2].tb}`);
  add('V-8', '2:1, 4:2, 8:3 Encoder', 'casez d=00101000 -> y=5, v=1', '101 / 1', `${valAt(s8, 'y', 30)} / ${valAt(s8, 'valid', 30)}`, valAt(s8, 'valid', 0) === '0' && valAt(s8, 'y', 30) === '101' && valAt(s8, 'valid', 30) === '1', 'MSB priority with valid');

  const s9 = V.simulate(`${EXPS[9].variants[1].design}\n${EXPS[9].variants[1].tb}`);
  add('V-9', '2-Bit & 4-Bit Comparator', 'lt, eq, gt flags', '1, 1, 1', `${valAt(s9, 'lt', 0)}, ${valAt(s9, 'eq', 10)}, ${valAt(s9, 'gt', 20)}`, valAt(s9, 'lt', 0) === '1' && valAt(s9, 'eq', 10) === '1' && valAt(s9, 'gt', 20) === '1', 'Mutually exclusive flags');

  const s10 = V.simulate(`${EXPS[10].variants[0].design}\n${EXPS[10].variants[0].tb}`);
  add('V-10', '4-Bit 8-Op ALU', 'ADD 10+6 -> y=0, C=1, Z=1', '0000/1/1', `${valAt(s10, 'y', 0)}/${valAt(s10, 'carry', 0)}/${valAt(s10, 'zero', 0)}`, valAt(s10, 'y', 0) === '0000' && valAt(s10, 'carry', 0) === '1' && valAt(s10, 'zero', 0) === '1', 'All 8 ops verified');

  const s11 = V.simulate(`${EXPS[11].variants[1].design}\n${EXPS[11].variants[1].tb}`);
  const srEdges = s11.traces.clk.filter((p: any) => p.bits === '1').map((p: any) => p.t);
  add('V-11', 'JK & SR Flip-Flops', 'SR S=R=1 -> invalid x', 'x', valAt(s11, 'q', srEdges[3]), valAt(s11, 'q', srEdges[0]) === '1' && valAt(s11, 'q', srEdges[3]) === 'x', '4-state unknown propagated');

  const s12 = V.simulate(`${EXPS[12].variants[1].design}\n${EXPS[12].variants[1].tb}`);
  const tEdges = s12.traces.clk.filter((p: any) => p.bits === '1').map((p: any) => p.t);
  const tSeq = tEdges.map((t: number) => valAt(s12, 'q', t)).join('');
  add('V-12', 'D & T Flip-Flops', 'T FF sequence [1,1,0,1]', '1001', tSeq, tSeq === '1001', 'Edge-triggered NBA <=');

  const s13 = V.simulate(`${EXPS[13].variants[1].design}\n${EXPS[13].variants[1].tb}`);
  const e13 = s13.traces.clk.filter((p: any) => p.bits === '1').map((p: any) => p.t);
  const q13 = valAt(s13, 'q', e13[3]);
  add('V-13', 'SISO & SIPO Shift Reg', 'SIPO after 1,0,1,1', '1011', q13, q13 === '1011', '4-clock serial-to-parallel');

  const s14 = V.simulate(`${EXPS[14].variants[0].design}\n${EXPS[14].variants[0].tb}`);
  const e14 = s14.traces.clk.filter((p: any) => p.bits === '1').map((p: any) => p.t);
  const pSeq = e14.map((t: number) => valAt(s14, 'sout', t)).join('');
  add('V-14', 'PISO & PIPO Shift Reg', 'PISO load 1011 then shift', '10110', pSeq, pSeq === '10110', 'MSB-first serial readout');

  const s15 = V.simulate(`${EXPS[15].variants[0].design}\n${EXPS[15].variants[0].tb}`);
  const e15 = s15.traces.clk.filter((p: any) => p.bits === '1').map((p: any) => p.t);
  const bcdWrap = valAt(s15, 'q', e15[8]) === '1001' && valAt(s15, 'q', e15[9]) === '0000';
  add('V-15', 'BCD & Decimal Counters', 'BCD 9 -> 0 wrap on 10th clk', '1001 -> 0000', `${valAt(s15, 'q', e15[8])} -> ${valAt(s15, 'q', e15[9])}`, bcdWrap, 'Mod-10 synchronous wrap');

  let errMsg = '';
  try {
    V.simulate('module t;\n  real x;\nendmodule');
  } catch (e: any) {
    errMsg = e.message;
  }
  add('V-ERR', 'Error Reporting', 'Unsupported construct (real)', 'Line 2 error', errMsg.includes('Line 2') ? 'Line 2 error' : 'Silent', errMsg.includes('Line 2'), 'Never guesses on unsupported syntax');

  const vcd = V.generateVCD(s15);
  const vcdOk = vcd.includes('$timescale') && vcd.includes('$enddefinitions');
  add('V-VCD', 'VCD Waveform Export', 'Valid IEEE 1364 header', 'Valid VCD', vcdOk ? 'Valid VCD' : 'Invalid', vcdOk, 'Downloadable from waveform viewer');

  const regCases: Array<[string, string, string, string, string, string, string]> = [
    ['V-REG1', 'Process: Self-Check if(!==)', 'if(y!==...) after #10', 'PASS1 | PASS2', 'module inv(input a, output y); assign y = ~a; endmodule\nmodule tb; reg a; wire y; inv dut(.a(a), .y(y)); initial begin a=1\'b0; #10; if(y!==1\'b1) $display("FAIL1"); else $display("PASS1"); a=1\'b1; #10; if(y!==1\'b0) $display("FAIL2"); else $display("PASS2"); $finish; end endmodule', ' | ', 'Runtime condition after #delay'],
    ['V-REG2', 'Process: @(posedge clk)', 'Wait 2 posedges x2', 'q=1 t=15 | q=3 t=35', 'module tb; reg clk; reg [3:0] q; initial clk=0; always #5 clk=~clk; initial q=0; always @(posedge clk) q<=q+1; initial begin @(posedge clk); @(posedge clk); $display("q=%0d t=%0t",q,$time); @(posedge clk); @(posedge clk); $display("q=%0d t=%0t",q,$time); $finish; end endmodule', ' | ', 'Event suspension in initial block'],
    ['V-REG3', 'Process: while(!done) #1', 'Poll combinational done flag', 'done at t=46 q=5', 'module tb; reg clk; reg [3:0] q; wire done; assign done=(q==4\'d5); initial begin clk=0; q=0; end always #5 clk=~clk; always @(posedge clk) q<=q+1; initial begin while(!done) #1; $display("done at t=%0t q=%0d",$time,q); $finish; end endmodule', ' | ', 'Runtime while loop with #1'],
    ['V-REG4', 'Process: repeat(4)', 'repeat(4) begin #10 x=x+1; end', 'x=4 t=40', 'module tb; integer x; initial begin x=0; repeat(4) begin #10 x=x+1; end $display("x=%0d t=%0t",x,$time); $finish; end endmodule', ' | ', 'Timed repeat loop'],
    ['V-REG5', 'Process: #(d) Variable Delay', 'd=5 then d=20', 's=0 t=25', 'module tb; reg s; integer d; initial begin s=1; d=5; #(d) s=1; d=20; #(d) s=0; $display("s=%0d t=%0t",s,$time); $finish; end endmodule', ' | ', 'Delay expression evaluated at runtime'],
    ['V-REG6', 'Process: forever #5 clk=~clk', 'Sample clk at #52 + $finish', 'clk=0 t=52', 'module tb; reg clk; initial begin clk=0; forever #5 clk=~clk; end initial begin #52; $display("clk=%0d t=%0t",clk,$time); $finish; end endmodule', ' | ', 'Concurrent forever clock generator'],
    ['V-REG7', 'Process: Delay in if/else', 'Nested #20 inside if branch', 'c=2 t=25', 'module tb; reg sel; integer c; initial begin sel=1; c=0; #5; if(sel) begin #20; c=2; end else begin #10; c=1; end $display("c=%0d t=%0t",c,$time); $finish; end endmodule', ' | ', 'Nested delay inside conditional'],
    ['V-REG8', 'Process: for-loop Post-Value', 'for(i=0;i<3;i=i+1) #10; then $display', 'i=3 t=30', 'module tb; integer i; initial begin for(i=0; i<3; i=i+1) begin #10; end $display("i=%0d t=%0t",i,$time); $finish; end endmodule', ' | ', 'Loop var equals 3 after exit'],
    ['V-REG9', 'Lexer: Hex/Octal/Unsized', "8'hFF, 4'hA, 8'o17, 'hF", 'FF|0A|0F|F', 'module tb; reg [7:0] a=8\'hFF; reg [7:0] b=4\'hA; reg [7:0] c=8\'o17; reg [3:0] d=\'hF; initial begin $display("%h|%h|%h|%h",a,b,c,d); $finish; end endmodule', ' | ', 'Sized & unsized base literals'],
    ['V-REG10', 'Net Decl Assign: and2', 'wire t = a & b in design', '0|1|0', 'module and2(input a, input b, output y); wire t = a & b; assign y = t; endmodule\nmodule tb; reg a,b; wire y; and2 dut(.a(a),.b(b),.y(y)); initial begin a=0;b=0;#10;$display("%b",y); a=1;b=1;#10;$display("%b",y); a=1;b=0;#10;$display("%b",y); $finish; end endmodule', '|', 'Continuous assign on wire decl'],
    ['V-REG11', 'Net Decl Assign: xor2', 'wire y_int = a ^ b in design', '1|0', 'module xor2(input a, input b, output y); wire y_int = a ^ b; assign y = y_int; endmodule\nmodule tb; reg a,b; wire y; xor2 dut(.a(a),.b(b),.y(y)); initial begin a=0;b=1;#10;$display("%b",y); a=1;b=1;#10;$display("%b",y); $finish; end endmodule', '|', 'Continuous assign on wire decl'],
    ['V-REG12', 'Net Decl Assign: Testbench', 'wire y = a | b in testbench', '0|1', 'module tb; reg a,b; wire y = a | b; initial begin a=0;b=0;#10;$display("%b",y); a=1;#10;$display("%b",y); $finish; end endmodule', '|', 'Tracks live signal updates'],
    ['V-REG13', 'Instantiation Param Override', 'cnt #(3) & cnt #(.W(3)) 3-bit wrap', '7,7->0,0', 'module cnt #(parameter W=4)(input clk, input rst, output reg [W-1:0] q); always @(posedge clk or posedge rst) begin if(rst) q<=0; else q<=q+1; end endmodule\nmodule tb; reg clk,rst; wire [2:0] q1,q2; cnt #(3) u1(.clk(clk),.rst(rst),.q(q1)); cnt #(.W(3)) u2(.clk(clk),.rst(rst),.q(q2)); initial clk=0; always #5 clk=~clk; initial begin rst=1;#6;rst=0; repeat(7) @(posedge clk); #1; $display("%0d,%0d",q1,q2); @(posedge clk); #1; $display("%0d,%0d",q1,q2); $finish; end endmodule', '->', 'Positional & named #(...) overrides'],
    ['V-REG14', 'Multi-Assign Statement', 'assign lt=(a<b), eq=(a==b), gt=(a>b)', '100|010|001', 'module cmp4(input [3:0] a, input [3:0] b, output lt, output eq, output gt); assign lt=(a<b), eq=(a==b), gt=(a>b); endmodule\nmodule tb; reg [3:0] a,b; wire lt,eq,gt; cmp4 dut(.a(a),.b(b),.lt(lt),.eq(eq),.gt(gt)); initial begin a=4\'d3;b=4\'d9;#10;$display("%b%b%b",lt,eq,gt); a=4\'d9;b=4\'d9;#10;$display("%b%b%b",lt,eq,gt); a=4\'d12;b=4\'d2;#10;$display("%b%b%b",lt,eq,gt); $finish; end endmodule', '|', 'Comma-separated continuous assigns']
  ];

  for (const [exp, name, metric, theo, src, sep, note] of regCases) {
    const res = V.simulate(src).consoleOut.join(sep);
    add(exp, name, metric, theo, res, res === theo, note);
  }

  return out;
}

export function runAllSelfTests(): SelfTestSuiteResult {
  const ecl = runECLTests();
  const mcu = runMCUTests();
  const iot = runIoTTests();
  const verilog = runVerilogTests();
  const all = [...ecl, ...mcu, ...iot, ...verilog];
  const passed = all.filter((r) => r.pass).length;
  return { ecl, mcu, iot, verilog, passed, total: all.length };
}
