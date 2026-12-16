import React, { useMemo, useState } from 'react';
import { SimEngine } from '../../engines/circuits';
import { Badge } from '../ui';
import { WorkstationShell } from '../workstation/WorkstationShell';
import { CroCanvas } from './CroCanvas';

type PresetId = 'schmitt' | 'inv' | 'astable555' | 'clipper' | 'wien';

export const CroBench: React.FC = () => {
  const [preset, setPreset] = useState<PresetId>('schmitt');
  const [wave, setWave] = useState<'sine' | 'triangle' | 'square'>('sine');
  const [freq, setFreq] = useState(500);
  const [amp, setAmp] = useState(8);
  const [offset, setOffset] = useState(0);
  const [resetTick, setResetTick] = useState(0);

  const simResult = useMemo(() => {
    const S = SimEngine.Simulators;
    switch (preset) {
      case 'schmitt':
        return S.schmittTrigger({ freq, amp, wave, offset, R1: 20000, R2: 10000, vcc: 12 });
      case 'inv':
        return S.opampAmp({ mode: 'inverting', freq, amp: Math.min(amp, 2.2), wave, offset, R1: 1000, Rf: 5000, vcc: 12 });
      case 'astable555':
        return S.timer555Astable({ R1: 10000, R2: 10000, C: 0.1e-6, vcc: 5 });
      case 'clipper':
        return S.clipper({ mode: 'double_sided', freq, amp, wave, R: 1000, vrefPos: 2.0, vrefNeg: 2.0 });
      case 'wien':
        return S.wienBridge({ R: 10000, C: 10e-9, R1: 10000, Rf: 22000, stabilize: true, vcc: 12 });
    }
  }, [preset, wave, freq, amp, offset]);

  const handleReset = () => {
    setPreset('schmitt');
    setWave('sine');
    setFreq(500);
    setAmp(8);
    setOffset(0);
    setResetTick((t) => t + 1);
  };

  const leftPanel = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', fontSize: '0.8rem' }}>
        <span style={{ color: 'var(--text-secondary)' }}>Signal Source / Circuit</span>
        <select className="mq-select" value={preset} onChange={(e) => setPreset(e.target.value as PresetId)}>
          <option value="schmitt">741 Schmitt Trigger (try X-Y mode)</option>
          <option value="inv">741 Inverting Amplifier (Av = -5)</option>
          <option value="astable555">IC 555 Astable (481 Hz)</option>
          <option value="clipper">Double-Sided Diode Clipper</option>
          <option value="wien">741 Wien Bridge Oscillator</option>
        </select>
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.28rem', fontSize: '0.8rem' }}>
        <span style={{ color: 'var(--text-secondary)' }}>Input Waveform</span>
        <select className="mq-select" value={wave} onChange={(e) => setWave(e.target.value as any)}>
          <option value="sine">Sine Wave</option>
          <option value="triangle">Triangle Wave</option>
          <option value="square">Square Wave</option>
        </select>
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.8rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Frequency</span>
          <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{freq} Hz</span>
        </div>
        <input type="range" min={100} max={5000} step={100} value={freq} onChange={(e) => setFreq(Number(e.target.value))} />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.8rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Peak Amplitude</span>
          <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{amp.toFixed(1)} V</span>
        </div>
        <input type="range" min={0.5} max={10} step={0.5} value={amp} onChange={(e) => setAmp(Number(e.target.value))} />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.8rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span style={{ color: 'var(--text-secondary)' }}>DC Offset</span>
          <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{offset.toFixed(1)} V</span>
        </div>
        <input type="range" min={-3} max={3} step={0.5} value={offset} onChange={(e) => setOffset(Number(e.target.value))} />
      </label>
    </div>
  );

  const rightPanel = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.82rem' }}>
      <div className="mq-table-wrap">
        <table className="mq-table">
          <thead>
            <tr>
              <th>Measurement</th>
              <th className="num">Value</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(simResult?.measured || {}).map(([k, v]) => (
              <tr key={k}>
                <td className="mono">{k}</td>
                <td className="num">
                  {typeof v === 'number' ? v.toFixed(3) : String(v ?? '—')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ fontSize: '0.78rem' }}>
        Drag the cyan T1/T2 and V1/V2 cursor lines directly on the oscilloscope graticule to measure period, frequency, and peak-to-peak voltage.
      </p>
    </div>
  );

  return (
    <WorkstationShell
      title="Dual-Trace CRO Workstation"
      subtitle="8×10 Division Oscilloscope with AC/DC/GND Coupling, Edge Trigger, Cursors & X-Y Mode"
      statusBadge={<Badge tone="pass">Active Signal</Badge>}
      onReset={handleReset}
      leftPanel={leftPanel}
      leftTitle="Function Generator & Circuit"
      centerPanel={<CroCanvas simResult={simResult} autoScaleKey={`${preset}-${resetTick}`} />}
      rightPanel={rightPanel}
      rightTitle="Scope Measurements"
    />
  );
};
