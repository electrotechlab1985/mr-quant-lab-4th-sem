import { circuitExperiments } from '../engines/circuits';
import { mcuExperiments } from '../engines/mcu8051';
import { iotExperiments } from '../engines/iot';
import { verilogExperiments } from '../engines/verilog';
import type { ExperimentSummary, SimulatorToolId, SubjectId, SubjectMeta } from '../types/lab';

export const SUBJECTS: SubjectMeta[] = [
  {
    id: 'electronic-circuits',
    slug: 'electronic-circuits-lab',
    name: 'Electronic Circuits Laboratory',
    shortName: 'Electronic Circuits',
    description:
      'Wave shaping (clippers & clampers), IC 741 op-amp amplifiers, multivibrators, Schmitt trigger, RC & Wien bridge oscillators, IC 555 timer, CD4017 8-LED sequencer, and PSpice transient simulations.',
    experimentCount: 16,
    simulatorTool: 'circuits',
    syllabusNote: '16 Syllabus Experiments (Wave Shaping, IC 741 Op-Amp, IC 555 Timer, PSpice Transient Simulation)',
    categories: [
      'I. Wave shaping circuits',
      'II. Operational amplifier circuits (IC 741)',
      'III. 555 timer',
      'IV. PSpice or equivalent software simulation'
    ]
  },
  {
    id: 'mcu-8051',
    slug: 'microcontroller-interfacing-lab',
    name: 'Microcontroller and Interfacing Laboratory',
    shortName: '8051 Microcontroller',
    description:
      '8051 kit & Keil µVision familiarization, ALP block move/exchange, 8-bit & 16-bit arithmetic, largest/smallest, 2’s complement, Embedded C LED/switch, 7-segment & DC motor interfacing, Proteus simulation, and AT89C51 .HEX burning.',
    experimentCount: 16,
    simulatorTool: 'mcu8051',
    syllabusNote: '16 Syllabus Experiments (8051 Kit & Keil, ALP CPU/RAM, Embedded C Interfacing, Proteus & Flash Burning)',
    categories: [
      'I. Familiarization with Microcontroller Kit & Simulators',
      'II. Basic programming using Microcontroller kit/Keil',
      'III. To practice Interfacing Techniques using Embedded C',
      'IV. Application development using proteus/equivalent software',
      'V. Dumping/Burning into Microcontroller'
    ]
  },
  {
    id: 'iot-sensors',
    slug: 'iot-sensors-lab',
    name: 'IoT and Sensors Laboratory',
    shortName: 'IoT & Sensors',
    description:
      'NodeMCU ESP8266, Arduino IDE, local simulated Blynk IoT, LED & opto-isolated AC relay control, DHT11 temperature & humidity, HC-SR04 ultrasonic ranging, soil moisture calibration, SG90 servo, hysteretic smart fan, local HTTP web server, and 3-sensor prototype.',
    experimentCount: 13,
    simulatorTool: 'iot',
    syllabusNote: '13 Syllabus Experiments (ESP8266 NodeMCU, Sensors, Actuators, Hysteresis & Local WebServer Simulation)',
    categories: [
      'I. Familiarization with ESP8266 board (or equivalent board)',
      'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      'III. Application development using ESP8266 and Blynk IoT'
    ]
  },
  {
    id: 'verilog-hdl',
    slug: 'verilog-hdl-lab',
    name: 'Digital Logic Design through Verilog HDL Laboratory',
    shortName: 'Verilog HDL',
    description:
      'Verilog-2001 digital design lab: basic gates, adders & subtractors, 4-bit parallel adder, MUX/DEMUX, decoders, priority encoders, comparators, 4-bit ALU, JK/SR/D/T flip-flops, SISO/SIPO/PISO/PIPO shift registers, and BCD/decimal counters.',
    experimentCount: 15,
    simulatorTool: 'verilog',
    syllabusNote: '15 Syllabus Experiments (4-State Verilog-2001 Simulator, Logic Analyzer & VCD Export)',
    categories: [
      'I. Implementing basic logic gates',
      'II. Combinational circuits',
      'III. Sequential circuits',
      'IV. Registers and counters'
    ]
  }
];

export interface SimulatorMeta {
  id: SimulatorToolId;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  supportedScope: string;
}

export const SIMULATOR_TOOLS: SimulatorMeta[] = [
  {
    id: 'circuits',
    name: 'Electronic Circuits Workstation',
    shortName: 'Circuits Solver',
    tagline: 'RK4 & Newton-Raphson Analog Simulator',
    description: 'Run all 16 diode, IC 741 op-amp, IC 555, CD4017, and PSpice-style transient experiments with live parameter sweeps and theoretical comparison.',
    supportedScope: 'Parameterized circuit topologies via SimEngine.Simulators'
  },
  {
    id: 'cro',
    name: 'Dual-Trace CRO Workstation',
    shortName: 'Dual-Trace CRO',
    tagline: '8×10 Division Oscilloscope & X-Y Plotter',
    description: 'Interactive dual-channel oscilloscope with AC/DC/GND coupling, rising/falling trigger, draggable T1/T2/V1/V2 cursors, and X-Y Lissajous/transfer mode.',
    supportedScope: 'Supports signal presets and live circuit engine waveforms'
  },
  {
    id: 'mcu8051',
    name: '8051 Microcontroller Workstation',
    shortName: '8051 CPU & Benches',
    tagline: 'AT89C51 ALP Interpreter & Port Interfacing',
    description: 'Step-by-step 8051 CPU register & 128-byte internal RAM debugger for Exps 1–9 plus interactive LED, 7-segment, L293D motor, Proteus, and Flash benches for Exps 10–16.',
    supportedScope: 'Real ALP interpreter (MOV/ADD/SUBB/MUL/DIV/DJNZ/CJNE); Exps 10–16 are interactive hardware benches (no C compiler)'
  },
  {
    id: 'iot',
    name: 'IoT & Sensors Workstation',
    shortName: 'ESP8266 & Sensors',
    tagline: 'NodeMCU Pinout, Sensors, HTTP & Virtual Pin Lab',
    description: 'Interactive ESP8266 NodeMCU pin inspector, DHT11, HC-SR04, Soil ADC, SG90 Servo, Relay, Hysteretic Fan, Local HTTP WebServer, and 3-Sensor Prototype.',
    supportedScope: 'Local browser mathematical & protocol models only (does not connect to external Blynk Cloud or physical hardware)'
  },
  {
    id: 'verilog',
    name: 'Verilog HDL Workstation',
    shortName: 'Verilog-2001 IDE',
    tagline: '4-State Simulator, Logic Analyzer & VCD Export',
    description: 'Edit Verilog-2001 design and testbench modules, visualize module block diagrams, run 4-state (0/1/x/z) event-driven simulation, inspect bus radix waveforms, and export IEEE 1364 .VCD files.',
    supportedScope: 'Supported Verilog-2001 subset with explicit line-numbered errors for unsupported constructs'
  }
];

function buildExperimentList(): ExperimentSummary[] {
  const list: ExperimentSummary[] = [];

  const pushFromMap = (
    subject: SubjectMeta,
    map: Record<number, any>
  ) => {
    const ids = Object.keys(map)
      .map(Number)
      .sort((a, b) => a - b);
    for (const id of ids) {
      const exp = map[id];
      list.push({
        uid: `${subject.id}:${id}`,
        subjectId: subject.id,
        subjectSlug: subject.slug,
        subjectName: subject.shortName,
        id,
        section: exp.section || 'General',
        shortTitle: exp.shortTitle || `Experiment ${id}`,
        aim: exp.aim || exp.shortTitle || '',
        theory: exp.theory || '',
        keywords: [
          `exp ${id}`,
          `exp ${String(id).padStart(2, '0')}`,
          subject.shortName,
          exp.section || '',
          exp.shortTitle || '',
          exp.aim || ''
        ],
        hasInteractiveSim: true,
        simulatorTool: subject.simulatorTool
      });
    }
  };

  pushFromMap(SUBJECTS[0], circuitExperiments);
  pushFromMap(SUBJECTS[1], mcuExperiments);
  pushFromMap(SUBJECTS[2], iotExperiments);
  pushFromMap(SUBJECTS[3], verilogExperiments);

  return list;
}

export const ALL_EXPERIMENTS: ExperimentSummary[] = buildExperimentList();

export function getSubjectBySlug(slug?: string): SubjectMeta | undefined {
  return SUBJECTS.find((s) => s.slug === slug);
}

export function getSubjectById(id: SubjectId): SubjectMeta {
  return SUBJECTS.find((s) => s.id === id) || SUBJECTS[0];
}

export function getExperimentDetail(subjectId: SubjectId, expId: number): any | null {
  switch (subjectId) {
    case 'electronic-circuits':
      return circuitExperiments[expId] || null;
    case 'mcu-8051':
      return mcuExperiments[expId] || null;
    case 'iot-sensors':
      return iotExperiments[expId] || null;
    case 'verilog-hdl':
      return verilogExperiments[expId] || null;
    default:
      return null;
  }
}

export function getExperimentSummaryByUid(uid: string): ExperimentSummary | undefined {
  return ALL_EXPERIMENTS.find((e) => e.uid === uid);
}

export function searchExperiments(
  query: string,
  options?: {
    subjectId?: SubjectId | 'all';
    category?: string;
    expNumber?: string;
    savedOnly?: string[];
    recentOrder?: string[];
    sortBy?: 'default' | 'number-asc' | 'number-desc' | 'title-asc';
  }
): ExperimentSummary[] {
  const q = query.trim().toLowerCase();
  const opts = options || {};
  let items = ALL_EXPERIMENTS.slice();

  if (opts.subjectId && opts.subjectId !== 'all') {
    items = items.filter((e) => e.subjectId === opts.subjectId);
  }
  if (opts.category && opts.category !== 'all') {
    items = items.filter((e) => e.section === opts.category);
  }
  if (opts.expNumber && opts.expNumber !== 'all') {
    const num = parseInt(opts.expNumber, 10);
    if (!Number.isNaN(num)) {
      items = items.filter((e) => e.id === num);
    }
  }
  if (opts.savedOnly) {
    const savedSet = new Set(opts.savedOnly);
    items = items.filter((e) => savedSet.has(e.uid));
  }
  if (opts.recentOrder) {
    const rank = new Map<string, number>();
    opts.recentOrder.forEach((uid, i) => rank.set(uid, i));
    items = items
      .filter((e) => rank.has(e.uid))
      .sort((a, b) => (rank.get(a.uid) ?? 999) - (rank.get(b.uid) ?? 999));
  }

  if (q) {
    items = items.filter((e) => {
      const haystack = `${e.id} exp ${e.id} ${String(e.id).padStart(2, '0')} ${e.subjectName} ${e.section} ${e.shortTitle} ${e.aim} ${e.theory}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  if (opts.sortBy === 'number-asc') {
    items.sort((a, b) => a.id - b.id || a.subjectName.localeCompare(b.subjectName));
  } else if (opts.sortBy === 'number-desc') {
    items.sort((a, b) => b.id - a.id || a.subjectName.localeCompare(b.subjectName));
  } else if (opts.sortBy === 'title-asc') {
    items.sort((a, b) => a.shortTitle.localeCompare(b.shortTitle));
  }

  return items;
}
