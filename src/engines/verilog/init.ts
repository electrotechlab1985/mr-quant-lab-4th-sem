import '../globalPolyfill';
import '../legacy/verilog-engine.js';

const g = globalThis as Record<string, any>;
export const VerilogEngine = g.VerilogEngine as any;
