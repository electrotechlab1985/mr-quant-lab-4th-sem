/* ECE Lab — 8051 (AT89C51) Assembly Interpreter, Interfacing Bench & Pinout SVGs
 * Plain JavaScript, zero dependencies, works offline in browser and Node.js.
 * Supports real 8051 ALP instructions for SBTET Diploma ECE Microcontroller & Interfacing Lab.
 */
(function (root, factory) {
  var mod = factory();
  root.MCU8051 = mod;
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  function hex2(v) { return ((v & 0xFF) >>> 0).toString(16).toUpperCase().padStart(2, '0'); }
  function hex4(v) { return ((v & 0xFFFF) >>> 0).toString(16).toUpperCase().padStart(4, '0'); }

  function parseNum(tok) {
    var s = tok.trim().toUpperCase();
    if (s.startsWith('#')) s = s.slice(1).trim();
    if (s.startsWith('0X')) return parseInt(s.slice(2), 16);
    if (s.endsWith('H')) return parseInt(s.slice(0, -1), 16);
    if (s.endsWith('B') && /^[01]+B$/.test(s)) return parseInt(s.slice(0, -1), 2);
    return parseInt(s, 10);
  }

  /* =========================================================================
   * 1. REAL 8051 ASSEMBLY LANGUAGE (ALP) INTERPRETER
   * ========================================================================= */
  function createCPU(initialRam) {
    var ram = new Uint8Array(128);
    if (initialRam) {
      Object.keys(initialRam).forEach(function (k) {
        var addr = typeof k === 'string' && k.toLowerCase().startsWith('0x') ? parseInt(k, 16) : parseInt(k, 10);
        if (addr >= 0 && addr < 128) ram[addr] = initialRam[k] & 0xFF;
      });
    }
    return {
      A: 0,
      B: 0,
      R: new Uint8Array(8),
      CY: 0,
      AC: 0,
      OV: 0,
      DPTR: 0,
      SP: 0x07,
      PC: 0,
      ram: ram,
      halted: false,
      steps: 0,
      changedAddrs: {}
    };
  }

  function parseProgram(code) {
    var lines = code.split(/\r?\n/);
    var insts = [];
    var labels = {};
    for (var i = 0; i < lines.length; i++) {
      var raw = lines[i].split(';')[0].trim();
      if (!raw) continue;
      if (raw.indexOf(':') !== -1) {
        var parts = raw.split(':');
        labels[parts[0].trim().toUpperCase()] = insts.length;
        raw = parts.slice(1).join(':').trim();
        if (!raw) continue;
      }
      var m = raw.match(/^([A-Za-z]+)\s*(.*)$/);
      if (!m) {
        insts.push({ op: '__SYNTAX_ERROR__', args: [], line: i + 1, raw: raw });
        continue;
      }
      var op = m[1].toUpperCase();
      if (op === 'ORG' || op === 'EQU') continue;
      var argStr = m[2].trim();
      var args = argStr ? argStr.split(',').map(function (a) { return a.trim(); }) : [];
      insts.push({ op: op, args: args, line: i + 1, raw: raw });
    }
    return { insts: insts, labels: labels };
  }

  function readOperand(cpu, op) {
    var u = op.toUpperCase();
    if (u === 'A') return cpu.A;
    if (u === 'B') return cpu.B;
    if (u === 'C') return cpu.CY;
    if (/^R[0-7]$/.test(u)) return cpu.R[parseInt(u[1], 10)];
    if (u === '@R0') return cpu.ram[cpu.R[0] & 0x7F];
    if (u === '@R1') return cpu.ram[cpu.R[1] & 0x7F];
    if (u.startsWith('#')) return parseNum(u) & 0xFF;
    var addr = parseNum(u) & 0x7F;
    return cpu.ram[addr];
  }

  function writeOperand(cpu, op, val) {
    var v = val & 0xFF;
    var u = op.toUpperCase();
    if (u === 'A') { cpu.A = v; return; }
    if (u === 'B') { cpu.B = v; return; }
    if (u === 'C') { cpu.CY = val ? 1 : 0; return; }
    if (/^R[0-7]$/.test(u)) { cpu.R[parseInt(u[1], 10)] = v; return; }
    if (u === '@R0') { var a0 = cpu.R[0] & 0x7F; cpu.ram[a0] = v; cpu.changedAddrs[a0] = true; return; }
    if (u === '@R1') { var a1 = cpu.R[1] & 0x7F; cpu.ram[a1] = v; cpu.changedAddrs[a1] = true; return; }
    var addr = parseNum(u) & 0x7F;
    cpu.ram[addr] = v;
    cpu.changedAddrs[addr] = true;
  }

  function stepCPU(cpu, prog) {
    if (cpu.halted || cpu.PC >= prog.insts.length) {
      cpu.halted = true;
      return false;
    }
    var ins = prog.insts[cpu.PC];
    var op = ins.op;
    var a = ins.args;
    var nextPC = cpu.PC + 1;
    cpu.steps++;

    if (op === 'END' || op === 'NOP') {
      if (op === 'END') cpu.halted = true;
    } else if (op === 'SJMP' && a[0] && a[0].toUpperCase() === '$') {
      cpu.halted = true;
      return false;
    } else if (op === 'MOV') {
      writeOperand(cpu, a[0], readOperand(cpu, a[1]));
    } else if (op === 'XCH') {
      var v1 = readOperand(cpu, a[0]);
      var v2 = readOperand(cpu, a[1]);
      writeOperand(cpu, a[0], v2);
      writeOperand(cpu, a[1], v1);
    } else if (op === 'ADD' || op === 'ADDC') {
      var x = cpu.A;
      var y = readOperand(cpu, a[1]);
      var cIn = op === 'ADDC' ? cpu.CY : 0;
      var sum = x + y + cIn;
      cpu.CY = sum > 0xFF ? 1 : 0;
      cpu.AC = ((x & 0x0F) + (y & 0x0F) + cIn) > 0x0F ? 1 : 0;
      cpu.OV = (((x ^ sum) & (y ^ sum) & 0x80) !== 0) ? 1 : 0;
      cpu.A = sum & 0xFF;
    } else if (op === 'SUBB') {
      var sx = cpu.A;
      var sy = readOperand(cpu, a[1]);
      var bIn = cpu.CY;
      var diff = sx - sy - bIn;
      cpu.CY = diff < 0 ? 1 : 0;
      cpu.AC = ((sx & 0x0F) - (sy & 0x0F) - bIn) < 0 ? 1 : 0;
      cpu.OV = (((sx ^ sy) & (sx ^ diff) & 0x80) !== 0) ? 1 : 0;
      cpu.A = diff & 0xFF;
    } else if (op === 'MUL') {
      var prod = cpu.A * cpu.B;
      cpu.A = prod & 0xFF;
      cpu.B = (prod >> 8) & 0xFF;
      cpu.CY = 0;
      cpu.OV = prod > 0xFF ? 1 : 0;
    } else if (op === 'DIV') {
      cpu.CY = 0;
      if (cpu.B === 0) {
        cpu.OV = 1;
      } else {
        var q = Math.floor(cpu.A / cpu.B);
        var r = cpu.A % cpu.B;
        cpu.A = q & 0xFF;
        cpu.B = r & 0xFF;
        cpu.OV = 0;
      }
    } else if (op === 'INC') {
      writeOperand(cpu, a[0], (readOperand(cpu, a[0]) + 1) & 0xFF);
    } else if (op === 'DEC') {
      writeOperand(cpu, a[0], (readOperand(cpu, a[0]) - 1) & 0xFF);
    } else if (op === 'CPL') {
      if (a[0] && a[0].toUpperCase() === 'A') cpu.A = (~cpu.A) & 0xFF;
      else if (a[0] && a[0].toUpperCase() === 'C') cpu.CY = cpu.CY ? 0 : 1;
      else { cpu.error = 'Unsupported operand for CPL at line ' + ins.line + ': ' + ins.raw; cpu.halted = true; return false; }
    } else if (op === 'CLR') {
      if (a[0] && a[0].toUpperCase() === 'C') cpu.CY = 0;
      else if (a[0] && a[0].toUpperCase() === 'A') cpu.A = 0;
      else { cpu.error = 'Unsupported operand for CLR at line ' + ins.line + ': ' + ins.raw; cpu.halted = true; return false; }
    } else if (op === 'SETB') {
      if (a[0] && a[0].toUpperCase() === 'C') cpu.CY = 1;
      else { cpu.error = 'Unsupported operand for SETB at line ' + ins.line + ': ' + ins.raw; cpu.halted = true; return false; }
    } else if (op === 'DJNZ') {
      var decVal = (readOperand(cpu, a[0]) - 1) & 0xFF;
      writeOperand(cpu, a[0], decVal);
      if (decVal !== 0) {
        var lbl = a[1].toUpperCase();
        if (prog.labels[lbl] !== undefined) nextPC = prog.labels[lbl];
      }
    } else if (op === 'CJNE') {
      var lhs = readOperand(cpu, a[0]);
      var rhs = readOperand(cpu, a[1]);
      cpu.CY = lhs < rhs ? 1 : 0;
      if (lhs !== rhs) {
        var clbl = a[2].toUpperCase();
        if (prog.labels[clbl] !== undefined) nextPC = prog.labels[clbl];
      }
    } else if (op === 'JC') {
      if (cpu.CY === 1 && prog.labels[a[0].toUpperCase()] !== undefined) nextPC = prog.labels[a[0].toUpperCase()];
    } else if (op === 'JNC') {
      if (cpu.CY === 0 && prog.labels[a[0].toUpperCase()] !== undefined) nextPC = prog.labels[a[0].toUpperCase()];
    } else if (op === 'JZ') {
      if (cpu.A === 0 && prog.labels[a[0].toUpperCase()] !== undefined) nextPC = prog.labels[a[0].toUpperCase()];
    } else if (op === 'JNZ') {
      if (cpu.A !== 0 && prog.labels[a[0].toUpperCase()] !== undefined) nextPC = prog.labels[a[0].toUpperCase()];
    } else if (op === 'SJMP' || op === 'AJMP' || op === 'LJMP') {
      var jlbl = a[0].toUpperCase();
      if (prog.labels[jlbl] !== undefined) {
        if (prog.labels[jlbl] === cpu.PC) { cpu.halted = true; return false; }
        nextPC = prog.labels[jlbl];
      }
    } else {
      cpu.error = op === '__SYNTAX_ERROR__'
        ? ('Invalid 8051 syntax at line ' + ins.line + ': "' + ins.raw + '"')
        : ('Unsupported 8051 instruction at line ' + ins.line + ': ' + op + ' (' + ins.raw + ')');
      cpu.halted = true;
      return false;
    }

    cpu.PC = nextPC;
    if (cpu.PC >= prog.insts.length || cpu.steps > 2000) cpu.halted = true;
    return !cpu.halted;
  }

  function runProgram(code, initialRam) {
    var cpu = createCPU(initialRam);
    var prog = parseProgram(code);
    while (!cpu.halted && cpu.steps < 2000) {
      stepCPU(cpu, prog);
    }
    return cpu;
  }

  /* =========================================================================
   * 2. 7-SEGMENT COMMON CATHODE / ANODE LOOKUP & DC MOTOR LOGIC
   * ========================================================================= */
  // Standard bit mapping: bit0=a, bit1=b, bit2=c, bit3=d, bit4=e, bit5=f, bit6=g
  var SEG7_CC = [0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F];

  function getSeg7Code(digit, commonAnode) {
    var d = Math.max(0, Math.min(9, parseInt(digit, 10) || 0));
    var cc = SEG7_CC[d];
    return commonAnode ? ((~cc) & 0x7F) : cc;
  }

  /* =========================================================================
   * 3. HARDWARE COMPONENT SVG ILLUSTRATIONS (AT89C51, L293D, 7-SEG, MOTOR)
   * ========================================================================= */
  function svgAT89C51() {
    var left = [
      '1 P1.0', '2 P1.1', '3 P1.2', '4 P1.3', '5 P1.4', '6 P1.5', '7 P1.6', '8 P1.7',
      '9 RST', '10 P3.0(RXD)', '11 P3.1(TXD)', '12 P3.2(INT0)', '13 P3.3(INT1)', '14 P3.4(T0)',
      '15 P3.5(T1)', '16 P3.6(WR)', '17 P3.7(RD)', '18 XTAL2', '19 XTAL1', '20 GND'
    ];
    var right = [
      '40 Vcc (+5V)', '39 P0.0', '38 P0.1', '37 P0.2', '36 P0.3', '35 P0.4', '34 P0.5', '33 P0.6',
      '32 P0.7', '31 EA/VPP', '30 ALE', '29 PSEN', '28 P2.7', '27 P2.6',
      '26 P2.5', '25 P2.4', '24 P2.3', '23 P2.2', '22 P2.1', '21 P2.0'
    ];
    var h = 20 * 14 + 26;
    var s = '<svg viewBox="0 0 320 ' + h + '" role="img" aria-label="8051 / AT89C51 40-pin DIP pinout">';
    s += '<rect x="115" y="10" width="90" height="' + (h - 20) + '" rx="4" fill="#232c27" stroke="#0d1410" stroke-width="1.5"/>';
    s += '<path d="M150,10 A10,10 0 0,0 170,10" fill="none" stroke="#9ec4ab" stroke-width="1.8"/>';
    s += '<text x="160" y="' + (h / 2) + '" text-anchor="middle" font-size="11" font-weight="bold" font-family="ui-monospace,monospace" fill="#e6f5ea">8051</text>';
    s += '<text x="160" y="' + (h / 2 + 14) + '" text-anchor="middle" font-size="9" font-family="ui-monospace,monospace" fill="#a8d6b8">AT89C51</text>';
    for (var i = 0; i < 20; i++) {
      var y = 22 + i * 14;
      s += '<rect x="105" y="' + (y - 3) + '" width="10" height="6" fill="#b8c4bc" stroke="#333" stroke-width="0.6"/>';
      s += '<text x="101" y="' + (y + 3) + '" text-anchor="end" font-size="8.2" font-family="ui-monospace,monospace" fill="#132419">' + left[i] + '</text>';
      s += '<rect x="205" y="' + (y - 3) + '" width="10" height="6" fill="#b8c4bc" stroke="#333" stroke-width="0.6"/>';
      s += '<text x="219" y="' + (y + 3) + '" text-anchor="start" font-size="8.2" font-family="ui-monospace,monospace" fill="#132419">' + right[i] + '</text>';
    }
    s += '</svg>';
    return s;
  }

  function svgL293D() {
    var left = ['1 EN1,2', '2 IN1', '3 OUT1', '4 GND', '5 GND', '6 OUT2', '7 IN2', '8 Vcc2(Motor)'];
    var right = ['16 Vcc1(5V)', '15 IN4', '14 OUT4', '13 GND', '12 GND', '11 OUT3', '10 IN3', '9 EN3,4'];
    var h = 190;
    var s = '<svg viewBox="0 0 280 ' + h + '" role="img" aria-label="L293D 16-pin motor driver pinout">';
    s += '<rect x="102" y="14" width="76" height="162" rx="4" fill="#232c27" stroke="#0d1410" stroke-width="1.5"/>';
    s += '<path d="M132,14 A8,8 0 0,0 148,14" fill="none" stroke="#9ec4ab" stroke-width="1.8"/>';
    s += '<text x="140" y="98" text-anchor="middle" font-size="11" font-weight="bold" font-family="ui-monospace,monospace" fill="#e6f5ea">L293D</text>';
    for (var i = 0; i < 8; i++) {
      var y = 28 + i * 19;
      s += '<rect x="90" y="' + (y - 4) + '" width="12" height="7" fill="#b8c4bc" stroke="#333" stroke-width="0.7"/>';
      s += '<text x="86" y="' + (y + 3) + '" text-anchor="end" font-size="8.8" font-family="ui-monospace,monospace" fill="#132419">' + left[i] + '</text>';
      s += '<rect x="178" y="' + (y - 4) + '" width="12" height="7" fill="#b8c4bc" stroke="#333" stroke-width="0.7"/>';
      s += '<text x="194" y="' + (y + 3) + '" text-anchor="start" font-size="8.8" font-family="ui-monospace,monospace" fill="#132419">' + right[i] + '</text>';
    }
    s += '</svg>';
    return s;
  }

  function svg7SegInteractive(digit, commonAnode) {
    var cc = SEG7_CC[Math.max(0, Math.min(9, digit || 0))];
    var on = function (bit) { return (cc & (1 << bit)) ? '#ff3b3b' : '#26382d'; };
    return (
      '<svg viewBox="0 0 180 220" role="img" aria-label="7-segment display showing ' + digit + '">' +
        '<rect x="20" y="10" width="140" height="200" rx="10" fill="#101c15" stroke="#2f4d3b" stroke-width="2"/>' +
        // a (top)
        '<polygon points="52,28 128,28 118,40 62,40" fill="' + on(0) + '"/>' +
        // b (top-right)
        '<polygon points="132,34 132,104 120,96 120,44" fill="' + on(1) + '"/>' +
        // c (bottom-right)
        '<polygon points="132,116 132,186 120,176 120,124" fill="' + on(2) + '"/>' +
        // d (bottom)
        '<polygon points="52,192 128,192 118,180 62,180" fill="' + on(3) + '"/>' +
        // e (bottom-left)
        '<polygon points="48,116 48,186 60,176 60,124" fill="' + on(4) + '"/>' +
        // f (top-left)
        '<polygon points="48,34 48,104 60,96 60,44" fill="' + on(5) + '"/>' +
        // g (middle)
        '<polygon points="54,110 64,102 116,102 126,110 116,118 64,118" fill="' + on(6) + '"/>' +
        '<text x="90" y="25" text-anchor="middle" font-size="9" fill="#9ec4ab">a</text>' +
        '<text x="142" y="72" font-size="9" fill="#9ec4ab">b</text>' +
        '<text x="142" y="154" font-size="9" fill="#9ec4ab">c</text>' +
        '<text x="90" y="205" text-anchor="middle" font-size="9" fill="#9ec4ab">d</text>' +
        '<text x="34" y="154" font-size="9" fill="#9ec4ab">e</text>' +
        '<text x="34" y="72" font-size="9" fill="#9ec4ab">f</text>' +
        '<text x="90" y="113" text-anchor="middle" font-size="9" fill="#ffffff">g</text>' +
      '</svg>'
    );
  }

  return {
    hex2: hex2,
    hex4: hex4,
    SEG7_CC: SEG7_CC,
    getSeg7Code: getSeg7Code,
    createCPU: createCPU,
    parseProgram: parseProgram,
    stepCPU: stepCPU,
    runProgram: runProgram,
    svgAT89C51: svgAT89C51,
    svgL293D: svgL293D,
    svg7SegInteractive: svg7SegInteractive
  };
}));
