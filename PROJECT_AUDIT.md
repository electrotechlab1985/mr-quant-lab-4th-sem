# PROJECT AUDIT — ECE Virtual Lab → Mr. Quant

**Audit Date:** 2026-12-16  
**Original Source Archive:** `ece-virtual-lab-master.zip` (79 files, preserved unmodified in `original-ece-virtual-lab/`)  
**Target Platform:** **Mr. Quant — The Lab Assistant** (Created by Khizar Shaik)

---

## 1. Repository & File Inventory (79 Files)

| Path / Module | File Count | Role |
|---|---:|---|
| `index.html` | 1 | Root landing page with 4 subject cards |
| `tests.html` | 1 | Live browser self-test suite + CRO demo playground |
| `assets/style.css` | 1 | Shared light-only paper-grid stylesheet (842 lines) |
| `assets/sim-engine.js` | 1 | Numerical analog/mixed-signal solver (RK4, Newton-Raphson, 741/555/CD4017/Si diode models, 1,546 lines) |
| `assets/cro.js` | 1 | Dual-trace CRO / PSpice Probe HTML5 Canvas instrument (517 lines) |
| `assets/components.js` | 1 | SVG component visualisations, resistor colour-band decoder, declarative schematic renderer (470 lines) |
| `assets/tutorial.js` | 1 | Shared LabUI helpers + Electronic Circuits 5-section page mounter (476 lines) |
| `assets/circuits.js` | 1 | 16 Electronic Circuits experiment definitions (1,844 lines) |
| `assets/mcu8051-engine.js` | 1 | 8051 ALP interpreter, 7-segment lookup, AT89C51/L293D/7-seg SVGs (326 lines) |
| `assets/mcu8051-labs.js` | 1 | 16 Microcontroller experiment definitions + page/bench mounters (1,253 lines) |
| `assets/iot-engine.js` | 1 | ESP8266 NodeMCU pin map, DHT11, HC-SR04, Soil ADC, SG90, Relay, Fan hysteresis, WebServer, BlynkBus, SVGs (584 lines) |
| `assets/iot-labs.js` | 1 | 13 IoT & Sensors experiment definitions + page/bench mounters (1,273 lines) |
| `assets/verilog-engine.js` | 1 | 4-state (`0/1/x/z`) Verilog-2001 lexer, parser, elaborator, event-driven simulator, IEEE 1364 VCD generator (1,645 lines) |
| `assets/waveform.js` | 1 | Logic-analyzer digital waveform viewer with BIN/HEX/DEC radix, zoom/pan, T1/T2 cursors, VCD export (270 lines) |
| `assets/verilog-labs.js` | 1 | 15 Verilog HDL experiment definitions + module SVG generator + Predict-then-Check truth table (1,010 lines) |
| `electronic-circuits-lab/` | 17 | `index.html` + `exp-01.html` .. `exp-16.html` |
| `microcontroller-interfacing-lab/` | 17 | `index.html` + `exp-01.html` .. `exp-16.html` |
| `iot-sensors-lab/` | 14 | `index.html` + `exp-01.html` .. `exp-13.html` |
| `verilog-hdl-lab/` | 16 | `index.html` + `exp-01.html` .. `exp-15.html` |
| **Total** | **79** | **4 laboratory subjects, 60 syllabus experiments** |

---

## 2. Baseline Self-Test Results (`tests.html`)

Executed in headless Chromium against `original-ece-virtual-lab/tests.html` prior to any code changes:

- **Total:** **77 / 77 PASSED**
  - **Electronic Circuits (`sim-engine.js`):** 24 / 24 passed
  - **8051 Microcontroller (`mcu8051-engine.js` & `mcu8051-labs.js`):** 12 / 12 passed (Exps 2–9 ALP checks + Exp 12 7-segment CC/CA decoder)
  - **IoT & Sensors (`iot-engine.js`):** 10 / 10 passed (DHT11 quantization/throttle/fault, HC-SR04 temp compensation & timeout, Soil ADC calibration/clamp, SG90 PWM, Relay polarity, Fan hysteresis, ESP8266WebServer 200/404, Blynk offline guard)
  - **Verilog HDL (`verilog-engine.js` & `verilog-labs.js`):** 31 / 31 passed (Exps 1–15 + unsupported construct error check + VCD export + 14 resumable-process/lexer/parameter regression checks `V-REG1`..`V-REG14`)

---

## 3. Complete 60-Experiment Inventory

### Subject 1: Electronic Circuits Lab (16 Experiments)
1. **Exp 01:** Positive and negative diode clippers (`SimEngine.Simulators.clipper`)
2. **Exp 02:** Diode clamper circuit (DC restorer) (`SimEngine.Simulators.clamper`)
3. **Exp 03:** IC 741 Inverting, non-inverting amplifier & voltage follower (`opampAmp`)
4. **Exp 04:** IC 741 Summer, differentiator & integrator (`opampSummer`, `opampDifferentiator`, `opampIntegrator`)
5. **Exp 05:** Op-amp monostable multivibrator (`opampMonostable`)
6. **Exp 06:** Op-amp astable multivibrator (square-wave generator) (`opampAstable`)
7. **Exp 07:** Multi-tone bell using IC 741 op-amp (`opampAstable` + Web Audio oscillator)
8. **Exp 08:** Inverting Schmitt trigger (regenerative comparator) (`schmittTrigger`, default X-Y CRO mode)
9. **Exp 09:** RC phase-shift oscillator using IC 741 (`rcPhaseShift`)
10. **Exp 10:** Wien bridge oscillator using IC 741 (`wienBridge`)
11. **Exp 11:** Astable multivibrator using IC 555 (`timer555Astable`)
12. **Exp 12:** 8-LED sequencer using IC 555 and CD4017 (`ledSequencer` + animated 8-LED strip)
13. **Exp 13:** PSpice simulation: double-sided diode clipper (`clipper` in Probe mode)
14. **Exp 14:** PSpice simulation: summer, differentiator, integrator & scale changer (`opampSummer`/`Differentiator`/`Integrator`/`Amp` in Probe mode)
15. **Exp 15:** PSpice simulation: op-amp monostable multivibrator (`opampMonostable` in Probe mode)
16. **Exp 16:** PSpice simulation: 555 IC astable multivibrator (`timer555Astable` in Probe mode)

### Subject 2: Microcontroller and Interfacing Lab (16 Experiments)
1. **Exp 01:** Familiarize with 8051 Microcontroller Kit (`mode: 'kit'`, ALP CPU/RAM simulator)
2. **Exp 02:** Familiarize with 8051 simulator KEIL (µVision) (`mode: 'alp'`)
3. **Exp 03:** ALP: Block move (10 bytes from `0x30–0x39` to `0x40–0x49`) (`mode: 'alp'`)
4. **Exp 04:** ALP: Block exchange (10 bytes between `0x30–0x39` and `0x40–0x49`) (`mode: 'alp'`)
5. **Exp 05:** ALP: 8-bit addition, subtraction, multiplication & division (`mode: 'alp'`)
6. **Exp 06:** ALP: Addition of two 16-bit numbers (`mode: 'alp'`)
7. **Exp 07:** ALP: Subtraction of two 16-bit numbers (`mode: 'alp'`)
8. **Exp 08:** ALP: Largest / Smallest in 10 bytes (`0x30–0x39` → `0x3A`) (`mode: 'alp'`)
9. **Exp 09:** ALP: 2’s complement of an 8-bit number (`mode: 'alp'`)
10. **Exp 10:** Embedded C: Switch (`P2.3`) turns ON LED (`P1.5`) for specific time (`mode: 'switch_led'` hardware bench)
11. **Exp 11:** Embedded C: Blink LED on `P1.7` at a specific rate (`mode: 'blink_led'` hardware bench)
12. **Exp 12:** Embedded C: 7-Segment LED display interfacing (0–9) (`mode: 'seg7'` using `MCU8051.getSeg7Code`)
13. **Exp 13:** Embedded C: DC motor interfacing (Clockwise / Anti-clockwise) (`mode: 'dc_motor'` L293D animated rotor bench)
14. **Exp 14:** Familiarization with Proteus ISIS firmware simulation (`mode: 'proteus_intro'` virtual pin canvas)
15. **Exp 15:** Proteus simulation of Exp 10 (Switch–LED) and Exp 11 (LED Blink) (`mode: 'proteus_10_11'`)
16. **Exp 16:** Burning `.HEX` file (Exp 10 & 11) into AT89C51 Flash & kit testing (`mode: 'flash_burn'` workflow simulator)

### Subject 3: IoT and Sensors Lab (13 Experiments)
1. **Exp 01:** Familiarize with ESP8266 board (NodeMCU) (`mode: 'board_tour'`, clickable 30-pin SVG)
2. **Exp 02:** Familiarize with Arduino IDE (or equivalent software) (`mode: 'ide_flow'`)
3. **Exp 03:** Familiarize with Blynk IoT (or equivalent software) (`mode: 'blynk_intro'`, `IoTEngine.createBlynkBus`)
4. **Exp 04:** Control LED via ESP8266 and Blynk IoT (`mode: 'blynk_led'`)
5. **Exp 05:** DHT11 Temperature Monitor via Blynk IoT (`mode: 'blynk_dht_temp'`, `dht11Read`)
6. **Exp 06:** DHT11 Humidity Monitor via Blynk IoT (`mode: 'blynk_dht_hum'`, `dht11Read`)
7. **Exp 07:** Control AC Load via Relay & Blynk IoT (`mode: 'blynk_relay'`, `relayOutput`)
8. **Exp 08:** Ultrasonic Distance Measurement via Blynk IoT (`mode: 'blynk_ultrasonic'`, `hcsr04Measure`)
9. **Exp 09:** Soil Moisture Percentage via Blynk IoT (`mode: 'blynk_soil'`, `soilMoisturePercent`)
10. **Exp 10:** SG90 Servo Motor Control (0°–180°) via Blynk IoT (`mode: 'blynk_servo'`, `servoAngleToPulseUs`)
11. **Exp 11:** Auto Temperature-Controlled Fan with Hysteresis & IoT (`mode: 'blynk_fan_hyst'`, `fanHysteresisStep`)
12. **Exp 12:** ESP8266 Local Web Server for LED Control (`mode: 'web_server'`, `createWebServer`)
13. **Exp 13:** 3-Sensor Smart Plant & Tank Prototype (Blynk IoT) (`mode: 'blynk_prototype'`)

### Subject 4: Digital Logic Design through Verilog HDL Lab (15 Experiments)
1. **Exp 01:** Basic Logic Gates (Gate-level, Dataflow & Behavioural)
2. **Exp 02:** Adders (Half Adder & Full Adder)
3. **Exp 03:** Subtractors (Half Subtractor & Full Subtractor)
4. **Exp 04:** 4-Bit Parallel Adder (Ripple-Carry Hierarchy)
5. **Exp 05:** Multiplexers (2:1, 4:1 and 8:1 MUX)
6. **Exp 06:** Demultiplexers (1:2, 1:4 and 1:8 DEMUX)
7. **Exp 07:** Decoders (1:2, 2:4 and 3:8 Decoder)
8. **Exp 08:** Encoders (2:1, 4:2 & 8:3 — Binary & Priority)
9. **Exp 09:** Magnitude Comparator (2-bit and 4-bit)
10. **Exp 10:** 4-Bit Arithmetic Logic Unit (ALU)
11. **Exp 11:** Flip-Flops (JK Flip-Flop & SR Flip-Flop)
12. **Exp 12:** Flip-Flops (D Flip-Flop & T Flip-Flop)
13. **Exp 13:** Shift Registers (SISO & SIPO)
14. **Exp 14:** Shift Registers (PISO & PIPO)
15. **Exp 15:** Counters (BCD Counter & One-Hot Decimal Counter)

---

## 4. Architecture, Bugs & Technical Limitations Identified

### A. Branding & Identity Gaps
- Outdated titles (`ECE Lab`, `Diploma ECE Virtual Lab`, `SBTET AP` in navbar/brand tag/VCD header) appear across all 66 HTML pages and `verilog-engine.js` line 1598 (`$version ECE Virtual Lab Verilog-2001 Simulator $end`).
- Academic syllabus descriptions and references should be retained while removing institutional ownership/affiliation claims from product branding.

### B. Visual & Theme Limitations
1. **Light-only CSS + hardcoded colors in SVGs/HTML:**
   - `components.js`, `mcu8051-engine.js`, `mcu8051-labs.js`, `iot-engine.js`, `iot-labs.js`, and `verilog-labs.js` hardcode light-mode hex colors (`#172a1e`, `#132419`, `#3d5244`, `#f1f6f1`, `#fff`) inside SVG markup and template strings. Rendering these directly on a Midnight Blue `#080F1E`/`#111F35` surface would destroy legibility unless themed via CSS variables or adaptive instrument containers.
2. **Inconsistent styling across the 4 labs:**
   - `circuits.js` uses `LabUI`, while `mcu8051-labs.js`, `iot-labs.js`, and `verilog-labs.js` each built separate DOM templates, separate tutorial steppers, and separate observation tables (with `tutorial.js` using `<input>`, `iot-labs.js` using `contenteditable`, and `verilog-labs.js` using Predict-then-Check inputs).

### C. Code Duplication & DOM Coupling
1. **Four separate experiment page mounters** duplicating breadcrumbs, header/prev/next controls, steppers, observation tables, viva accordions, and print handlers.
2. **Full `innerHTML` re-rendering on slider `input` in `iot-labs.js`:**
   - Every slider drag in IoT experiments (`drawBoard`, `drawDht`, `drawUltra`, `drawSoil`, `drawServo`, `drawFan`, `drawProto`) wipes and rebuilds `el.innerHTML`, causing input focus loss, broken keyboard slider stepping, and unnecessary DOM churn on mobile/low-end devices.
3. **Timer & Web Audio cleanup missing on unmount:**
   - `tutorial.js` (Exp 12 `ledTimer`, Exp 7 Web Audio `AudioContext`) and `mcu8051-labs.js` (`blink_led`, `seg7` auto-count, `dc_motor`, `proteus` intervals) never clear intervals on unmount because the original app relied on full-page browser navigation. In a React SPA, explicit cleanup hooks (`useEffect` teardown) are mandatory.
4. **No HTML escaping in `tutorial.js` / `mcu8051-labs.js`:**
   - `iot-labs.js` and `verilog-labs.js` define local `escHtml` copies, whereas `tutorial.js` and `mcu8051-labs.js` interpolate strings directly. React JSX eliminates raw HTML string assembly.

### D. Simulation Engine Scope & Honest Boundaries
1. **Electronic Circuits (`sim-engine.js`):**
   - Accurate numerical RK4 / Newton-Raphson solver for the 16 experiments' topologies; not a general arbitrary-netlist SPICE compiler (only the parameterized circuit models in `SimEngine.Simulators` are simulated).
2. **8051 Microcontroller (`mcu8051-engine.js` & `mcu8051-labs.js`):**
   - Exps 1–9 execute real 8051 ALP instructions (`MOV`, `XCH`, `ADD`, `ADDC`, `SUBB`, `MUL`, `DIV`, `INC`, `DEC`, `CPL`, `CLR`, `SETB`, `DJNZ`, `CJNE`, `JC`, `JNC`, `JZ`, `JNZ`, `SJMP`, `AJMP`, `LJMP`, `NOP`, `END`, ignoring `ORG`/`EQU`) with a 2,000-step loop guard.
   - Unsupported mnemonics (e.g., `LCALL`, `RET`, `PUSH`, `POP`, `ANL`, `ORL`, `XRL`, `MOVC`, `MOVX`) are silently ignored rather than raising an error (`cpu.error` is checked by `tests.html` line 198, though `stepCPU` never sets it).
   - Exps 10–16 are **interactive hardware/workflow benches** (not an Embedded C compiler or real Proteus/ProgISP binary parser).
3. **IoT & Sensors (`iot-engine.js`):**
   - Local physics/protocol simulations (DHT11 quantization & 1 Hz throttle, HC-SR04 temperature-compensated speed of sound & 30 ms timeout, Soil ADC inverse calibration, SG90 50 Hz PWM, Relay active-LOW/HIGH polarity, Fan hysteresis deadband, local `ESP8266WebServer` router, local `BlynkBus`). Does **not** compile Arduino C++ or connect to real Blynk Cloud / LAN hardware.
   - Minor UX bug in `iot-labs.js` Exp 10 (`blynk_servo`): when Wi-Fi is unchecked, dragging the angle slider does not update state or re-render, leaving the range input thumb out of sync with the displayed angle.
4. **Verilog HDL (`verilog-engine.js`):**
   - Real 4-state (`0/1/x/z`) Verilog-2001 subset simulator with blocking/non-blocking scheduling, structural module hierarchy, parameter overrides `#(...)`, gate primitives, `always @(*)`, `always @(posedge/negedge)`, procedural delays/loops, `$display/$monitor/$finish`, and IEEE 1364 `.vcd` export.
   - Explicitly throws line-numbered errors on unsupported constructs (e.g., `real`). Does not perform FPGA synthesis/place-and-route.

### E. Missing Product Capabilities (Target Upgrades)
- No global search, experiment filtering, or unified simulator workstation view.
- No progress tracking, completion state, bookmarks/saved experiments, or recently accessed history (IndexedDB/LocalStorage).
- No optional user accounts / sync.
- No Service Worker / PWA manifest / offline fallback shell (worked offline previously only because it was plain static HTML files opened locally).
- No theme switching (Midnight Blue dark default + clean light theme).
