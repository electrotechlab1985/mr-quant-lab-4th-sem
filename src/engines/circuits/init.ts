import { SimEngine } from './simInit';
import '../legacy/components.js';
import '../legacy/cro.js';

const g = globalThis as Record<string, any>;

export { SimEngine };
export const Components = g.Components as any;
export const CROEmulator = g.CROEmulator as any;
