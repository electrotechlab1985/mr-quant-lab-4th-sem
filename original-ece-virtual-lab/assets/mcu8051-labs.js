/* ECE Lab — Microcontroller and Interfacing Lab (8051 / AT89C51, Keil, Proteus, Flash)
 * Exact 16-experiment SBTET AP Diploma ECE syllabus.
 * Modular subject file: plugs into the shared site without touching sim-engine.js or cro.js.
 */
(function (root) {
  'use strict';

  var M = root.MCU8051;
  var EXPS = {};

  function svgBox(title, lines) {
    var body = lines.map(function (l, i) {
      return '<text x="130" y="' + (48 + i * 16) + '" text-anchor="middle" font-size="9.5" font-family="ui-monospace,monospace" fill="#172a1e">' + l + '</text>';
    }).join('');
    return '<svg viewBox="0 0 260 115" role="img" aria-label="' + title + '">' +
      '<rect x="14" y="12" width="232" height="90" rx="6" fill="#eef4ef" stroke="#172a1e" stroke-width="1.6"/>' +
      '<rect x="14" y="12" width="232" height="22" rx="4" fill="#0f6b47"/>' +
      '<text x="130" y="27" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#ffffff">' + title + '</text>' +
      body + '</svg>';
  }

  function renderMcuCard(item) {
    var svg = '';
    if (item.type === 'at89c51') svg = M.svgAT89C51();
    else if (item.type === 'l293d') svg = M.svgL293D();
    else if (item.type === 'seg7') svg = M.svg7SegInteractive(8, false);
    else if (item.type === 'crystal') svg = svgBox('11.0592 MHz Crystal + Reset', ['XTAL1 (P19), XTAL2 (P18) + 2x33pF', 'RST (P9): 10uF to +5V, 10k to GND', 'EA (P31) tied to +5V (internal ROM)']);
    else if (item.type === 'keil') svg = svgBox('Keil uVision IDE (C51)', ['Target: Atmel AT89C51', 'Write .asm or .c -> Build (F7)', 'Debug -> Registers & Memory (D:0x30)']);
    else if (item.type === 'proteus') svg = svgBox('Proteus ISIS Simulator', ['Place AT89C51, LED, BUTTON, RES', 'Double-click MCU -> Load .HEX file', 'Click Play -> Test live I/O pins']);
    else if (item.type === 'burner') svg = svgBox('89C51 Flash Programmer', ['ProgISP / Universal Programmer', 'Select AT89C51 -> Load .HEX', 'Erase -> Program -> Verify -> Test']);
    else if (item.type === 'dcmotor') svg = svgBox('Small DC Motor (5V-12V)', ['Driven via L293D OUT1 (P3) & OUT2 (P6)', 'IN1=1, IN2=0 -> Clockwise (CW)', 'IN1=0, IN2=1 -> Anti-Clockwise (CCW)']);
    else if (root.Components) return root.Components.renderCard(item);
    return '<div class="comp-card">' + svg + '<div class="comp-title">' + item.name + '</div><div class="comp-role">' + item.role + '</div></div>';
  }

  /* ---- 1. Familiarize with 8051 Microcontroller Kit ---- */
  EXPS[1] = {
    id: 1, section: 'I. Familiarization with Microcontroller Kit & Simulators',
    shortTitle: 'Familiarize with 8051 Microcontroller Kit',
    aim: 'Familiarize with 8051 Microcontroller Kit',
    mode: 'kit',
    apparatus: [
      { item: '8051 Microcontroller Trainer Kit', spec: 'AT89C51 / 89S52 with hex keypad & 7-seg/LCD display', qty: 1 },
      { item: 'Regulated DC Power Supply', spec: '+5 V / 1 A adapter', qty: 1 },
      { item: 'Kit user manual & jumper wires', spec: 'Lab bench standard', qty: 1 }
    ],
    components: [
      { type: 'at89c51', name: 'AT89C51 Microcontroller (40-pin DIP)', role: '8-bit 8051 core: 4 KB Flash ROM, 128 B RAM, 4 I/O ports (P0–P3), two 16-bit timers, UART.' },
      { type: 'crystal', name: 'Clock & Power-On Reset Circuit', role: '11.0592 MHz crystal (1 machine cycle = 1.085 µs) and active-HIGH Reset on Pin 9.' },
      { type: 'dcsupply', name: '+5 V Regulated Supply', role: 'Powers Pin 40 (Vcc) and Pin 20 (GND).' }
    ],
    steps: [
      { from: 'Power adapter (+5 V)', to: 'Kit DC jack', text: 'Switch ON the 8051 trainer kit and verify the welcome message or address/data prompt on the 7-segment/LCD display.' },
      { from: 'Pin 40, Pin 20, Pin 31', to: 'AT89C51 IC socket', text: 'Locate the 40-pin 8051 IC, Pin 1 notch, 11.0592 MHz crystal (Pins 18–19), Reset button (Pin 9), and Port headers (P0–P3).' },
      { from: 'Hex Keypad', to: 'EXMEM / EXAMINE', text: 'Practice examining and modifying internal/external RAM locations (e.g., 0x30) using the trainer monitor keys.' },
      { from: 'Hex Keypad', to: 'GO / EXEC', text: 'Practice entering a 2-byte opcode (e.g., MOV A, #55H), executing it, and inspecting Accumulator A.' }
    ],
    theory: 'The 8051 (AT89C51) is an 8-bit Harvard-architecture microcontroller with 4 KB on-chip Flash ROM, 128 bytes of internal RAM (0x00–0x7F: 4 register banks 0x00–0x1F, bit-addressable area 0x20–0x2F, general-purpose scratchpad 0x30–0x7F), 32 bidirectional I/O lines (Ports P0–P3), two 16-bit timers (T0, T1), and a full-duplex UART.',
    codeLang: '8051 ALP (Quick Kit Test)',
    code: 'ORG 0000H\nMOV A, #55H     ; Load 55H into Accumulator\nMOV R0, #30H    ; Point R0 to internal RAM 0x30\nMOV @R0, A      ; Store 55H at 0x30\nSJMP $          ; Halt\nEND',
    procedureSteps: [
      'Inspect the 8051 trainer kit layout: AT89C51 CPU, crystal oscillator, reset switch, hex keypad, 7-segment/LCD display, and Port P0–P3 Berg headers.',
      'Note the monitor commands from your college kit manual (key names such as EXMEM, GO, REG, RESET vary by kit manufacturer).',
      'Enter the 4-line test program into RAM, execute it, and verify that 0x30 holds 55H.'
    ],
    whatToVary: ['Try editing the immediate value (#55H → #AAH) in the live simulator below and step through each instruction.'],
    whatToObserve: ['Watch PC advance, A load 55H, R0 point to 30H, and RAM address 0x30 highlight with 55H.'],
    obsColumns: ['Block / Pin', 'Pin / Address', 'Function verified'],
    workedExample: '11.0592 MHz crystal ÷ 12 = 921.6 kHz machine cycle clock → 1 machine cycle = 1.085 µs.',
    expectedResult: 'All hardware blocks, 40-pin AT89C51 pinout, and basic RAM/register inspection on the 8051 kit are verified.',
    conclusion: 'Understanding the 8051 pinout, memory map (0x00–0x7F), and trainer kit monitor prepares students for ALP and interfacing experiments.',
    viva: [
      { q: 'How much internal RAM and ROM does AT89C51 have?', a: '128 bytes of internal RAM (0x00–0x7F) and 4 KB of on-chip Flash ROM.' },
      { q: 'Why is 11.0592 MHz commonly used as the 8051 crystal frequency?', a: 'Because 11.0592 MHz divides cleanly to generate standard UART baud rates (9600, 4800, 2400 bps) with zero error.' },
      { q: 'How many oscillator clock cycles make one 8051 machine cycle?', a: '12 oscillator clock cycles (for standard 8051/AT89C51).' },
      { q: 'Which 8051 port requires external pull-up resistors when used as general I/O?', a: 'Port 0 (P0.0–P0.7), because its pins have open-drain outputs.' },
      { q: 'What is the function of Pin 31 (EA / VPP)?', a: 'External Access: tied HIGH (+5 V) to execute code from internal 4 KB Flash ROM; tied LOW to fetch code from external ROM.' }
    ],
    defaultRam: { '0x30': 0x00 },
    simCheck: function (cpu) {
      return [{ label: 'RAM[0x30]', theo: '55H', meas: M.hex2(cpu.ram[0x30]) + 'H', ok: cpu.ram[0x30] === 0x55 }];
    },
    obsRow: function (cpu) { return ['Internal RAM', '0x30', 'Stored ' + M.hex2(cpu.ram[0x30]) + 'H']; }
  };

  /* ---- 2. Familiarize with 8051 simulator KEIL ---- */
  EXPS[2] = {
    id: 2, section: 'I. Familiarization with Microcontroller Kit & Simulators',
    shortTitle: 'Familiarize with 8051 simulator KEIL (µVision)',
    aim: 'Familiarize with 8051 simulator KEIL (or equivalent software)',
    mode: 'alp',
    apparatus: [
      { item: 'PC with Keil µVision (C51)', spec: 'Keil µVision 4 / 5 (or EdSim51 / MCU 8051 IDE)', qty: 1 }
    ],
    components: [
      { type: 'keil', name: 'Keil µVision IDE (C51)', role: 'Assembles .asm and compiles .c into Intel .HEX files and provides a software debugger.' },
      { type: 'at89c51', name: 'Target Device: Atmel AT89C51', role: 'Selected in Keil Device Database to match the college lab 8051 kit.' }
    ],
    steps: [
      { from: 'Project → New µVision Project', to: 'Select AT89C51', text: 'Create a project folder, choose Atmel → AT89C51 (click No when asked to copy STARTUP.A51 for ALP).' },
      { from: 'File → New', to: 'Save as test.asm (or .c)', text: 'Type the program, save with .asm extension, right-click Source Group 1 → Add Existing Files.' },
      { from: 'Options for Target → Output', to: 'Check "Create HEX File"', text: 'Enable HEX file generation (needed later for Proteus Exp 15 and Flash Burning Exp 16) and press F7 (Build).' },
      { from: 'Debug → Start/Stop Debug (Ctrl+F5)', to: 'Watch Registers & Memory', text: 'Open Memory Window (type D:0x30 for internal RAM) and Peripherals → I/O Ports, then single-step with F11.' }
    ],
    theory: 'Keil µVision integrates an editor, A51 macro assembler, C51 compiler, BL51 linker, and instruction-level 8051 simulator. In Debug mode, students inspect registers (A, B, R0–R7, PSW, DPTR, PC), internal RAM (prefix D:0x30), and I/O ports (P0–P3) cycle-by-cycle before downloading to hardware.',
    codeLang: '8051 ALP (Keil Debug Demo)',
    code: 'ORG 0000H\nMOV A, #12H     ; Load 12H into A\nMOV B, #08H     ; Load 08H into B\nADD A, B        ; A = 12H + 08H = 1AH\nMOV 30H, A      ; Save result in D:0x30\nSJMP $\nEND',
    procedureSteps: [
      'Create a new Keil µVision project targeting AT89C51.',
      'Add test.asm to Source Group 1, enable Create HEX File in Target Options, and build with F7 (0 Errors, 0 Warnings).',
      'Start Debug (Ctrl+F5), open Memory 1 with address D:0x30, and press F11 to step through each line.',
      'Verify A = 1AH and D:0x30 = 1AH.'
    ],
    whatToVary: ['Modify operands in the code editor below or single-step with the Step button to watch PC, A, B, and RAM[0x30].'],
    whatToObserve: ['Zero build errors; after ADD A, B, Accumulator holds 1AH (26 decimal) and RAM 0x30 updates to 1AH.'],
    obsColumns: ['Step / Window', 'Keil command', 'Observed value'],
    workedExample: '12H (18) + 08H (8) = 1AH (26 decimal), CY = 0, stored at D:0x30.',
    expectedResult: 'Project builds with 0 errors, generates a .HEX file, and debug stepping matches expected register and RAM values.',
    conclusion: 'Keil µVision provides fast software verification of 8051 ALP and Embedded C programs before hardware testing.',
    viva: [
      { q: 'What prefix is used in Keil Memory Window to view internal RAM?', a: 'D: (e.g., D:0x30 for internal data RAM; X:0x0000 for external RAM; C:0x0000 for code ROM).' },
      { q: 'Why do we check "Create HEX File" in Keil Target Options?', a: 'Because Proteus simulators and hardware Flash programmers require the compiled Intel .HEX file.' },
      { q: 'What is the difference between F10 (Step Over) and F11 (Step Into) in Keil Debug?', a: 'F11 steps into subroutine calls line by line; F10 executes an entire subroutine call in one step.' },
      { q: 'What file extensions are used for Assembly and Embedded C in Keil?', a: '.asm (or .a51) for 8051 Assembly Language and .c for Embedded C.' },
      { q: 'Which register holds the Carry (CY) and Overflow (OV) flags in 8051?', a: 'PSW (Program Status Word, address 0xD0): bit 7 is CY, bit 6 is AC, bit 2 is OV.' }
    ],
    defaultRam: { '0x30': 0x00 },
    simCheck: function (cpu) {
      return [{ label: 'RAM[0x30] = 12H + 08H', theo: '1AH', meas: M.hex2(cpu.ram[0x30]) + 'H', ok: cpu.ram[0x30] === 0x1A }];
    },
    obsRow: function (cpu) { return ['Debug D:0x30', 'F11 Step', 'A=' + M.hex2(cpu.A) + 'H, [30H]=' + M.hex2(cpu.ram[0x30]) + 'H']; }
  };

  /* ---- 3. ALP Block Move (0x30-0x39 to 0x40-0x49) ---- */
  EXPS[3] = {
    id: 3, section: 'II. Basic programming using Microcontroller kit/Keil',
    shortTitle: 'ALP: Block move (10 bytes from 0x30–0x39 to 0x40–0x49)',
    aim: 'Write an ALP to perform Block move - 10bytes of data from 0X30-0X39 to 0X40-0X49',
    mode: 'alp',
    apparatus: [{ item: '8051 Trainer Kit or PC with Keil µVision', spec: 'AT89C51 target', qty: 1 }],
    components: [
      { type: 'at89c51', name: '8051 Indirect Addressing (@R0, @R1)', role: 'R0 points to source block (0x30–0x39), R1 points to destination (0x40–0x49), R2 counts 10 bytes.' },
      { type: 'keil', name: 'Keil Memory Window (D:0x30)', role: 'Pre-loads 10 source bytes and verifies all 10 destination bytes after execution.' }
    ],
    steps: [
      { from: 'R0, R1, R2', to: '#30H, #40H, #0AH', text: 'Initialize source pointer R0 = 30H, destination pointer R1 = 40H, and byte counter R2 = 10 (0AH).' },
      { from: '@R0', to: 'A → @R1', text: 'Copy byte from internal RAM addressed by R0 into A, then store A into internal RAM addressed by R1.' },
      { from: 'R0, R1', to: 'INC R0, INC R1', text: 'Increment both pointers to advance to the next memory location.' },
      { from: 'DJNZ R2, LOOP', to: 'Repeat 10 times', text: 'Decrement R2 and jump back to LOOP until all 10 bytes (0x30–0x39) are copied to 0x40–0x49.' }
    ],
    theory: '8051 cannot move data directly between two indirect RAM pointers (@R0 to @R1), so each byte is transferred via the Accumulator (MOV A, @R0 followed by MOV @R1, A). Register R2 holds the count 0AH (10 decimal), and DJNZ R2, LOOP decrements and branches until R2 reaches zero.',
    codeLang: '8051 Assembly (ALP)',
    code: 'ORG 0000H\nMOV R0, #30H    ; Source start address 0x30\nMOV R1, #40H    ; Destination start address 0x40\nMOV R2, #0AH    ; Counter = 10 bytes (0AH)\nLOOP:\nMOV A, @R0      ; Read source byte\nMOV @R1, A      ; Write to destination\nINC R0          ; Next source address\nINC R1          ; Next destination address\nDJNZ R2, LOOP   ; Repeat 10 times\nSJMP $          ; Stop\nEND',
    procedureSteps: [
      'Pre-load 10 test bytes into internal RAM 0x30–0x39 (default: 01H, 02H, ..., 0AH).',
      'Assemble and run the Block Move ALP in Keil µVision or on the 8051 kit.',
      'Inspect D:0x40–0x49 and verify every byte matches D:0x30–0x39 while source bytes remain unchanged.'
    ],
    whatToVary: ['Edit any byte in 0x30–0x39 in the simulator RAM editor and click Run to verify the exact copy at 0x40–0x49.'],
    whatToObserve: ['All 10 destination locations 0x40–0x49 highlight and match 0x30–0x39; R2 ends at 00H.'],
    obsColumns: ['Source (0x30–0x39)', 'Dest before (0x40–0x49)', 'Dest after (0x40–0x49)', 'Status'],
    workedExample: 'Source 0x30–0x39 = [01, 02, 03, 04, 05, 06, 07, 08, 09, 0A]H.\nAfter 10 iterations (DJNZ R2), 0x40–0x49 = [01, 02, 03, 04, 05, 06, 07, 08, 09, 0A]H and R2 = 00H.',
    expectedResult: 'All 10 bytes from 0x30–0x39 are duplicated accurately into 0x40–0x49.',
    conclusion: 'Register indirect addressing (@R0, @R1) with DJNZ provides compact, fast block memory transfers in 8051.',
    viva: [
      { q: 'Which registers can be used for register indirect addressing (@Ri) in 8051?', a: 'Only R0 and R1 of the active register bank.' },
      { q: 'Why can we not write MOV @R1, @R0 in 8051 assembly?', a: '8051 does not support indirect-to-indirect moves; data must pass through Accumulator A.' },
      { q: 'What does DJNZ R2, LOOP do?', a: 'Decrements R2 by 1 and jumps to LOOP if the result is not zero.' },
      { q: 'Are the original bytes in 0x30–0x39 erased after a block move?', a: 'No, MOV copies data non-destructively; source bytes remain intact.' },
      { q: 'How many bytes are moved if R2 is loaded with #0AH?', a: '0AH in hexadecimal equals 10 in decimal, so 10 bytes are moved.' }
    ],
    defaultRam: { '0x30': 1, '0x31': 2, '0x32': 3, '0x33': 4, '0x34': 5, '0x35': 6, '0x36': 7, '0x37': 8, '0x38': 9, '0x39': 10 },
    simCheck: function (cpu) {
      var ok = true;
      for (var i = 0; i < 10; i++) if (cpu.ram[0x40 + i] !== cpu.ram[0x30 + i]) ok = false;
      return [{ label: '10 bytes 0x30–39 → 0x40–49', theo: 'Exact match', meas: ok ? 'All 10 matched' : 'Mismatch', ok: ok }];
    },
    obsRow: function (cpu) {
      var s = [], d = [];
      for (var i = 0; i < 4; i++) { s.push(M.hex2(cpu.ram[0x30 + i])); d.push(M.hex2(cpu.ram[0x40 + i])); }
      return [s.join(' ') + ' ...', '00 00 00 00 ...', d.join(' ') + ' ...', 'Copied 10B'];
    }
  };

  /* ---- 4. ALP Block Exchange (0x30-0x39 <-> 0x40-0x49) ---- */
  EXPS[4] = {
    id: 4, section: 'II. Basic programming using Microcontroller kit/Keil',
    shortTitle: 'ALP: Block exchange (10 bytes between 0x30–0x39 and 0x40–0x49)',
    aim: 'Write an ALP to perform Block exchange – 10bytes of data between 0X30-0X39 to 0X40-0X49',
    mode: 'alp',
    apparatus: [{ item: '8051 Trainer Kit or PC with Keil µVision', spec: 'AT89C51 target', qty: 1 }],
    components: [
      { type: 'at89c51', name: '8051 XCH Instruction', role: 'XCH A, @R1 swaps Accumulator and RAM byte in one instruction without needing a temporary RAM variable.' },
      { type: 'keil', name: 'Keil Memory Window', role: 'Monitors both blocks (0x30–0x39 and 0x40–0x49) before and after swap.' }
    ],
    steps: [
      { from: 'R0, R1, R2', to: '#30H, #40H, #0AH', text: 'Load Block 1 pointer R0 = 30H, Block 2 pointer R1 = 40H, and counter R2 = 10 (0AH).' },
      { from: '@R0', to: 'A', text: 'Load Block 1 byte into A (MOV A, @R0).' },
      { from: 'A ↔ @R1', to: 'XCH A, @R1', text: 'Swap A with Block 2 byte at @R1 so @R1 gets Block 1 byte and A gets Block 2 byte.' },
      { from: 'A → @R0', to: 'INC pointers & DJNZ', text: 'Store Block 2 byte back into @R0, increment R0 & R1, and loop 10 times.' }
    ],
    theory: 'Using the 8051 XCH A, @R1 instruction, two memory blocks can be swapped cleanly in 3 instructions per byte: MOV A, @R0; XCH A, @R1; MOV @R0, A. No extra scratch RAM or temporary register is needed.',
    codeLang: '8051 Assembly (ALP)',
    code: 'ORG 0000H\nMOV R0, #30H    ; Block 1 start (0x30)\nMOV R1, #40H    ; Block 2 start (0x40)\nMOV R2, #0AH    ; Counter = 10 bytes\nLOOP:\nMOV A, @R0      ; A = Block 1 byte\nXCH A, @R1      ; Swap A with Block 2 byte\nMOV @R0, A      ; Write Block 2 byte to Block 1\nINC R0\nINC R1\nDJNZ R2, LOOP\nSJMP $\nEND',
    procedureSteps: [
      'Load Block 1 (0x30–0x39) with 11H..1AH and Block 2 (0x40–0x49) with 21H..2AH.',
      'Run the Block Exchange ALP.',
      'Verify 0x30–0x39 now holds 21H..2AH and 0x40–0x49 holds 11H..1AH.'
    ],
    whatToVary: ['Change bytes in 0x30–0x39 or 0x40–0x49 and click Run twice to see the blocks swap and swap back.'],
    whatToObserve: ['Both RAM rows 0x30–0x39 and 0x40–0x49 highlight and exchange contents completely.'],
    obsColumns: ['Block 1 before', 'Block 2 before', 'Block 1 after', 'Block 2 after'],
    workedExample: 'Before: [30H..39H] = 11H..1AH, [40H..49H] = 21H..2AH.\nAfter: [30H..39H] = 21H..2AH, [40H..49H] = 11H..1AH.',
    expectedResult: 'All 10 bytes between 0x30–0x39 and 0x40–0x49 are exchanged without data loss.',
    conclusion: 'The XCH instruction makes in-place memory exchange concise and efficient on 8051.',
    viva: [
      { q: 'What does XCH A, @R1 do?', a: 'Exchanges the 8-bit contents of Accumulator A and the internal RAM byte pointed to by R1.' },
      { q: 'Does XCH affect any PSW arithmetic flags like Carry or Overflow?', a: 'No (only Parity P reflects the new Accumulator content).' },
      { q: 'How could you exchange two bytes without using XCH?', a: 'Use a temporary register R3: MOV A, @R0; MOV R3, A; MOV A, @R1; MOV @R0, A; MOV A, R3; MOV @R1, A.' },
      { q: 'Why do we use two pointers R0 and R1?', a: 'So each block address can be tracked and incremented independently.' },
      { q: 'What happens if the program is run a second time on the swapped blocks?', a: 'Both blocks return to their original contents.' }
    ],
    defaultRam: {
      '0x30': 0x11, '0x31': 0x12, '0x32': 0x13, '0x33': 0x14, '0x34': 0x15, '0x35': 0x16, '0x36': 0x17, '0x37': 0x18, '0x38': 0x19, '0x39': 0x1A,
      '0x40': 0x21, '0x41': 0x22, '0x42': 0x23, '0x43': 0x24, '0x44': 0x25, '0x45': 0x26, '0x46': 0x27, '0x47': 0x28, '0x48': 0x29, '0x49': 0x2A
    },
    simCheck: function (cpu) {
      var ok = cpu.ram[0x30] === 0x21 && cpu.ram[0x40] === 0x11 && cpu.ram[0x39] === 0x2A && cpu.ram[0x49] === 0x1A;
      return [{ label: 'Swapped 0x30↔0x40 (10 bytes)', theo: '[30H]=21H, [40H]=11H', meas: '[30H]=' + M.hex2(cpu.ram[0x30]) + 'H, [40H]=' + M.hex2(cpu.ram[0x40]) + 'H', ok: ok }];
    },
    obsRow: function (cpu) { return ['11 12 13 ...', '21 22 23 ...', M.hex2(cpu.ram[0x30]) + ' ' + M.hex2(cpu.ram[0x31]) + ' ...', M.hex2(cpu.ram[0x40]) + ' ' + M.hex2(cpu.ram[0x41]) + ' ...']; }
  };

  /* ---- 5. ALP 8-bit Add, Sub, Mul, Div ---- */
  EXPS[5] = {
    id: 5, section: 'II. Basic programming using Microcontroller kit/Keil',
    shortTitle: 'ALP: 8-bit addition, subtraction, multiplication & division',
    aim: 'Write an ALP to perform: Addition,subtraction,division and multiplication of two8-bit numbers',
    mode: 'alp',
    apparatus: [{ item: '8051 Trainer Kit or PC with Keil µVision', spec: 'AT89C51 target', qty: 1 }],
    components: [
      { type: 'at89c51', name: '8051 ALU (A, B, PSW)', role: 'A and B hold operands; ADD/SUBB use CY; MUL AB puts High byte in B & Low in A; DIV AB puts Quotient in A & Remainder in B.' }
    ],
    steps: [
      { from: '0x30, 0x31', to: 'Operands N1, N2', text: 'Store two 8-bit operands in RAM 0x30 (N1 = 25H = 37) and 0x31 (N2 = 0AH = 10).' },
      { from: 'ADD A, 31H', to: '0x40 (Sum), 0x41 (Carry)', text: 'Add N1 + N2 and save sum at 0x40 and Carry flag at 0x41.' },
      { from: 'CLR C; SUBB A, 31H', to: '0x42 (Diff), 0x43 (Borrow)', text: 'Clear Carry before SUBB so borrow-in is 0; save difference at 0x42 and borrow (CY) at 0x43.' },
      { from: 'MUL AB & DIV AB', to: '0x44–0x45 (Prod), 0x46–0x47 (Q, R)', text: 'Multiply A×B (Low→0x44, High→0x45) and divide A÷B (Quotient→0x46, Remainder→0x47).' }
    ],
    theory: '8051 has hardware 8-bit ADD, SUBB (subtract with borrow, so CLR C is mandatory first), unsigned 8×8 MUL AB (16-bit product in B:A), and unsigned 8÷8 DIV AB (quotient in A, remainder in B; OV=1 if B=0).',
    codeLang: '8051 Assembly (ALP)',
    code: 'ORG 0000H\n; Inputs: 30H = N1 (25H=37), 31H = N2 (0AH=10)\n; 1. Addition -> 40H (Sum), 41H (Carry)\nMOV A, 30H\nADD A, 31H\nMOV 40H, A\nMOV A, #00H\nADDC A, #00H\nMOV 41H, A\n; 2. Subtraction -> 42H (Diff), 43H (Borrow)\nCLR C\nMOV A, 30H\nSUBB A, 31H\nMOV 42H, A\nMOV A, #00H\nADDC A, #00H\nMOV 43H, A\n; 3. Multiplication -> 44H (Low), 45H (High)\nMOV A, 30H\nMOV B, 31H\nMUL AB\nMOV 44H, A\nMOV 45H, B\n; 4. Division -> 46H (Quotient), 47H (Remainder)\nMOV A, 30H\nMOV B, 31H\nDIV AB\nMOV 46H, A\nMOV 47H, B\nSJMP $\nEND',
    procedureSteps: [
      'Load N1 at 0x30 (e.g., 25H = 37) and N2 at 0x31 (e.g., 0AH = 10).',
      'Run the ALP and inspect results in RAM 0x40–0x47.',
      'Test overflow cases too (e.g., N1 = FFH, N2 = 10H) to verify Carry at 0x41 and High product byte at 0x45.'
    ],
    whatToVary: ['Change N1 (0x30) and N2 (0x31) in the RAM editor below to test different 8-bit arithmetic pairs.'],
    whatToObserve: ['RAM 0x40–0x47 holds Sum, Carry, Diff, Borrow, Product Low/High, Quotient, and Remainder simultaneously.'],
    obsColumns: ['N1 (30H)', 'N2 (31H)', 'Sum (41:40)', 'Diff (42H)', 'Prod (45:44)', 'Q / R (46 / 47)'],
    workedExample: 'Default N1 = 25H (37), N2 = 0AH (10):\nAdd: 37 + 10 = 47 = 2FH (CY=0) → [40H]=2FH, [41H]=00H.\nSub: 37 − 10 = 27 = 1BH (CY=0) → [42H]=1BH, [43H]=00H.\nMul: 37 × 10 = 370 = 0172H → [44H]=72H, [45H]=01H.\nDiv: 37 ÷ 10 = 3 rem 7 → [46H]=03H, [47H]=07H.',
    expectedResult: 'All four 8-bit arithmetic operations match exact hand-calculated hexadecimal values.',
    conclusion: '8051 hardware MUL AB and DIV AB instructions simplify arithmetic compared to 8-bit CPUs without hardware multiply/divide.',
    viva: [
      { q: 'Why must CLR C be executed before SUBB A, 31H?', a: '8051 only has Subtract With Borrow (SUBB); if CY was left as 1 from a prior operation, SUBB subtracts an extra 1.' },
      { q: 'Where are the high and low bytes of MUL AB stored?', a: 'Low byte is stored in A, High byte is stored in B.' },
      { q: 'Where are the quotient and remainder of DIV AB stored?', a: 'Quotient in A, Remainder in B.' },
      { q: 'What happens if you execute DIV AB with B = 00H?', a: 'Overflow flag OV is set to 1 (indicating divide-by-zero error) and CY is cleared.' },
      { q: 'When is OV set after MUL AB?', a: 'Whenever the 16-bit product exceeds FFH (i.e., when high byte B ≠ 0).' }
    ],
    defaultRam: { '0x30': 0x25, '0x31': 0x0A },
    simCheck: function (cpu) {
      var n1 = cpu.ram[0x30], n2 = cpu.ram[0x31];
      var sum = n1 + n2, diff = (n1 - n2) & 0xFF, prod = n1 * n2;
      var q = n2 ? Math.floor(n1 / n2) : 0, r = n2 ? (n1 % n2) : 0;
      return [
        { label: 'Sum (41:40H)', theo: M.hex4(sum) + 'H', meas: M.hex2(cpu.ram[0x41]) + M.hex2(cpu.ram[0x40]) + 'H', ok: ((cpu.ram[0x41] << 8) | cpu.ram[0x40]) === sum },
        { label: 'Diff (42H)', theo: M.hex2(diff) + 'H', meas: M.hex2(cpu.ram[0x42]) + 'H', ok: cpu.ram[0x42] === diff },
        { label: 'Product (45:44H)', theo: M.hex4(prod) + 'H', meas: M.hex2(cpu.ram[0x45]) + M.hex2(cpu.ram[0x44]) + 'H', ok: ((cpu.ram[0x45] << 8) | cpu.ram[0x44]) === prod },
        { label: 'Div Q / R (46H / 47H)', theo: M.hex2(q) + 'H / ' + M.hex2(r) + 'H', meas: M.hex2(cpu.ram[0x46]) + 'H / ' + M.hex2(cpu.ram[0x47]) + 'H', ok: cpu.ram[0x46] === q && cpu.ram[0x47] === r }
      ];
    },
    obsRow: function (cpu) {
      return [M.hex2(cpu.ram[0x30]) + 'H', M.hex2(cpu.ram[0x31]) + 'H', M.hex2(cpu.ram[0x41]) + M.hex2(cpu.ram[0x40]) + 'H', M.hex2(cpu.ram[0x42]) + 'H', M.hex2(cpu.ram[0x45]) + M.hex2(cpu.ram[0x44]) + 'H', M.hex2(cpu.ram[0x46]) + 'H / ' + M.hex2(cpu.ram[0x47]) + 'H'];
    }
  };

  /* ---- 6. ALP 16-bit Addition ---- */
  EXPS[6] = {
    id: 6, section: 'II. Basic programming using Microcontroller kit/Keil',
    shortTitle: 'ALP: Addition of two 16-bit numbers',
    aim: 'Write an ALP to perform addition of two16-bit numbers',
    mode: 'alp',
    apparatus: [{ item: '8051 Trainer Kit or PC with Keil µVision', spec: 'AT89C51 target', qty: 1 }],
    components: [{ type: 'at89c51', name: '8051 ADD & ADDC', role: 'ADD adds the low bytes and sets CY; ADDC adds the high bytes plus the carry from the low byte.' }],
    steps: [
      { from: '30H:31H & 32H:33H', to: '16-bit operands', text: 'Store Num1 = 12C5H (Low=C5H at 30H, High=12H at 31H) and Num2 = 3456H (Low=56H at 32H, High=34H at 33H).' },
      { from: 'ADD A, 32H', to: 'Low byte sum → 40H', text: 'Add low bytes (C5H + 56H = 11BH → Low=1BH at 40H, CY=1).' },
      { from: 'ADDC A, 33H', to: 'High byte sum → 41H', text: 'Add high bytes WITH carry (12H + 34H + 1 = 47H → 41H).' },
      { from: 'ADDC A, #00H', to: 'Final Carry → 42H', text: 'Capture any 17th-bit overflow carry into 42H.' }
    ],
    theory: 'Because 8051 has an 8-bit ALU, 16-bit addition is split into two byte additions: ADD for the low bytes (generating CY) followed immediately by ADDC for the high bytes (including CY).',
    codeLang: '8051 Assembly (ALP)',
    code: 'ORG 0000H\n; Num1 = [31H:30H] = 12C5H, Num2 = [33H:32H] = 3456H\n; Result = [42H:41H:40H]\nCLR C\nMOV A, 30H      ; Low byte of Num1\nADD A, 32H      ; Add Low byte of Num2\nMOV 40H, A      ; Store Low byte of sum\nMOV A, 31H      ; High byte of Num1\nADDC A, 33H     ; Add High byte + Carry\nMOV 41H, A      ; Store High byte of sum\nMOV A, #00H\nADDC A, #00H    ; Capture final carry\nMOV 42H, A\nSJMP $\nEND',
    procedureSteps: [
      'Enter Num1 (Low at 30H, High at 31H) and Num2 (Low at 32H, High at 33H).',
      'Run the ALP and read the 24-bit result at [42H : 41H : 40H].'
    ],
    whatToVary: ['Test with carry propagation from low byte (12C5H + 3456H) and with 16-bit overflow (FFFFH + 0001H → 010000H).'],
    whatToObserve: ['Carry from low-byte addition propagates cleanly into the high-byte sum via ADDC.'],
    obsColumns: ['Num1 (31:30H)', 'Num2 (33:32H)', 'Expected Sum', 'Measured (42:41:40H)'],
    workedExample: '12C5H + 3456H:\nLow: C5H + 56H = 11BH → [40H] = 1BH, CY = 1.\nHigh: 12H + 34H + 1 = 47H → [41H] = 47H, [42H] = 00H.\nTotal = 00471BH.',
    expectedResult: '16-bit sum (plus carry byte) matches exact hexadecimal addition.',
    conclusion: 'Chaining ADD and ADDC extends 8051 arithmetic to 16-bit or wider multi-byte numbers.',
    viva: [
      { q: 'Why do we use ADD for the low byte and ADDC for the high byte?', a: 'Low-byte addition has no carry-in, whereas high-byte addition must include any carry generated by the low byte.' },
      { q: 'What is little-endian storage in 8051 RAM?', a: 'Storing the least significant byte (LSB) at the lower address (30H) and the most significant byte (MSB) at the next higher address (31H).' },
      { q: 'What is the maximum sum of two unsigned 16-bit numbers?', a: 'FFFFH + FFFFH = 1FFFEH (requires 17 bits, hence carry byte 42H).' },
      { q: 'Why did we write MOV A, #00H followed by ADDC A, #00H?', a: 'It stores the Carry flag (0 or 1) directly into A so it can be saved in RAM 42H.' },
      { q: 'Does MOV 40H, A modify the Carry flag?', a: 'No, MOV instructions never alter CY, so CY remains intact for the subsequent ADDC.' }
    ],
    defaultRam: { '0x30': 0xC5, '0x31': 0x12, '0x32': 0x56, '0x33': 0x34 },
    simCheck: function (cpu) {
      var n1 = (cpu.ram[0x31] << 8) | cpu.ram[0x30];
      var n2 = (cpu.ram[0x33] << 8) | cpu.ram[0x32];
      var exp = n1 + n2;
      var got = (cpu.ram[0x42] << 16) | (cpu.ram[0x41] << 8) | cpu.ram[0x40];
      return [{ label: '16-bit Sum (42:41:40H)', theo: exp.toString(16).toUpperCase().padStart(6, '0') + 'H', meas: got.toString(16).toUpperCase().padStart(6, '0') + 'H', ok: got === exp }];
    },
    obsRow: function (cpu) {
      var n1 = M.hex2(cpu.ram[0x31]) + M.hex2(cpu.ram[0x30]) + 'H';
      var n2 = M.hex2(cpu.ram[0x33]) + M.hex2(cpu.ram[0x32]) + 'H';
      var s = M.hex2(cpu.ram[0x42]) + M.hex2(cpu.ram[0x41]) + M.hex2(cpu.ram[0x40]) + 'H';
      return [n1, n2, s, s];
    }
  };

  /* ---- 7. ALP 16-bit Subtraction ---- */
  EXPS[7] = {
    id: 7, section: 'II. Basic programming using Microcontroller kit/Keil',
    shortTitle: 'ALP: Subtraction of two 16-bit numbers',
    aim: 'Write an ALP to perform subtraction of two16-bit numbers',
    mode: 'alp',
    apparatus: [{ item: '8051 Trainer Kit or PC with Keil µVision', spec: 'AT89C51 target', qty: 1 }],
    components: [{ type: 'at89c51', name: '8051 CLR C & SUBB', role: 'CLR C clears initial borrow; first SUBB subtracts low bytes and sets borrow (CY) for the high-byte SUBB.' }],
    steps: [
      { from: '30H:31H & 32H:33H', to: '16-bit operands', text: 'Store Num1 = 5620H (Low=20H at 30H, High=56H at 31H) and Num2 = 2345H (Low=45H at 32H, High=23H at 33H).' },
      { from: 'CLR C; SUBB A, 32H', to: 'Low byte diff → 40H', text: 'Subtract low bytes (20H − 45H = DBH with Borrow CY=1) and store at 40H.' },
      { from: 'SUBB A, 33H', to: 'High byte diff → 41H', text: 'Subtract high bytes WITH borrow (56H − 23H − 1 = 32H) and store at 41H.' },
      { from: 'ADDC A, #00H', to: 'Final Borrow → 42H', text: 'Save final borrow flag (00H if Num1 ≥ Num2, 01H if negative 2’s complement) at 42H.' }
    ],
    theory: '16-bit subtraction clears Carry once (CLR C), subtracts the low bytes with SUBB (setting CY=1 if Low1 < Low2), and subtracts the high bytes with SUBB so the borrow propagates automatically.',
    codeLang: '8051 Assembly (ALP)',
    code: 'ORG 0000H\n; Num1 = [31H:30H] = 5620H, Num2 = [33H:32H] = 2345H\n; Result = [41H:40H], Borrow = 42H\nCLR C           ; Clear initial borrow\nMOV A, 30H      ; Low byte of Num1\nSUBB A, 32H     ; Subtract Low byte of Num2\nMOV 40H, A      ; Store Low byte of diff\nMOV A, 31H      ; High byte of Num1\nSUBB A, 33H     ; Subtract High byte with borrow\nMOV 41H, A      ; Store High byte of diff\nMOV A, #00H\nADDC A, #00H    ; Store final borrow\nMOV 42H, A\nSJMP $\nEND',
    procedureSteps: [
      'Load Num1 = 5620H at 31H:30H and Num2 = 2345H at 33H:32H.',
      'Run the ALP and verify [41H:40H] = 32DBH and Borrow [42H] = 00H.'
    ],
    whatToVary: ['Try Num1 < Num2 (e.g., 1000H − 2000H) to observe Borrow [42H] = 01H and 2’s complement result F000H.'],
    whatToObserve: ['Borrow from low byte (20H < 45H) decrements the high byte difference by 1 automatically.'],
    obsColumns: ['Num1 (31:30H)', 'Num2 (33:32H)', 'Expected Diff', 'Measured (41:40H)', 'Borrow (42H)'],
    workedExample: '5620H − 2345H:\nLow: 20H − 45H = DBH (Borrow CY=1).\nHigh: 56H − 23H − 1 = 32H (Borrow CY=0).\nResult: [41H:40H] = 32DBH, [42H] = 00H.',
    expectedResult: '16-bit difference and borrow flag match hand calculation exactly.',
    conclusion: 'Clearing CY before the low-byte SUBB and chaining SUBB for the high byte handles 16-bit borrow propagation cleanly.',
    viva: [
      { q: 'Why do we NOT execute CLR C before the high-byte SUBB?', a: 'Because the high-byte SUBB must consume the borrow (CY) generated by the low-byte subtraction.' },
      { q: 'What does Borrow [42H] = 01H signify?', a: 'Num1 < Num2, so the 16-bit result in [41H:40H] is negative in 2’s complement form.' },
      { q: 'How does 8051 compute A − B internally?', a: 'It adds the 2’s complement of (B + CY) to A and inverts the carry-out to form the borrow flag CY.' },
      { q: 'Does SUBB affect the Auxiliary Carry (AC) flag?', a: 'Yes, AC is set if a borrow is needed into bit 3 from bit 4.' },
      { q: 'What is 5620H − 2345H in decimal?', a: '22048 − 9029 = 13019 = 32DBH.' }
    ],
    defaultRam: { '0x30': 0x20, '0x31': 0x56, '0x32': 0x45, '0x33': 0x23 },
    simCheck: function (cpu) {
      var n1 = (cpu.ram[0x31] << 8) | cpu.ram[0x30];
      var n2 = (cpu.ram[0x33] << 8) | cpu.ram[0x32];
      var exp = (n1 - n2) & 0xFFFF;
      var got = (cpu.ram[0x41] << 8) | cpu.ram[0x40];
      return [{ label: '16-bit Diff (41:40H)', theo: M.hex4(exp) + 'H', meas: M.hex4(got) + 'H', ok: got === exp }];
    },
    obsRow: function (cpu) {
      var n1 = M.hex2(cpu.ram[0x31]) + M.hex2(cpu.ram[0x30]) + 'H';
      var n2 = M.hex2(cpu.ram[0x33]) + M.hex2(cpu.ram[0x32]) + 'H';
      var d = M.hex2(cpu.ram[0x41]) + M.hex2(cpu.ram[0x40]) + 'H';
      return [n1, n2, d, d, M.hex2(cpu.ram[0x42]) + 'H'];
    }
  };

  /* ---- 8. ALP Smallest / Largest in 10 bytes (0x30-0x39 -> 0x3A) ---- */
  EXPS[8] = {
    id: 8, section: 'II. Basic programming using Microcontroller kit/Keil',
    shortTitle: 'ALP: Largest / Smallest in 10 bytes (0x30–0x39 → 0x3A)',
    aim: 'Write an ALP to the find Smallest/Largest number in 10bytes of data stored from 0X30 to 0X39 and store the result in the next location i.e., 0X3A',
    mode: 'alp',
    apparatus: [{ item: '8051 Trainer Kit or PC with Keil µVision', spec: 'AT89C51 target', qty: 1 }],
    components: [{ type: 'at89c51', name: '8051 CJNE & Carry Comparison', role: 'CJNE A, @R0 sets CY = 1 if A < @R0 (for Largest) or CY = 0 if A ≥ @R0 (for Smallest).' }],
    steps: [
      { from: 'R0 = #30H, R2 = #09H', to: 'Load first byte into A', text: 'Assume the first byte at 0x30 is the current largest (or smallest) and set comparison count R2 = 9.' },
      { from: 'INC R0; MOV B, @R0', to: 'Compare A vs B', text: 'Use CJNE A, B, CHK to set CY=1 if A < B (or CY=0 if A ≥ B).' },
      { from: 'JNC SKIP (Largest) / JC SKIP (Smallest)', to: 'Update A if needed', text: 'For Largest: if CY=1 (A < B), update A = B. Change JNC to JC to find the Smallest number!' },
      { from: 'MOV 3AH, A', to: 'Store result at 0x3A', text: 'After 9 comparisons, store the final Largest (or Smallest) byte in 0x3A.' }
    ],
    theory: 'In 8051, CJNE dest, src, rel compares two unsigned bytes and sets CY = 1 if dest < src (otherwise CY = 0). Starting with A = [30H] and looping 9 times over 31H–39H, updating A whenever CY = 1 finds the Largest byte (changing JNC to JC finds the Smallest byte).',
    codeLang: '8051 Assembly (ALP — Largest; change JNC→JC for Smallest)',
    code: 'ORG 0000H\nMOV R0, #30H    ; Start of 10-byte array\nMOV R2, #09H    ; 9 comparisons needed\nMOV A, @R0      ; Assume first byte is largest\nLOOP:\nINC R0\nMOV B, @R0      ; Next array element\nCJNE A, B, CHK  ; Sets CY=1 if A < B\nCHK:\nJNC SKIP        ; For LARGEST keep JNC (change to JC for SMALLEST)\nMOV A, B        ; Update largest\nSKIP:\nDJNZ R2, LOOP\nMOV 3AH, A      ; Store result at 0x3A\nSJMP $\nEND',
    procedureSteps: [
      'Load 10 unsigned bytes into 0x30–0x39 (default: 15H, 42H, 09H, 8AH, 3CH, F1H, 22H, 67H, 05H, 4EH).',
      'Run the Largest ALP and verify 0x3A = F1H.',
      'Replace JNC SKIP with JC SKIP in the editor, click Run again, and verify 0x3A = 05H (Smallest).'
    ],
    whatToVary: ['Switch JNC SKIP ↔ JC SKIP in the code box below to find Largest (F1H) vs Smallest (05H), or edit any array element in 0x30–0x39.'],
    whatToObserve: ['Memory location 0x3A updates immediately with F1H (Largest) or 05H (Smallest).'],
    obsColumns: ['Mode', 'Array (0x30–0x39)', 'Expected (0x3A)', 'Measured (0x3A)'],
    workedExample: 'Array [30H..39H] = 15, 42, 09, 8A, 3C, F1, 22, 67, 05, 4E (Hex).\nLargest = F1H (241 decimal) → stored at 0x3A.\nSmallest (with JC SKIP) = 05H → stored at 0x3A.',
    expectedResult: 'Correct unsigned Largest (F1H) or Smallest (05H) is placed at 0x3A.',
    conclusion: 'CJNE combined with conditional carry branching (JNC / JC) implements unsigned array search cleanly in 8051.',
    viva: [
      { q: 'Why is the loop counter R2 initialized to 9 instead of 10?', a: 'Because the first element [30H] is loaded into A before the loop, leaving 9 remaining elements (31H–39H) to compare.' },
      { q: 'How do you modify the Largest program to find the Smallest number?', a: 'Change a single instruction: JNC SKIP → JC SKIP.' },
      { q: 'What flag does CJNE A, B, label modify?', a: 'Carry flag CY: CY = 1 if A < B (unsigned), CY = 0 if A ≥ B.' },
      { q: 'Why did we copy @R0 into B before CJNE?', a: 'Because 8051 has CJNE A, direct, rel (where B is direct SFR 0xF0), whereas CJNE A, @R0 is not a valid opcode.' },
      { q: 'Does this algorithm work for signed numbers?', a: 'No; CY compares unsigned bytes (00H–FFH). Signed comparisons require checking the sign and OV flags.' }
    ],
    defaultRam: { '0x30': 0x15, '0x31': 0x42, '0x32': 0x09, '0x33': 0x8A, '0x34': 0x3C, '0x35': 0xF1, '0x36': 0x22, '0x37': 0x67, '0x38': 0x05, '0x39': 0x4E },
    simCheck: function (cpu) {
      var mx = 0, mn = 255;
      for (var i = 0; i < 10; i++) { var v = cpu.ram[0x30 + i]; if (v > mx) mx = v; if (v < mn) mn = v; }
      var got = cpu.ram[0x3A];
      var ok = (got === mx || got === mn);
      return [{ label: 'Result at 0x3A (Max=' + M.hex2(mx) + 'H, Min=' + M.hex2(mn) + 'H)', theo: M.hex2(mx) + 'H / ' + M.hex2(mn) + 'H', meas: M.hex2(got) + 'H', ok: ok }];
    },
    obsRow: function (cpu) { return ['Largest/Smallest', '15 42 09 8A ... 4E', 'F1H / 05H', M.hex2(cpu.ram[0x3A]) + 'H']; }
  };

  /* ---- 9. ALP 2's Complement of an 8-bit number ---- */
  EXPS[9] = {
    id: 9, section: 'II. Basic programming using Microcontroller kit/Keil',
    shortTitle: 'ALP: 2’s complement of an 8-bit number',
    aim: 'Write an ALP to find the 2’s complement of given 8-bit number',
    mode: 'alp',
    apparatus: [{ item: '8051 Trainer Kit or PC with Keil µVision', spec: 'AT89C51 target', qty: 1 }],
    components: [{ type: 'at89c51', name: '8051 CPL A & INC A', role: 'CPL A computes 1’s complement (bitwise NOT); INC A adds 1 to produce the 2’s complement.' }],
    steps: [
      { from: 'RAM 0x30', to: 'A', text: 'Load the given 8-bit number from 0x30 (default 55H = 0101 0101B) into Accumulator A.' },
      { from: 'CPL A', to: '1’s complement', text: 'Invert all 8 bits of A (55H → AAH = 1010 1010B).' },
      { from: 'INC A', to: '2’s complement', text: 'Add 1 to get the 2’s complement (AAH + 1 = ABH = 1010 1011B).' },
      { from: 'MOV 31H, A', to: 'RAM 0x31', text: 'Store the 2’s complement result in 0x31.' }
    ],
    theory: 'The 2’s complement of an 8-bit number N represents −N in signed arithmetic and equals (256 − N) mod 256 = (~N) + 1. In 8051 ALP, this takes just two instructions: CPL A followed by INC A.',
    codeLang: '8051 Assembly (ALP)',
    code: 'ORG 0000H\nMOV A, 30H      ; Load 8-bit number from 0x30 (e.g. 55H)\nCPL A           ; 1s complement (AAH)\nINC A           ; 2s complement (ABH)\nMOV 31H, A      ; Store result at 0x31\nSJMP $\nEND',
    procedureSteps: [
      'Store an 8-bit input at 0x30 (e.g., 55H).',
      'Run the ALP and verify 0x31 = ABH (note: 55H + ABH = 100H → 00H mod 256).'
    ],
    whatToVary: ['Test 0x30 = 55H (→ ABH), 01H (→ FFH), 80H (→ 80H), and 00H (→ 00H).'],
    whatToObserve: ['RAM 0x31 holds the exact 2’s complement; A + input = 100H (for non-zero inputs).'],
    obsColumns: ['Input (0x30)', '1’s Comp', 'Expected 2’s Comp', 'Measured (0x31)'],
    workedExample: 'Input = 55H (0101 0101B).\n1’s complement = AAH (1010 1010B).\n2’s complement = AAH + 1 = ABH (1010 1011B). Check: 55H + ABH = 100H.',
    expectedResult: 'RAM 0x31 stores (~[30H] + 1) & FFH accurately for all 8-bit inputs.',
    conclusion: 'CPL A followed by INC A computes the 8-bit 2’s complement in 2 machine cycles.',
    viva: [
      { q: 'Why do computers use 2’s complement for signed integers?', a: 'Because 0 has a single representation and subtraction can be performed using the same adder hardware (A − B = A + 2’s comp of B).' },
      { q: 'What is the 2’s complement of 00H?', a: 'CPL(00H) = FFH; FFH + 1 = 00H (wraps around in 8 bits).' },
      { q: 'What is the 2’s complement of 80H (−128)?', a: '80H itself (the most negative 8-bit signed number has no positive +128 counterpart in 8-bit 2’s complement).' },
      { q: 'Does INC A affect the Carry flag CY?', a: 'No! INC never affects CY; only ADD A, #01H updates CY.' },
      { q: 'How would you verify a 2’s complement result by hand?', a: 'Add the original byte and its 2’s complement: the 8-bit sum must equal 00H (with carry 1 for non-zero inputs).' }
    ],
    defaultRam: { '0x30': 0x55 },
    simCheck: function (cpu) {
      var exp = ((~cpu.ram[0x30]) + 1) & 0xFF;
      return [{ label: '2’s Complement at 0x31', theo: M.hex2(exp) + 'H', meas: M.hex2(cpu.ram[0x31]) + 'H', ok: cpu.ram[0x31] === exp }];
    },
    obsRow: function (cpu) {
      var v = cpu.ram[0x30], c1 = (~v) & 0xFF, c2 = (c1 + 1) & 0xFF;
      return [M.hex2(v) + 'H', M.hex2(c1) + 'H', M.hex2(c2) + 'H', M.hex2(cpu.ram[0x31]) + 'H'];
    }
  };

  /* ---- 10. Embedded C: Switch P2.3 -> LED P1.5 for specific time ---- */
  EXPS[10] = {
    id: 10, section: 'III. To practice Interfacing Techniques using Embedded C',
    shortTitle: 'Embedded C: Switch (P2.3) turns ON LED (P1.5) for specific time',
    aim: 'Write a program to make an LED connected to port pin P1.5, light up for specific time on pressing a switch connected to port pin P2.3',
    mode: 'switch_led',
    apparatus: [
      { item: '8051 Development Kit (AT89C51)', spec: '11.0592 MHz crystal, +5 V supply', qty: 1 },
      { item: 'LED + 330 Ω resistor', spec: 'Connected to P1.5 (Pin 6)', qty: 1 },
      { item: 'Push-button switch', spec: 'Connected between P2.3 (Pin 24) and GND (active-LOW)', qty: 1 },
      { item: 'PC with Keil C51', spec: 'Embedded C compiler', qty: 1 }
    ],
    components: [
      { type: 'at89c51', name: 'AT89C51 (P1.5 = Pin 6, P2.3 = Pin 24)', role: 'Polls P2.3 as input (written 1 first for internal pull-up) and drives LED on P1.5.' },
      { type: 'led', name: 'LED at P1.5 (with 330 Ω R)', role: 'Lights up for the programmed duration (e.g., 1000 ms) whenever switch P2.3 is pressed.' },
      { type: 'resistor', value: 330, name: 'Current-Limiting Resistor (330 Ω)', role: 'Limits LED current to ~(5 − 2)/330 ≈ 9 mA.' }
    ],
    steps: [
      { from: 'AT89C51 Pin 6 (P1.5)', to: '330 Ω → LED Anode → Cathode → GND', text: 'Wire LED to P1.5 (active-HIGH: P1.5 = 1 turns LED ON). (Check if your college board uses active-LOW LEDs tied to +5 V.)' },
      { from: 'AT89C51 Pin 24 (P2.3)', to: 'Push Switch → GND', text: 'Connect push-button between P2.3 and GND. Writing SW = 1 enables 8051’s internal pull-up so pressing reads 0.' },
      { from: 'Keil C51', to: 'Compile & Run', text: 'Compile the Embedded C code using #include <reg51.h>, sbit LED = P1^5, sbit SW = P2^3.' }
    ],
    theory: 'To use an 8051 port pin as an input, write logic 1 to its latch first (SW = 1) so the internal pull-up holds it HIGH. Pressing the grounded switch pulls P2.3 LOW (SW == 0). The program detects SW == 0, sets LED = 1 (P1.5 HIGH), calls delay_ms(T), and turns LED = 0.',
    codeLang: 'Embedded C (Keil C51)',
    code: '#include <reg51.h>\n\nsbit LED = P1^5;   // LED on Pin 6 (P1.5)\nsbit SW  = P2^3;   // Active-LOW Switch on Pin 24 (P2.3)\n\nvoid delay_ms(unsigned int ms) {\n  unsigned int i, j;\n  for (i = 0; i < ms; i++)\n    for (j = 0; j < 127; j++); // ~1 ms at 11.0592 MHz\n}\n\nvoid main(void) {\n  LED = 0;         // LED initially OFF\n  SW  = 1;         // Configure P2.3 as input\n  while (1) {\n    if (SW == 0) { // Switch pressed?\n      LED = 1;     // Turn LED ON\n      delay_ms(1000); // Stay ON for 1 second\n      LED = 0;     // Turn LED OFF\n    }\n  }\n}',
    procedureSteps: [
      'Write and compile the Embedded C code in Keil µVision for AT89C51.',
      'Wire LED (with 330 Ω) to P1.5 and push switch to P2.3 (to GND).',
      'Press the switch and time how long the LED stays ON using the configured delay_ms().'
    ],
    whatToVary: ['Adjust the ON-duration (500 ms to 3000 ms) in the live hardware bench below and press the P2.3 push button.'],
    whatToObserve: ['Pressing P2.3 pulls bit P2.3 to 0; P1.5 immediately goes to 1 (LED glows) for the exact set duration, then returns to 0.'],
    obsColumns: ['Switch P2.3', 'Delay set (ms)', 'P1.5 state', 'Observed ON time (ms)'],
    workedExample: 'At 11.0592 MHz, inner loop j=0..126 takes ~1 ms; delay_ms(1000) holds P1.5 HIGH for ~1.00 s.',
    expectedResult: 'LED at P1.5 turns ON cleanly for the configured delay each time switch P2.3 is pressed.',
    conclusion: '8051 sbit declarations allow direct single-bit I/O polling and control in Embedded C.',
    viva: [
      { q: 'Why must we write SW = 1 before reading port pin P2.3?', a: '8051 ports are quasi-bidirectional; writing 1 turns off the pull-down FET so an external switch can pull the pin LOW without shorting it.' },
      { q: 'What does sbit LED = P1^5; mean in Keil C51?', a: 'It defines a single-bit variable mapped directly to bit 5 of SFR Port 1 (bit-addressable).' },
      { q: 'Why is a 330 Ω resistor placed in series with the LED?', a: 'To limit current to a safe ~8–10 mA and protect both the LED and the 8051 port pin.' },
      { q: 'What is switch bouncing?', a: 'Mechanical contacts bounce open/closed for 5–20 ms when pressed; adding a short ~20 ms delay debounces the switch.' },
      { q: 'How would the code change if the kit has an active-LOW LED (anode to +5 V, cathode to P1.5)?', a: 'Swap LED = 0 to turn ON and LED = 1 to turn OFF.' }
    ]
  };

  /* ---- 11. Embedded C: LED Blink at P1.7 ---- */
  EXPS[11] = {
    id: 11, section: 'III. To practice Interfacing Techniques using Embedded C',
    shortTitle: 'Embedded C: Blink LED on P1.7 at a specific rate',
    aim: 'Write a Program to make an LED connected to pinP1.7 to blink at a specific rate',
    mode: 'blink_led',
    apparatus: [
      { item: '8051 Development Kit (AT89C51)', spec: '11.0592 MHz crystal, +5 V supply', qty: 1 },
      { item: 'LED + 330 Ω resistor', spec: 'Connected to P1.7 (Pin 8)', qty: 1 },
      { item: 'PC with Keil C51', spec: 'Embedded C compiler', qty: 1 }
    ],
    components: [
      { type: 'at89c51', name: 'AT89C51 (P1.7 = Pin 8)', role: 'Toggles P1.7 HIGH and LOW at a fixed half-period delay to blink the LED.' },
      { type: 'led', name: 'LED at P1.7 (with 330 Ω R)', role: 'Blinks at frequency f = 1 / (2 × T_delay).' }
    ],
    steps: [
      { from: 'AT89C51 Pin 8 (P1.7)', to: '330 Ω → LED Anode → Cathode → GND', text: 'Connect the LED and 330 Ω current-limiting resistor to P1.7 (Pin 8).' },
      { from: 'Keil C51', to: 'sbit LED = P1^7;', text: 'Write infinite while(1) loop toggling LED = ~LED with delay_ms(500) for a 1 Hz blink (0.5 s ON, 0.5 s OFF).' }
    ],
    theory: 'Toggling P1.7 inside an endless loop with half-period delay T_d produces a 50% duty-cycle square wave of period T = 2·T_d and blink rate f = 1 / (2·T_d). For T_d = 500 ms, T = 1.0 s (f = 1 Hz).',
    codeLang: 'Embedded C (Keil C51)',
    code: '#include <reg51.h>\n\nsbit LED = P1^7;   // LED connected to Pin 8 (P1.7)\n\nvoid delay_ms(unsigned int ms) {\n  unsigned int i, j;\n  for (i = 0; i < ms; i++)\n    for (j = 0; j < 127; j++);\n}\n\nvoid main(void) {\n  while (1) {\n    LED = 1;         // LED ON\n    delay_ms(500);   // 500 ms ON\n    LED = 0;         // LED OFF\n    delay_ms(500);   // 500 ms OFF (1 Hz blink rate)\n  }\n}',
    procedureSteps: [
      'Compile the Embedded C code in Keil µVision and load onto AT89C51.',
      'Observe the LED on P1.7 blinking steadily at 1 Hz (500 ms ON, 500 ms OFF).',
      'Change delay_ms(500) to 250 ms (2 Hz) or 1000 ms (0.5 Hz) and observe the rate change.'
    ],
    whatToVary: ['Adjust the half-period delay (100 ms to 1000 ms) in the live bench below to observe blink frequency f = 1/(2·T_d).'],
    whatToObserve: ['LED blinks smoothly at 50% duty cycle; Port 1 bit 7 alternates between 0x80 and 0x00.'],
    obsColumns: ['Half-period delay (ms)', 'Full period T (ms)', 'Blink freq f (Hz)', 'P1 Hex values'],
    workedExample: 'Delay T_d = 500 ms → Period T = 2 × 500 ms = 1000 ms = 1.0 s → Blink frequency f = 1.00 Hz.',
    expectedResult: 'LED on P1.7 blinks continuously at the exact programmed rate.',
    conclusion: 'Software delay loops (or hardware Timer 0/1) generate controlled periodic waveforms on 8051 port pins.',
    viva: [
      { q: 'If delay_ms(250) is called after LED=1 and LED=0, what is the blink frequency?', a: 'Period T = 250 + 250 = 500 ms = 0.5 s, so f = 1/0.5 = 2 Hz.' },
      { q: 'Why are hardware Timers (Timer 0/1) preferred over software for-loop delays in real products?', a: 'Software loops waste 100% of CPU time and depend on compiler optimization; hardware timers are exact and free the CPU.' },
      { q: 'Which physical pin on a 40-pin DIP AT89C51 is P1.7?', a: 'Pin 8.' },
      { q: 'What hex value does Port 1 hold when only P1.7 is HIGH?', a: '1000 0000B = 0x80.' },
      { q: 'What happens if the while(1) loop is omitted in main()?', a: 'main() returns and the 8051 resets or executes garbage memory instead of blinking continuously.' }
    ]
  };

  /* ---- 12. Embedded C: 7-Segment LED Display ---- */
  EXPS[12] = {
    id: 12, section: 'III. To practice Interfacing Techniques using Embedded C',
    shortTitle: 'Embedded C: 7-Segment LED display interfacing (0–9)',
    aim: 'Interface a 7segment LED display with 8051 microcontroller and write a program to display a given decimal digit',
    mode: 'seg7',
    apparatus: [
      { item: '8051 Development Kit (AT89C51)', spec: '+5 V supply', qty: 1 },
      { item: '7-Segment LED Display', spec: 'Common Cathode (CC) or Common Anode (CA)', qty: 1 },
      { item: 'Current-limiting resistors', spec: '7 × 330 Ω (one per segment a–g)', qty: 7 }
    ],
    components: [
      { type: 'at89c51', name: 'AT89C51 Port 2 (P2.0–P2.6)', role: 'Outputs 7-bit segment pattern for digits 0–9.' },
      { type: 'seg7', name: '7-Segment Display (a–g)', role: 'Maps P2.0→a, P2.1→b, P2.2→c, P2.3→d, P2.4→e, P2.5→f, P2.6→g.' },
      { type: 'resistor', value: 330, name: '7 × 330 Ω Resistors', role: 'Ensures uniform segment brightness and safe port current.' }
    ],
    steps: [
      { from: 'P2.0 – P2.6 (Pins 21–27)', to: '330 Ω → Segments a, b, c, d, e, f, g', text: 'Connect Port 2 bits 0..6 through seven 330 Ω resistors to display segments a..g.' },
      { from: 'Common pin (COM)', to: 'GND (for CC) or +5 V (for CA)', text: 'Connect COM to GND for Common Cathode (logic 1 = ON), or +5 V for Common Anode (logic 0 = ON).' },
      { from: 'Keil C51 Lookup Array', to: 'P2 = seg_cc[digit];', text: 'Write the lookup table {0x3F, 0x06, 0x5B, 0x4F, 0x66, 0x6D, 0x7D, 0x07, 0x7F, 0x6F} and output any digit 0–9.' }
    ],
    theory: 'A 7-segment display has seven LEDs labelled a–g. Mapping bit 0→a through bit 6→g gives exact Common-Cathode hex codes: 0=0x3F, 1=0x06, 2=0x5B, 3=0x4F, 4=0x66, 5=0x6D, 6=0x7D, 7=0x07, 8=0x7F, 9=0x6F. For Common-Anode displays, invert the bits (~code & 0x7F).',
    codeLang: 'Embedded C (Keil C51)',
    code: '#include <reg51.h>\n\n// Common Cathode codes (P2.0=a .. P2.6=g)\nunsigned char code seg_cc[10] = {\n  0x3F, 0x06, 0x5B, 0x4F, 0x66,\n  0x6D, 0x7D, 0x07, 0x7F, 0x6F\n};\n\nvoid main(void) {\n  unsigned char digit = 5; // Change 0..9 to display any digit\n  P2 = seg_cc[digit];      // For Common Anode use: P2 = ~seg_cc[digit];\n  while (1);\n}',
    procedureSteps: [
      'Identify whether your lab’s 7-segment module is Common Cathode (CC) or Common Anode (CA).',
      'Wire P2.0–P2.6 to segments a–g via 330 Ω resistors.',
      'Select digits 0–9 (or run Auto-Count 0→9) and verify the displayed digit and Port 2 hex code.'
    ],
    whatToVary: ['Select any decimal digit 0–9, toggle Common Cathode vs Common Anode, or click Auto-Count 0→9 in the live bench below.'],
    whatToObserve: ['Exact segments light up for each digit and the hex code matches the lookup table.'],
    obsColumns: ['Decimal digit', 'Display type', 'Segments ON', 'Port 2 Hex'],
    workedExample: 'Digit 5 (segments a, f, g, c, d ON → bits 0, 5, 6, 2, 3 = 0110 1101B) = 0x6D (CC) or 0x12 (CA, 7-bit).',
    expectedResult: 'Every decimal digit 0 through 9 displays cleanly on the 7-segment LED module.',
    conclusion: 'Using a ROM lookup table (code keyword in Keil C51) converts decimal digits to 7-segment patterns without wasting internal RAM.',
    viva: [
      { q: 'What is the difference between Common Cathode and Common Anode 7-segment displays?', a: 'In CC, all cathodes are tied to GND and logic 1 lights a segment; in CA, all anodes are tied to +5 V and logic 0 lights a segment.' },
      { q: 'What is the Common Cathode hex code for digit 8?', a: 'All 7 segments a–g ON = 0111 1111B = 0x7F.' },
      { q: 'Why do we use the "code" keyword in unsigned char code seg_cc[10]?', a: 'In Keil C51, "code" stores the constant table in 4 KB Flash ROM instead of scarce 128-byte internal RAM.' },
      { q: 'Why should we put a resistor on each segment instead of one shared resistor on COM?', a: 'With one shared resistor, digit "1" (2 segments) would look much brighter than digit "8" (7 segments).' },
      { q: 'How do you display a 4-digit number without using 28 pins?', a: 'Use time-division multiplexing: share 7 segment lines across all 4 digits and enable one digit’s COM pin at a time rapidly (> 60 Hz).' }
    ]
  };

  /* ---- 13. Embedded C: Small DC Motor (CW / CCW) ---- */
  EXPS[13] = {
    id: 13, section: 'III. To practice Interfacing Techniques using Embedded C',
    shortTitle: 'Embedded C: DC motor interfacing (Clockwise / Anti-clockwise)',
    aim: 'Interface a small DC motor with 8051 and write a program to rotate the motor in clockwise/anti clockwise direction',
    mode: 'dc_motor',
    apparatus: [
      { item: '8051 Development Kit (AT89C51)', spec: '+5 V logic supply', qty: 1 },
      { item: 'Dual H-Bridge Driver IC', spec: 'L293D (16-pin DIP, 600 mA/ch)', qty: 1 },
      { item: 'Small DC Motor', spec: '5 V – 12 V DC motor', qty: 1 },
      { item: 'External motor supply', spec: '+5 V to +12 V (shared GND)', qty: 1 }
    ],
    components: [
      { type: 'at89c51', name: 'AT89C51 (P2.0, P2.1)', role: 'Drives L293D direction inputs IN1 (P2.0) and IN2 (P2.1).' },
      { type: 'l293d', name: 'L293D H-Bridge Driver', role: 'Supplies motor current (up to 600 mA) and reverses motor polarity safely with built-in flyback diodes.' },
      { type: 'dcmotor', name: 'Small DC Motor', role: 'Connected across L293D OUT1 (Pin 3) and OUT2 (Pin 6).' }
    ],
    steps: [
      { from: 'L293D Pins 1, 16, 8', to: '+5 V (EN1,2, Vcc1) & Motor +V (Vcc2)', text: 'Power L293D logic (Pin 16 = +5 V), enable channel 1–2 (Pin 1 = +5 V), motor supply (Pin 8 = +5 V/+12 V), and tie Pins 4, 5, 12, 13 to GND.' },
      { from: 'AT89C51 P2.0 & P2.1', to: 'L293D Pin 2 (IN1) & Pin 7 (IN2)', text: 'Connect P2.0 to IN1 and P2.1 to IN2.' },
      { from: 'L293D Pin 3 (OUT1) & Pin 6 (OUT2)', to: 'DC Motor terminals', text: 'Connect the two DC motor leads across OUT1 and OUT2.' }
    ],
    theory: 'An 8051 port pin can only source/sink ~10–15 mA, far too small for a DC motor, and inductive kickback would damage the IC. The L293D H-bridge driver supplies high current and reverses direction cleanly: IN1=1, IN2=0 → Clockwise (CW); IN1=0, IN2=1 → Anti-Clockwise (CCW); IN1=0, IN2=0 → Stop.',
    codeLang: 'Embedded C (Keil C51)',
    code: '#include <reg51.h>\n\nsbit IN1 = P2^0;   // L293D Pin 2\nsbit IN2 = P2^1;   // L293D Pin 7\n\nvoid delay_ms(unsigned int ms) {\n  unsigned int i, j;\n  for (i = 0; i < ms; i++)\n    for (j = 0; j < 127; j++);\n}\n\nvoid main(void) {\n  while (1) {\n    IN1 = 1; IN2 = 0;  // Rotate Clockwise (CW)\n    delay_ms(2000);\n    IN1 = 0; IN2 = 0;  // Stop\n    delay_ms(1000);\n    IN1 = 0; IN2 = 1;  // Rotate Anti-Clockwise (CCW)\n    delay_ms(2000);\n    IN1 = 0; IN2 = 0;  // Stop\n    delay_ms(1000);\n  }\n}',
    procedureSteps: [
      'Wire AT89C51 P2.0 & P2.1 to L293D IN1 & IN2, and connect the DC motor across OUT1 & OUT2.',
      'Load the Embedded C program and observe 2 s CW → 1 s Stop → 2 s CCW repeating.',
      'Test CW, CCW, and Stop manually in the interactive motor bench below.'
    ],
    whatToVary: ['Switch between Clockwise (IN1=1, IN2=0), Anti-Clockwise (IN1=0, IN2=1), Stop (0,0), and Auto-Cycle mode below.'],
    whatToObserve: ['Motor shaft reverses direction whenever IN1 and IN2 swap polarity; both 0 or both 1 stops the motor.'],
    obsColumns: ['P2.0 (IN1)', 'P2.1 (IN2)', 'OUT1 / OUT2', 'Motor direction'],
    workedExample: 'IN1=1, IN2=0 → OUT1=+V, OUT2=0 V → CW.  IN1=0, IN2=1 → OUT1=0 V, OUT2=+V → CCW.  IN1=0, IN2=0 → Stop.',
    expectedResult: 'DC motor rotates smoothly in clockwise and anti-clockwise directions under 8051 software control.',
    conclusion: 'Using an L293D H-bridge enables bidirectional DC motor control while protecting the 8051 from high current and inductive spikes.',
    viva: [
      { q: 'Why can we not connect a DC motor directly to 8051 port pins?', a: '8051 pins supply only ~10–15 mA whereas DC motors draw 100–500 mA, and motor back-EMF spikes can permanently destroy the microcontroller.' },
      { q: 'What is an H-bridge?', a: 'A 4-switch circuit (built inside L293D) that reverses voltage polarity across a load to spin a DC motor forward or backward.' },
      { q: 'Why does L293D have a "D" suffix compared to L293?', a: 'The "D" indicates built-in internal flyback clamping diodes to suppress inductive voltage spikes.' },
      { q: 'What happens when IN1 = 1 and IN2 = 1?', a: 'Both motor terminals are tied to +V (0 V across motor), applying dynamic braking (Stop).' },
      { q: 'How can you control the speed of the DC motor in addition to direction?', a: 'Apply a PWM signal to L293D Enable Pin 1 (EN1,2) and vary its duty cycle.' }
    ]
  };

  /* ---- 14. Familiarization with Proteus ---- */
  EXPS[14] = {
    id: 14, section: 'IV. Application development using proteus/equivalent software',
    shortTitle: 'Familiarization with Proteus ISIS firmware simulation',
    aim: 'Familiarization of firmware-based application with proteus/equivalent software',
    mode: 'proteus_intro',
    apparatus: [{ item: 'PC with Proteus Design Suite (ISIS) & Keil µVision', spec: 'Version 7 / 8', qty: 1 }],
    components: [
      { type: 'proteus', name: 'Proteus ISIS Workspace', role: 'Simulates AT89C51 executing real Keil-generated .HEX firmware with virtual LEDs, switches, motors, and oscilloscopes.' },
      { type: 'keil', name: 'Keil C51 (.HEX Generator)', role: 'Produces the Intel .HEX firmware loaded into the Proteus AT89C51 component.' }
    ],
    steps: [
      { from: 'Component Mode (P)', to: 'Pick Devices', text: 'Search and pick AT89C51, LED-RED, RES, BUTTON, CRYSTAL, CAP, and POWER/GROUND terminals.' },
      { from: 'Schematic Sheet', to: 'Wire AT89C51 + I/O', text: 'Place AT89C51, tie EA (Pin 31) to POWER, and wire your LED/switch circuit.' },
      { from: 'Double-click AT89C51', to: 'Program File → .HEX', text: 'Set Clock Frequency = 11.0592 MHz and browse to the .HEX file built by Keil µVision.' },
      { from: 'Bottom toolbar Play (▶)', to: 'Run live simulation', text: 'Click Play: red dots indicate logic HIGH (+5 V), blue dots indicate logic LOW (0 V), grey indicates floating.' }
    ],
    theory: 'Proteus VSM (Virtual System Modelling) co-simulates mixed-mode SPICE hardware and real 8051 machine code (.HEX). Students verify wiring, pin polarity, and timing interactively before burning a physical chip.',
    codeLang: 'Proteus + Keil Workflow Checklist',
    code: '1. Keil: Options for Target -> Output -> [x] Create HEX File -> Build (F7)\n2. Proteus: Pick AT89C51, RES (330), LED-RED, BUTTON, GROUND, POWER\n3. Proteus: Double-click AT89C51 -> Program File = project.hex, Clock = 11.0592MHz\n4. Proteus: Click Play (bottom-left) -> Observe Red (1) / Blue (0) pin logic dots',
    procedureSteps: [
      'Open Proteus ISIS and create a new schematic project.',
      'Practice picking parts (P key), rotating (+/-), placing POWER/GROUND terminals, and wiring pins.',
      'Double-click AT89C51 to inspect the Clock Frequency and Program File (.HEX) fields.',
      'Verify red/blue logic indicators by running a test LED blink .HEX file.'
    ],
    whatToVary: ['Use the interactive Proteus virtual pin probe preview below to test logic state indicators (Red=HIGH, Blue=LOW).'],
    whatToObserve: ['Pin logic dots toggle cleanly between Red (1) and Blue (0) in sync with firmware execution.'],
    obsColumns: ['Proteus step', 'Key / Menu', 'Purpose verified'],
    workedExample: 'Red pin dot = Logic 1 (+5 V); Blue pin dot = Logic 0 (0 V); Yellow = Bus contention.',
    expectedResult: 'Student can create a Proteus schematic, attach a Keil .HEX file to AT89C51, and run interactive simulation.',
    conclusion: 'Proteus catches wiring and firmware bugs rapidly without risking hardware components.',
    viva: [
      { q: 'What file format does Proteus load into the AT89C51 model?', a: 'Intel .HEX file generated by Keil µVision.' },
      { q: 'What do red, blue, and grey pin dots mean during Proteus simulation?', a: 'Red = Logic HIGH, Blue = Logic LOW, Grey = Floating / High-Impedance.' },
      { q: 'Do you need to wire Vcc (Pin 40) and GND (Pin 20) explicitly on AT89C51 in Proteus?', a: 'They are hidden power pins automatically connected to VCC/GND rails in Proteus, though EA (Pin 31) should be tied HIGH.' },
      { q: 'Why must Clock Frequency in Proteus match the frequency assumed in Keil delay_ms()?', a: 'Otherwise simulated blink/delay durations will run faster or slower than calculated.' },
      { q: 'Can Proteus simulate both digital 8051 code and analog components like resistors and LEDs together?', a: 'Yes, Proteus VSM performs mixed-mode co-simulation.' }
    ]
  };

  /* ---- 15. Perform Exp 10 and Exp 11 using Proteus ---- */
  EXPS[15] = {
    id: 15, section: 'IV. Application development using proteus/equivalent software',
    shortTitle: 'Proteus simulation of Exp 10 (Switch–LED) and Exp 11 (LED Blink)',
    aim: 'Perform experiments given in 10 and 11 above using proteus',
    mode: 'proteus_10_11',
    apparatus: [{ item: 'PC with Keil µVision + Proteus ISIS', spec: 'AT89C51, LED-RED, BUTTON, 330 Ω RES', qty: 1 }],
    components: [
      { type: 'proteus', name: 'Proteus Virtual Bench (Exp 10 & 11)', role: 'Tests both P2.3→P1.5 timed LED (Exp 10) and P1.7 blinking LED (Exp 11) in one virtual schematic.' },
      { type: 'at89c51', name: 'AT89C51 (P1.5, P1.7, P2.3)', role: 'Executes compiled .HEX firmware at 11.0592 MHz.' }
    ],
    steps: [
      { from: 'Keil C51', to: 'Build exp10.hex and exp11.hex', text: 'Enable Create HEX File in Keil and compile both Exp 10 and Exp 11 C programs.' },
      { from: 'Proteus AT89C51', to: 'Wire P1.5→LED1, P1.7→LED2, P2.3→BUTTON→GND', text: 'Place 330 Ω resistors in series with both LEDs and tie EA (Pin 31) to POWER.' },
      { from: 'Load exp10.hex', to: 'Click Play & press BUTTON', text: 'Verify LED1 (P1.5) lights for 1 second when BUTTON (P2.3) is clicked.' },
      { from: 'Load exp11.hex', to: 'Click Play', text: 'Verify LED2 (P1.7) blinks continuously at 1 Hz (500 ms ON, 500 ms OFF).' }
    ],
    theory: 'Combining Keil C51 compilation with Proteus ISIS simulation lets students validate exact port pin assignments (P1.5, P1.7, P2.3), active-LOW switch logic, and timing delays before programming a physical AT89C51 chip.',
    codeLang: 'Combined Verification C Code (Proteus Demo)',
    code: '// Load Exp 10 .HEX to test P2.3 Switch -> P1.5 LED (1s)\n// Load Exp 11 .HEX to test P1.7 LED Blink (1 Hz)\n// Or test both simultaneously in the interactive Proteus bench below!',
    procedureSteps: [
      'Build exp10.hex from Experiment 10 and load it into AT89C51 in Proteus; press the P2.3 button and verify P1.5 stays HIGH for 1 s.',
      'Build exp11.hex from Experiment 11 and load it into AT89C51 in Proteus; verify P1.7 toggles every 500 ms.',
      'Use the Proteus Virtual Oscilloscope (optional) on P1.7 to verify the 1.0 s period.'
    ],
    whatToVary: ['Toggle between Exp 10 (Switch P2.3 → LED P1.5) and Exp 11 (Blink P1.7) in the interactive virtual Proteus bench below.'],
    whatToObserve: ['Red/Blue logic dots on P2.3, P1.5, and P1.7 match the LED illumination state accurately.'],
    obsColumns: ['Loaded .HEX', 'Active Pins', 'Expected Behaviour', 'Proteus Observation'],
    workedExample: 'Exp 10: P2.3=0 (Blue) triggers P1.5=1 (Red) for 1000 ms.\nExp 11: P1.7 alternates Red (500 ms) / Blue (500 ms) → 1.0 Hz.',
    expectedResult: 'Both Exp 10 and Exp 11 firmware behave identically in Proteus to their specifications.',
    conclusion: 'Proteus firmware simulation confirms exact pin mapping and timing before hardware flashing.',
    viva: EXPS[14].viva
  };

  /* ---- 16. Burning/Loading .HEX into AT89C51 Flash & Testing on Kit ---- */
  EXPS[16] = {
    id: 16, section: 'V. Dumping/Burning into Microcontroller',
    shortTitle: 'Burning .HEX file (Exp 10 & 11) into AT89C51 Flash & kit testing',
    aim: 'Perform burning/loading of .HEX file of experiments given in 10and 11 above into flash memory for 89C51 and test it in development kit.',
    mode: 'flash_burn',
    apparatus: [
      { item: 'AT89C51 / AT89S52 Microcontroller IC', spec: '40-pin DIP (4 KB Flash)', qty: 1 },
      { item: 'Universal / USB ISP Flash Programmer', spec: 'TopWin / ProgISP / Lab programmer with ZIF socket', qty: 1 },
      { item: '8051 Development Kit', spec: 'With P1.5/P1.7 LEDs & P2.3 switch', qty: 1 },
      { item: 'PC with Keil C51 & Programmer software', spec: 'exp10.hex and exp11.hex ready', qty: 1 }
    ],
    components: [
      { type: 'burner', name: '89C51 Flash Programmer (ZIF / ISP)', role: 'Erases on-chip 4 KB Flash ROM, writes Intel .HEX bytes, and verifies checksum.' },
      { type: 'at89c51', name: 'AT89C51 Target Chip', role: 'Insert carefully with Pin 1 notch aligned to the ZIF socket lever before programming.' }
    ],
    steps: [
      { from: 'Keil µVision', to: 'Generate exp10.hex / exp11.hex', text: 'Verify Options for Target → Output → Create HEX File is ticked and rebuild (0 errors).' },
      { from: 'AT89C51 IC', to: 'Programmer ZIF Socket', text: 'Lift the ZIF lever, insert AT89C51 with Pin 1 notch aligned as marked on the programmer, and lock the lever.' },
      { from: 'Programmer Software', to: 'Select AT89C51 → Erase → Load .HEX → Program → Verify', text: 'Erase old Flash contents, load exp10.hex, click Auto/Program, and confirm "Verify OK".' },
      { from: 'Programmed AT89C51', to: '8051 Development Kit', text: 'Power OFF the kit, insert the programmed IC safely (matching Pin 1 notch), power ON, and test P2.3→P1.5 (Exp 10) and P1.7 blink (Exp 11).' }
    ],
    theory: 'An Intel .HEX file encodes machine-code bytes as ASCII hexadecimal records (:LLAAAATTDD...CC, where LL = byte count, AAAA = address, TT = record type 00 data / 01 EOF, DD = data bytes, CC = checksum). The programmer erases AT89C51’s 4 KB Flash memory, writes every byte, and reads it back to verify zero bit errors.',
    codeLang: 'Sample Intel .HEX Record Format (Exp 11 Blink)',
    code: ':03000000020800F3   ; LJMP 0800H (Reset vector at 0000H)\n:0C080000D297120810C29712081080F2D1 ; SETB P1.7; LCALL delay; CLR P1.7; LCALL delay; SJMP\n:00000001FF         ; End-Of-File (EOF) record',
    procedureSteps: [
      'Generate exp10.hex and exp11.hex in Keil µVision.',
      'Note: Exact button labels depend on your college programmer software (TopWin, ProgISP, Flash Magic for P89V51RD2, etc.).',
      'Erase → Load .HEX → Program → Verify the AT89C51 chip.',
      'Transfer the chip to the powered-off 8051 development board, power ON (+5 V), press Reset, and verify real LED hardware behaviour.'
    ],
    whatToVary: ['Run the interactive Flash Burning & Hardware Test simulator below: select Exp 10 or Exp 11 .HEX, click Erase → Program → Verify, then test on the virtual 8051 board!'],
    whatToObserve: ['Erase completes → Flash write reaches 100% → Checksum Verify OK → Development board runs the burned firmware standalone.'],
    obsColumns: ['HEX file', 'Erase', 'Program & Verify', 'Hardware Kit Test Result'],
    workedExample: 'Record :00000001FF → Length 00, Addr 0000, Type 01 (EOF), Checksum FF (two’s complement of 01).',
    expectedResult: 'Both Exp 10 and Exp 11 .HEX files burn cleanly into AT89C51 Flash and run standalone on the development kit.',
    conclusion: 'Completing the full Edit → Compile (.HEX) → Simulate (Proteus) → Burn (Flash) → Test workflow mirrors real embedded product engineering.',
    viva: [
      { q: 'What is inside an Intel .HEX file?', a: 'ASCII lines starting with ":" containing byte count, 16-bit Flash address, record type, machine-code bytes, and a checksum byte.' },
      { q: 'Why must Flash memory be erased before programming new code?', a: 'Flash programming can only flip bits from 1 to 0; erasing resets all bytes back to FFH (all 1s) first.' },
      { q: 'What is the purpose of the Verify step after programming?', a: 'It reads back every programmed byte from AT89C51 Flash and compares it against the .HEX file to confirm zero write errors.' },
      { q: 'What is the difference between AT89C51 and AT89S51/AT89S52?', a: 'AT89C51 requires a parallel programmer (ZIF socket), whereas AT89S51/S52 supports In-System Programming (ISP) over SPI pins.' },
      { q: 'What safety check must you always do before powering ON the kit after inserting the IC?', a: 'Check that the IC notch (Pin 1) matches the socket notch and no pins are bent underneath; reverse insertion can burn the chip immediately.' }
    ]
  };

  /* =========================================================================
   * EXPERIMENT PAGE MOUNTER FOR MICROCONTROLLER & INTERFACING LAB
   * ========================================================================= */
  function mountExperiment(expId) {
    var rootEl = document.getElementById('exp-root');
    var exp = EXPS[expId];
    if (!rootEl || !exp) return;

    var prevLink = expId > 1 ? '<a class="btn btn-sm" href="exp-' + String(expId - 1).padStart(2, '0') + '.html">&larr; Exp ' + (expId - 1) + '</a>' : '';
    var nextLink = expId < 16 ? '<a class="btn btn-sm" href="exp-' + String(expId + 1).padStart(2, '0') + '.html">Exp ' + (expId + 1) + ' &rarr;</a>' : '';

    var appRows = exp.apparatus.map(function (a, i) {
      return '<tr><td class="mono">' + (i + 1) + '</td><td>' + a.item + '</td><td class="mono">' + a.spec + '</td><td class="num">' + a.qty + '</td></tr>';
    }).join('');

    var stepRows = exp.steps.map(function (st, i) {
      return '<tr><td class="mono">' + (i + 1) + '</td><td class="mono">' + st.from + '</td><td class="mono">' + st.to + '</td><td>' + st.text + '</td></tr>';
    }).join('');

    rootEl.innerHTML =
      '<div class="breadcrumb no-print"><a href="../index.html">Subjects</a> / <a href="index.html">Microcontroller &amp; Interfacing Lab</a> / Experiment ' + expId + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0.5rem;margin-bottom:0.5rem;">' +
        '<div><span class="badge badge-pass" style="margin-bottom:0.35rem;">' + exp.section + '</span><h1>Experiment ' + expId + ': ' + exp.shortTitle + '</h1></div>' +
        '<div class="btn-group no-print">' + prevLink + nextLink + '</div>' +
      '</div>' +

      // SECTION 1: AIM & APPARATUS
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">1</span>Aim and apparatus</h2></div>' +
        '<p><strong>Aim:</strong> ' + exp.aim + '</p>' +
        '<h3>Apparatus &amp; software required</h3>' +
        '<div class="table-wrap"><table><thead><tr><th>S.No</th><th>Hardware / Software</th><th>Specification</th><th class="num">Qty</th></tr></thead><tbody>' + appRows + '</tbody></table></div>' +
      '</section>' +

      // SECTION 2: HARDWARE / IC VISUALISATION
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">2</span>Hardware &amp; IC pinout visualisation</h2></div>' +
        '<div class="comp-grid">' + exp.components.map(renderMcuCard).join('') + '</div>' +
      '</section>' +

      // SECTION 3: STEP-BY-STEP WORKFLOW / CONNECTION TUTORIAL
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">3</span>Step-by-step wiring &amp; workflow tutorial</h2></div>' +
        '<div id="mcu-tut-wrap"></div>' +
      '</section>' +

      // SECTION 4: PROCEDURE, CODE, OBSERVATION TABLE & VIVA
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">4</span>Experiment procedure, program &amp; lab record</h2></div>' +
        '<h3>Theory</h3><p>' + exp.theory + '</p>' +
        '<h3>' + exp.codeLang + '</h3>' +
        '<pre class="formula-box" style="white-space:pre-wrap;line-height:1.45;"><code>' + exp.code.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</code></pre>' +
        '<h3>Procedure steps</h3><ol>' + exp.procedureSteps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
        '<h3>What to vary</h3><ul>' + exp.whatToVary.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
        '<h3>What to observe</h3><ul>' + exp.whatToObserve.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
        '<h3>Observation table (fillable for lab record)</h3>' +
        '<div id="mcu-obs-table"></div>' +
        '<h3>Worked example</h3><div class="formula-box">' + exp.workedExample + '</div>' +
        '<h3>Expected result &amp; conclusion</h3>' +
        '<p><strong>Expected result:</strong> ' + exp.expectedResult + '</p>' +
        '<p><strong>Conclusion:</strong> ' + exp.conclusion + '</p>' +
        '<h3>Viva questions</h3><div id="mcu-viva"></div>' +
      '</section>' +

      // SECTION 5: LIVE 8051 SIMULATOR / HARDWARE BENCH
      '<section class="card sim-section">' +
        '<div class="card-header"><h2><span class="section-num">5</span>Live 8051 simulator &amp; interfacing bench</h2></div>' +
        '<div id="mcu-sim-root"></div>' +
      '</section>' +
      '<div class="btn-group no-print" style="justify-content:space-between;margin-top:0.5rem;">' + prevLink + nextLink + '</div>';

    // Step-by-step tutorial with Previous / Next / Show all
    (function () {
      var wrap = document.getElementById('mcu-tut-wrap');
      var idx = 0, showAll = false;
      function draw() {
        var list = showAll ? exp.steps : [exp.steps[idx]];
        var rows = list.map(function (st, i) {
          var n = showAll ? (i + 1) : (idx + 1);
          return '<tr><td class="mono">' + n + '</td><td class="mono">' + st.from + '</td><td class="mono">' + st.to + '</td><td>' + st.text + '</td></tr>';
        }).join('');
        wrap.innerHTML =
          '<div class="btn-group no-print" style="margin-bottom:0.65rem;">' +
            '<button type="button" class="btn btn-sm" data-mt="prev"' + (idx === 0 && !showAll ? ' disabled' : '') + '>Previous</button>' +
            '<button type="button" class="btn btn-sm btn-primary" data-mt="next"' + (idx >= exp.steps.length - 1 && !showAll ? ' disabled' : '') + '>Next</button>' +
            '<button type="button" class="btn btn-sm" data-mt="all">' + (showAll ? 'Step-by-step view' : 'Show all steps') + '</button>' +
            '<span class="mono" style="margin-left:auto;font-size:0.84rem;">' + (showAll ? ('All ' + exp.steps.length + ' steps') : ('Step ' + (idx + 1) + ' of ' + exp.steps.length)) + '</span>' +
          '</div>' +
          '<div class="table-wrap"><table><thead><tr><th>Step</th><th>From / Menu</th><th>To / Target</th><th>Instruction</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
      }
      wrap.addEventListener('click', function (e) {
        var a = e.target.getAttribute('data-mt');
        if (a === 'prev') { showAll = false; idx = Math.max(0, idx - 1); draw(); }
        else if (a === 'next') { showAll = false; idx = Math.min(exp.steps.length - 1, idx + 1); draw(); }
        else if (a === 'all') { showAll = !showAll; draw(); }
      });
      draw();
    }());

    // Viva
    root.LabUI.initViva('#mcu-viva', exp.viva);

    // Mount Interactive Section 5 based on experiment mode
    var simRoot = document.getElementById('mcu-sim-root');
    var getObsRowFn = function () { return exp.obsColumns.map(function () { return 'Verified'; }); };

    if (exp.mode === 'alp' || exp.mode === 'kit') {
      mountALPSimulator(simRoot, exp, function (fn) { getObsRowFn = fn; });
    } else if (exp.mode === 'switch_led') {
      mountSwitchLedBench(simRoot, function (fn) { getObsRowFn = fn; });
    } else if (exp.mode === 'blink_led') {
      mountBlinkLedBench(simRoot, function (fn) { getObsRowFn = fn; });
    } else if (exp.mode === 'seg7') {
      mountSeg7Bench(simRoot, function (fn) { getObsRowFn = fn; });
    } else if (exp.mode === 'dc_motor') {
      mountDcMotorBench(simRoot, function (fn) { getObsRowFn = fn; });
    } else if (exp.mode === 'proteus_intro' || exp.mode === 'proteus_10_11') {
      mountProteusBench(simRoot, function (fn) { getObsRowFn = fn; });
    } else if (exp.mode === 'flash_burn') {
      mountFlashBench(simRoot, function (fn) { getObsRowFn = fn; });
    }

    root.LabUI.initObservationTable('#mcu-obs-table', exp.obsColumns, function () { return getObsRowFn(); });
  }

  /* ---- Live 8051 ALP CPU + RAM Simulator (Exps 1–9) ---- */
  function mountALPSimulator(el, exp, setObsCb) {
    var ramInit = JSON.parse(JSON.stringify(exp.defaultRam || {}));
    var cpu = M.createCPU(ramInit);
    var prog = M.parseProgram(exp.code);

    el.innerHTML =
      '<div class="sim-grid">' +
        '<div>' +
          '<div class="inst-panel">' +
            '<h3>8051 ALP Code (editable)</h3>' +
            '<textarea id="alp-editor" rows="12" style="width:100%;font-family:var(--font-mono);font-size:0.84rem;padding:0.5rem;border:1px solid var(--border-soft);border-radius:4px;">' + exp.code + '</textarea>' +
            '<div class="btn-group" style="margin-top:0.55rem;">' +
              '<button type="button" class="btn btn-sm btn-primary" id="alp-run">Run all</button>' +
              '<button type="button" class="btn btn-sm" id="alp-step">Step (1 inst)</button>' +
              '<button type="button" class="btn btn-sm" id="alp-reset">Reset RAM &amp; CPU</button>' +
              '<span class="mono" id="alp-status" style="margin-left:auto;font-size:0.82rem;"></span>' +
            '</div>' +
          '</div>' +
          '<div id="alp-cmp"></div>' +
        '</div>' +
        '<div>' +
          '<div class="inst-panel"><h3>8051 CPU Registers &amp; PSW Flags</h3><div id="alp-regs"></div></div>' +
          '<div class="inst-panel"><h3>Internal RAM (0x30–0x49 — click any byte to edit)</h3><div id="alp-ram"></div></div>' +
        '</div>' +
      '</div>';

    var editor = el.querySelector('#alp-editor');
    var regsEl = el.querySelector('#alp-regs');
    var ramEl = el.querySelector('#alp-ram');
    var cmpEl = el.querySelector('#alp-cmp');
    var stEl = el.querySelector('#alp-status');

    function renderCPU() {
      regsEl.innerHTML =
        '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.4rem;font-family:var(--font-mono);font-size:0.82rem;">' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>A:</strong> ' + M.hex2(cpu.A) + 'H</div>' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>B:</strong> ' + M.hex2(cpu.B) + 'H</div>' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>CY:</strong> ' + cpu.CY + '</div>' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>OV:</strong> ' + cpu.OV + '</div>' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>R0:</strong> ' + M.hex2(cpu.R[0]) + 'H</div>' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>R1:</strong> ' + M.hex2(cpu.R[1]) + 'H</div>' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>R2:</strong> ' + M.hex2(cpu.R[2]) + 'H</div>' +
          '<div class="callout" style="margin:0;padding:0.35rem;"><strong>PC:</strong> #' + cpu.PC + '</div>' +
        '</div>';

      var cells = '';
      for (var addr = 0x30; addr <= 0x49; addr++) {
        var chg = cpu.changedAddrs[addr];
        cells +=
          '<div style="border:1px solid ' + (chg ? 'var(--accent)' : 'var(--border-soft)') + ';background:' + (chg ? 'var(--pass-bg)' : '#fff') + ';border-radius:3px;padding:0.2rem;text-align:center;">' +
            '<div style="font-size:0.68rem;color:var(--ink-muted);">' + M.hex2(addr) + '</div>' +
            '<input type="text" maxlength="2" data-ram="' + addr + '" value="' + M.hex2(cpu.ram[addr]) + '" style="width:100%;text-align:center;border:none;background:transparent;font-family:var(--font-mono);font-weight:700;font-size:0.82rem;">' +
          '</div>';
      }
      ramEl.innerHTML = '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:0.35rem;">' + cells + '</div>';
      stEl.textContent = cpu.halted ? ('Halted (' + cpu.steps + ' steps)') : ('Next: ' + (prog.insts[cpu.PC] ? prog.insts[cpu.PC].raw : 'END'));

      if (exp.simCheck && cpu.halted) {
        root.LabUI.renderComparison(cmpEl, exp.simCheck(cpu), []);
      } else {
        cmpEl.innerHTML = '';
      }
    }

    ramEl.addEventListener('change', function (e) {
      var a = e.target.getAttribute('data-ram');
      if (a === null) return;
      var val = parseInt(e.target.value, 16);
      if (!isNaN(val)) {
        cpu.ram[parseInt(a, 10)] = val & 0xFF;
        ramInit['0x' + M.hex2(parseInt(a, 10))] = val & 0xFF;
      }
      renderCPU();
    });

    function runAll() {
      prog = M.parseProgram(editor.value);
      cpu = M.createCPU(ramInit);
      while (!cpu.halted && cpu.steps < 2000) M.stepCPU(cpu, prog);
      renderCPU();
    }

    el.querySelector('#alp-run').addEventListener('click', runAll);
    el.querySelector('#alp-step').addEventListener('click', function () {
      if (cpu.steps === 0) prog = M.parseProgram(editor.value);
      M.stepCPU(cpu, prog);
      renderCPU();
    });
    el.querySelector('#alp-reset').addEventListener('click', function () {
      ramInit = JSON.parse(JSON.stringify(exp.defaultRam || {}));
      cpu = M.createCPU(ramInit);
      prog = M.parseProgram(editor.value);
      renderCPU();
    });

    setObsCb(function () { return exp.obsRow ? exp.obsRow(cpu) : []; });
    runAll();
  }

  /* ---- Live Bench: Exp 10 (Switch P2.3 -> LED P1.5) ---- */
  function mountSwitchLedBench(el, setObsCb) {
    var delayMs = 1000, ledOn = false, swPressed = false, timer = null;
    el.innerHTML =
      '<div class="sim-grid">' +
        '<div class="inst-panel" style="text-align:center;">' +
          '<h3>8051 Port Bench: Switch P2.3 &rarr; LED P1.5</h3>' +
          '<div style="display:flex;justify-content:center;align-items:center;gap:2rem;padding:1.2rem 0;">' +
            '<div><button type="button" class="btn btn-primary" id="sw-p23">Press Switch (P2.3)</button><div class="mono" id="p23-lbl" style="margin-top:0.4rem;">P2.3 = 1 (Released)</div></div>' +
            '<div style="display:flex;flex-direction:column;align-items:center;"><div class="led-dot" id="led-p15" style="width:44px;height:44px;"></div><div class="mono" id="p15-lbl" style="margin-top:0.4rem;">P1.5 = 0 (OFF)</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="inst-panel"><h3>Timing Control</h3>' +
          '<div class="param-item"><div class="param-head"><label>ON Delay (delay_ms)</label><span class="param-val" id="sw-d-val">1000 ms</span></div>' +
          '<input type="range" id="sw-delay" min="500" max="3000" step="250" value="1000"></div>' +
        '</div>' +
      '</div>';

    var ledEl = el.querySelector('#led-p15'), p15Lbl = el.querySelector('#p15-lbl'), p23Lbl = el.querySelector('#p23-lbl');
    el.querySelector('#sw-delay').addEventListener('input', function (e) {
      delayMs = parseInt(e.target.value, 10);
      el.querySelector('#sw-d-val').textContent = delayMs + ' ms';
    });
    el.querySelector('#sw-p23').addEventListener('click', function () {
      if (timer) clearTimeout(timer);
      swPressed = true; ledOn = true;
      p23Lbl.textContent = 'P2.3 = 0 (Pressed!)';
      p15Lbl.textContent = 'P1.5 = 1 (ON for ' + delayMs + ' ms)';
      ledEl.classList.add('on');
      setTimeout(function () { swPressed = false; p23Lbl.textContent = 'P2.3 = 1 (Released)'; }, 220);
      timer = setTimeout(function () {
        ledOn = false; ledEl.classList.remove('on'); p15Lbl.textContent = 'P1.5 = 0 (OFF)';
      }, delayMs);
    });
    setObsCb(function () { return ['Pressed (0)', String(delayMs), '1 (ON)', String(delayMs)]; });
  }

  /* ---- Live Bench: Exp 11 (Blinking LED P1.7) ---- */
  function mountBlinkLedBench(el, setObsCb) {
    var halfMs = 500, on = false, tmr = null;
    el.innerHTML =
      '<div class="sim-grid">' +
        '<div class="inst-panel" style="text-align:center;">' +
          '<h3>8051 Blinking LED on P1.7 (Pin 8)</h3>' +
          '<div style="display:flex;flex-direction:column;align-items:center;padding:1rem 0;">' +
            '<div class="led-dot" id="led-p17" style="width:48px;height:48px;"></div>' +
            '<div class="mono" id="p17-lbl" style="margin-top:0.6rem;">P1 = 0x00 (P1.7 = 0)</div>' +
            '<div class="mono" id="p17-freq" style="margin-top:0.25rem;color:var(--accent-strong);">Blink rate: 1.00 Hz (T = 1000 ms)</div>' +
          '</div>' +
        '</div>' +
        '<div class="inst-panel"><h3>Blink Rate Control</h3>' +
          '<div class="param-item"><div class="param-head"><label>Half-period delay_ms</label><span class="param-val" id="bl-val">500 ms</span></div>' +
          '<input type="range" id="bl-delay" min="100" max="1000" step="50" value="500"></div>' +
        '</div>' +
      '</div>';

    var led = el.querySelector('#led-p17'), lbl = el.querySelector('#p17-lbl'), fLbl = el.querySelector('#p17-freq');
    function start() {
      if (tmr) clearInterval(tmr);
      var freq = 1000 / (2 * halfMs);
      fLbl.textContent = 'Blink rate: ' + freq.toFixed(2) + ' Hz (T = ' + (2 * halfMs) + ' ms)';
      tmr = setInterval(function () {
        on = !on;
        led.classList.toggle('on', on);
        lbl.textContent = on ? 'P1 = 0x80 (P1.7 = 1, ON)' : 'P1 = 0x00 (P1.7 = 0, OFF)';
      }, halfMs);
    }
    el.querySelector('#bl-delay').addEventListener('input', function (e) {
      halfMs = parseInt(e.target.value, 10);
      el.querySelector('#bl-val').textContent = halfMs + ' ms';
      start();
    });
    start();
    setObsCb(function () { return [String(halfMs), String(2 * halfMs), (1000 / (2 * halfMs)).toFixed(2), '0x80 / 0x00']; });
  }

  /* ---- Live Bench: Exp 12 (7-Segment Display) ---- */
  function mountSeg7Bench(el, setObsCb) {
    var digit = 5, ca = false, autoTmr = null;
    el.innerHTML =
      '<div class="sim-grid">' +
        '<div class="inst-panel" style="text-align:center;">' +
          '<h3>7-Segment Display on Port 2 (P2.0–P2.6)</h3>' +
          '<div id="seg7-svg" style="max-width:170px;margin:0.5rem auto;"></div>' +
          '<div class="mono" id="seg7-code" style="font-size:0.95rem;font-weight:700;"></div>' +
        '</div>' +
        '<div class="inst-panel"><h3>Digit &amp; Display Type</h3>' +
          '<div class="param-item"><div class="param-head"><label>Decimal digit (0–9)</label><span class="param-val" id="s7-dval">5</span></div>' +
          '<input type="range" id="s7-digit" min="0" max="9" step="1" value="5"></div>' +
          '<div class="param-item"><label style="display:flex;align-items:center;gap:0.5rem;"><input type="checkbox" id="s7-ca"> Common Anode (invert bits)</label></div>' +
          '<div class="btn-group"><button type="button" class="btn btn-sm btn-primary" id="s7-auto">Auto-count 0 &rarr; 9</button></div>' +
        '</div>' +
      '</div>';

    function draw() {
      var code = M.getSeg7Code(digit, ca);
      el.querySelector('#seg7-svg').innerHTML = M.svg7SegInteractive(digit, ca);
      el.querySelector('#seg7-code').textContent = 'Port 2 = 0x' + M.hex2(code) + ' (' + (ca ? 'Common Anode' : 'Common Cathode') + ')';
      el.querySelector('#s7-dval').textContent = String(digit);
      el.querySelector('#s7-digit').value = String(digit);
    }
    el.querySelector('#s7-digit').addEventListener('input', function (e) { digit = parseInt(e.target.value, 10); draw(); });
    el.querySelector('#s7-ca').addEventListener('change', function (e) { ca = e.target.checked; draw(); });
    el.querySelector('#s7-auto').addEventListener('click', function (e) {
      if (autoTmr) { clearInterval(autoTmr); autoTmr = null; e.target.textContent = 'Auto-count 0 → 9'; }
      else {
        e.target.textContent = 'Stop auto-count';
        autoTmr = setInterval(function () { digit = (digit + 1) % 10; draw(); }, 700);
      }
    });
    draw();
    setObsCb(function () {
      var code = M.getSeg7Code(digit, ca);
      return [String(digit), ca ? 'CA' : 'CC', 'Digit ' + digit, '0x' + M.hex2(code)];
    });
  }

  /* ---- Live Bench: Exp 13 (DC Motor CW / CCW via L293D) ---- */
  function mountDcMotorBench(el, setObsCb) {
    var mode = 'cw', angle = 0, tmr = null;
    el.innerHTML =
      '<div class="sim-grid">' +
        '<div class="inst-panel" style="text-align:center;">' +
          '<h3>L293D + DC Motor Live Bench</h3>' +
          '<svg viewBox="0 0 200 170" style="max-width:200px;margin:0 auto;display:block;">' +
            '<circle cx="100" cy="85" r="56" fill="#eef4ef" stroke="#172a1e" stroke-width="2.5"/>' +
            '<g id="motor-rotor" transform="rotate(0 100 85)">' +
              '<line x1="100" y1="38" x2="100" y2="132" stroke="#0f6b47" stroke-width="6" stroke-linecap="round"/>' +
              '<circle cx="100" cy="46" r="6" fill="#cc2222"/>' +
              '<circle cx="100" cy="85" r="10" fill="#172a1e"/>' +
            '</g>' +
          '</svg>' +
          '<div class="mono" id="motor-lbl" style="font-weight:700;">IN1=1, IN2=0 &rarr; Clockwise (CW)</div>' +
        '</div>' +
        '<div class="inst-panel"><h3>8051 Port 2 Direction Control</h3>' +
          '<div class="btn-group">' +
            '<button type="button" class="btn btn-sm btn-primary" data-m="cw">Clockwise (1, 0)</button>' +
            '<button type="button" class="btn btn-sm" data-m="ccw">Anti-Clockwise (0, 1)</button>' +
            '<button type="button" class="btn btn-sm" data-m="stop">Stop (0, 0)</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    var rotor = el.querySelector('#motor-rotor'), lbl = el.querySelector('#motor-lbl');
    el.addEventListener('click', function (e) {
      var m = e.target.getAttribute('data-m');
      if (!m) return;
      mode = m;
      lbl.textContent = mode === 'cw' ? 'IN1=1, IN2=0 → Clockwise (CW)' : (mode === 'ccw' ? 'IN1=0, IN2=1 → Anti-Clockwise (CCW)' : 'IN1=0, IN2=0 → Stopped');
    });
    tmr = setInterval(function () {
      if (mode === 'cw') angle = (angle + 12) % 360;
      else if (mode === 'ccw') angle = (angle - 12 + 360) % 360;
      rotor.setAttribute('transform', 'rotate(' + angle + ' 100 85)');
    }, 50);
    setObsCb(function () {
      if (mode === 'cw') return ['1', '0', '+V / 0V', 'Clockwise'];
      if (mode === 'ccw') return ['0', '1', '0V / +V', 'Anti-Clockwise'];
      return ['0', '0', '0V / 0V', 'Stopped'];
    });
  }

  /* ---- Live Bench: Exp 14 & 15 (Proteus Virtual Simulation) ---- */
  function mountProteusBench(el, setObsCb) {
    var activeHex = 'exp10', blinkOn = false, blinkTmr = null, led10On = false;
    el.innerHTML =
      '<div class="sim-grid">' +
        '<div class="inst-panel">' +
          '<h3>Proteus Virtual AT89C51 Canvas (Red=HIGH, Blue=LOW)</h3>' +
          '<div style="background:#0d1a12;color:#e6f5ea;padding:1rem;border-radius:6px;font-family:var(--font-mono);font-size:0.84rem;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.75rem;">' +
              '<span>AT89C51 @ 11.0592 MHz</span>' +
              '<span id="pr-hex-badge" class="badge badge-pass">Loaded: exp10.hex</span>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:1.2rem;align-items:center;justify-content:space-around;padding:0.5rem 0;">' +
              '<div><span id="dot-p23" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#ff4d4d;margin-right:6px;"></span>P2.3 (SW) <button type="button" class="btn btn-sm" id="pr-btn" style="margin-left:6px;">Press</button></div>' +
              '<div><span id="dot-p15" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#3b82f6;margin-right:6px;"></span>P1.5 (LED1) <span id="pr-led15" class="led-dot" style="display:inline-block;vertical-align:middle;margin-left:6px;"></span></div>' +
              '<div><span id="dot-p17" style="display:inline-block;width:12px;height:12px;border-radius:50%;background:#3b82f6;margin-right:6px;"></span>P1.7 (LED2) <span id="pr-led17" class="led-dot" style="display:inline-block;vertical-align:middle;margin-left:6px;"></span></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="inst-panel"><h3>Firmware (.HEX) Loader</h3>' +
          '<div class="btn-group">' +
            '<button type="button" class="btn btn-sm btn-primary" data-hex="exp10">Load exp10.hex (Switch→LED)</button>' +
            '<button type="button" class="btn btn-sm" data-hex="exp11">Load exp11.hex (Blink P1.7)</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    function setDot(id, high) { el.querySelector(id).style.background = high ? '#ff4d4d' : '#3b82f6'; }
    function loadHex(h) {
      activeHex = h;
      if (blinkTmr) { clearInterval(blinkTmr); blinkTmr = null; }
      el.querySelector('#pr-hex-badge').textContent = 'Loaded: ' + h + '.hex';
      el.querySelector('#pr-led15').classList.remove('on');
      el.querySelector('#pr-led17').classList.remove('on');
      setDot('#dot-p15', false); setDot('#dot-p17', false);
      if (h === 'exp11') {
        blinkTmr = setInterval(function () {
          blinkOn = !blinkOn;
          setDot('#dot-p17', blinkOn);
          el.querySelector('#pr-led17').classList.toggle('on', blinkOn);
        }, 500);
      }
    }
    el.addEventListener('click', function (e) {
      var h = e.target.getAttribute('data-hex');
      if (h) loadHex(h);
    });
    el.querySelector('#pr-btn').addEventListener('click', function () {
      if (activeHex !== 'exp10') return;
      setDot('#dot-p23', false); setDot('#dot-p15', true);
      el.querySelector('#pr-led15').classList.add('on');
      setTimeout(function () { setDot('#dot-p23', true); }, 200);
      setTimeout(function () { setDot('#dot-p15', false); el.querySelector('#pr-led15').classList.remove('on'); }, 1000);
    });
    loadHex('exp10');
    setObsCb(function () { return [activeHex + '.hex', activeHex === 'exp10' ? 'P2.3, P1.5' : 'P1.7', 'Matches C code', 'Verified in Proteus']; });
  }

  /* ---- Live Bench: Exp 16 (AT89C51 Flash Burner & Kit Test) ---- */
  function mountFlashBench(el, setObsCb) {
    var selected = 'exp10.hex', erased = false, burned = false;
    el.innerHTML =
      '<div class="inst-panel">' +
        '<h3>AT89C51 Flash Programmer &amp; Kit Verification</h3>' +
        '<div class="btn-group" style="margin-bottom:0.75rem;">' +
          '<select id="fl-hex" style="padding:0.35rem;font-family:var(--font-mono);"><option value="exp10.hex">exp10.hex (Switch P2.3 → LED P1.5)</option><option value="exp11.hex">exp11.hex (Blink LED P1.7)</option></select>' +
          '<button type="button" class="btn btn-sm" id="fl-erase">1. Erase Flash</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="fl-prog">2. Program &amp; Verify</button>' +
        '</div>' +
        '<div class="formula-box" id="fl-log">Ready: Insert AT89C51 in ZIF socket (Pin 1 notch aligned) and click Erase Flash.</div>' +
      '</div>';

    var log = el.querySelector('#fl-log');
    el.querySelector('#fl-hex').addEventListener('change', function (e) { selected = e.target.value; burned = false; });
    el.querySelector('#fl-erase').addEventListener('click', function () {
      erased = true; burned = false;
      log.textContent = '[ERASE] AT89C51 4 KB Flash erased to 0xFF (0x0000–0x0FFF). Ready to program ' + selected + '.';
    });
    el.querySelector('#fl-prog').addEventListener('click', function () {
      if (!erased) { log.textContent = '[WARN] Erase Flash first before programming new .HEX file.'; return; }
      burned = true;
      log.textContent = '[PROGRAM] Writing ' + selected + ' to AT89C51 Flash... 100%\n[VERIFY] Read-back checksum matches 0x0000–0x0FFF: VERIFY OK!\n[KIT TEST] Move AT89C51 to powered-off 8051 kit, apply +5 V, press Reset -> Running!';
    });
    setObsCb(function () { return [selected, erased ? 'OK (0xFF)' : 'Pending', burned ? 'Verify OK' : 'Pending', burned ? 'Kit verified' : 'Pending']; });
  }

  root.MCU8051Labs = {
    experiments: EXPS,
    mountExperiment: mountExperiment
  };
}(typeof self !== 'undefined' ? self : this));
