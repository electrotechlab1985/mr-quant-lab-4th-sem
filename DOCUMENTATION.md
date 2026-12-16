# DOCUMENTATION — MR. QUANT (THE LAB ASSISTANT)

**Creator:** Khizar Shaik (Diploma Student, Electronics & Communication Engineering)  
**Stack:** React 18, Vite 6, TypeScript 5, React Router 6, Lucide React, IndexedDB, Service Worker.

---

## 1. Installation & Environment Setup

### Prerequisites
- Node.js 20+ (tested on Node v26.15.0 / npm 11.21.3)
- Modern browser (Chrome, Edge, Firefox, Safari)

### Scripts
- `npm run dev` — Starts Vite HMR development server.
- `npm run typecheck` — Runs `tsc --noEmit` strict TypeScript validation.
- `npm run build` — Runs `tsc -b && vite build` and outputs static bundle to `dist/`.
- `npm run preview` — Serves `dist/` locally for production & offline verification.
- `npm test` — Runs `vitest run` across all 77 migrated engine checks, 60-experiment catalog checks, search filters, and conflict-safe progress merge logic.

---

## 2. Simulation Engines & Honest Boundaries

All four legacy simulation engines are preserved inside `src/engines/legacy/` and exposed through typed TypeScript facades under `src/engines/`:

1. **Electronic Circuits (`src/engines/circuits/` & `src/engines/cro/`)**
   - Uses fixed-step RK4 and Newton-Raphson solvers with device models for silicon diodes ($V_f \approx 0.68\text{ V}, R_{\text{on}} = 15\,\Omega$), IC 741 ($A_{\text{OL}} = 2\times 10^5$, $\text{GBW} = 1\text{ MHz}$, $\text{SR} = 0.5\text{ V}/\mu\text{s}$), IC 555, and CD4017.
   - **Scope:** Parameterized topologies defined in `SimEngine.Simulators`. Does not parse arbitrary user SPICE netlists.
2. **8051 Microcontroller (`src/engines/mcu8051/`)**
   - **Experiments 1–9:** Real 8051 ALP interpreter (`MOV`, `XCH`, `ADD`, `ADDC`, `SUBB`, `MUL`, `DIV`, `INC`, `DEC`, `CPL`, `CLR`, `SETB`, `DJNZ`, `CJNE`, `JC`, `JNC`, `JZ`, `JNZ`, `SJMP`, `AJMP`, `LJMP`, `NOP`, `END`) with 128-byte internal RAM (`0x00–0x7F`), PSW flags (`CY`, `AC`, `OV`), and a 2,000-step loop guard.
   - **Experiments 10–16:** Interactive hardware/workflow benches (Switch–LED, Blink LED, 7-Segment CC/CA lookup via `MCU8051.getSeg7Code`, L293D DC Motor, Proteus virtual pins, AT89C51 Flash burn workflow). Embedded C is **not** compiled in-browser.
3. **IoT & Sensors (`src/engines/iot/`)**
   - Simulates NodeMCU 1.0 (ESP-12E) 30-pin constraints, DHT11 1 Hz throttling & integer quantization, HC-SR04 temperature-compensated speed of sound ($c = 331.3 + 0.606\,T$) & 30 ms timeout, Soil ADC calibration, SG90 50 Hz PWM, Relay polarity, Fan hysteresis deadband, local `ESP8266WebServer` routing, and local `BlynkBus` virtual pins.
   - **Scope:** Strictly local browser simulation. Does **not** connect to real Blynk Cloud or physical Wi-Fi hardware.
4. **Verilog HDL (`src/engines/verilog/`)**
   - 4-state (`0/1/x/z`) Verilog-2001 subset lexer, parser, elaborator, event-driven scheduler (`=` and `<=`), structural instantiation with `#(...)` parameter overrides, `$display/$monitor/$time/$finish`, logic-analyzer viewer, and IEEE 1364 `.vcd` export.
   - **Scope:** Reports explicit line-numbered errors on unsupported constructs (e.g., `real`). Does not synthesize FPGA bitstreams.

---

## 3. Optional Authentication & Cloud Synchronization

By default, Mr. Quant runs in **Offline-First Guest Mode** with zero mandatory login.

To enable optional user accounts and cross-device progress sync using Supabase:

1. Create a `.env.local` file in the project root (never commit private service-role keys):
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-public-anon-key
   ```
2. Provision the `user_progress` table with Row-Level Security (RLS) in Supabase SQL Editor:
   ```sql
   create table if not exists public.user_progress (
     user_id uuid primary key references auth.users(id) on delete cascade,
     payload jsonb not null,
     updated_at timestamptz not null default now()
   );

   alter table public.user_progress enable row level security;

   create policy "Users manage their own progress"
     on public.user_progress
     for all
     using (auth.uid() = user_id)
     with check (auth.uid() = user_id);
   ```
3. **Conflict-Safe Merge:** Signing in merges local Guest IndexedDB progress with remote progress (`mergeProgressStates`) using set-union for completed/saved experiments and latest-timestamp precedence for recents and observation drafts. Guest progress is never discarded on sign-in.

---

## 4. Offline-First PWA Behaviour

- **Service Worker (`public/sw.js`):** Registered in production builds (`import.meta.env.PROD`). Precaches `/`, `/index.html`, `/offline.html`, `/manifest.webmanifest`, and `/icons/mr-quant.svg`, and caches static JS/CSS chunks on fetch.
- **Navigation Fallback:** When offline, navigation requests fall back to cached `index.html` (or `/offline.html` if not yet cached).
- **Local Persistence:**
  - `IndexedDB` (`mr_quant_db`, with automatic `localStorage` fallback): completed experiments, saved bookmarks, recent history, observation table drafts.
  - `localStorage` (`mr_quant_prefs`): Dark/Light theme and sidebar collapse state (applied pre-paint in `index.html`).

---

## 5. Known Limitations

- 8051 ALP interpreter silently skips unsupported mnemonics instead of halting with an error flag; only the documented instruction subset is executed.
- Embedded C sketches (8051 Exps 10–16) and Arduino C++ sketches (IoT Exps 1–13) are reference code paired with behavioral simulators, not full C/C++ compilers.
- Service Worker caching activates only in production builds (`npm run build && npm run preview` or static hosting), not in Vite HMR dev mode.
