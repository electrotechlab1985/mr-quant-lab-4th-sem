import React, { useEffect, useMemo, useRef, useState } from 'react';
import { VerilogEngine, WaveformViewer } from '../../engines/verilog';
import type { VerilogSimResult } from '../../types/simulator';
import { Alert, Badge, Button } from '../ui';
import { WorkstationShell } from '../workstation/WorkstationShell';

interface VerilogBenchProps {
  exp: any;
  onTruthRowsChange?: (rows: Array<{ t: number; ins: Record<string, string>; outs: Record<string, string> }>, variant: any) => void;
}

function extractSimRows(sim: VerilogSimResult, variant: any) {
  const allCols = [...variant.inCols, ...variant.outCols];
  let tSet: Record<number, boolean> = {};
  allCols.forEach((c: string) => {
    (sim.traces[c] || []).forEach((pt) => {
      tSet[pt.t] = true;
    });
  });
  if (variant.isSeq && sim.traces.clk) {
    tSet = {};
    (sim.traces.clk || []).forEach((pt) => {
      if (pt.bits === '1') tSet[pt.t] = true;
    });
    tSet[0] = true;
  }
  const times = Object.keys(tSet)
    .map(Number)
    .sort((a, b) => a - b);

  const valAt = (sig: string, t: number) => {
    const tr = sim.traces[sig] || [];
    let v = 'x';
    for (const pt of tr) {
      if (pt.t <= t) v = pt.bits;
      else break;
    }
    return v;
  };

  return times.slice(0, 16).map((t) => {
    const ins: Record<string, string> = {};
    const outs: Record<string, string> = {};
    variant.inCols.forEach((c: string) => {
      ins[c] = valAt(c, t);
    });
    variant.outCols.forEach((c: string) => {
      outs[c] = valAt(c, t);
    });
    return { t, ins, outs };
  });
}

const ModuleDiagram: React.FC<{ designSrc: string; topModName: string; isRipple4?: boolean }> = ({
  designSrc,
  topModName,
  isRipple4
}) => {
  const parsed = useMemo(() => {
    try {
      const p = VerilogEngine.parseVerilog(designSrc);
      const mod = p.modules[topModName] || p.modules[p.moduleOrder[p.moduleOrder.length - 1]];
      return mod || null;
    } catch {
      return null;
    }
  }, [designSrc, topModName]);

  if (!parsed) {
    return (
      <Alert tone="warn">Block diagram updates after syntax errors in Design Module are fixed.</Alert>
    );
  }

  const ins = parsed.ports.filter((p: any) => p.dir === 'input');
  const outs = parsed.ports.filter((p: any) => p.dir !== 'input');
  const rows = Math.max(ins.length, outs.length, 2);
  const h = Math.max(120, 44 + rows * 24);
  const midY = h / 2;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', alignItems: 'center' }}>
      <svg
        viewBox={`0 0 380 ${h}`}
        style={{ width: '100%', maxWidth: 380, display: 'block' }}
        role="img"
        aria-label={`Verilog module block diagram for ${parsed.name}`}
      >
        <rect
          x="108"
          y="14"
          width="164"
          height={h - 28}
          rx="6"
          fill="var(--svg-card)"
          stroke="var(--svg-wire)"
          strokeWidth="1.8"
        />
        <text
          x="190"
          y={midY - 4}
          textAnchor="middle"
          fontSize="11"
          fontFamily="monospace"
          fontWeight="700"
          fill="var(--svg-ink)"
        >
          {parsed.name}
        </text>
        <text
          x="190"
          y={midY + 12}
          textAnchor="middle"
          fontSize="8.5"
          fontFamily="monospace"
          fill="var(--svg-muted)"
        >
          {parsed.gates?.length
            ? `${parsed.gates.length} gates`
            : parsed.insts?.length
              ? `${parsed.insts.length} instances`
              : 'RTL module'}
        </text>

        {ins.map((p: any, i: number) => {
          const y = 34 + i * 24;
          const wTxt = p.range ? `[${p.range.msb?.value ? VerilogEngine.toInt(p.range.msb.value) : '?'}:0]` : '';
          return (
            <g key={`in-${p.name}`}>
              <line x1="48" y1={y} x2="108" y2={y} stroke="var(--accent-secondary)" strokeWidth={wTxt ? 2.4 : 1.5} />
              <text x="44" y={y + 3} textAnchor="end" fontSize="9" fontFamily="monospace" fill="var(--svg-ink)">
                {p.name}
              </text>
              <text x="114" y={y + 3} fontSize="8.5" fontFamily="monospace" fill="var(--svg-muted)">
                {p.name}
                {wTxt}
              </text>
            </g>
          );
        })}

        {outs.map((p: any, i: number) => {
          const y = 34 + i * 24;
          const wTxt = p.range ? `[${p.range.msb?.value ? VerilogEngine.toInt(p.range.msb.value) : '?'}:0]` : '';
          return (
            <g key={`out-${p.name}`}>
              <line x1="272" y1={y} x2="332" y2={y} stroke="var(--accent-primary)" strokeWidth={wTxt ? 2.4 : 1.5} />
              <text x="266" y={y + 3} textAnchor="end" fontSize="8.5" fontFamily="monospace" fill="var(--svg-muted)">
                {p.name}
                {wTxt}
              </text>
              <text x="336" y={y + 3} fontSize="9" fontFamily="monospace" fill="var(--svg-ink)">
                {p.name}
              </text>
            </g>
          );
        })}
      </svg>

      {isRipple4 && (
        <svg viewBox="0 0 420 96" style={{ width: '100%', maxWidth: 420, display: 'block' }} role="img" aria-label="4-bit ripple carry adder chain">
          {[0, 1, 2, 3].map((k) => {
            const x = 28 + k * 96;
            return (
              <g key={k}>
                <rect x={x} y="22" width="64" height="44" rx="4" fill="var(--svg-card)" stroke="var(--svg-wire)" strokeWidth="1.5" />
                <text x={x + 32} y="42" textAnchor="middle" fontSize="10" fontFamily="monospace" fontWeight="700" fill="var(--svg-ink)">
                  FA {k}
                </text>
                <text x={x + 32} y="56" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--svg-muted)">
                  a[{k}],b[{k}]
                </text>
                <line x1={x + 32} y1="66" x2={x + 32} y2="82" stroke="var(--accent-secondary)" strokeWidth="1.5" />
                <text x={x + 32} y="93" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--svg-ink)">
                  sum[{k}]
                </text>
                {k < 3 ? (
                  <>
                    <line x1={x + 64} y1="44" x2={x + 96} y2="44" stroke="var(--svg-wire-active)" strokeWidth="1.8" />
                    <text x={x + 80} y="39" textAnchor="middle" fontSize="8" fontFamily="monospace" fill="var(--svg-muted)">
                      c{k + 1}
                    </text>
                  </>
                ) : (
                  <>
                    <line x1={x + 64} y1="44" x2={x + 92} y2="44" stroke="var(--svg-wire-active)" strokeWidth="1.8" />
                    <text x={x + 94} y="47" fontSize="8" fontFamily="monospace" fill="var(--svg-ink)">
                      cout
                    </text>
                  </>
                )}
              </g>
            );
          })}
          <line x1="2" y1="44" x2="28" y2="44" stroke="var(--svg-wire-active)" strokeWidth="1.8" />
          <text x="4" y="38" fontSize="8" fontFamily="monospace" fill="var(--svg-ink)">
            cin
          </text>
        </svg>
      )}
    </div>
  );
};

export const VerilogBench: React.FC<VerilogBenchProps> = ({ exp, onTruthRowsChange }) => {
  const variants: any[] = exp.variants || [];
  const [varIdx, setVarIdx] = useState(0);
  const activeVar = variants[varIdx] || variants[0];

  const [designSrc, setDesignSrc] = useState<string>(activeVar?.design || '');
  const [tbSrc, setTbSrc] = useState<string>(activeVar?.tb || '');
  const [simResult, setSimResult] = useState<VerilogSimResult | null>(null);
  const [simError, setSimError] = useState<string | null>(null);

  const waveHostRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any>(null);

  const runSimulation = (dSrc: string, tSrc: string, vr: any) => {
    try {
      const sim: VerilogSimResult = VerilogEngine.simulate(`${dSrc}\n${tSrc}`);
      setSimError(null);
      setSimResult(sim);
      if (viewerRef.current) {
        viewerRef.current.setData(sim);
      }
      if (onTruthRowsChange && vr) {
        onTruthRowsChange(extractSimRows(sim, vr), vr);
      }
    } catch (err) {
      setSimError(err instanceof Error ? err.message : String(err));
    }
  };

  useEffect(() => {
    const el = waveHostRef.current;
    if (!el) return;
    const wf = new WaveformViewer(el);
    viewerRef.current = wf;
    if (simResult) {
      wf.setData(simResult);
    }
    return () => {
      viewerRef.current = null;
      el.innerHTML = '';
    };
  }, []);

  useEffect(() => {
    setVarIdx(0);
    const v0 = exp.variants?.[0];
    if (v0) {
      setDesignSrc(v0.design);
      setTbSrc(v0.tb);
      runSimulation(v0.design, v0.tb, v0);
    }
  }, [exp.id]);

  const handleSelectVariant = (idx: number) => {
    setVarIdx(idx);
    const vr = variants[idx];
    if (vr) {
      setDesignSrc(vr.design);
      setTbSrc(vr.tb);
      runSimulation(vr.design, vr.tb, vr);
    }
  };

  const handleReset = () => {
    if (activeVar) {
      setDesignSrc(activeVar.design);
      setTbSrc(activeVar.tb);
      runSimulation(activeVar.design, activeVar.tb, activeVar);
    }
  };

  return (
    <WorkstationShell
      title={`Exp ${exp.id}: ${exp.shortTitle}`}
      subtitle="4-State (0/1/x/z) Verilog-2001 Event-Driven Simulator, Logic Analyzer & VCD Export"
      statusBadge={
        <Badge tone={simError ? 'err' : 'pass'}>
          {simError ? 'Syntax / Elaboration Error' : `t_end = ${simResult?.endTime ?? 0} ns`}
        </Badge>
      }
      onRun={() => runSimulation(designSrc, tbSrc, activeVar)}
      runLabel="Run Simulation"
      onReset={handleReset}
      extraActions={
        variants.length > 1 ? (
          <div className="mq-btn-group">
            {variants.map((vr, i) => (
              <Button
                key={vr.id}
                size="sm"
                variant={i === varIdx ? 'primary' : 'default'}
                onClick={() => handleSelectVariant(i)}
              >
                {vr.label}
              </Button>
            ))}
          </div>
        ) : undefined
      }
      centerPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="mq-grid-2">
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <strong style={{ fontSize: '0.82rem' }}>Design Module (.v)</strong>
              <textarea
                className="mq-textarea mono"
                rows={11}
                spellCheck={false}
                value={designSrc}
                onChange={(e) => setDesignSrc(e.target.value)}
                style={{ fontSize: '0.82rem', lineHeight: 1.48 }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <strong style={{ fontSize: '0.82rem' }}>Testbench (.v)</strong>
              <textarea
                className="mq-textarea mono"
                rows={11}
                spellCheck={false}
                value={tbSrc}
                onChange={(e) => setTbSrc(e.target.value)}
                style={{ fontSize: '0.82rem', lineHeight: 1.48 }}
              />
            </label>
          </div>

          {simError && (
            <Alert tone="err" title="Verilog Engine Error">
              {simError}
            </Alert>
          )}

          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Logic Analyzer Waveform Viewer (BIN / HEX / DEC, Cursors T1/T2, VCD Export)
            </div>
            <div ref={waveHostRef} />
          </div>
        </div>
      }
      rightPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
              Parsed Module Block Diagram
            </div>
            <ModuleDiagram designSrc={designSrc} topModName={activeVar?.top} isRipple4={Boolean(exp.isRipple4)} />
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
            Supported subset: module/port declarations, <code>#(...)</code> parameter overrides, <code>wire</code>/<code>reg</code>/<code>integer</code>, continuous <code>assign</code>, gate primitives, <code>always @(*)</code>, <code>always @(posedge/negedge)</code>, <code>initial</code>, <code>#delay</code>, <code>if/case/casez/for/repeat/forever/while</code>, <code>=</code> &amp; <code>&lt;=</code>, <code>$display/$monitor/$time/$finish</code>. Unsupported constructs report explicit line errors (not synthesis).
          </div>
        </div>
      }
      rightTitle="Module Netlist & Scope"
      bottomPanel={
        <div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            Simulation Console ($display / $monitor)
          </div>
          <pre className="mq-serial-box">
            {simResult?.consoleOut?.length
              ? simResult.consoleOut.join('\n')
              : `(Simulation completed cleanly at t=${simResult?.endTime ?? 0}ns. Inspect waveform and truth table.)`}
          </pre>
        </div>
      }
    />
  );
};
