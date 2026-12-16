# ARCHITECTURE — MR. QUANT (THE LAB ASSISTANT)

**Platform:** Mr. Quant — The Lab Assistant  
**Creator:** Khizar Shaik  
**Stack:** React 18+, Vite, TypeScript, React Router, Lucide React, Modern CSS (Design Tokens), IndexedDB + LocalStorage, Service Worker (Offline-First PWA).

---

## 1. High-Level Directory Structure

```text
mr-quant/
├── original-ece-virtual-lab/      # Unmodified 79-file original static backup
├── PROJECT_AUDIT.md               # Phase 1 audit report & baseline 77/77 test log
├── ARCHITECTURE.md                # System & module architecture (this file)
├── DEVELOPMENT_PROGRESS.md        # Phased progress tracker
├── TESTING_REPORT.md              # Post-migration QA & self-test report
├── DOCUMENTATION.md               # Technical & user documentation
├── README.md                      # Quickstart, scripts, and overview
├── index.html                     # Vite SPA entry with Midnight Blue metadata & manifest
├── package.json                   # Scripts & dependencies
├── tsconfig.json                  # Strict TypeScript configuration
├── vite.config.ts                 # Vite configuration + PWA/SW build output
├── public/
│   ├── manifest.webmanifest       # Mr. Quant PWA manifest
│   ├── sw.js                      # Offline-first app-shell & asset service worker
│   ├── offline.html               # Standalone offline fallback page
│   └── icons/                     # Mr. Quant SVG favicon & app icons
└── src/
    ├── app/
    │   ├── App.tsx                # Root providers (Theme, Auth, Progress, Router)
    │   └── router.tsx             # Lazy-loaded React Router routes (HashRouter / BrowserRouter)
    ├── types/
    │   ├── lab.ts                 # Subject, Experiment, Viva, Step, Observation types
    │   ├── simulator.ts           # Engine result, CRO, MCU, IoT, Verilog types
    │   └── user.ts                # Guest/Auth profile, progress, sync types
    ├── styles/
    │   ├── tokens.css             # Midnight Blue dark & light theme CSS custom properties
    │   ├── global.css             # Base typography, reset, focus rings, print styles
    │   └── components.css         # Reusable workstation, table, card, modal, nav styles
    ├── engines/                   # Pure, DOM-free simulation engines (wrapped & TS-typed)
    │   ├── circuits/              # SimEngine wrapper + TypeScript facade
    │   ├── cro/                   # CROEmulator wrapper + theme-aware canvas renderer
    │   ├── mcu8051/               # MCU8051 ALP interpreter & 7-seg decoder wrapper
    │   ├── iot/                   # IoTEngine models (DHT11, HC-SR04, Soil, Servo, Relay, Fan, HTTP, Blynk)
    │   ├── verilog/               # VerilogEngine 4-state simulator + WaveformViewer wrapper
    │   └── legacy/                # Preserved original UMD engine & data modules (ES-imported cleanly)
    ├── services/
    │   ├── catalog.ts             # Unified 60-experiment registry & global search index
    │   ├── authService.ts         # Optional Supabase/Firebase-compatible auth adapter (guest-first fallback)
    │   └── syncService.ts         # Offline-first queue & conflict-safe state merge
    ├── storage/
    │   ├── db.ts                  # IndexedDB wrapper (progress, bookmarks, recents, observation drafts)
    │   └── prefs.ts               # LocalStorage wrapper (theme, sidebar state, user prefs)
    ├── hooks/
    │   ├── useTheme.ts            # Dark (default Midnight Blue) / Light + OS preference detection
    │   ├── useProgress.ts         # Reactive completion, saved, recently accessed state
    │   ├── useAuth.ts             # Optional account state + guest migration
    │   └── useOnlineStatus.ts     # Navigator online/offline + SW update status
    ├── components/
    │   ├── ui/                    # Button, Card, Badge, Modal, Tabs, Input, SearchBar, EmptyState, Alert
    │   ├── lab/                   # ComponentVisuals, SchematicTutorial, ObservationTable, VivaAccordion
    │   ├── simulators/            # CroBench, CircuitsBench, Mcu8051Bench, IoTBench, VerilogBench
    │   └── workstation/           # Resizable/collapsible Topbar/Left/Center/Right/Bottom WorkstationShell
    ├── layouts/
    │   ├── AppShell.tsx           # Collapsible sidebar + minimal topbar + offline banner + outlet
    │   └── WorkstationLayout.tsx  # Full-bleed simulator workstation container
    └── pages/
        ├── DashboardPage.tsx      # Homepage welcome, stats, quick access, global explorer
        ├── AllExperimentsPage.tsx # Searchable, filterable 60-experiment catalog
        ├── RecentPage.tsx         # Recently accessed & saved experiments
        ├── SubjectPage.tsx        # Dedicated dashboard for any of the 4 labs
        ├── ExperimentPage.tsx     # Unified 10-section experiment workspace + print lab record
        ├── SimulatorsHubPage.tsx  # Direct launcher for all 5 engineering workstations
        ├── WorkstationPage.tsx    # Dedicated full-screen workstation per simulator type
        ├── SelfTestPage.tsx       # Migrated 77-check live automated test runner
        ├── AboutPage.tsx          # Official Mr. Quant & Khizar Shaik product story
        ├── SettingsPage.tsx       # Theme, storage export/reset, optional cloud sync config
        └── NotFoundPage.tsx       # Branded Mr. Quant 404 recovery page
```

---

## 2. Separation of Concerns

1. **Simulation Engines (`src/engines/`):**
   - Completely decoupled from React state and DOM manipulation.
   - Original verified numerical solvers (`sim-engine.js`, `mcu8051-engine.js`, `iot-engine.js`, `verilog-engine.js`) are preserved intact via clean TypeScript adapter modules so zero mathematical or behavioral regressions occur.
   - Canvas instruments (`CROEmulator`, `WaveformViewer`) are mounted inside dedicated React lifecycle wrappers with `ResizeObserver` and clean teardown.
2. **Educational Content (`src/services/catalog.ts`):**
   - Preserves every single experiment's original aim, apparatus, components, schematic definition, wiring steps, theory, formulas, procedure, worked example, expected result, conclusion, viva questions, and syllabus code/testbenches verbatim.
   - Indexes all 60 experiments for instant client-side search across title, subject, category, experiment number, theory keywords, and components.
3. **Storage & Progress (`src/storage/`):**
   - **IndexedDB (`mr_quant_db`)** stores structured user progress: completed experiment IDs, saved/bookmarked experiment IDs, recently accessed timestamps, and saved observation table rows.
   - **LocalStorage (`mr_quant_prefs`)** stores synchronous UI preferences (theme `dark | light`, sidebar collapsed state) so theme applies pre-paint without flash.
4. **Optional Authentication (`src/services/authService.ts`):**
   - Application defaults to full **Guest Mode** offline and online.
   - Optional Supabase Auth + Postgres REST integration is cleanly isolated behind `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` environment configuration. When unconfigured or offline, the UI transparently displays Guest Mode status and never fakes authentication.
   - Signing in merges local IndexedDB guest progress with remote records using set-union for completions/bookmarks and latest-timestamp wins for recents.

---

## 3. Routing & Offline PWA Strategy

- **Routing:** `BrowserRouter` with clean semantic paths (`/`, `/experiments`, `/recent`, `/labs/:subjectSlug`, `/labs/:subjectSlug/exp/:expId`, `/simulators`, `/workstation/:tool`, `/self-test`, `/about`, `/settings`) plus fallback redirect/404 handling.
- **PWA & Offline:**
  - `public/sw.js` caches the built application shell (`index.html`, JS/CSS chunks, SVG icons, `manifest.webmanifest`, `offline.html`) on install and uses stale-while-revalidate / cache-first strategies for static assets, with navigation fallback to cached `index.html` (and `offline.html` if uncached).
  - Zero runtime CDN dependencies (fonts use system UI / Inter / Geist fallbacks; icons bundled via `lucide-react` and local SVGs).
