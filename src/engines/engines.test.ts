import { describe, expect, it, vi } from 'vitest';
import { circuitExperiments } from './circuits';
import { MCU8051, mcuExperiments } from './mcu8051';
import { iotExperiments } from './iot';
import { VerilogEngine, verilogExperiments } from './verilog';
import { runAllSelfTests } from '../services/selfTestRunner';
import { ALL_EXPERIMENTS, SUBJECTS, searchExperiments } from '../services/catalog';
import { mergeProgressStates, syncProgressWithCloud } from '../services/syncService';

describe('Mr. Quant Platform Verification Suite', () => {
  it('preserves all 4 subjects and all 60 syllabus experiments', () => {
    expect(SUBJECTS).toHaveLength(4);
    expect(ALL_EXPERIMENTS).toHaveLength(60);
    expect(Object.keys(circuitExperiments)).toHaveLength(16);
    expect(Object.keys(mcuExperiments)).toHaveLength(16);
    expect(Object.keys(iotExperiments)).toHaveLength(13);
    expect(Object.keys(verilogExperiments)).toHaveLength(15);
  });

  it('passes all 77 migrated engine self-tests (ECL + 8051 + IoT + Verilog)', () => {
    const summary = runAllSelfTests();
    expect(summary.total).toBe(77);
    const failed = [
      ...summary.ecl.filter((r) => !r.pass),
      ...summary.mcu.filter((r) => !r.pass),
      ...summary.iot.filter((r) => !r.pass),
      ...summary.verilog.filter((r) => !r.pass)
    ];
    expect(failed).toEqual([]);
    expect(summary.passed).toBe(77);
  });

  it('reports explicit errors on unsupported 8051 instructions, operands, and syntax', () => {
    const unsupported = MCU8051.runProgram('MOV A, #10H\nLCALL DELAY\nEND');
    expect(unsupported.halted).toBe(true);
    expect(unsupported.error).toContain('Unsupported 8051 instruction');
    expect(unsupported.error).toContain('LCALL');

    const badOp = MCU8051.runProgram('SETB P1.5\nEND');
    expect(badOp.halted).toBe(true);
    expect(badOp.error).toContain('Unsupported operand for SETB');

    const badSyntax = MCU8051.runProgram('1234 INVALID\nEND');
    expect(badSyntax.halted).toBe(true);
    expect(badSyntax.error).toContain('Invalid 8051 syntax');
  });

  it('supports global experiment search and filtering', () => {
    expect(searchExperiments('Schmitt').some((e) => e.subjectId === 'electronic-circuits')).toBe(true);
    expect(searchExperiments('DHT11').length).toBeGreaterThanOrEqual(2);
    expect(searchExperiments('', { subjectId: 'verilog-hdl' })).toHaveLength(15);
    expect(searchExperiments('', { expNumber: '16' })).toHaveLength(2);
  });

  it('merges guest and cloud progress without losing guest completions or resurrecting removed bookmarks', () => {
    const merged = mergeProgressStates(
      {
        completed: ['electronic-circuits:1'],
        completedTimestamps: { 'electronic-circuits:1': 2000 },
        saved: [],
        savedTimestamps: {},
        savedTombstones: { 'iot-sensors:5': 2500 },
        recent: [{ uid: 'electronic-circuits:1', accessedAt: 2000 }],
        observationDrafts: { 'electronic-circuits:1': [['pos_shunt', '5', '0', '0.74', '-5.0']] },
        updatedAt: 2500
      },
      {
        completed: ['verilog-hdl:10'],
        completedTimestamps: { 'verilog-hdl:10': 1000 },
        saved: ['iot-sensors:5', 'mcu-8051:3'],
        savedTimestamps: { 'iot-sensors:5': 1000, 'mcu-8051:3': 1000 },
        recent: [{ uid: 'verilog-hdl:10', accessedAt: 1000 }],
        observationDrafts: {},
        updatedAt: 1000
      }
    );
    expect(merged.completed).toContain('electronic-circuits:1');
    expect(merged.completed).toContain('verilog-hdl:10');
    expect(merged.saved).toContain('mcu-8051:3');
    // Removed bookmark must NOT return when tombstone is newer than remote add
    expect(merged.saved).not.toContain('iot-sensors:5');
    expect(merged.savedTombstones?.['iot-sensors:5']).toBe(2500);
    expect(merged.recent[0].uid).toBe('electronic-circuits:1');
  });

  it('refreshes expired cloud auth sessions during sync', async () => {
    (globalThis as any).__MR_QUANT_TEST_SUPABASE__ = {
      url: 'https://example.supabase.co',
      anonKey: 'anon-test'
    };
    const origFetch = globalThis.fetch;
    const calls: string[] = [];

    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      calls.push(url);
      if (url.includes('grant_type=refresh_token')) {
        return new Response(
          JSON.stringify({
            access_token: 'fresh-token',
            refresh_token: 'fresh-refresh',
            expires_in: 3600
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (url.includes('/rest/v1/user_progress?user_id=')) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response('', { status: 201 });
    }) as any;

    let refreshedToken = '';
    try {
      const expiredSession = {
        accessToken: 'expired-token',
        refreshToken: 'valid-refresh',
        expiresAt: Date.now() - 5000,
        user: { id: 'u1', email: 'u@example.com', displayName: 'Tester', mode: 'authenticated' as const }
      };

      const res = await syncProgressWithCloud(
        expiredSession,
        {
          completed: [],
          saved: ['electronic-circuits:2'],
          savedTimestamps: { 'electronic-circuits:2': 1000 },
          recent: [],
          observationDrafts: {},
          updatedAt: 1000
        },
        (next) => {
          refreshedToken = next.accessToken;
        }
      );

      expect(refreshedToken).toBe('fresh-token');
      expect(calls[0]).toContain('grant_type=refresh_token');
      expect(res.saved).toContain('electronic-circuits:2');
    } finally {
      globalThis.fetch = origFetch;
      delete (globalThis as any).__MR_QUANT_TEST_SUPABASE__;
    }
  });

  it('brands IEEE 1364 VCD export as Mr. Quant', () => {
    const sim = VerilogEngine.simulate(`${verilogExperiments[1].variants[0].design}\n${verilogExperiments[1].variants[0].tb}`);
    const vcd = VerilogEngine.generateVCD(sim);
    expect(vcd).toContain('$version Mr. Quant Verilog-2001 Simulator $end');
  });
});
