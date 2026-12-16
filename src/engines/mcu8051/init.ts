import '../globalPolyfill';
import '../legacy/mcu8051-engine.js';

const g = globalThis as Record<string, any>;
export const MCU8051 = g.MCU8051 as any;
