import '../globalPolyfill';
import '../legacy/sim-engine.js';

const g = globalThis as Record<string, any>;
export const SimEngine = g.SimEngine as any;
