import { VerilogEngine } from './init';
import '../legacy/waveform.js';
import '../legacy/verilog-labs.js';

const g = globalThis as Record<string, any>;
export const verilogExperiments: Record<number, any> = g.VerilogLabs?.experiments || {};
export const WaveformViewer = g.WaveformViewer as any;
export { VerilogEngine };
