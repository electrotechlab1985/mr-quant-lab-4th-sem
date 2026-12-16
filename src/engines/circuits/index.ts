import { SimEngine, Components, CROEmulator } from './init';
import '../legacy/circuits.js';

const g = globalThis as Record<string, any>;
const circuitsSubject = g.Circuits?.['electronic-circuits-lab'];

export const circuitExperiments: Record<number, any> = circuitsSubject?.experiments || {};
export { SimEngine, Components, CROEmulator };
