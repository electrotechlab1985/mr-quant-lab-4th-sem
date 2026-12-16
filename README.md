# MR. QUANT — The Lab Assistant

**An Interactive Engineering Laboratory Platform**  
Created and developed by **Khizar Shaik** (Diploma Student, Electronics & Communication Engineering).

Mr. Quant is an independently developed virtual laboratory platform designed to help Electronics and Communication Engineering students understand theoretical concepts through practical digital experiments, circuit/CPU/IoT/HDL simulations, and structured lab records.

---

## Key Features

- **4 Laboratory Subjects & 60 Syllabus Experiments:**
  1. **Electronic Circuits Laboratory** (16 experiments — clippers, clampers, IC 741 op-amps, oscillators, IC 555, CD4017 LED sequencer, PSpice transient probes)
  2. **Microcontroller and Interfacing Laboratory** (16 experiments — 8051 kit/Keil, ALP CPU/RAM interpreter, Embedded C interfacing benches, Proteus & AT89C51 Flash workflow)
  3. **IoT and Sensors Laboratory** (13 experiments — ESP8266 NodeMCU pinout, Arduino IDE, local simulated Blynk IoT, DHT11, HC-SR04, soil moisture, SG90 servo, relay, hysteretic fan, local HTTP server, 3-sensor prototype)
  4. **Digital Logic Design through Verilog HDL Laboratory** (15 experiments — 4-state Verilog-2001 simulator, auto-generated module diagrams, logic-analyzer waveforms, Predict-then-Check truth tables, IEEE 1364 `.vcd` export)
- **5 Dedicated Engineering Workstations:** Electronic Circuits Solver, Dual-Trace CRO, 8051 CPU & Benches, IoT & Sensors Lab, and Verilog-2001 IDE.
- **Midnight Blue Design System:** Default dark Midnight Blue workstation theme plus clean Light theme.
- **Offline-First & Guest-Friendly:** Runs 100% locally in Guest Mode via IndexedDB, LocalStorage, and a Service Worker (`/sw.js`) with `/offline.html` fallback.
- **Optional Cloud Sync:** Supports optional Supabase Auth & progress synchronization without blocking offline Guest Mode.

---

## Development & Build Commands

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Typecheck & build production bundle into dist/
npm run build

# Preview production build locally
npm run preview

# Run automated 77-check engine & catalog test suite
npm test
```

---

## Project Documentation

- [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) — Audit of the original 79-file repository and baseline 77/77 tests
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Frontend, engine, storage, auth, and PWA architecture
- [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md) — Phased implementation log
- [TESTING_REPORT.md](./TESTING_REPORT.md) — Verification results across engines, routes, build, and browser checks
- [DOCUMENTATION.md](./DOCUMENTATION.md) — Detailed technical manual, auth setup, offline behavior, and known limitations

---

*Designed and developed by Khizar Shaik. Built with curiosity. Driven by innovation.*
