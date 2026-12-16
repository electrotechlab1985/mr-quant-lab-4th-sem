import '../globalPolyfill';
import '../legacy/iot-engine.js';

const g = globalThis as Record<string, any>;
export const IoTEngine = g.IoTEngine as any;
