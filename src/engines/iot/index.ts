import { IoTEngine } from './init';
import '../legacy/iot-labs.js';

const g = globalThis as Record<string, any>;
export const iotExperiments: Record<number, any> = g.IoTLabs?.experiments || {};
export { IoTEngine };
