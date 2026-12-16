/* assets/verilog-labs.js
   All 15 SBTET AP Diploma ECE experiments for Subject 4:
   Digital Logic Design through Verilog HDL Lab.
   Single source of truth: the displayed Verilog-2001 design & testbench code
   is ACTUALLY parsed and simulated by window.VerilogEngine to drive the
   block/gate diagram, truth table (with Predict-then-Check), waveform viewer,
   and golden-model self-tests. */
(function (root) {
  'use strict';

  var V = root.VerilogEngine;

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Auto-generate a clean SVG block diagram directly from the parsed Verilog module!
  function svgModuleBlock(designSrc, topModName, isRipple4) {
    try {
      var parsed = V.parseVerilog(designSrc);
      var mod = parsed.modules[topModName] || parsed.modules[parsed.moduleOrder[parsed.moduleOrder.length - 1]];
      if (!mod) return '';
      var ins = mod.ports.filter(function (p) { return p.dir === 'input'; });
      var outs = mod.ports.filter(function (p) { return p.dir !== 'input'; });
      var rows = Math.max(ins.length, outs.length, 2);
      var h = Math.max(120, 44 + rows * 24);
      var midY = h / 2;
      var s = '<svg viewBox="0 0 340 ' + h + '" width="100%" style="max-width:340px;display:block;margin:0 auto;" role="img" aria-label="Verilog module block diagram for ' + escHtml(mod.name) + '">';
      s += '<rect x="92" y="14" width="156" height="' + (h - 28) + '" rx="6" fill="#f1f6f1" stroke="#132419" stroke-width="2"/>';
      s += '<text x="170" y="' + (midY - 4) + '" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#132419">' + escHtml(mod.name) + '</text>';
      s += '<text x="170" y="' + (midY + 12) + '" text-anchor="middle" font-size="8.5" font-family="monospace" fill="#3d5244">' + (mod.gates.length ? (mod.gates.length + ' gates') : (mod.insts.length ? (mod.insts.length + ' instances') : 'RTL module')) + '</text>';

      ins.forEach(function (p, i) {
        var y = 34 + i * 24;
        var wTxt = p.range ? ('[' + (p.range.msb.value ? V.toInt(p.range.msb.value) : '?') + ':0]') : '';
        s += '<line x1="20" y1="' + y + '" x2="92" y2="' + y + '" stroke="#0f6b47" stroke-width="' + (wTxt ? 2.4 : 1.5) + '"/>';
        s += '<text x="16" y="' + (y + 3) + '" text-anchor="end" font-size="9" font-family="monospace" fill="#132419">' + escHtml(p.name) + '</text>';
        s += '<text x="98" y="' + (y + 3) + '" font-size="8.5" font-family="monospace" fill="#3d5244">' + escHtml(p.name + wTxt) + '</text>';
      });

      outs.forEach(function (p, i) {
        var y = 34 + i * 24;
        var wTxt = p.range ? ('[' + (p.range.msb.value ? V.toInt(p.range.msb.value) : '?') + ':0]') : '';
        s += '<line x1="248" y1="' + y + '" x2="320" y2="' + y + '" stroke="#0a4f34" stroke-width="' + (wTxt ? 2.4 : 1.5) + '"/>';
        s += '<text x="242" y="' + (y + 3) + '" text-anchor="end" font-size="8.5" font-family="monospace" fill="#3d5244">' + escHtml(p.name + wTxt) + '</text>';
        s += '<text x="324" y="' + (y + 3) + '" font-size="9" font-family="monospace" fill="#132419">' + escHtml(p.name) + '</text>';
      });
      s += '</svg>';

      if (isRipple4) {
        s += '<svg viewBox="0 0 420 96" width="100%" style="max-width:420px;display:block;margin:0.65rem auto 0;" role="img" aria-label="4-bit ripple carry adder chain">' +
          [0, 1, 2, 3].map(function (k) {
            var x = 28 + k * 96;
            return '<rect x="' + x + '" y="22" width="64" height="44" rx="4" fill="#d7eee2" stroke="#132419" stroke-width="1.5"/>' +
              '<text x="' + (x + 32) + '" y="42" text-anchor="middle" font-size="10" font-family="monospace" font-weight="700">FA ' + k + '</text>' +
              '<text x="' + (x + 32) + '" y="56" text-anchor="middle" font-size="8" font-family="monospace">a[' + k + '],b[' + k + ']</text>' +
              '<line x1="' + (x + 32) + '" y1="66" x2="' + (x + 32) + '" y2="82" stroke="#0f6b47" stroke-width="1.5"/>' +
              '<text x="' + (x + 32) + '" y="93" text-anchor="middle" font-size="8" font-family="monospace">sum[' + k + ']</text>' +
              (k < 3 ? ('<line x1="' + (x + 64) + '" y1="44" x2="' + (x + 96) + '" y2="44" stroke="#b36b00" stroke-width="1.8"/><text x="' + (x + 80) + '" y="39" text-anchor="middle" font-size="8" font-family="monospace">c' + (k + 1) + '</text>') :
                '<line x1="' + (x + 64) + '" y1="44" x2="' + (x + 92) + '" y2="44" stroke="#b36b00" stroke-width="1.8"/><text x="' + (x + 94) + '" y="47" font-size="8" font-family="monospace">cout</text>');
          }).join('') +
          '<line x1="2" y1="44" x2="28" y2="44" stroke="#b36b00" stroke-width="1.8"/><text x="4" y="38" font-size="8" font-family="monospace">cin</text>' +
        '</svg>';
      }
      return s;
    } catch (err) {
      return '<div class="callout callout-warn">Block diagram updates after syntax errors are fixed.</div>';
    }
  }

  // ==================== EXPERIMENT DEFINITIONS (1 to 15) ====================
  var EXPS = {
    1: {
      id: 1,
      section: 'I. Implementing basic logic gates',
      shortTitle: 'Basic Logic Gates (Gate-level, Dataflow & Behavioural)',
      aim: 'Implement basic logic gates',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent Verilog HDL simulator)', 'In-browser Verilog-2001 simulator (Section 5)'],
      theory: 'All seven fundamental Boolean gates — AND (a·b), OR (a+b), NOT (~a), NAND (~(a·b)), NOR (~(a+b)), XOR (a^b), and XNOR (~(a^b)) — can be described in Verilog using Gate-Level primitives, Dataflow continuous assignments (assign), or Behavioural always @(*) blocks.',
      variants: [
        {
          id: 'gate', label: 'Gate-Level', top: 'basic_gates', isSeq: false,
          inCols: ['a', 'b'], outCols: ['y_and', 'y_or', 'y_not', 'y_nand', 'y_nor', 'y_xor', 'y_xnor'],
          design:
'`timescale 1ns/1ps\nmodule basic_gates(\n  input a, b,\n  output y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor\n);\n  and  g1(y_and,  a, b);\n  or   g2(y_or,   a, b);\n  not  g3(y_not,  a);\n  nand g4(y_nand, a, b);\n  nor  g5(y_nor,  a, b);\n  xor  g6(y_xor,  a, b);\n  xnor g7(y_xnor, a, b);\nendmodule\n',
          tb:
'module tb_basic_gates;\n  reg a, b;\n  wire y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor;\n  basic_gates dut(a, b, y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor);\n  initial begin\n    a = 0; b = 0; #10;\n    a = 0; b = 1; #10;\n    a = 1; b = 0; #10;\n    a = 1; b = 1; #10;\n  end\nendmodule\n'
        },
        {
          id: 'dataflow', label: 'Dataflow', top: 'basic_gates', isSeq: false,
          inCols: ['a', 'b'], outCols: ['y_and', 'y_or', 'y_not', 'y_nand', 'y_nor', 'y_xor', 'y_xnor'],
          design:
'`timescale 1ns/1ps\nmodule basic_gates(\n  input a, b,\n  output y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor\n);\n  assign y_and  = a & b;\n  assign y_or   = a | b;\n  assign y_not  = ~a;\n  assign y_nand = ~(a & b);\n  assign y_nor  = ~(a | b);\n  assign y_xor  = a ^ b;\n  assign y_xnor = ~(a ^ b);\nendmodule\n',
          tb:
'module tb_basic_gates;\n  reg a, b;\n  wire y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor;\n  basic_gates dut(a, b, y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor);\n  initial begin\n    a = 0; b = 0; #10;\n    a = 0; b = 1; #10;\n    a = 1; b = 0; #10;\n    a = 1; b = 1; #10;\n  end\nendmodule\n'
        },
        {
          id: 'behav', label: 'Behavioural', top: 'basic_gates', isSeq: false,
          inCols: ['a', 'b'], outCols: ['y_and', 'y_or', 'y_not', 'y_nand', 'y_nor', 'y_xor', 'y_xnor'],
          design:
'`timescale 1ns/1ps\nmodule basic_gates(\n  input a, b,\n  output reg y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor\n);\n  always @(*) begin\n    y_and  = a & b;\n    y_or   = a | b;\n    y_not  = ~a;\n    y_nand = ~(a & b);\n    y_nor  = ~(a | b);\n    y_xor  = a ^ b;\n    y_xnor = ~(a ^ b);\n  end\nendmodule\n',
          tb:
'module tb_basic_gates;\n  reg a, b;\n  wire y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor;\n  basic_gates dut(a, b, y_and, y_or, y_not, y_nand, y_nor, y_xor, y_xnor);\n  initial begin\n    a = 0; b = 0; #10;\n    a = 0; b = 1; #10;\n    a = 1; b = 0; #10;\n    a = 1; b = 1; #10;\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Module Header', to: 'basic_gates(a, b, y_...)', text: 'Declare 1-bit inputs a, b and seven 1-bit outputs (wire for gate/dataflow, output reg for behavioural).' },
        { from: 'Logic Body', to: 'Primitives / assign / always @(*)', text: 'Describe AND, OR, NOT, NAND, NOR, XOR, and XNOR in the chosen abstraction style.' },
        { from: 'Testbench', to: 'tb_basic_gates', text: 'Drive all 4 combinations (00, 01, 10, 11) separated by #10 ns delays.' },
        { from: 'Vivado / ISE Flow', to: 'Run Behavioural Simulation', text: 'Create RTL Project -> Add Design Source -> Add Simulation Source -> Run Behavioural Simulation -> Inspect Waveforms (menu names vary by ISE/Vivado version).' }
      ],
      whatToVary: ['Modelling style tab (Gate-Level, Dataflow, Behavioural)', 'Input vectors a, b in testbench', 'Waveform cursor positions T1 and T2'],
      whatToObserve: ['All 3 modelling styles produce identical waveforms and truth tables', 'NAND/NOR are exact complements of AND/OR; XNOR is complement of XOR'],
      workedExample: 'For a=1, b=0: AND=0, OR=1, NOT(a)=0, NAND=1, NOR=0, XOR=1, XNOR=0.',
      expectedResult: 'All seven basic logic gates match their Boolean truth tables across gate-level, dataflow, and behavioural descriptions.',
      conclusion: 'Basic logic gates were modelled in all three Verilog abstraction levels and verified via simulation.',
      viva: [
        { q: 'What are the three main modelling styles in Verilog HDL?', a: 'Gate-level (structural), Dataflow (continuous assign), and Behavioural (always procedural blocks).' },
        { q: 'In Verilog gate primitives like and g1(y, a, b), which port comes first?', a: 'The output port always comes first, followed by the input ports.' },
        { q: 'Why must outputs assigned inside always @(*) be declared as reg?', a: 'Verilog requires procedural targets inside always or initial blocks to be variable types (reg or integer), even when synthesizing combinational logic.' },
        { q: 'Which gates are universal gates?', a: 'NAND and NOR, because any Boolean function can be constructed using only NAND or only NOR gates.' },
        { q: 'What does `timescale 1ns/1ps mean?', a: '1ns is the time unit for #delays and 1ps is the simulation time precision.' }
      ]
    },

    2: {
      id: 2,
      section: 'I. Implementing basic logic gates',
      shortTitle: 'Adders (Half Adder & Full Adder)',
      aim: 'Implement adders (half adder and full adder)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'Half Adder: Sum = a ^ b, Carry = a & b. Full Adder: Sum = a ^ b ^ cin, Cout = (a & b) | (cin & (a ^ b)). Shown in Gate-level, Dataflow, and Behavioural styles.',
      variants: [
        {
          id: 'ha_gate', label: 'Half Adder (Gate)', top: 'half_adder', isSeq: false,
          inCols: ['a', 'b'], outCols: ['sum', 'carry'],
          design: '`timescale 1ns/1ps\nmodule half_adder(input a, b, output sum, carry);\n  xor g1(sum, a, b);\n  and g2(carry, a, b);\nendmodule\n',
          tb: 'module tb_ha;\n  reg a, b;\n  wire sum, carry;\n  half_adder dut(a, b, sum, carry);\n  initial begin\n    a=0; b=0; #10;\n    a=0; b=1; #10;\n    a=1; b=0; #10;\n    a=1; b=1; #10;\n  end\nendmodule\n'
        },
        {
          id: 'ha_df', label: 'Half Adder (Dataflow)', top: 'half_adder', isSeq: false,
          inCols: ['a', 'b'], outCols: ['sum', 'carry'],
          design: '`timescale 1ns/1ps\nmodule half_adder(input a, b, output sum, carry);\n  assign sum   = a ^ b;\n  assign carry = a & b;\nendmodule\n',
          tb: 'module tb_ha;\n  reg a, b; wire sum, carry;\n  half_adder dut(a, b, sum, carry);\n  initial begin a=0;b=0;#10; a=0;b=1;#10; a=1;b=0;#10; a=1;b=1;#10; end\nendmodule\n'
        },
        {
          id: 'fa_gate', label: 'Full Adder (Gate)', top: 'full_adder', isSeq: false,
          inCols: ['a', 'b', 'cin'], outCols: ['sum', 'cout'],
          design: '`timescale 1ns/1ps\nmodule full_adder(input a, b, cin, output sum, cout);\n  wire w1, w2, w3;\n  xor g1(w1, a, b);\n  xor g2(sum, w1, cin);\n  and g3(w2, a, b);\n  and g4(w3, w1, cin);\n  or  g5(cout, w2, w3);\nendmodule\n',
          tb: 'module tb_fa;\n  reg a, b, cin; wire sum, cout;\n  integer i;\n  full_adder dut(a, b, cin, sum, cout);\n  initial begin\n    for (i = 0; i < 8; i = i + 1) begin\n      {a, b, cin} = i; #10;\n    end\n  end\nendmodule\n'
        },
        {
          id: 'fa_behav', label: 'Full Adder (Behavioural)', top: 'full_adder', isSeq: false,
          inCols: ['a', 'b', 'cin'], outCols: ['sum', 'cout'],
          design: '`timescale 1ns/1ps\nmodule full_adder(input a, b, cin, output reg sum, cout);\n  always @(*) begin\n    {cout, sum} = a + b + cin;\n  end\nendmodule\n',
          tb: 'module tb_fa;\n  reg a, b, cin; wire sum, cout;\n  integer i;\n  full_adder dut(a, b, cin, sum, cout);\n  initial begin\n    for (i = 0; i < 8; i = i + 1) begin\n      {a, b, cin} = i; #10;\n    end\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Ports', to: 'a, b [, cin] -> sum, carry/cout', text: 'Define 2 inputs for Half Adder or 3 inputs for Full Adder.' },
        { from: 'Boolean Logic', to: 'XOR + AND + OR / {cout, sum} = a+b+cin', text: 'Implement using gate primitives, continuous assign, or behavioural concatenation.' },
        { from: 'Testbench', to: 'for (i = 0; i < 8; i = i + 1)', text: 'Exhaustively sweep all 4 (HA) or 8 (FA) input combinations.' }
      ],
      whatToVary: ['Variant tab (Half Adder Gate/Dataflow, Full Adder Gate/Behavioural)', 'Input vectors in testbench'],
      whatToObserve: ['Sum=1 when an odd number of inputs are 1', 'Cout=1 when two or more inputs are 1'],
      workedExample: 'Full Adder with a=1, b=1, cin=1: Sum = 1^1^1 = 1, Cout = (1&1)|(1&(1^1)) = 1 (binary 11 = decimal 3).',
      expectedResult: 'Half Adder (4 rows) and Full Adder (8 rows) match theoretical binary addition truth tables.',
      conclusion: 'Half Adder and Full Adder were implemented across gate-level, dataflow, and behavioural Verilog styles.',
      viva: [
        { q: 'Why can a Half Adder not be cascaded directly for multi-bit addition?', a: 'It has no carry-in (cin) port to accept the carry from the previous lower-order bit.' },
        { q: 'How many Half Adders and OR gates build one Full Adder?', a: 'Two Half Adders and one OR gate.' },
        { q: 'What does {cout, sum} = a + b + cin do in Verilog?', a: 'Concatenates cout (MSB) and sum (LSB) into a 2-bit target receiving the arithmetic sum of the three 1-bit inputs.' },
        { q: 'For a=1, b=0, cin=1, what are sum and cout?', a: 'sum = 0, cout = 1.' },
        { q: 'Is wire needed between gates in gate-level Full Adder?', a: 'Yes, internal wires (w1, w2, w3) connect intermediate gate outputs to downstream gate inputs.' }
      ]
    },

    3: {
      id: 3,
      section: 'I. Implementing basic logic gates',
      shortTitle: 'Subtractors (Half Subtractor & Full Subtractor)',
      aim: 'Implement subtractors (half subtractor and full subtractor)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'Half Subtractor (a − b): Diff = a ^ b, Borrow = (~a) & b. Full Subtractor (a − b − bin): Diff = a ^ b ^ bin, Bout = ((~a) & b) | ((~(a ^ b)) & bin).',
      variants: [
        {
          id: 'hs_gate', label: 'Half Subtractor (Gate)', top: 'half_sub', isSeq: false,
          inCols: ['a', 'b'], outCols: ['diff', 'borrow'],
          design: '`timescale 1ns/1ps\nmodule half_sub(input a, b, output diff, borrow);\n  wire na;\n  xor g1(diff, a, b);\n  not g2(na, a);\n  and g3(borrow, na, b);\nendmodule\n',
          tb: 'module tb_hs;\n  reg a, b; wire diff, borrow;\n  half_sub dut(a, b, diff, borrow);\n  initial begin a=0;b=0;#10; a=0;b=1;#10; a=1;b=0;#10; a=1;b=1;#10; end\nendmodule\n'
        },
        {
          id: 'hs_df', label: 'Half Subtractor (Dataflow)', top: 'half_sub', isSeq: false,
          inCols: ['a', 'b'], outCols: ['diff', 'borrow'],
          design: '`timescale 1ns/1ps\nmodule half_sub(input a, b, output diff, borrow);\n  assign diff   = a ^ b;\n  assign borrow = (~a) & b;\nendmodule\n',
          tb: 'module tb_hs;\n  reg a, b; wire diff, borrow;\n  half_sub dut(a, b, diff, borrow);\n  initial begin a=0;b=0;#10; a=0;b=1;#10; a=1;b=0;#10; a=1;b=1;#10; end\nendmodule\n'
        },
        {
          id: 'fs_gate', label: 'Full Subtractor (Gate)', top: 'full_sub', isSeq: false,
          inCols: ['a', 'b', 'bin'], outCols: ['diff', 'bout'],
          design: '`timescale 1ns/1ps\nmodule full_sub(input a, b, bin, output diff, bout);\n  wire w1, na, nw1, b1, b2;\n  xor g1(w1, a, b);\n  xor g2(diff, w1, bin);\n  not g3(na, a);\n  and g4(b1, na, b);\n  not g5(nw1, w1);\n  and g6(b2, nw1, bin);\n  or  g7(bout, b1, b2);\nendmodule\n',
          tb: 'module tb_fs;\n  reg a, b, bin; wire diff, bout;\n  integer i;\n  full_sub dut(a, b, bin, diff, bout);\n  initial begin\n    for (i = 0; i < 8; i = i + 1) begin\n      {a, b, bin} = i; #10;\n    end\n  end\nendmodule\n'
        },
        {
          id: 'fs_behav', label: 'Full Subtractor (Behavioural)', top: 'full_sub', isSeq: false,
          inCols: ['a', 'b', 'bin'], outCols: ['diff', 'bout'],
          design: '`timescale 1ns/1ps\nmodule full_sub(input a, b, bin, output reg diff, bout);\n  always @(*) begin\n    diff = a ^ b ^ bin;\n    bout = ((~a) & b) | ((~(a ^ b)) & bin);\n  end\nendmodule\n',
          tb: 'module tb_fs;\n  reg a, b, bin; wire diff, bout;\n  integer i;\n  full_sub dut(a, b, bin, diff, bout);\n  initial begin\n    for (i = 0; i < 8; i = i + 1) begin\n      {a, b, bin} = i; #10;\n    end\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Ports', to: 'a, b [, bin] -> diff, borrow/bout', text: 'Declare minuend a, subtrahend b, optional borrow-in bin, and diff/borrow outputs.' },
        { from: 'Logic', to: 'Diff = a^b^bin, Bout = (~a&b)|(~(a^b)&bin)', text: 'Note that Diff is identical to Adder Sum, while Borrow inverts a.' },
        { from: 'Verification', to: 'All 4 / 8 input rows', text: 'Simulate and check every row in the Predict-then-Check table.' }
      ],
      whatToVary: ['Variant tab (Half/Full Subtractor in Gate/Dataflow/Behavioural)', 'Input vectors'],
      whatToObserve: ['Borrow=1 whenever a < (b + bin)', 'Diff matches odd parity of inputs'],
      workedExample: 'Full Subtractor with a=0, b=1, bin=1: 0 − 1 − 1 = −2 -> Diff = 0, Bout = 1.',
      expectedResult: 'Half and Full Subtractor outputs match their Boolean truth tables across all styles.',
      conclusion: 'Half Subtractor and Full Subtractor were verified in gate-level, dataflow, and behavioural Verilog.',
      viva: [
        { q: 'How does Half Subtractor differ from Half Adder?', a: 'Diff = Sum = a ^ b is identical, but Borrow = (~a) & b instead of Carry = a & b.' },
        { q: 'When is Bout = 1 in a Full Subtractor?', a: 'Whenever a < b + bin (specifically inputs 001, 010, 011, and 111).' },
        { q: 'How can subtraction be performed using an adder in hardware?', a: 'By adding the 2\'s complement of b: a + (~b) + 1.' },
        { q: 'What is the output of Full Subtractor for a=1, b=1, bin=1?', a: 'diff = 1, bout = 1.' },
        { q: 'How many Half Subtractors build one Full Subtractor?', a: 'Two Half Subtractors and one OR gate.' }
      ]
    },

    4: {
      id: 4,
      section: 'II. Combinational circuits',
      shortTitle: '4-Bit Parallel Adder (Ripple-Carry Hierarchy)',
      aim: 'Implement 4-bit parallel adder',
      isRipple4: true,
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'A 4-bit ripple-carry parallel adder cascades four 1-bit Full Adder instances (fa0..fa3) where cout of stage k feeds cin of stage k+1: {cout, sum[3:0]} = a[3:0] + b[3:0] + cin.',
      variants: [
        {
          id: 'rca4', label: '4-Bit Ripple-Carry Adder', top: 'parallel_adder4', isSeq: false,
          inCols: ['a', 'b', 'cin'], outCols: ['sum', 'cout'],
          design:
'`timescale 1ns/1ps\nmodule full_adder(input a, b, cin, output sum, cout);\n  wire w1, w2, w3;\n  xor g1(w1, a, b);\n  xor g2(sum, w1, cin);\n  and g3(w2, a, b);\n  and g4(w3, w1, cin);\n  or  g5(cout, w2, w3);\nendmodule\n\nmodule parallel_adder4(input [3:0] a, b, input cin, output [3:0] sum, output cout);\n  wire c1, c2, c3;\n  full_adder fa0(.a(a[0]), .b(b[0]), .cin(cin), .sum(sum[0]), .cout(c1));\n  full_adder fa1(.a(a[1]), .b(b[1]), .cin(c1),  .sum(sum[1]), .cout(c2));\n  full_adder fa2(.a(a[2]), .b(b[2]), .cin(c2),  .sum(sum[2]), .cout(c3));\n  full_adder fa3(.a(a[3]), .b(b[3]), .cin(c3),  .sum(sum[3]), .cout(cout));\nendmodule\n',
          tb:
'module tb_adder4;\n  reg [3:0] a, b;\n  reg cin;\n  wire [3:0] sum;\n  wire cout;\n  parallel_adder4 dut(.a(a), .b(b), .cin(cin), .sum(sum), .cout(cout));\n  initial begin\n    a=4\'d0;  b=4\'d0;  cin=0; #10;\n    a=4\'d5;  b=4\'d6;  cin=0; #10;\n    a=4\'d9;  b=4\'d7;  cin=0; #10;\n    a=4\'d9;  b=4\'d7;  cin=1; #10;\n    a=4\'d15; b=4\'d15; cin=1; #10;\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Sub-module', to: 'full_adder', text: 'Define the 1-bit gate-level Full Adder building block.' },
        { from: 'Top Module', to: 'parallel_adder4(a[3:0], b[3:0], cin)', text: 'Declare 4-bit vectors a, b, sum and internal carry wires c1, c2, c3.' },
        { from: 'Instantiation', to: 'fa0 .. fa3', text: 'Connect fa0..fa3 in a ripple-carry chain using named port mapping.' }
      ],
      whatToVary: ['4-bit operands a[3:0], b[3:0], and cin in testbench', 'Waveform radix (BIN / HEX / DEC)'],
      whatToObserve: ['{cout, sum} equals a + b + cin across 0..31', 'Cout = 1 whenever a + b + cin >= 16'],
      workedExample: 'a = 4\'d9 (1001), b = 4\'d7 (0111), cin = 1: 9 + 7 + 1 = 17 -> cout = 1, sum = 4\'b0001 (1).',
      expectedResult: 'The structural 4-bit ripple-carry adder matches binary addition for all 512 input combinations.',
      conclusion: 'Hierarchical structural Verilog design of a 4-bit parallel adder using four Full Adder instances was verified.',
      viva: [
        { q: 'Why is this circuit called a ripple-carry adder?', a: 'The carry output of each stage must ripple sequentially through fa0 -> fa1 -> fa2 -> fa3 before the MSB sum and cout stabilize.' },
        { q: 'What is the maximum sum a 4-bit adder with cin can produce?', a: '15 + 15 + 1 = 31 (cout=1, sum=4\'b1111).' },
        { q: 'How does a Carry-Lookahead Adder (CLA) improve speed?', a: 'It computes carry bits in parallel using Generate (Gi = Ai·Bi) and Propagate (Pi = Ai^Bi) logic.' },
        { q: 'What is the advantage of named port mapping (.a(a[0])) over positional?', a: 'Named port mapping prevents accidental wire-order bugs when a module has many ports.' },
        { q: 'How many total input combinations exist for a 4-bit parallel adder with cin?', a: '2^9 = 512 combinations (4 + 4 + 1 = 9 input bits).' }
      ]
    },

    5: {
      id: 5,
      section: 'II. Combinational circuits',
      shortTitle: 'Multiplexers (2:1, 4:1 and 8:1 MUX)',
      aim: 'Implement multiplexers (2:1, 4:1 and 8:1 MUX)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'An N:1 multiplexer routes one of N data inputs to a single output y based on log2(N) select lines: 2:1 uses 1 select bit, 4:1 uses 2 select bits, and 8:1 uses 3 select bits.',
      variants: [
        {
          id: 'mux2', label: '2:1 MUX', top: 'mux2to1', isSeq: false,
          inCols: ['sel', 'd'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule mux2to1(input [1:0] d, input sel, output y);\n  assign y = sel ? d[1] : d[0];\nendmodule\n',
          tb: 'module tb_mux2;\n  reg [1:0] d; reg sel; wire y;\n  mux2to1 dut(d, sel, y);\n  initial begin d=2\'b10; sel=0;#10; sel=1;#10; d=2\'b01; sel=0;#10; sel=1;#10; end\nendmodule\n'
        },
        {
          id: 'mux4', label: '4:1 MUX', top: 'mux4to1', isSeq: false,
          inCols: ['sel', 'd'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule mux4to1(input [3:0] d, input [1:0] sel, output reg y);\n  always @(*) begin\n    case (sel)\n      2\'b00: y = d[0];\n      2\'b01: y = d[1];\n      2\'b10: y = d[2];\n      2\'b11: y = d[3];\n      default: y = 1\'b0;\n    endcase\n  end\nendmodule\n',
          tb: 'module tb_mux4;\n  reg [3:0] d; reg [1:0] sel; wire y; integer i;\n  mux4to1 dut(d, sel, y);\n  initial begin\n    d = 4\'b1010;\n    for (i = 0; i < 4; i = i + 1) begin sel = i; #10; end\n  end\nendmodule\n'
        },
        {
          id: 'mux8', label: '8:1 MUX', top: 'mux8to1', isSeq: false,
          inCols: ['sel', 'd'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule mux8to1(input [7:0] d, input [2:0] sel, output reg y);\n  always @(*) begin\n    case (sel)\n      3\'d0: y = d[0];\n      3\'d1: y = d[1];\n      3\'d2: y = d[2];\n      3\'d3: y = d[3];\n      3\'d4: y = d[4];\n      3\'d5: y = d[5];\n      3\'d6: y = d[6];\n      3\'d7: y = d[7];\n      default: y = 1\'b0;\n    endcase\n  end\nendmodule\n',
          tb: 'module tb_mux8;\n  reg [7:0] d; reg [2:0] sel; wire y; integer i;\n  mux8to1 dut(d, sel, y);\n  initial begin\n    d = 8\'b1011_0100;\n    for (i = 0; i < 8; i = i + 1) begin sel = i; #10; end\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Ports', to: 'd[N-1:0], sel -> y', text: 'Define data vector d, select bus sel, and 1-bit output y.' },
        { from: 'Selection Logic', to: 'Ternary ?: / case (sel)', text: 'Include a default branch in case statements to avoid unintended latches.' },
        { from: 'Testbench', to: 'Sweep sel = 0..N-1', text: 'Apply a known pattern on d (e.g., 8\'b1011_0100) and step sel through every channel.' }
      ],
      whatToVary: ['Variant tab (2:1, 4:1, 8:1 MUX)', 'Data pattern d and select bus sel'],
      whatToObserve: ['Output y equals d[sel] for every select code'],
      workedExample: '8:1 MUX with d = 8\'b1011_0100 and sel = 3\'d5: y = d[5] = 1.',
      expectedResult: '2:1, 4:1, and 8:1 multiplexers route the selected input bit cleanly to y.',
      conclusion: 'Multiplexers (2:1, 4:1, 8:1) were implemented using ternary and case statements and verified.',
      viva: [
        { q: 'How many select lines are required for a 16:1 MUX?', a: 'log2(16) = 4 select lines.' },
        { q: 'Why include a default clause inside a combinational case statement?', a: 'To prevent synthesis tools from inferring an unwanted latch if any case value is uncovered.' },
        { q: 'How many 2:1 MUXes are needed to build an 8:1 MUX?', a: '7 (4 + 2 + 1 = 7).' },
        { q: 'Why is a MUX called a universal logic element?', a: 'Any Boolean function of n variables can be implemented directly using a 2^n:1 (or 2^(n-1):1) MUX.' },
        { q: 'What is the output of 4:1 MUX when d=4\'b1010 and sel=2\'b10?', a: 'y = d[2] = 0.' }
      ]
    },

    6: {
      id: 6,
      section: 'II. Combinational circuits',
      shortTitle: 'Demultiplexers (1:2, 1:4 and 1:8 DEMUX)',
      aim: 'Implement demultiplexers (1:2, 1:4 and 1:8 DEMUX)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'A 1:N demultiplexer routes a single input din to one of N outputs y[N-1:0] selected by sel, while all unselected outputs remain 0.',
      variants: [
        {
          id: 'demux2', label: '1:2 DEMUX', top: 'demux1to2', isSeq: false,
          inCols: ['din', 'sel'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule demux1to2(input din, sel, output reg [1:0] y);\n  always @(*) begin\n    y = 2\'b00;\n    y[sel] = din;\n  end\nendmodule\n',
          tb: 'module tb_demux2;\n  reg din, sel; wire [1:0] y;\n  demux1to2 dut(din, sel, y);\n  initial begin din=1; sel=0;#10; sel=1;#10; din=0; sel=0;#10; sel=1;#10; end\nendmodule\n'
        },
        {
          id: 'demux4', label: '1:4 DEMUX', top: 'demux1to4', isSeq: false,
          inCols: ['din', 'sel'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule demux1to4(input din, input [1:0] sel, output reg [3:0] y);\n  always @(*) begin\n    y = 4\'b0000;\n    y[sel] = din;\n  end\nendmodule\n',
          tb: 'module tb_demux4;\n  reg din; reg [1:0] sel; wire [3:0] y; integer i;\n  demux1to4 dut(din, sel, y);\n  initial begin din=1; for (i=0; i<4; i=i+1) begin sel=i; #10; end end\nendmodule\n'
        },
        {
          id: 'demux8', label: '1:8 DEMUX', top: 'demux1to8', isSeq: false,
          inCols: ['din', 'sel'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule demux1to8(input din, input [2:0] sel, output reg [7:0] y);\n  always @(*) begin\n    y = 8\'b0000_0000;\n    y[sel] = din;\n  end\nendmodule\n',
          tb: 'module tb_demux8;\n  reg din; reg [2:0] sel; wire [7:0] y; integer i;\n  demux1to8 dut(din, sel, y);\n  initial begin din=1; for (i=0; i<8; i=i+1) begin sel=i; #10; end end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Default Clear', to: 'y = 0', text: 'Always clear y = 0 at the top of always @(*) so unselected outputs stay 0 and no latches are inferred.' },
        { from: 'Routing', to: 'y[sel] = din', text: 'Assign din to the bit index selected by sel.' },
        { from: 'Verification', to: 'din = 1, sel = 0..N-1', text: 'Verify a walking-1 moves across y[0]..y[N-1] when din = 1, and y = 0 when din = 0.' }
      ],
      whatToVary: ['Variant tab (1:2, 1:4, 1:8 DEMUX)', 'Data input din and select bus sel'],
      whatToObserve: ['Only y[sel] equals din; all other output bits are 0'],
      workedExample: '1:8 DEMUX with din = 1 and sel = 3\'d5: y = 8\'b0010_0000 (0x20).',
      expectedResult: '1:2, 1:4, and 1:8 demultiplexers route din to the exact selected output line.',
      conclusion: 'Demultiplexers (1:2, 1:4, 1:8) were designed in Verilog and verified exhaustively.',
      viva: [
        { q: 'How is a DEMUX related to a Decoder with Enable?', a: 'A 1:N DEMUX is functionally identical to an log2(N):N Decoder where the data input din acts as the Enable.' },
        { q: 'Why do we write y = 0 before y[sel] = din inside always @(*)?', a: 'Without clearing y first, unselected bits would retain old values, inferring latches.' },
        { q: 'What is y for a 1:4 DEMUX when din = 0 and sel = 2\'b11?', a: 'y = 4\'b0000.' },
        { q: 'Give one real-world application of a demultiplexer.', a: 'Serial-to-parallel data distribution, memory chip-select routing, and time-division demultiplexing.' },
        { q: 'How many select lines does a 1:8 DEMUX have?', a: '3 select lines (2^3 = 8 outputs).' }
      ]
    },

    7: {
      id: 7,
      section: 'II. Combinational circuits',
      shortTitle: 'Decoders (1:2, 2:4 and 3:8 Decoder)',
      aim: 'Implement decoders (1:2, 2:4 and 3:8 decoder)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'An n:2^n active-HIGH binary decoder activates exactly one output line y[in] = 1 when enable en = 1, and outputs all zeros when en = 0.',
      variants: [
        {
          id: 'dec12', label: '1:2 Decoder', top: 'dec1to2', isSeq: false,
          inCols: ['en', 'a'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule dec1to2(input en, a, output reg [1:0] y);\n  always @(*) begin\n    if (!en) y = 2\'b00;\n    else y = (a == 1\'b0) ? 2\'b01 : 2\'b10;\n  end\nendmodule\n',
          tb: 'module tb_dec12;\n  reg en, a; wire [1:0] y;\n  dec1to2 dut(en, a, y);\n  initial begin en=0;a=0;#10; en=1;a=0;#10; a=1;#10; end\nendmodule\n'
        },
        {
          id: 'dec24', label: '2:4 Decoder', top: 'dec2to4', isSeq: false,
          inCols: ['en', 'a'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule dec2to4(input en, input [1:0] a, output reg [3:0] y);\n  always @(*) begin\n    if (!en) y = 4\'b0000;\n    else y = 4\'b0001 << a;\n  end\nendmodule\n',
          tb: 'module tb_dec24;\n  reg en; reg [1:0] a; wire [3:0] y; integer i;\n  dec2to4 dut(en, a, y);\n  initial begin en=0; a=0; #10; en=1; for (i=0;i<4;i=i+1) begin a=i; #10; end end\nendmodule\n'
        },
        {
          id: 'dec38', label: '3:8 Decoder', top: 'dec3to8', isSeq: false,
          inCols: ['en', 'a'], outCols: ['y'],
          design: '`timescale 1ns/1ps\nmodule dec3to8(input en, input [2:0] a, output reg [7:0] y);\n  always @(*) begin\n    if (!en) y = 8\'b0000_0000;\n    else y = 8\'b0000_0001 << a;\n  end\nendmodule\n',
          tb: 'module tb_dec38;\n  reg en; reg [2:0] a; wire [7:0] y; integer i;\n  dec3to8 dut(en, a, y);\n  initial begin en=0; a=0; #10; en=1; for (i=0;i<8;i=i+1) begin a=i; #10; end end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Enable Check', to: 'if (!en) y = 0', text: 'Gate all outputs off when en = 0.' },
        { from: 'One-Hot Shift', to: '1 << a', text: 'Shift 1 left by binary input a to produce the active-HIGH one-hot output.' },
        { from: 'Verification', to: 'en=0, then en=1 for all codes', text: 'Confirm one-hot output bits y[0]..y[2^n-1].' }
      ],
      whatToVary: ['Variant tab (1:2, 2:4, 3:8 Decoder)', 'Enable en and binary code a'],
      whatToObserve: ['y = 0 when en = 0; single bit y[a] = 1 when en = 1'],
      workedExample: '3:8 Decoder with en = 1, a = 3\'b101 (5): y = 8\'b0010_0000 (0x20).',
      expectedResult: '1:2, 2:4, and 3:8 decoders produce exact one-hot outputs when enabled.',
      conclusion: 'Active-HIGH binary decoders (1:2, 2:4, 3:8) with enable control were verified.',
      viva: [
        { q: 'What is the output of a 3:8 active-HIGH decoder for en=1, a=3\'b110?', a: '8\'b0100_0000 (y[6] = 1).' },
        { q: 'How does the commercial 74LS138 3:8 decoder differ from this active-HIGH model?', a: '74LS138 has active-LOW outputs (only the selected output goes 0) and three enable pins (G1, G2A\', G2B\').' },
        { q: 'How can two 2:4 decoders build a 3:8 decoder?', a: 'Use the MSB a[2] to enable the upper 2:4 decoder and ~a[2] to enable the lower 2:4 decoder.' },
        { q: 'Where are decoders used in microprocessors?', a: 'Memory address decoding (chip-select generation) and instruction opcode decoding.' },
        { q: 'How many outputs are HIGH simultaneously in a valid binary decoder?', a: 'Exactly one when enabled (one-hot), or zero when disabled.' }
      ]
    },

    8: {
      id: 8,
      section: 'II. Combinational circuits',
      shortTitle: 'Encoders (2:1, 4:2 & 8:3 — Binary & Priority)',
      aim: 'Implement encoders (2:1, 4:2 and 8:3 encoder)',
      noteHtml: '<strong>Syllabus Note (confirm against lab manual):</strong> A "2:1 encoder" is unusual in standard digital logic (an encoder normally has 2<sup>n</sup> inputs to n outputs; 2:1 has 2 inputs to 1 output). It is implemented below alongside both standard 4:2/8:3 binary encoders and <strong>4:2 / 8:3 priority encoders</strong> (with a <code>valid</code> flag using <code>casez</code>).',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'An encoder converts 2^n input lines into an n-bit binary code. A plain binary encoder assumes only one input is HIGH at a time; a Priority Encoder uses casez to encode the highest-priority active bit and sets valid = 1 whenever any input is HIGH.',
      variants: [
        {
          id: 'enc21', label: '2:1 Encoder (Unusual)', top: 'enc2to1', isSeq: false,
          inCols: ['d'], outCols: ['y', 'valid'],
          design: '`timescale 1ns/1ps\n// Note: 2:1 encoder is unusual; encodes d[1] over d[0] with valid flag\nmodule enc2to1(input [1:0] d, output reg y, valid);\n  always @(*) begin\n    casez (d)\n      2\'b1?: begin y = 1\'b1; valid = 1\'b1; end\n      2\'b01: begin y = 1\'b0; valid = 1\'b1; end\n      default: begin y = 1\'b0; valid = 1\'b0; end\n    endcase\n  end\nendmodule\n',
          tb: 'module tb_enc21;\n  reg [1:0] d; wire y, valid; integer i;\n  enc2to1 dut(d, y, valid);\n  initial begin for (i=0;i<4;i=i+1) begin d=i; #10; end end\nendmodule\n'
        },
        {
          id: 'enc42p', label: '4:2 Priority Encoder', top: 'penc4to2', isSeq: false,
          inCols: ['d'], outCols: ['y', 'valid'],
          design: '`timescale 1ns/1ps\nmodule penc4to2(input [3:0] d, output reg [1:0] y, output reg valid);\n  always @(*) begin\n    casez (d)\n      4\'b1???: begin y = 2\'d3; valid = 1\'b1; end\n      4\'b01??: begin y = 2\'d2; valid = 1\'b1; end\n      4\'b001?: begin y = 2\'d1; valid = 1\'b1; end\n      4\'b0001: begin y = 2\'d0; valid = 1\'b1; end\n      default: begin y = 2\'d0; valid = 1\'b0; end\n    endcase\n  end\nendmodule\n',
          tb: 'module tb_penc42;\n  reg [3:0] d; wire [1:0] y; wire valid;\n  penc4to2 dut(d, y, valid);\n  initial begin d=4\'b0000;#10; d=4\'b0001;#10; d=4\'b0010;#10; d=4\'b0101;#10; d=4\'b1011;#10; end\nendmodule\n'
        },
        {
          id: 'enc83p', label: '8:3 Priority Encoder', top: 'penc8to3', isSeq: false,
          inCols: ['d'], outCols: ['y', 'valid'],
          design: '`timescale 1ns/1ps\nmodule penc8to3(input [7:0] d, output reg [2:0] y, output reg valid);\n  always @(*) begin\n    casez (d)\n      8\'b1???????: begin y = 3\'d7; valid = 1\'b1; end\n      8\'b01??????: begin y = 3\'d6; valid = 1\'b1; end\n      8\'b001?????: begin y = 3\'d5; valid = 1\'b1; end\n      8\'b0001????: begin y = 3\'d4; valid = 1\'b1; end\n      8\'b00001???: begin y = 3\'d3; valid = 1\'b1; end\n      8\'b000001??: begin y = 3\'d2; valid = 1\'b1; end\n      8\'b0000001?: begin y = 3\'d1; valid = 1\'b1; end\n      8\'b00000001: begin y = 3\'d0; valid = 1\'b1; end\n      default:     begin y = 3\'d0; valid = 1\'b0; end\n    endcase\n  end\nendmodule\n',
          tb: 'module tb_penc83;\n  reg [7:0] d; wire [2:0] y; wire valid;\n  penc8to3 dut(d, y, valid);\n  initial begin\n    d=8\'b0000_0000;#10; d=8\'b0000_0001;#10; d=8\'b0000_0101;#10; d=8\'b0010_1000;#10; d=8\'b1000_0010;#10;\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Priority Ordering', to: 'casez (d)', text: 'Use casez with ? don\'t-care wildcards so the highest active MSB wins.' },
        { from: 'Valid Output', to: 'valid = 1\'b0 when d == 0', text: 'Distinguish "all inputs 0" (valid=0) from "input d[0] active" (y=0, valid=1).' },
        { from: 'Testbench', to: 'Single-hot and multi-hot inputs', text: 'Test simultaneous active inputs (e.g., d=4\'b1011) to confirm MSB priority.' }
      ],
      whatToVary: ['Variant tab (2:1, 4:2 Priority, 8:3 Priority)', 'Single-bit and multi-bit active inputs'],
      whatToObserve: ['y equals index of highest active bit', 'valid=0 only when all input bits are 0'],
      workedExample: '8:3 Priority Encoder with d = 8\'b0010_1000 (bits 5 and 3 active): highest bit is 5 -> y = 3\'d5 (101), valid = 1.',
      expectedResult: '2:1, 4:2, and 8:3 priority encoders output the highest-priority bit index and valid flag.',
      conclusion: 'Encoders with priority resolution and valid flags were implemented using casez and verified.',
      viva: [
        { q: 'Why does a priority encoder need a valid output?', a: 'To distinguish d = 0000 (no input active, valid=0) from d = 0001 (input 0 active, y=0, valid=1).' },
        { q: 'What does ? mean inside a Verilog casez statement?', a: 'It represents a don\'t-care bit that matches 0, 1, or z during pattern matching.' },
        { q: 'What problem occurs in a plain (non-priority) encoder when two inputs are HIGH simultaneously?', a: 'The output code becomes ambiguous or invalid (defaulting to x or 0).' },
        { q: 'Give a practical application of an 8:3 priority encoder.', a: 'Interrupt controller prioritizing 8 hardware interrupt requests (IRQ0–IRQ7).' },
        { q: 'Why is a 2:1 encoder unusual?', a: 'A 2:1 encoder only has 1 output bit (y = d[1]), so without a valid flag it cannot distinguish d=00 from d=01.' }
      ]
    },

    9: {
      id: 9,
      section: 'II. Combinational circuits',
      shortTitle: 'Magnitude Comparator (2-bit and 4-bit)',
      aim: 'Implement comparator (2-bit and 4-bit)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'A magnitude comparator compares two unsigned binary numbers A and B and asserts exactly one of three mutually exclusive flags: gt (A > B), eq (A == B), or lt (A < B).',
      variants: [
        {
          id: 'cmp2', label: '2-Bit Comparator', top: 'comp2bit', isSeq: false,
          inCols: ['a', 'b'], outCols: ['gt', 'eq', 'lt'],
          design: '`timescale 1ns/1ps\nmodule comp2bit(input [1:0] a, b, output gt, eq, lt);\n  assign gt = (a > b);\n  assign eq = (a == b);\n  assign lt = (a < b);\nendmodule\n',
          tb: 'module tb_cmp2;\n  reg [1:0] a, b; wire gt, eq, lt; integer i, j;\n  comp2bit dut(a, b, gt, eq, lt);\n  initial begin\n    a=2\'d0; b=2\'d0; #10;\n    a=2\'d1; b=2\'d3; #10;\n    a=2\'d3; b=2\'d2; #10;\n    a=2\'d2; b=2\'d2; #10;\n  end\nendmodule\n'
        },
        {
          id: 'cmp4', label: '4-Bit Comparator', top: 'comp4bit', isSeq: false,
          inCols: ['a', 'b'], outCols: ['gt', 'eq', 'lt'],
          design: '`timescale 1ns/1ps\nmodule comp4bit(input [3:0] a, b, output reg gt, eq, lt);\n  always @(*) begin\n    gt = (a > b);\n    eq = (a == b);\n    lt = (a < b);\n  end\nendmodule\n',
          tb: 'module tb_cmp4;\n  reg [3:0] a, b; wire gt, eq, lt;\n  comp4bit dut(a, b, gt, eq, lt);\n  initial begin\n    a=4\'d4;  b=4\'d9;  #10;\n    a=4\'d10; b=4\'d10; #10;\n    a=4\'d15; b=4\'d3;  #10;\n    a=4\'d0;  b=4\'d1;  #10;\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Inputs', to: 'a, b (2-bit or 4-bit)', text: 'Declare unsigned input vectors a and b.' },
        { from: 'Relational Operators', to: '>, ==, <', text: 'Compute gt, eq, and lt; exactly one flag is HIGH for all valid inputs.' },
        { from: 'Testbench', to: 'A < B, A == B, A > B cases', text: 'Verify boundary pairs (0 vs 1, equal values, 15 vs 3).' }
      ],
      whatToVary: ['Variant tab (2-bit vs 4-bit Comparator)', 'Input pairs a and b'],
      whatToObserve: ['Exactly one of {gt, eq, lt} is 1 for every valid (a, b) pair'],
      workedExample: '4-bit Comparator with a = 4\'d10, b = 4\'d10: gt=0, eq=1, lt=0.',
      expectedResult: '2-bit (16 combinations) and 4-bit (256 combinations) comparators match unsigned magnitude comparison.',
      conclusion: '2-bit and 4-bit magnitude comparators were implemented and exhaustively verified.',
      viva: [
        { q: 'Which logic gate forms the basis of 1-bit equality comparison?', a: 'The XNOR gate: eq = ~(a ^ b).' },
        { q: 'Can more than one of gt, eq, lt be 1 simultaneously?', a: 'No, they are mutually exclusive for valid binary inputs.' },
        { q: 'Name a standard 4-bit magnitude comparator IC.', a: 'IC 7485 (74LS85), which also includes cascading inputs.' },
        { q: 'How many input combinations exist for a 4-bit comparator?', a: '2^8 = 256 combinations.' },
        { q: 'What happens in Verilog if you compare a and b containing x with ==?', a: 'a == b evaluates to 1\'bx (unknown), whereas === performs strict 4-state identity comparison.' }
      ]
    },

    10: {
      id: 10,
      section: 'II. Combinational circuits',
      shortTitle: '4-Bit Arithmetic Logic Unit (ALU)',
      aim: 'Implement ALU',
      noteHtml: '<strong>ALU Specification (confirm opcode table with lab manual):</strong> 4-bit ALU with 3-bit select <code>sel[2:0]</code>: <code>000</code>=ADD, <code>001</code>=SUB, <code>010</code>=AND, <code>011</code>=OR, <code>100</code>=XOR, <code>101</code>=NOT A, <code>110</code>=INC A, <code>111</code>=DEC A, plus <code>carry</code> and <code>zero</code> flags.',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'An ALU combines arithmetic (ADD, SUB, INC, DEC) and bitwise logic (AND, OR, XOR, NOT) operations selected by an opcode bus sel[2:0], updating status flags: carry (MSB carry/borrow out) and zero (1 when y == 4\'b0000).',
      variants: [
        {
          id: 'alu4', label: '4-Bit 8-Op ALU', top: 'alu4bit', isSeq: false,
          inCols: ['sel', 'a', 'b'], outCols: ['y', 'carry', 'zero'],
          design:
'`timescale 1ns/1ps\nmodule alu4bit(\n  input [3:0] a, b,\n  input [2:0] sel,\n  output reg [3:0] y,\n  output reg carry,\n  output zero\n);\n  always @(*) begin\n    carry = 1\'b0;\n    case (sel)\n      3\'b000: {carry, y} = a + b;      // ADD\n      3\'b001: {carry, y} = a - b;      // SUB (carry=borrow)\n      3\'b010: y = a & b;               // AND\n      3\'b011: y = a | b;               // OR\n      3\'b100: y = a ^ b;               // XOR\n      3\'b101: y = ~a;                  // NOT A\n      3\'b110: {carry, y} = a + 4\'d1;   // INC A\n      3\'b111: {carry, y} = a - 4\'d1;   // DEC A\n      default: y = 4\'b0000;\n    endcase\n  end\n  assign zero = (y == 4\'b0000);\nendmodule\n',
          tb:
'module tb_alu4;\n  reg [3:0] a, b; reg [2:0] sel; wire [3:0] y; wire carry, zero; integer i;\n  alu4bit dut(a, b, sel, y, carry, zero);\n  initial begin\n    a = 4\'d10; b = 4\'d6;\n    for (i = 0; i < 8; i = i + 1) begin sel = i; #10; end\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Opcode Table', to: 'sel[2:0] (8 operations)', text: 'Map opcodes 0..7 to ADD, SUB, AND, OR, XOR, NOT A, INC A, DEC A.' },
        { from: 'Flags', to: 'carry and zero', text: 'Default carry = 0 at top of always @(*); assign zero = (y == 4\'b0000).' },
        { from: 'Testbench', to: 'Sweep sel = 0..7', text: 'Verify all 8 operations with a=10 (0xA) and b=6 (0x6) — note 10+6=16 sets carry=1 and zero=1!' }
      ],
      whatToVary: ['Opcode sel[2:0] (0–7)', '4-bit operands a and b'],
      whatToObserve: ['ADD 10+6 -> y=0, carry=1, zero=1', 'SUB 10−6 -> y=4, carry=0, zero=0', 'Bitwise AND/OR/XOR/NOT match bit-by-bit truth tables'],
      workedExample: 'a = 4\'d10 (1010), b = 4\'d6 (0110): ADD -> 16 -> y=0000, carry=1, zero=1; AND -> 0010 (2); XOR -> 1100 (12).',
      expectedResult: 'All 8 ALU operations and both status flags (carry, zero) match theoretical arithmetic/logic results.',
      conclusion: 'A 4-bit 8-operation ALU with carry and zero flags was implemented and verified.',
      viva: [
        { q: 'Why do we assign carry = 1\'b0 before the case(sel) statement?', a: 'Logic operations (AND/OR/XOR/NOT) do not set carry; assigning a default prevents latch inference.' },
        { q: 'When is the zero flag equal to 1?', a: 'Whenever the 4-bit result y equals 4\'b0000 (for example 10 + 6 = 16 wraps to y = 0000 with carry = 1).' },
        { q: 'What is the output of NOT A (sel=101) when a = 4\'b1010?', a: 'y = 4\'b0101 (5).' },
        { q: 'Name a classic 4-bit TTL ALU IC.', a: 'IC 74181.' },
        { q: 'How does {carry, y} = a + b capture the 5th bit?', a: 'Concatenating carry with 4-bit y makes a 5-bit LHS, so bit 4 of the sum lands in carry.' }
      ]
    },

    11: {
      id: 11,
      section: 'III. Sequential circuits',
      shortTitle: 'Flip-Flops (JK Flip-Flop & SR Flip-Flop)',
      aim: 'Implement flip-flops (JK flip-flop and SR flip-flop)',
      noteHtml: '<strong>SR Flip-Flop Invalid State:</strong> When <code>S = 1</code> and <code>R = 1</code> simultaneously on an SR flip-flop, both set and reset conflict; our model explicitly outputs <code>q <= 1\'bx</code> (shown in <strong>red</strong> on the waveform) to flag the forbidden state. The JK flip-flop resolves this by toggling (<code>q <= ~q</code>) when <code>J = K = 1</code>.',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'Edge-triggered sequential elements update on posedge clk using non-blocking assignments (<=). JK: 00=Hold, 01=Reset(0), 10=Set(1), 11=Toggle(~q). SR: 00=Hold, 01=Reset(0), 10=Set(1), 11=Invalid(x).',
      variants: [
        {
          id: 'jkff', label: 'JK Flip-Flop', top: 'jk_ff', isSeq: true,
          inCols: ['rst', 'j', 'k'], outCols: ['q', 'qbar'],
          design:
'`timescale 1ns/1ps\nmodule jk_ff(input clk, rst, j, k, output reg q, output qbar);\n  assign qbar = ~q;\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 1\'b0;\n    else begin\n      case ({j, k})\n        2\'b00: q <= q;\n        2\'b01: q <= 1\'b0;\n        2\'b10: q <= 1\'b1;\n        2\'b11: q <= ~q;\n      endcase\n    end\n  end\nendmodule\n',
          tb:
'module tb_jk;\n  reg clk, rst, j, k; wire q, qbar;\n  jk_ff dut(clk, rst, j, k, q, qbar);\n  initial begin\n    clk=0; rst=1; j=0; k=0; #5; rst=0;\n    j=1; k=0; #5 clk=1; #5 clk=0; // Set -> 1\n    j=0; k=0; #5 clk=1; #5 clk=0; // Hold -> 1\n    j=1; k=1; #5 clk=1; #5 clk=0; // Toggle -> 0\n    j=1; k=1; #5 clk=1; #5 clk=0; // Toggle -> 1\n    j=0; k=1; #5 clk=1; #5 clk=0; // Reset -> 0\n  end\nendmodule\n'
        },
        {
          id: 'srff', label: 'SR Flip-Flop (S=R=1 -> X)', top: 'sr_ff', isSeq: true,
          inCols: ['rst', 's', 'r'], outCols: ['q', 'qbar'],
          design:
'`timescale 1ns/1ps\nmodule sr_ff(input clk, rst, s, r, output reg q, output qbar);\n  assign qbar = ~q;\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 1\'b0;\n    else begin\n      case ({s, r})\n        2\'b00: q <= q;\n        2\'b01: q <= 1\'b0;\n        2\'b10: q <= 1\'b1;\n        2\'b11: q <= 1\'bx; // Invalid / forbidden state\n      endcase\n    end\n  end\nendmodule\n',
          tb:
'module tb_sr;\n  reg clk, rst, s, r; wire q, qbar;\n  sr_ff dut(clk, rst, s, r, q, qbar);\n  initial begin\n    clk=0; rst=1; s=0; r=0; #5; rst=0;\n    s=1; r=0; #5 clk=1; #5 clk=0; // Set -> 1\n    s=0; r=0; #5 clk=1; #5 clk=0; // Hold -> 1\n    s=0; r=1; #5 clk=1; #5 clk=0; // Reset -> 0\n    s=1; r=1; #5 clk=1; #5 clk=0; // Invalid -> x (red)\n    s=0; r=1; #5 clk=1; #5 clk=0; // Recover -> 0\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Sensitivity List', to: 'always @(posedge clk or posedge rst)', text: 'Trigger on rising clock edge or asynchronous active-HIGH reset.' },
        { from: 'Non-Blocking (<=)', to: 'q <= ...', text: 'Always use <= inside sequential always blocks for correct edge semantics.' },
        { from: 'Invalid vs Toggle', to: 'SR(11)=x vs JK(11)=~q', text: 'Observe red x trace on SR flip-flop when S=R=1, and clean toggle on JK flip-flop.' }
      ],
      whatToVary: ['Variant tab (JK vs SR Flip-Flop)', 'Input sequence of J/K or S/R in testbench'],
      whatToObserve: ['State changes ONLY on posedge clk (or async rst)', 'SR S=R=1 turns trace red (x); JK J=K=1 toggles cleanly'],
      workedExample: 'JK FF starting at q=0: J=1,K=0 -> q=1; J=1,K=1 -> q=0; J=1,K=1 -> q=1.',
      expectedResult: 'JK and SR flip-flops match their characteristic tables on every rising clock edge.',
      conclusion: 'Edge-triggered JK and SR flip-flops with asynchronous reset were verified.',
      viva: [
        { q: 'Why use non-blocking assignment (<=) in sequential always blocks?', a: 'It evaluates all RHS expressions before updating LHS outputs simultaneously at the end of the clock edge, avoiding race conditions.' },
        { q: 'What happens in an SR flip-flop when S=1 and R=1?', a: 'It enters an invalid/indeterminate state (modeled as 1\'bx), because both Set and Reset are asserted simultaneously.' },
        { q: 'How does the JK flip-flop fix the SR invalid state?', a: 'By feeding Q and Qbar back to the input gates so J=K=1 deterministically toggles Q.' },
        { q: 'What is the difference between synchronous and asynchronous reset?', a: 'Asynchronous reset acts immediately (included in sensitivity list); synchronous reset takes effect only on the active clock edge.' },
        { q: 'What is the characteristic equation of a JK flip-flop?', a: 'Q(next) = J·Q\' + K\'·Q.' }
      ]
    },

    12: {
      id: 12,
      section: 'III. Sequential circuits',
      shortTitle: 'Flip-Flops (D Flip-Flop & T Flip-Flop)',
      aim: 'Implement flip-flops (D flip-flop and T flip-flop)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'D Flip-Flop (Data/Delay): Q(next) = D on posedge clk. T Flip-Flop (Toggle): Q(next) = T ? ~Q : Q (divides clock frequency by 2 when T = 1).',
      variants: [
        {
          id: 'dff', label: 'D Flip-Flop', top: 'd_ff', isSeq: true,
          inCols: ['rst', 'd'], outCols: ['q', 'qbar'],
          design:
'`timescale 1ns/1ps\nmodule d_ff(input clk, rst, d, output reg q, output qbar);\n  assign qbar = ~q;\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 1\'b0;\n    else q <= d;\n  end\nendmodule\n',
          tb:
'module tb_d;\n  reg clk, rst, d; wire q, qbar;\n  d_ff dut(clk, rst, d, q, qbar);\n  initial begin\n    clk=0; rst=1; d=0; #5; rst=0;\n    d=1; #5 clk=1; #5 clk=0;\n    d=0; #5 clk=1; #5 clk=0;\n    d=1; #5 clk=1; #5 clk=0;\n    d=1; #5 clk=1; #5 clk=0;\n  end\nendmodule\n'
        },
        {
          id: 'tff', label: 'T Flip-Flop', top: 't_ff', isSeq: true,
          inCols: ['rst', 't'], outCols: ['q', 'qbar'],
          design:
'`timescale 1ns/1ps\nmodule t_ff(input clk, rst, t, output reg q, output qbar);\n  assign qbar = ~q;\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 1\'b0;\n    else if (t) q <= ~q;\n  end\nendmodule\n',
          tb:
'module tb_t;\n  reg clk, rst, t; wire q, qbar;\n  t_ff dut(clk, rst, t, q, qbar);\n  initial begin\n    clk=0; rst=1; t=0; #5; rst=0;\n    t=1; #5 clk=1; #5 clk=0;\n    t=1; #5 clk=1; #5 clk=0;\n    t=0; #5 clk=1; #5 clk=0;\n    t=1; #5 clk=1; #5 clk=0;\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'D Flip-Flop', to: 'q <= d', text: 'Samples d cleanly on every rising edge of clk.' },
        { from: 'T Flip-Flop', to: 'if (t) q <= ~q', text: 'Holds q when t=0; toggles q when t=1.' },
        { from: 'Waveform Check', to: 'Measure ΔT with cursors T1/T2', text: 'Verify T FF with T=1 has twice the period of clk (f_Q = f_clk / 2).' }
      ],
      whatToVary: ['Variant tab (D vs T Flip-Flop)', 'Data/Toggle pattern in testbench'],
      whatToObserve: ['D FF tracks D only at posedge clk', 'T FF toggles every clock when T=1 and holds when T=0'],
      workedExample: 'T FF after rst=1 (q=0): 4 clocks with T=[1, 1, 0, 1] produce q=[1, 0, 0, 1].',
      expectedResult: 'D and T flip-flops match their characteristic tables and edge timing.',
      conclusion: 'Positive-edge-triggered D and T flip-flops with async reset were verified.',
      viva: [
        { q: 'Why is a D flip-flop the primary storage element in FPGAs?', a: 'It has no invalid state, requires a single data input, and directly forms registers and pipelines.' },
        { q: 'How do you make a T flip-flop from a D flip-flop?', a: 'Feed D = T ^ Q (or simply D = ~Q when T is permanently 1).' },
        { q: 'If a 10 MHz clock drives a T flip-flop with T = 1, what is the output frequency?', a: '5 MHz (divide-by-2).' },
        { q: 'What is setup time and hold time?', a: 'Setup time is the minimum time D must be stable BEFORE posedge clk; hold time is the minimum time D must stay stable AFTER posedge clk.' },
        { q: 'How does a D latch differ from a D flip-flop?', a: 'A D latch is level-sensitive (transparent while enable=1); a D flip-flop is edge-triggered.' }
      ]
    },

    13: {
      id: 13,
      section: 'IV. Registers and counters',
      shortTitle: 'Shift Registers (SISO & SIPO)',
      aim: 'Implement shift registers (SISO, SIPO)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'A 4-bit shift register shifts serial input sin through 4 cascaded flip-flops on each posedge clk: shift <= {shift[2:0], sin}. SISO brings out only sout = shift[3] (4-clock delay); SIPO exposes all 4 parallel bits q[3:0] = shift.',
      variants: [
        {
          id: 'siso', label: '4-Bit SISO', top: 'siso4', isSeq: true,
          inCols: ['rst', 'sin'], outCols: ['sout'],
          design:
'`timescale 1ns/1ps\nmodule siso4(input clk, rst, sin, output sout);\n  reg [3:0] sr;\n  assign sout = sr[3];\n  always @(posedge clk or posedge rst) begin\n    if (rst) sr <= 4\'b0000;\n    else sr <= {sr[2:0], sin};\n  end\nendmodule\n',
          tb:
'module tb_siso;\n  reg clk, rst, sin; wire sout;\n  siso4 dut(clk, rst, sin, sout);\n  initial begin\n    clk=0; rst=1; sin=0; #5; rst=0;\n    sin=1; #5 clk=1; #5 clk=0;\n    sin=0; #5 clk=1; #5 clk=0;\n    sin=1; #5 clk=1; #5 clk=0;\n    sin=1; #5 clk=1; #5 clk=0;\n    sin=0; #5 clk=1; #5 clk=0;\n    sin=0; #5 clk=1; #5 clk=0;\n    sin=0; #5 clk=1; #5 clk=0;\n  end\nendmodule\n'
        },
        {
          id: 'sipo', label: '4-Bit SIPO', top: 'sipo4', isSeq: true,
          inCols: ['rst', 'sin'], outCols: ['q'],
          design:
'`timescale 1ns/1ps\nmodule sipo4(input clk, rst, sin, output reg [3:0] q);\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 4\'b0000;\n    else q <= {q[2:0], sin};\n  end\nendmodule\n',
          tb:
'module tb_sipo;\n  reg clk, rst, sin; wire [3:0] q;\n  sipo4 dut(clk, rst, sin, q);\n  initial begin\n    clk=0; rst=1; sin=0; #5; rst=0;\n    sin=1; #5 clk=1; #5 clk=0;\n    sin=0; #5 clk=1; #5 clk=0;\n    sin=1; #5 clk=1; #5 clk=0;\n    sin=1; #5 clk=1; #5 clk=0;\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'Concatenation Shift', to: 'sr <= {sr[2:0], sin}', text: 'Shift left by 1 bit and load sin into LSB on every posedge clk.' },
        { from: 'SISO vs SIPO', to: 'sout = sr[3] vs q[3:0]', text: 'SISO outputs the MSB serially after 4 clocks; SIPO outputs all 4 bits simultaneously.' },
        { from: 'Testbench', to: 'Serial sequence 1, 0, 1, 1', text: 'Observe q = 4\'b1011 after 4 clock edges in SIPO, and sout reproducing 1,0,1,1 delayed by 3 extra clocks in SISO.' }
      ],
      whatToVary: ['Variant tab (SISO vs SIPO)', 'Serial bit stream sin in testbench'],
      whatToObserve: ['SIPO accumulates 1 -> 0001 -> 0010 -> 0101 -> 1011', 'SISO outputs first input bit on the 4th rising clock edge'],
      workedExample: 'Feeding serial bits 1, 0, 1, 1 into 4-bit SIPO produces q = 0001, 0010, 0101, 1011 on clocks 1..4.',
      expectedResult: '4-bit SISO and SIPO shift registers shift serial input accurately on every rising clock edge.',
      conclusion: '4-bit SISO and SIPO shift registers were designed using Verilog concatenation and verified.',
      viva: [
        { q: 'How many clock pulses are required to load 4 bits into a 4-bit SIPO register?', a: '4 clock pulses.' },
        { q: 'What is the primary application of a SIPO shift register (like 74HC595)?', a: 'Converting serial data from a microcontroller into parallel outputs to drive LEDs or 7-segment displays.' },
        { q: 'What is a SISO shift register used for?', a: 'Inserting a fixed N-clock digital time delay in a serial bit stream.' },
        { q: 'How would you change {sr[2:0], sin} to shift RIGHT instead of left?', a: 'Use sr <= {sin, sr[3:1]} and take sout = sr[0].' },
        { q: 'Why does resetting sr <= 4\'b0000 matter before shifting?', a: 'Otherwise unknown x values sit in the register and propagate out for the first 4 clocks.' }
      ]
    },

    14: {
      id: 14,
      section: 'IV. Registers and counters',
      shortTitle: 'Shift Registers (PISO & PIPO)',
      aim: 'Implement shift registers (PISO, PIPO)',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'PISO (Parallel-In Serial-Out) loads a 4-bit word pin[3:0] when load=1, then shifts MSB out serially (sout = sr[3]) when load=0. PIPO (Parallel-In Parallel-Out) latches all 4 bits pin[3:0] to q[3:0] in one clock cycle.',
      variants: [
        {
          id: 'piso', label: '4-Bit PISO', top: 'piso4', isSeq: true,
          inCols: ['rst', 'load', 'pin'], outCols: ['sout'],
          design:
'`timescale 1ns/1ps\nmodule piso4(input clk, rst, load, input [3:0] pin, output sout);\n  reg [3:0] sr;\n  assign sout = sr[3];\n  always @(posedge clk or posedge rst) begin\n    if (rst) sr <= 4\'b0000;\n    else if (load) sr <= pin;\n    else sr <= {sr[2:0], 1\'b0};\n  end\nendmodule\n',
          tb:
'module tb_piso;\n  reg clk, rst, load; reg [3:0] pin; wire sout;\n  piso4 dut(clk, rst, load, pin, sout);\n  initial begin\n    clk=0; rst=1; load=0; pin=4\'b1011; #5; rst=0;\n    load=1; #5 clk=1; #5 clk=0; // Load 1011 -> sout=1\n    load=0; #5 clk=1; #5 clk=0; // Shift -> sout=0\n    #5 clk=1; #5 clk=0;         // Shift -> sout=1\n    #5 clk=1; #5 clk=0;         // Shift -> sout=1\n    #5 clk=1; #5 clk=0;         // Shift -> sout=0\n  end\nendmodule\n'
        },
        {
          id: 'pipo', label: '4-Bit PIPO', top: 'pipo4', isSeq: true,
          inCols: ['rst', 'pin'], outCols: ['q'],
          design:
'`timescale 1ns/1ps\nmodule pipo4(input clk, rst, input [3:0] pin, output reg [3:0] q);\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 4\'b0000;\n    else q <= pin;\n  end\nendmodule\n',
          tb:
'module tb_pipo;\n  reg clk, rst; reg [3:0] pin; wire [3:0] q;\n  pipo4 dut(clk, rst, pin, q);\n  initial begin\n    clk=0; rst=1; pin=4\'b0000; #5; rst=0;\n    pin=4\'b1010; #5 clk=1; #5 clk=0;\n    pin=4\'b0111; #5 clk=1; #5 clk=0;\n    pin=4\'b1100; #5 clk=1; #5 clk=0;\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'PISO Control', to: 'if (load) sr <= pin; else sr <= {sr[2:0], 1\'b0}', text: 'Load parallel word on load=1; shift out MSB-first when load=0.' },
        { from: 'PIPO Register', to: 'q <= pin', text: 'Capture all 4 input bits simultaneously on posedge clk.' },
        { from: 'Testbench', to: 'Load 4\'b1011 then shift 4 clocks', text: 'Verify serial stream 1, 0, 1, 1 exits sout in PISO, and immediate 1-clock capture in PIPO.' }
      ],
      whatToVary: ['Variant tab (PISO vs PIPO)', 'Parallel input word pin[3:0]'],
      whatToObserve: ['PISO outputs 1, 0, 1, 1 on sout across 4 clocks after load=1', 'PIPO transfers pin[3:0] to q[3:0] in 1 clock'],
      workedExample: 'PISO loaded with pin = 4\'b1011: after load clock sout=1; next 3 shift clocks output 0, 1, 1.',
      expectedResult: '4-bit PISO and PIPO registers match parallel load and serial/parallel readout timing.',
      conclusion: '4-bit PISO and PIPO registers were implemented and verified.',
      viva: [
        { q: 'How many clock cycles does a PIPO register take to load and read 4 bits?', a: '1 clock cycle.' },
        { q: 'What is the role of the load (shift/load\') control pin in a PISO register?', a: 'When active, it loads all parallel input bits at once; when inactive, the register shifts bits out serially.' },
        { q: 'Where is a PISO shift register used in embedded systems?', a: 'Reading many pushbuttons/switches into a microcontroller over 3 wires (e.g., 74HC165) or UART transmission.' },
        { q: 'What fills the vacated LSB in our PISO shift step {sr[2:0], 1\'b0}?', a: 'A 0 bit shifts into sr[0] on each shift clock.' },
        { q: 'Which shift register type is fastest for transferring a byte?', a: 'PIPO (1 clock), at the cost of needing N parallel wires.' }
      ]
    },

    15: {
      id: 15,
      section: 'IV. Registers and counters',
      shortTitle: 'Counters (BCD Counter & One-Hot Decimal Counter)',
      aim: 'Implement counter (BCD and decimal counters)',
      noteHtml: '<strong>Decimal Counter Interpretation (confirm against lab manual):</strong> The BCD counter is a 4-bit synchronous mod-10 counter (<code>0000</code> to <code>1001</code>, then wraps to <code>0000</code>). Because "decimal counter" in diploma syllabi can mean either BCD or a 10-output decoded/ring decade counter (like CD4017), we implement a <strong>10-output One-Hot Decade Ring Counter</strong> in the second tab — confirm which variant your college lab manual expects.',
      apparatus: ['PC with Xilinx ISE / Vivado (or equivalent)', 'In-browser Verilog-2001 simulator'],
      theory: 'A synchronous BCD (mod-10) counter counts 0..9 in 4-bit binary and wraps to 0 on the 10th clock. A 10-output one-hot decimal (ring) counter initializes to 10\'b0000000001 on reset and rotates the single 1 across outputs q[0]..q[9] every clock.',
      variants: [
        {
          id: 'bcd', label: '4-Bit BCD Counter (0–9)', top: 'bcd_counter', isSeq: true,
          inCols: ['rst'], outCols: ['q'],
          design:
'`timescale 1ns/1ps\nmodule bcd_counter(input clk, rst, output reg [3:0] q);\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 4\'d0;\n    else if (q == 4\'d9) q <= 4\'d0;\n    else q <= q + 4\'d1;\n  end\nendmodule\n',
          tb:
'module tb_bcd;\n  reg clk, rst; wire [3:0] q; integer i;\n  bcd_counter dut(clk, rst, q);\n  initial begin\n    clk=0; rst=1; #5; rst=0;\n    for (i = 0; i < 12; i = i + 1) begin\n      #5 clk=1; #5 clk=0;\n    end\n  end\nendmodule\n'
        },
        {
          id: 'dec10', label: '10-Output Decimal Ring Counter', top: 'decimal_counter', isSeq: true,
          inCols: ['rst'], outCols: ['q'],
          design:
'`timescale 1ns/1ps\n// One-hot 10-output decimal (decade) ring counter — confirm against lab manual\nmodule decimal_counter(input clk, rst, output reg [9:0] q);\n  always @(posedge clk or posedge rst) begin\n    if (rst) q <= 10\'b00_0000_0001;\n    else q <= {q[8:0], q[9]};\n  end\nendmodule\n',
          tb:
'module tb_dec;\n  reg clk, rst; wire [9:0] q; integer i;\n  decimal_counter dut(clk, rst, q);\n  initial begin\n    clk=0; rst=1; #5; rst=0;\n    for (i = 0; i < 12; i = i + 1) begin\n      #5 clk=1; #5 clk=0;\n    end\n  end\nendmodule\n'
        }
      ],
      steps: [
        { from: 'BCD Wrap Logic', to: 'if (q == 4\'d9) q <= 4\'d0', text: 'Truncate the 4-bit binary sequence at 9 so states 10–15 are skipped.' },
        { from: 'One-Hot Ring', to: 'rst -> 10\'b1; else {q[8:0], q[9]}', text: 'Rotate a single 1 across 10 outputs (CD4017-style decade counter).' },
        { from: 'Verification', to: '12 clock pulses', text: 'Confirm wrap-around from 9 -> 0 on the 10th clock edge and measure period with cursors.' }
      ],
      whatToVary: ['Variant tab (BCD 0–9 vs 10-output Decimal Ring)', 'Number of clock cycles in testbench', 'Waveform radix (DEC for BCD, BIN for Ring)'],
      whatToObserve: ['BCD counts 0,1,2,3,4,5,6,7,8,9,0,1,2 cleanly', 'Decimal ring counter walks a single 1 from bit 0 to bit 9 then wraps to bit 0'],
      workedExample: 'BCD counter after rst=1 (q=0): 10 rising clock edges produce 1,2,3,4,5,6,7,8,9,0 (mod-10 frequency division).',
      expectedResult: 'Both the 4-bit BCD counter and 10-output one-hot decimal counter cycle cleanly through 10 states.',
      conclusion: 'Synchronous BCD and one-hot decimal decade counters were implemented and verified.',
      viva: [
        { q: 'What is the modulus of a BCD counter?', a: 'Mod-10 (10 valid states: 0000 through 1001).' },
        { q: 'How many unused states exist in a 4-bit BCD counter?', a: '6 unused states (1010 through 1111, i.e., 10 to 15).' },
        { q: 'Why does a 10-bit one-hot ring counter need 10 flip-flops instead of 4?', a: 'Each of the 10 decimal outputs has its own dedicated flip-flop, eliminating external decoding logic and glitches.' },
        { q: 'What is the frequency of MSB q[3] in a BCD counter driven by a 1 kHz clock?', a: '100 Hz (f_clk / 10).' },
        { q: 'What happens if the reset state of a ring counter is 10\'b00_0000_0000?', a: 'It gets stuck in the all-zeros state forever; reset must seed a single 1 (10\'b00_0000_0001).' }
      ]
    }
  };

  // Generate truth-table rows directly by running the simulator!
  function extractSimRows(sim, variant) {
    var allCols = variant.inCols.concat(variant.outCols);
    // Collect unique timestamps from traces of allCols
    var tSet = {};
    allCols.forEach(function (c) {
      (sim.traces[c] || []).forEach(function (pt) { tSet[pt.t] = true; });
    });
    if (variant.isSeq && sim.traces['clk']) {
      // Sample just after each posedge clk (or reset)
      tSet = {};
      (sim.traces['clk'] || []).forEach(function (pt) { if (pt.bits === '1') tSet[pt.t] = true; });
      tSet[0] = true;
    }
    var times = Object.keys(tSet).map(Number).sort(function (a, b) { return a - b; });
    function valAt(sig, t) {
      var tr = sim.traces[sig] || [];
      var v = 'x';
      for (var i = 0; i < tr.length; i++) {
        if (tr[i].t <= t) v = tr[i].bits;
        else break;
      }
      return v;
    }
    return times.slice(0, 16).map(function (t) {
      var row = { t: t, ins: {}, outs: {} };
      variant.inCols.forEach(function (c) { row.ins[c] = valAt(c, t); });
      variant.outCols.forEach(function (c) { row.outs[c] = valAt(c, t); });
      return row;
    });
  }

  // ==================== PAGE MOUNTER ====================
  function mountExperiment(expId) {
    var exp = EXPS[expId];
    var rootEl = document.getElementById('exp-root');
    if (!exp || !rootEl) return;

    var curVarIdx = 0;
    var prevLink = expId > 1 ? '<a class="btn btn-sm" href="exp-' + String(expId - 1).padStart(2, '0') + '.html">&larr; Exp ' + (expId - 1) + '</a>' : '';
    var nextLink = expId < 15 ? '<a class="btn btn-sm btn-primary" href="exp-' + String(expId + 1).padStart(2, '0') + '.html">Exp ' + (expId + 1) + ' &rarr;</a>' : '';

    var noteBanner = exp.noteHtml ? '<div class="callout callout-warn" style="margin-bottom:1rem;">' + exp.noteHtml + '</div>' : '';

    var vivaHtml = exp.viva.map(function (v, idx) {
      return '<div class="viva-item">' +
        '<p><strong>Q' + (idx + 1) + '.</strong> ' + escHtml(v.q) + '</p>' +
        '<button type="button" class="btn btn-sm viva-toggle" data-viva="' + idx + '">Show answer</button>' +
        '<div class="viva-ans" id="viva-ans-' + idx + '" hidden>' + escHtml(v.a) + '</div>' +
      '</div>';
    }).join('');

    var tabsHtml = exp.variants.length > 1
      ? '<div class="btn-group no-print" id="vl-tabs" style="margin-bottom:0.85rem;">' +
        exp.variants.map(function (vr, i) {
          return '<button type="button" class="btn btn-sm' + (i === 0 ? ' btn-primary' : '') + '" data-vidx="' + i + '">' + escHtml(vr.label) + '</button>';
        }).join('') + '</div>'
      : '';

    rootEl.innerHTML =
      '<div class="breadcrumb"><a href="../index.html">Subjects</a> / <a href="index.html">Verilog HDL Lab</a> / Experiment ' + exp.id + '</div>' +
      '<div class="card-header" style="border:none;padding:0;margin-bottom:0.6rem;">' +
        '<div><span class="badge badge-pass">' + escHtml(exp.section) + '</span>' +
        '<h1 style="margin-top:0.35rem;">Experiment ' + exp.id + ': ' + escHtml(exp.shortTitle) + '</h1></div>' +
        '<div class="btn-group no-print">' + prevLink + nextLink + '</div>' +
      '</div>' +
      noteBanner + tabsHtml +

      '<section class="card">' +
        '<h2>1. Aim and Apparatus</h2>' +
        '<p><strong>Aim:</strong> ' + escHtml(exp.aim) + '</p>' +
        '<h3>Software / Tools Required</h3>' +
        '<ul>' + exp.apparatus.map(function (a) { return '<li>' + escHtml(a) + '</li>'; }).join('') + '</ul>' +
      '</section>' +

      '<section class="card">' +
        '<h2>2. Module Block Diagram &amp; Netlist Visualisation</h2>' +
        '<p style="font-size:0.88rem;color:var(--ink-muted);">Generated directly from the parsed Verilog design module below (single source of truth).</p>' +
        '<div id="vl-block-svg"></div>' +
      '</section>' +

      '<section class="card">' +
        '<div class="card-header"><h2>3. Step-by-Step Design Build-Up &amp; Vivado/ISE Flow</h2><span class="mono" id="tut-counter"></span></div>' +
        '<div id="tut-active" class="callout callout-info"></div>' +
        '<div class="btn-group no-print" style="margin:0.6rem 0;">' +
          '<button type="button" class="btn btn-sm" id="tut-prev">&larr; Previous</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="tut-next">Next &rarr;</button>' +
          '<button type="button" class="btn btn-sm" id="tut-all">Show all</button>' +
        '</div>' +
        '<div class="table-wrap"><table><thead><tr><th>Step</th><th>Stage</th><th>Target</th><th>Action</th></tr></thead><tbody id="tut-tbody"></tbody></table></div>' +
      '</section>' +

      '<section class="card">' +
        '<div class="card-header"><h2>4. Experiment Procedure, Truth Table &amp; Lab Record</h2><button type="button" class="btn btn-sm no-print" id="print-record-btn">Print Lab Record</button></div>' +
        '<h3>Theory</h3><p>' + escHtml(exp.theory) + '</p>' +
        '<h3>Vivado / Xilinx ISE Tool-Flow Guide</h3>' +
        '<ol><li>Create a new RTL project targeting your lab FPGA (or simulation-only). <em>Menu names vary between Xilinx ISE and Vivado versions.</em></li>' +
        '<li>Add Design Source: paste the Verilog module from Section 5 and save as <code>.v</code>.</li>' +
        '<li>Add Simulation Source: paste the testbench and set it as top simulation module.</li>' +
        '<li>Run Behavioural Simulation, zoom to fit, and inspect bus radix &amp; timing cursors.</li></ol>' +
        '<div class="two-col">' +
          '<div><h3>What to Vary</h3><ul>' + exp.whatToVary.map(function (v) { return '<li>' + escHtml(v) + '</li>'; }).join('') + '</ul></div>' +
          '<div><h3>What to Observe</h3><ul>' + exp.whatToObserve.map(function (v) { return '<li>' + escHtml(v) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="card-header" style="margin-top:0.85rem;"><h3>Observation / Truth Table (Simulated Live — Predict, Then Check)</h3>' +
          '<div class="btn-group no-print">' +
            '<button type="button" class="btn btn-sm" id="tt-predict-btn">Predict Mode</button>' +
            '<button type="button" class="btn btn-sm btn-primary" id="tt-check-btn">Check Predictions</button>' +
            '<button type="button" class="btn btn-sm" id="tt-fill-btn">Fill from simulation</button>' +
          '</div>' +
        '</div>' +
        '<div id="tt-status" style="font-size:0.86rem;margin-bottom:0.4rem;"></div>' +
        '<div class="table-wrap"><table id="tt-table"></table></div>' +
        '<h3>Worked Example</h3><div class="formula-box">' + escHtml(exp.workedExample) + '</div>' +
        '<h3>Expected Result</h3><p>' + escHtml(exp.expectedResult) + '</p>' +
        '<h3>Conclusion</h3><p>' + escHtml(exp.conclusion) + '</p>' +
        '<h3>Viva Questions</h3>' + vivaHtml +
      '</section>' +

      '<section class="card">' +
        '<div class="card-header"><h2>5. Live Verilog-2001 Simulator &amp; Waveform Viewer</h2><span class="badge badge-warn">Simulation only (in-browser Verilog-2001 subset; not Vivado/ISE synthesis)</span></div>' +
        '<div class="sim-grid">' +
          '<div><label><strong>Design Module (.v)</strong></label><textarea id="vl-design" class="code-edit" rows="12" spellcheck="false"></textarea></div>' +
          '<div><label><strong>Testbench (.v)</strong></label><textarea id="vl-tb" class="code-edit" rows="12" spellcheck="false"></textarea></div>' +
        '</div>' +
        '<div class="btn-group no-print" style="margin:0.65rem 0;">' +
          '<button type="button" class="btn btn-sm btn-primary" id="vl-run">Run Simulation</button>' +
          '<button type="button" class="btn btn-sm" id="vl-reset">Reset to default</button>' +
        '</div>' +
        '<div id="vl-error" class="callout callout-err" hidden></div>' +
        '<div id="vl-wave"></div>' +
        '<div id="vl-console-wrap" style="margin-top:0.65rem;"><h3>Simulation Console ($display / $monitor)</h3><pre class="serial-box" id="vl-console">(No $display output — inspect waveform and truth table above.)</pre></div>' +
      '</section>' +

      '<div class="btn-group no-print" style="justify-content:space-between;margin-top:1rem;">' + prevLink + '<a class="btn btn-sm" href="index.html">All Verilog Experiments</a>' + nextLink + '</div>';

    // Tutorial stepper
    var tutIdx = 0, showAll = false;
    function renderTut() {
      var s = exp.steps[tutIdx];
      rootEl.querySelector('#tut-counter').textContent = showAll ? ('All ' + exp.steps.length + ' steps') : ('Step ' + (tutIdx + 1) + ' of ' + exp.steps.length);
      rootEl.querySelector('#tut-active').innerHTML = '<strong>Step ' + (tutIdx + 1) + ' (' + escHtml(s.from) + ' &rarr; ' + escHtml(s.to) + '):</strong> ' + escHtml(s.text);
      var list = showAll ? exp.steps : exp.steps.slice(0, tutIdx + 1);
      rootEl.querySelector('#tut-tbody').innerHTML = list.map(function (st, i) {
        var hl = (!showAll && i === tutIdx) ? ' style="background:var(--accent-soft);font-weight:600;"' : '';
        return '<tr' + hl + '><td class="mono">' + (i + 1) + '</td><td class="mono">' + escHtml(st.from) + '</td><td class="mono">' + escHtml(st.to) + '</td><td>' + escHtml(st.text) + '</td></tr>';
      }).join('');
    }
    rootEl.querySelector('#tut-prev').addEventListener('click', function () { showAll = false; tutIdx = Math.max(0, tutIdx - 1); renderTut(); });
    rootEl.querySelector('#tut-next').addEventListener('click', function () { showAll = false; tutIdx = Math.min(exp.steps.length - 1, tutIdx + 1); renderTut(); });
    rootEl.querySelector('#tut-all').addEventListener('click', function () { showAll = true; renderTut(); });
    renderTut();

    // Viva & Print
    rootEl.querySelectorAll('.viva-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ans = rootEl.querySelector('#viva-ans-' + btn.getAttribute('data-viva'));
        var hidden = ans.hasAttribute('hidden');
        if (hidden) { ans.removeAttribute('hidden'); btn.textContent = 'Hide answer'; }
        else { ans.setAttribute('hidden', ''); btn.textContent = 'Show answer'; }
      });
    });
    rootEl.querySelector('#print-record-btn').addEventListener('click', function () { window.print(); });

    // Waveform viewer + Editor + Truth Table (Predict-then-Check)
    var wf = root.WaveformViewer ? new root.WaveformViewer(rootEl.querySelector('#vl-wave')) : null;
    var designTa = rootEl.querySelector('#vl-design');
    var tbTa = rootEl.querySelector('#vl-tb');
    var errBox = rootEl.querySelector('#vl-error');
    var conBox = rootEl.querySelector('#vl-console');
    var ttTable = rootEl.querySelector('#tt-table');
    var ttStatus = rootEl.querySelector('#tt-status');
    var predictMode = false;
    var lastRows = [];

    function renderTruthTable(checked) {
      var vr = exp.variants[curVarIdx];
      var cols = vr.inCols.concat(vr.outCols);
      var head = '<thead><tr><th>t (ns)</th>' +
        vr.inCols.map(function (c) { return '<th class="mono">' + escHtml(c) + ' (in)</th>'; }).join('') +
        vr.outCols.map(function (c) { return '<th class="mono">' + escHtml(c) + ' (out)</th>'; }).join('') +
        (predictMode ? '<th>Check</th>' : '') + '</tr></thead>';

      var passCnt = 0;
      var body = '<tbody>' + lastRows.map(function (r, rIdx) {
        var rowOk = true;
        var outCells = vr.outCols.map(function (c) {
          var actual = r.outs[c];
          if (!predictMode) return '<td class="mono">' + escHtml(actual) + '</td>';
          var inp = ttTable.querySelector('input[data-r="' + rIdx + '"][data-c="' + c + '"]');
          var val = inp ? inp.value.trim().toLowerCase() : '';
          var ok = checked ? (val === actual) : null;
          if (checked && !ok) rowOk = false;
          var bg = ok === true ? '#e3f5ea' : (ok === false ? '#fdecec' : '#fff');
          return '<td><input type="text" class="mono" data-r="' + rIdx + '" data-c="' + c + '" value="' + escHtml(val) + '" placeholder="?" style="width:62px;padding:0.2rem;background:' + bg + ';border:1px solid #b8c9bc;"></td>';
        }).join('');
        if (checked && rowOk) passCnt++;
        var checkCell = predictMode ? ('<td>' + (checked ? ('<span class="badge ' + (rowOk ? 'badge-pass' : 'badge-fail') + '">' + (rowOk ? 'RIGHT' : 'WRONG') + '</span>') : '—') + '</td>') : '';
        return '<tr><td class="mono">' + r.t + '</td>' +
          vr.inCols.map(function (c) { return '<td class="mono">' + escHtml(r.ins[c]) + '</td>'; }).join('') +
          outCells + checkCell + '</tr>';
      }).join('') + '</tbody>';

      ttTable.innerHTML = head + body;
      if (predictMode && checked) {
        ttStatus.innerHTML = '<strong>Prediction Score: ' + passCnt + ' / ' + lastRows.length + ' rows correct</strong> (compared live against Verilog simulator).';
      } else if (predictMode) {
        ttStatus.textContent = 'Predict Mode: enter expected binary output values (0/1/x) in the boxes, then click "Check Predictions".';
      } else {
        ttStatus.textContent = 'Populated directly from live Verilog simulation (' + lastRows.length + ' sampled states).';
      }
    }

    function runSim() {
      var vr = exp.variants[curVarIdx];
      var src = designTa.value + '\n' + tbTa.value;
      rootEl.querySelector('#vl-block-svg').innerHTML = svgModuleBlock(designTa.value, vr.top, !!exp.isRipple4);
      try {
        var sim = V.simulate(src);
        errBox.setAttribute('hidden', '');
        if (wf) wf.setData(sim);
        conBox.textContent = sim.consoleOut.length ? sim.consoleOut.join('\n') : '(Simulation completed cleanly at t=' + sim.endTime + 'ns. Inspect waveform and truth table above.)';
        lastRows = extractSimRows(sim, vr);
        renderTruthTable(false);
      } catch (e) {
        errBox.removeAttribute('hidden');
        errBox.textContent = e.message || String(e);
      }
    }

    function loadVariant(idx) {
      curVarIdx = idx;
      predictMode = false;
      var vr = exp.variants[idx];
      designTa.value = vr.design;
      tbTa.value = vr.tb;
      rootEl.querySelectorAll('#vl-tabs button').forEach(function (b, i) {
        b.classList.toggle('btn-primary', i === idx);
      });
      runSim();
    }

    rootEl.querySelectorAll('#vl-tabs button').forEach(function (b) {
      b.addEventListener('click', function () { loadVariant(parseInt(b.getAttribute('data-vidx'), 10)); });
    });
    rootEl.querySelector('#vl-run').addEventListener('click', runSim);
    rootEl.querySelector('#vl-reset').addEventListener('click', function () { loadVariant(curVarIdx); });
    rootEl.querySelector('#tt-predict-btn').addEventListener('click', function () { predictMode = true; renderTruthTable(false); });
    rootEl.querySelector('#tt-check-btn').addEventListener('click', function () { predictMode = true; renderTruthTable(true); });
    rootEl.querySelector('#tt-fill-btn').addEventListener('click', function () { predictMode = false; renderTruthTable(false); });

    loadVariant(0);
  }

  root.VerilogLabs = {
    experiments: EXPS,
    mountExperiment: mountExperiment
  };
}(typeof self !== 'undefined' ? self : this));
