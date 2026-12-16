import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { SimEngine } from '../../engines/circuits';
import type { CircuitSimResult, ComparisonRow } from '../../types/simulator';
import { Alert, Badge, Button } from '../ui';
import { WorkstationShell } from '../workstation/WorkstationShell';
import { CroCanvas } from './CroCanvas';

interface CircuitsBenchProps {
  exp: any;
  onObsSampleChange?: (rowFn: () => string[]) => void;
}

export const CircuitsBench: React.FC<CircuitsBenchProps> = ({ exp, onObsSampleChange }) => {
  const [simState, setSimState] = useState<Record<string, any>>(() =>
    JSON.parse(JSON.stringify(exp.simDefaults || {}))
  );
  const [resetTick, setResetTick] = useState(0);
  const [ledIdx, setLedIdx] = useState(0);
  const [bellPlaying, setBellPlaying] = useState(false);

  const audioRef = useRef<{ ctx: AudioContext | null; osc: OscillatorNode | null; gain: GainNode | null }>({
    ctx: null,
    osc: null,
    gain: null
  });

  useEffect(() => {
    setSimState(JSON.parse(JSON.stringify(exp.simDefaults || {})));
    setResetTick((t) => t + 1);
  }, [exp.id]);

  const simResult = useMemo<CircuitSimResult | null>(() => {
    if (!exp?.runSim) return null;
    return exp.runSim(simState, SimEngine);
  }, [exp, simState]);

  const comparisons = useMemo<ComparisonRow[]>(() => {
    if (!exp?.compare || !simResult) return [];
    return exp.compare(simResult, simState, SimEngine);
  }, [exp, simResult, simState]);

  useEffect(() => {
    if (!onObsSampleChange || !exp?.getObsRow) return;
    onObsSampleChange(() => (simResult ? exp.getObsRow(simResult, simState, SimEngine) : []));
  }, [exp, simResult, simState, onObsSampleChange]);

  // Exp 12 CD4017 LED sequencer animation with clean unmount cleanup
  useEffect(() => {
    if (!exp?.ledSequencer) return;
    const freqHz = simResult?.measured?.clockFreq || 2;
    const intervalMs = Math.max(60, Math.min(1500, Math.round(1000 / Math.max(freqHz, 0.2))));
    const timer = window.setInterval(() => {
      setLedIdx((prev) => (prev + 1) % 8);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [exp?.ledSequencer, simResult?.measured?.clockFreq]);

  // Exp 7 Web Audio bell cleanup & live frequency sync
  const stopBell = () => {
    const { osc, gain } = audioRef.current;
    if (osc) {
      try {
        osc.stop();
      } catch {
        // ignore already stopped
      }
      audioRef.current.osc = null;
    }
    if (gain) {
      gain.disconnect();
      audioRef.current.gain = null;
    }
    setBellPlaying(false);
  };

  const playBell = () => {
    stopBell();
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return;
    if (!audioRef.current.ctx) audioRef.current.ctx = new AC();
    const ctx = audioRef.current.ctx;
    if (ctx.state === 'suspended') void ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const f = Math.max(80, Math.min(4000, simResult?.measured?.freq || 440));
    osc.type = 'square';
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    audioRef.current.osc = osc;
    audioRef.current.gain = gain;
    setBellPlaying(true);
  };

  useEffect(() => {
    const { ctx, osc } = audioRef.current;
    const f = simResult?.measured?.freq;
    if (bellPlaying && ctx && osc && f) {
      osc.frequency.setValueAtTime(Math.max(80, Math.min(4000, f)), ctx.currentTime);
    }
  }, [bellPlaying, simResult?.measured?.freq]);

  useEffect(() => {
    return () => stopBell();
  }, [exp.id]);

  const updateParam = (key: string, val: any) => {
    setSimState((prev) => ({ ...prev, [key]: val }));
  };

  const handleReset = () => {
    stopBell();
    setSimState(JSON.parse(JSON.stringify(exp.simDefaults || {})));
    setResetTick((t) => t + 1);
  };

  const leftPanel = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {(exp.controlGroups || []).map((grp: any, gi: number) => (
        <div key={gi} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {grp.title}
          </div>
          {grp.items.map((item: any) => {
            const val = simState[item.key];
            if (item.type === 'select') {
              return (
                <label key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', fontSize: '0.8rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  <select
                    className="mq-select"
                    value={String(val)}
                    onChange={(e) => {
                      const next = item.numeric ? parseFloat(e.target.value) : e.target.value;
                      updateParam(item.key, next);
                    }}
                  >
                    {item.options.map((o: any) => {
                      const ov = typeof o === 'object' ? o.value : o;
                      const ol = typeof o === 'object' ? o.label : o;
                      return (
                        <option key={String(ov)} value={String(ov)}>
                          {ol}
                        </option>
                      );
                    })}
                  </select>
                </label>
              );
            }
            if (item.type === 'checkbox') {
              return (
                <label key={item.key} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.82rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={Boolean(val)}
                    onChange={(e) => updateParam(item.key, e.target.checked)}
                  />
                  <span>{item.label}</span>
                </label>
              );
            }
            const disp = item.format ? item.format(val) : `${val}${item.unit ? ` ${item.unit}` : ''}`;
            return (
              <label key={item.key} style={{ display: 'flex', flexDirection: 'column', gap: '0.22rem', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: '0.4rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span className="mono" style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>
                    {disp}
                  </span>
                </div>
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={Number(val)}
                  onChange={(e) => updateParam(item.key, parseFloat(e.target.value))}
                />
              </label>
            );
          })}
        </div>
      ))}

      {exp.audioBell && (
        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: '0.4rem' }}>
            Audible Bell Output (Web Audio)
          </div>
          <div className="mq-btn-group">
            <Button size="sm" variant="primary" onClick={playBell}>
              <Volume2 size={14} /> Play Tone
            </Button>
            <Button size="sm" onClick={stopBell} disabled={!bellPlaying}>
              <VolumeX size={14} /> Stop
            </Button>
          </div>
          {simResult?.measured?.freq && (
            <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent-secondary)', marginTop: '0.35rem' }}>
              Active tone: {simResult.measured.freq.toFixed(1)} Hz
            </div>
          )}
        </div>
      )}
    </div>
  );

  const centerPanel = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {exp.ledSequencer && (
        <div className="mq-led-strip" aria-label="CD4017 8-LED Sequencer">
          {[3, 2, 4, 7, 10, 1, 5, 6].map((pin, idx) => (
            <div key={idx} className="mq-led-bulb">
              <div className={`mq-led-dot ${ledIdx === idx ? 'on' : ''}`} />
              <span>LED {idx + 1}</span>
              <span className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                Q{idx} (P{pin})
              </span>
            </div>
          ))}
        </div>
      )}

      <CroCanvas
        simResult={simResult}
        probeMode={Boolean(exp.isPSpice)}
        defaultXY={Boolean(exp.defaultXY)}
        ch1VDiv={exp.croDefaults?.ch1VDiv || 2}
        ch2VDiv={exp.croDefaults?.ch2VDiv || 2}
        tDiv={exp.croDefaults?.tDiv || 0.5e-3}
        autoScaleKey={`${exp.id}-${resetTick}`}
      />
    </div>
  );

  const rightPanel = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      {(simResult?.warnings || []).map((w, i) => (
        <Alert key={i} tone="warn" title="Operating Limit">
          {w}
        </Alert>
      ))}
      <div className="mq-table-wrap">
        <table className="mq-table">
          <thead>
            <tr>
              <th>Metric</th>
              <th className="num">Theo</th>
              <th className="num">Sim</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {comparisons.map((r, i) => (
              <tr key={i}>
                <td>
                  <div>{r.label}</div>
                  {r.note && (
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.note}</div>
                  )}
                </td>
                <td className="num">{r.theo}</td>
                <td className="num">{r.meas}</td>
                <td>
                  <Badge tone={r.ok === false ? 'warn' : 'pass'}>
                    {r.ok === false ? 'Differs' : 'Match'}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
        {exp.modelAssumptions ||
          'Device models: Silicon diode Vf ≈ 0.68 V (Ron = 15 Ω); IC 741 AOL = 2×10⁵, GBW = 1 MHz, SR = 0.5 V/µs; IC 555 comparators at Vcc/3 and 2Vcc/3.'}
      </div>
    </div>
  );

  return (
    <WorkstationShell
      title={`Exp ${exp.id}: ${exp.shortTitle}`}
      subtitle={exp.isPSpice ? 'PSpice-style Transient Solver & Probe Window' : 'RK4 / Newton-Raphson Circuit Solver & Dual-Trace CRO'}
      statusBadge={<Badge tone="accent">{exp.isPSpice ? 'Transient Probe' : 'Live Analog Sim'}</Badge>}
      onReset={handleReset}
      leftPanel={leftPanel}
      leftTitle="Circuit Parameters"
      centerPanel={centerPanel}
      rightPanel={rightPanel}
      rightTitle="Measurements & Verification"
    />
  );
};
