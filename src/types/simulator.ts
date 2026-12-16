export interface SimChannel {
  name: string;
  unit: string;
  data: number[];
}

export interface CircuitSimResult {
  t: number[];
  channels: SimChannel[];
  measured: Record<string, number | undefined>;
  theoretical: Record<string, number | undefined>;
  warnings: string[];
  ledTimeline?: { t: number[]; index: number[] };
}

export interface ComparisonRow {
  label: string;
  theo: string;
  meas: string;
  ok: boolean;
  note?: string;
}

export interface CPU8051State {
  A: number;
  B: number;
  R: Uint8Array;
  CY: number;
  AC: number;
  OV: number;
  DPTR: number;
  SP: number;
  PC: number;
  ram: Uint8Array;
  halted: boolean;
  steps: number;
  changedAddrs: Record<number, boolean>;
  error?: string;
}

export interface Parsed8051Instruction {
  op: string;
  args: string[];
  line: number;
  raw: string;
}

export interface Parsed8051Program {
  insts: Parsed8051Instruction[];
  labels: Record<string, number>;
}

export interface VerilogSignalTracePoint {
  t: number;
  bits: string;
}

export interface VerilogSignalMeta {
  name: string;
  kind: string;
  width: number;
  msb: number;
  lsb: number;
  isTop: boolean;
}

export interface VerilogSimResult {
  topModule: string;
  endTime: number;
  timescale?: { unit: string };
  signalOrder: string[];
  signals: Record<string, VerilogSignalMeta>;
  traces: Record<string, VerilogSignalTracePoint[]>;
  consoleOut: string[];
  modules: Record<string, unknown>;
}
