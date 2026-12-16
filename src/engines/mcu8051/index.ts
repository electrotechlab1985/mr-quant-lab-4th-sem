import { MCU8051 } from './init';
import '../legacy/mcu8051-labs.js';

const g = globalThis as Record<string, any>;
export const mcuExperiments: Record<number, any> = g.MCU8051Labs?.experiments || {};
export { MCU8051 };
