import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Play, StepForward } from 'lucide-react';
import { MCU8051 } from '../../engines/mcu8051';
import type { CPU8051State } from '../../types/simulator';
import { Alert, Badge, Button } from '../ui';
import { WorkstationShell } from '../workstation/WorkstationShell';

interface Mcu8051BenchProps {
  exp: any;
  onObsSampleChange?: (rowFn: () => string[]) => void;
}

export const Mcu8051Bench: React.FC<Mcu8051BenchProps> = ({ exp, onObsSampleChange }) => {
  const mode = exp.mode as string;

  // --- ALP CPU/RAM state (Exps 1–9) ---
  const [code, setCode] = useState<string>(exp.code || '');
  const [ramSeed, setRamSeed] = useState<Record<string, number>>(() =>
    JSON.parse(JSON.stringify(exp.defaultRam || {}))
  );
  const [cpu, setCpu] = useState<CPU8051State>(() => MCU8051.runProgram(exp.code || '', exp.defaultRam || {}));
  const [showFullRam, setShowFullRam] = useState(false);

  // --- Exp 10: Switch -> LED ---
  const [swDelayMs, setSwDelayMs] = useState(1000);
  const [swPressed, setSwPressed] = useState(false);
  const [swLedOn, setSwLedOn] = useState(false);
  const swTimersRef = useRef<number[]>([]);

  // --- Exp 11: Blinking LED ---
  const [blinkHalfMs, setBlinkHalfMs] = useState(500);
  const [blinkOn, setBlinkOn] = useState(false);

  // --- Exp 12: 7-Segment ---
  const [segDigit, setSegDigit] = useState(5);
  const [segCA, setSegCA] = useState(false);
  const [segAuto, setSegAuto] = useState(false);

  // --- Exp 13: DC Motor ---
  const [motorMode, setMotorMode] = useState<'cw' | 'ccw' | 'stop'>('cw');
  const [motorAngle, setMotorAngle] = useState(0);

  // --- Exp 14 & 15: Proteus Virtual Canvas ---
  const [proteusHex, setProteusHex] = useState<'exp10' | 'exp11'>('exp10');
  const [prP23Low, setPrP23Low] = useState(false);
  const [prP15High, setPrP15High] = useState(false);
  const [prP17High, setPrP17High] = useState(false);
  const prTimersRef = useRef<number[]>([]);

  // --- Exp 16: Flash Burner ---
  const [flashHex, setFlashHex] = useState('exp10.hex');
  const [flashErased, setFlashErased] = useState(false);
  const [flashBurned, setFlashBurned] = useState(false);
  const [flashLog, setFlashLog] = useState(
    'Ready: Insert AT89C51 in ZIF socket (Pin 1 notch aligned) and click 1. Erase Flash.'
  );

  // Reset when switching experiments
  useEffect(() => {
    const nextSeed = JSON.parse(JSON.stringify(exp.defaultRam || {}));
    setCode(exp.code || '');
    setRamSeed(nextSeed);
    if (exp.mode === 'alp' || exp.mode === 'kit') {
      setCpu(MCU8051.runProgram(exp.code || '', nextSeed));
    }
    setSegAuto(false);
    setFlashErased(false);
    setFlashBurned(false);
  }, [exp.id]);

  // Cleanup switch timers
  useEffect(() => {
    return () => {
      swTimersRef.current.forEach((id) => window.clearTimeout(id));
      swTimersRef.current = [];
      prTimersRef.current.forEach((id) => window.clearTimeout(id));
      prTimersRef.current = [];
    };
  }, [exp.id]);

  // Exp 11 blink interval
  useEffect(() => {
    if (mode !== 'blink_led') return;
    const t = window.setInterval(() => setBlinkOn((v) => !v), blinkHalfMs);
    return () => window.clearInterval(t);
  }, [mode, blinkHalfMs]);

  // Exp 12 auto-count
  useEffect(() => {
    if (mode !== 'seg7' || !segAuto) return;
    const t = window.setInterval(() => setSegDigit((d) => (d + 1) % 10), 700);
    return () => window.clearInterval(t);
  }, [mode, segAuto]);

  // Exp 13 motor rotation
  useEffect(() => {
    if (mode !== 'dc_motor' || motorMode === 'stop') return;
    const t = window.setInterval(() => {
      setMotorAngle((a) => (motorMode === 'cw' ? (a + 12) % 360 : (a - 12 + 360) % 360));
    }, 50);
    return () => window.clearInterval(t);
  }, [mode, motorMode]);

  // Exp 14/15 Proteus blink when exp11.hex loaded
  useEffect(() => {
    if ((mode !== 'proteus_intro' && mode !== 'proteus_10_11') || proteusHex !== 'exp11') {
      setPrP17High(false);
      return;
    }
    const t = window.setInterval(() => setPrP17High((v) => !v), 500);
    return () => window.clearInterval(t);
  }, [mode, proteusHex]);

  const parsedProg = useMemo(() => MCU8051.parseProgram(code), [code]);

  // Observation sampler callback
  useEffect(() => {
    if (!onObsSampleChange) return;
    onObsSampleChange(() => {
      if (mode === 'alp' || mode === 'kit') return exp.obsRow ? exp.obsRow(cpu) : [];
      if (mode === 'switch_led') return ['Pressed (0)', String(swDelayMs), '1 (ON)', String(swDelayMs)];
      if (mode === 'blink_led') {
        return [
          String(blinkHalfMs),
          String(2 * blinkHalfMs),
          (1000 / (2 * blinkHalfMs)).toFixed(2),
          '0x80 / 0x00'
        ];
      }
      if (mode === 'seg7') {
        const c = MCU8051.getSeg7Code(segDigit, segCA);
        return [String(segDigit), segCA ? 'CA' : 'CC', `Digit ${segDigit}`, `0x${MCU8051.hex2(c)}`];
      }
      if (mode === 'dc_motor') {
        if (motorMode === 'cw') return ['1', '0', '+V / 0V', 'Clockwise'];
        if (motorMode === 'ccw') return ['0', '1', '0V / +V', 'Anti-Clockwise'];
        return ['0', '0', '0V / 0V', 'Stopped'];
      }
      if (mode === 'proteus_intro' || mode === 'proteus_10_11') {
        return [
          `${proteusHex}.hex`,
          proteusHex === 'exp10' ? 'P2.3, P1.5' : 'P1.7',
          'Matches C code',
          'Verified in Proteus'
        ];
      }
      if (mode === 'flash_burn') {
        return [
          flashHex,
          flashErased ? 'OK (0xFF)' : 'Pending',
          flashBurned ? 'Verify OK' : 'Pending',
          flashBurned ? 'Kit verified' : 'Pending'
        ];
      }
      return [];
    });
  }, [
    onObsSampleChange,
    exp,
    mode,
    cpu,
    swDelayMs,
    blinkHalfMs,
    segDigit,
    segCA,
    motorMode,
    proteusHex,
    flashHex,
    flashErased,
    flashBurned
  ]);

  // --- ALP Handlers ---
  const handleRunAlp = () => {
    setCpu(MCU8051.runProgram(code, ramSeed));
  };

  const handleStepAlp = () => {
    setCpu((prev) => {
      const base: CPU8051State =
        prev.halted && prev.steps > 0
          ? MCU8051.createCPU(ramSeed)
          : {
              ...prev,
              R: new Uint8Array(prev.R),
              ram: new Uint8Array(prev.ram),
              changedAddrs: { ...prev.changedAddrs }
            };
      MCU8051.stepCPU(base, parsedProg);
      return base;
    });
  };

  const handleResetAlp = () => {
    const cleanSeed = JSON.parse(JSON.stringify(exp.defaultRam || {}));
    setRamSeed(cleanSeed);
    setCpu(MCU8051.createCPU(cleanSeed));
  };

  const handleEditRamByte = (addr: number, hexVal: string) => {
    const parsed = parseInt(hexVal, 16);
    if (Number.isNaN(parsed)) return;
    const byte = parsed & 0xff;
    const key = `0x${MCU8051.hex2(addr)}`;
    setRamSeed((prev) => ({ ...prev, [key]: byte }));
    setCpu((prev) => {
      const nextRam = new Uint8Array(prev.ram);
      nextRam[addr] = byte;
      return { ...prev, ram: nextRam };
    });
  };

  if (mode === 'alp' || mode === 'kit') {
    const checks = exp.simCheck && cpu.halted ? exp.simCheck(cpu) : [];
    const ramStart = showFullRam ? 0x00 : 0x30;
    const ramEnd = showFullRam ? 0x7f : 0x49;
    const ramAddrs: number[] = [];
    for (let a = ramStart; a <= ramEnd; a++) ramAddrs.push(a);

    const nextIns = parsedProg.insts[cpu.PC];

    return (
      <WorkstationShell
        title={`Exp ${exp.id}: ${exp.shortTitle}`}
        subtitle="Real 8051 ALP CPU & 128-Byte Internal RAM Interpreter"
        statusBadge={
          <Badge tone={cpu.error ? 'err' : cpu.halted ? 'pass' : 'accent'}>
            {cpu.error
              ? 'Instruction Error'
              : cpu.halted
                ? `Halted (${cpu.steps} steps)`
                : `PC #${cpu.PC} • ${nextIns ? nextIns.raw : 'END'}`}
          </Badge>
        }
        onRun={handleRunAlp}
        runLabel="Run Program"
        onReset={handleResetAlp}
        extraActions={
          <Button size="sm" onClick={handleStepAlp}>
            <StepForward size={14} /> Step
          </Button>
        }
        leftPanel={
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>CPU Registers &amp; PSW</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.4rem', fontSize: '0.8rem' }} className="mono">
              <div className="mq-card" style={{ padding: '0.45rem 0.6rem' }}>A: <strong>{MCU8051.hex2(cpu.A)}H</strong></div>
              <div className="mq-card" style={{ padding: '0.45rem 0.6rem' }}>B: <strong>{MCU8051.hex2(cpu.B)}H</strong></div>
              <div className="mq-card" style={{ padding: '0.45rem 0.6rem' }}>CY: <strong>{cpu.CY}</strong></div>
              <div className="mq-card" style={{ padding: '0.45rem 0.6rem' }}>OV: <strong>{cpu.OV}</strong></div>
              <div className="mq-card" style={{ padding: '0.45rem 0.6rem' }}>AC: <strong>{cpu.AC}</strong></div>
              <div className="mq-card" style={{ padding: '0.45rem 0.6rem' }}>PC: <strong>#{cpu.PC}</strong></div>
              {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
                <div key={idx} className="mq-card" style={{ padding: '0.35rem 0.6rem', color: 'var(--text-secondary)' }}>
                  R{idx}: <strong style={{ color: 'var(--text-primary)' }}>{MCU8051.hex2(cpu.R[idx])}H</strong>
                </div>
              ))}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Supported instructions: MOV, XCH, ADD, ADDC, SUBB, MUL, DIV, INC, DEC, CPL, CLR, SETB, DJNZ, CJNE, JC, JNC, JZ, JNZ, SJMP, AJMP, LJMP, NOP, END.
            </div>
          </div>
        }
        leftTitle="8051 CPU State"
        centerPanel={
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong style={{ fontSize: '0.86rem' }}>8051 ALP Source Editor</strong>
              <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {parsedProg.insts.length} instructions parsed
              </span>
            </div>
            <textarea
              className="mq-textarea mono"
              rows={13}
              spellCheck={false}
              value={code}
              onChange={(e) => setCode(e.target.value)}
              aria-label="8051 Assembly Program Editor"
              style={{ fontSize: '0.84rem', lineHeight: 1.5 }}
            />

            {cpu.error && (
              <Alert tone="err" title="8051 ALP Error">
                {cpu.error}
              </Alert>
            )}

            {checks.length > 0 && (
              <div className="mq-table-wrap">
                <table className="mq-table">
                  <thead>
                    <tr>
                      <th>Check</th>
                      <th className="num">Expected</th>
                      <th className="num">Simulated</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {checks.map((c: any, idx: number) => (
                      <tr key={idx}>
                        <td>{c.label}</td>
                        <td className="num">{c.theo}</td>
                        <td className="num">{c.meas}</td>
                        <td>
                          <Badge tone={c.ok ? 'pass' : 'warn'}>{c.ok ? 'Match' : 'Differs'}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        }
        rightPanel={
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Click any byte (hex) to edit RAM
              </span>
              <Button size="sm" onClick={() => setShowFullRam((v) => !v)}>
                {showFullRam ? '0x30–0x49' : 'All 128B'}
              </Button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: '0.35rem'
              }}
            >
              {ramAddrs.map((addr) => {
                const chg = Boolean(cpu.changedAddrs[addr]);
                return (
                  <div
                    key={addr}
                    style={{
                      border: `1px solid ${chg ? 'var(--accent-secondary)' : 'var(--border-color)'}`,
                      background: chg ? 'var(--pass-bg)' : 'var(--bg-input)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '0.25rem',
                      textAlign: 'center'
                    }}
                  >
                    <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {MCU8051.hex2(addr)}
                    </div>
                    <input
                      type="text"
                      maxLength={2}
                      defaultValue={MCU8051.hex2(cpu.ram[addr])}
                      key={`${addr}-${cpu.ram[addr]}-${cpu.steps}`}
                      onBlur={(e) => handleEditRamByte(addr, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleEditRamByte(addr, (e.target as HTMLInputElement).value);
                        }
                      }}
                      aria-label={`RAM address 0x${MCU8051.hex2(addr)}`}
                      className="mono"
                      style={{
                        width: '100%',
                        border: 'none',
                        background: 'transparent',
                        textAlign: 'center',
                        fontWeight: 700,
                        fontSize: '0.82rem',
                        color: chg ? 'var(--pass-text)' : 'var(--text-primary)'
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        }
        rightTitle="Internal RAM Monitor"
      />
    );
  }

  // --- Hardware / Interfacing Benches (Exps 10–16) ---
  return (
    <WorkstationShell
      title={`Exp ${exp.id}: ${exp.shortTitle}`}
      subtitle="Interactive Hardware Interfacing Bench (Behavioral Simulation; Embedded C is not compiled in-browser)"
      statusBadge={<Badge tone="warn">Interactive Bench</Badge>}
      centerPanel={
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Alert tone="info" title="Simulation Boundary">
            Exps 10–16 simulate the hardware port states, 7-segment BCD lookup (<code>MCU8051.getSeg7Code</code>), L293D motor direction, Proteus pin probes, and AT89C51 Flash workflow. Use Keil µVision to compile the reference C code into <code>.HEX</code>.
          </Alert>

          {mode === 'switch_led' && (
            <div className="mq-grid-2">
              <div className="mq-card" style={{ textAlign: 'center' }}>
                <h4 style={{ marginBottom: '1rem' }}>8051 Port Bench: Switch P2.3 → LED P1.5</h4>
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '2rem', padding: '1rem 0' }}>
                  <div>
                    <Button
                      variant="primary"
                      onClick={() => {
                        swTimersRef.current.forEach((id) => window.clearTimeout(id));
                        swTimersRef.current = [];
                        setSwPressed(true);
                        setSwLedOn(true);
                        const t1 = window.setTimeout(() => setSwPressed(false), 240);
                        const t2 = window.setTimeout(() => setSwLedOn(false), swDelayMs);
                        swTimersRef.current.push(t1, t2);
                      }}
                    >
                      <Play size={14} /> Press Switch (P2.3)
                    </Button>
                    <div className="mono" style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>
                      P2.3 = {swPressed ? '0 (Pressed)' : '1 (Released)'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
                    <div className={`mq-led-dot ${swLedOn ? 'on' : ''}`} style={{ width: 46, height: 46 }} />
                    <div className="mono" style={{ fontSize: '0.8rem' }}>
                      P1.5 = {swLedOn ? `1 (ON for ${swDelayMs} ms)` : '0 (OFF)'}
                    </div>
                  </div>
                </div>
              </div>
              <div className="mq-card">
                <h4 style={{ marginBottom: '0.75rem' }}>Timing Control</h4>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>ON Delay (<code>delay_ms</code>)</span>
                    <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{swDelayMs} ms</span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={3000}
                    step={250}
                    value={swDelayMs}
                    onChange={(e) => setSwDelayMs(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>
          )}

          {mode === 'blink_led' && (
            <div className="mq-grid-2">
              <div className="mq-card" style={{ textAlign: 'center' }}>
                <h4 style={{ marginBottom: '0.85rem' }}>8051 Blinking LED on P1.7 (Pin 8)</h4>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.6rem', padding: '0.75rem 0' }}>
                  <div className={`mq-led-dot ${blinkOn ? 'on' : ''}`} style={{ width: 52, height: 52 }} />
                  <div className="mono" style={{ fontSize: '0.85rem' }}>
                    {blinkOn ? 'P1 = 0x80 (P1.7 = 1, ON)' : 'P1 = 0x00 (P1.7 = 0, OFF)'}
                  </div>
                  <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--accent-secondary)' }}>
                    Blink rate: {(1000 / (2 * blinkHalfMs)).toFixed(2)} Hz (T = {2 * blinkHalfMs} ms)
                  </div>
                </div>
              </div>
              <div className="mq-card">
                <h4 style={{ marginBottom: '0.75rem' }}>Blink Rate Control</h4>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Half-period delay</span>
                    <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{blinkHalfMs} ms</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={1000}
                    step={50}
                    value={blinkHalfMs}
                    onChange={(e) => setBlinkHalfMs(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>
          )}

          {mode === 'seg7' && (
            <div className="mq-grid-2">
              <div className="mq-card" style={{ textAlign: 'center' }}>
                <h4 style={{ marginBottom: '0.65rem' }}>7-Segment Display on Port 2 (P2.0–P2.6)</h4>
                <div
                  style={{ maxWidth: 165, margin: '0 auto' }}
                  dangerouslySetInnerHTML={{ __html: MCU8051.svg7SegInteractive(segDigit, segCA) }}
                />
                <div className="mono" style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--accent-secondary)', marginTop: '0.5rem' }}>
                  Port 2 = 0x{MCU8051.hex2(MCU8051.getSeg7Code(segDigit, segCA))} ({segCA ? 'Common Anode' : 'Common Cathode'})
                </div>
              </div>
              <div className="mq-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <h4>Digit &amp; Display Type</h4>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Decimal Digit (0–9)</span>
                    <span className="mono" style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>{segDigit}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={9}
                    step={1}
                    value={segDigit}
                    onChange={(e) => setSegDigit(Number(e.target.value))}
                  />
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input type="checkbox" checked={segCA} onChange={(e) => setSegCA(e.target.checked)} />
                  Common Anode (invert segment bits)
                </label>
                <div>
                  <Button variant={segAuto ? 'default' : 'primary'} size="sm" onClick={() => setSegAuto((v) => !v)}>
                    {segAuto ? 'Stop Auto-Count' : 'Auto-Count 0 → 9'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {mode === 'dc_motor' && (
            <div className="mq-grid-2">
              <div className="mq-card" style={{ textAlign: 'center' }}>
                <h4 style={{ marginBottom: '0.65rem' }}>L293D + DC Motor Bench</h4>
                <svg viewBox="0 0 200 170" style={{ maxWidth: 190, margin: '0 auto', display: 'block' }}>
                  <circle cx="100" cy="85" r="56" fill="var(--bg-secondary)" stroke="var(--border-strong)" strokeWidth="2.5" />
                  <g transform={`rotate(${motorAngle} 100 85)`}>
                    <line x1="100" y1="38" x2="100" y2="132" stroke="var(--accent-secondary)" strokeWidth="6" strokeLinecap="round" />
                    <circle cx="100" cy="46" r="6" fill="#EF4444" />
                    <circle cx="100" cy="85" r="10" fill="var(--text-primary)" />
                  </g>
                </svg>
                <div className="mono" style={{ fontWeight: 700, marginTop: '0.4rem', fontSize: '0.86rem' }}>
                  {motorMode === 'cw'
                    ? 'IN1=1, IN2=0 → Clockwise (CW)'
                    : motorMode === 'ccw'
                      ? 'IN1=0, IN2=1 → Anti-Clockwise (CCW)'
                      : 'IN1=0, IN2=0 → Stopped'}
                </div>
              </div>
              <div className="mq-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h4>8051 Port 2 Direction Control</h4>
                <div className="mq-btn-group">
                  <Button size="sm" variant={motorMode === 'cw' ? 'primary' : 'default'} onClick={() => setMotorMode('cw')}>
                    Clockwise (1, 0)
                  </Button>
                  <Button size="sm" variant={motorMode === 'ccw' ? 'primary' : 'default'} onClick={() => setMotorMode('ccw')}>
                    Anti-Clockwise (0, 1)
                  </Button>
                  <Button size="sm" variant={motorMode === 'stop' ? 'primary' : 'default'} onClick={() => setMotorMode('stop')}>
                    Stop (0, 0)
                  </Button>
                </div>
              </div>
            </div>
          )}

          {(mode === 'proteus_intro' || mode === 'proteus_10_11') && (
            <div className="mq-grid-2">
              <div className="mq-card" style={{ background: 'var(--inst-bg)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                  <strong className="mono" style={{ fontSize: '0.85rem', color: '#E2ECFA' }}>
                    Virtual AT89C51 Probe (Red=HIGH, Blue=LOW)
                  </strong>
                  <Badge tone="pass">Loaded: {proteusHex}.hex</Badge>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-around', alignItems: 'center', padding: '0.6rem 0' }} className="mono">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: '#E2ECFA' }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: prP23Low ? '#3B82F6' : '#EF4444' }} />
                    P2.3 (SW)
                    <Button
                      size="sm"
                      disabled={proteusHex !== 'exp10'}
                      onClick={() => {
                        prTimersRef.current.forEach((id) => window.clearTimeout(id));
                        prTimersRef.current = [];
                        setPrP23Low(true);
                        setPrP15High(true);
                        prTimersRef.current.push(window.setTimeout(() => setPrP23Low(false), 220));
                        prTimersRef.current.push(window.setTimeout(() => setPrP15High(false), 1000));
                      }}
                    >
                      Press
                    </Button>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: '#E2ECFA' }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: prP15High ? '#EF4444' : '#3B82F6' }} />
                    P1.5 (LED1)
                    <span className={`mq-led-dot ${prP15High ? 'on' : ''}`} style={{ width: 18, height: 18 }} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: '#E2ECFA' }}>
                    <span style={{ width: 12, height: 12, borderRadius: '50%', background: prP17High ? '#EF4444' : '#3B82F6' }} />
                    P1.7 (LED2)
                    <span className={`mq-led-dot ${prP17High ? 'on' : ''}`} style={{ width: 18, height: 18 }} />
                  </div>
                </div>
              </div>
              <div className="mq-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <h4>Firmware (.HEX) Loader</h4>
                <div className="mq-btn-group">
                  <Button
                    size="sm"
                    variant={proteusHex === 'exp10' ? 'primary' : 'default'}
                    onClick={() => {
                      setProteusHex('exp10');
                      setPrP15High(false);
                      setPrP17High(false);
                    }}
                  >
                    Load exp10.hex (Switch → LED)
                  </Button>
                  <Button
                    size="sm"
                    variant={proteusHex === 'exp11' ? 'primary' : 'default'}
                    onClick={() => {
                      setProteusHex('exp11');
                      setPrP15High(false);
                    }}
                  >
                    Load exp11.hex (Blink P1.7)
                  </Button>
                </div>
              </div>
            </div>
          )}

          {mode === 'flash_burn' && (
            <div className="mq-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              <h4>AT89C51 Flash Programmer &amp; Kit Verification</h4>
              <div className="mq-btn-group">
                <select
                  className="mq-select"
                  style={{ maxWidth: 320 }}
                  value={flashHex}
                  onChange={(e) => {
                    setFlashHex(e.target.value);
                    setFlashBurned(false);
                  }}
                >
                  <option value="exp10.hex">exp10.hex (Switch P2.3 → LED P1.5)</option>
                  <option value="exp11.hex">exp11.hex (Blink LED P1.7)</option>
                </select>
                <Button
                  size="sm"
                  onClick={() => {
                    setFlashErased(true);
                    setFlashBurned(false);
                    setFlashLog(
                      `[ERASE] AT89C51 4 KB Flash erased to 0xFF (0x0000–0x0FFF). Ready to program ${flashHex}.`
                    );
                  }}
                >
                  1. Erase Flash
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => {
                    if (!flashErased) {
                      setFlashLog('[WARN] Erase Flash first before programming new .HEX file.');
                      return;
                    }
                    setFlashBurned(true);
                    setFlashLog(
                      `[PROGRAM] Writing ${flashHex} to AT89C51 Flash... 100%\n[VERIFY] Read-back checksum matches 0x0000–0x0FFF: VERIFY OK!\n[KIT TEST] Move AT89C51 to powered-off 8051 kit, apply +5 V, press Reset → Running!`
                    );
                  }}
                >
                  2. Program &amp; Verify
                </Button>
              </div>
              <pre className="mq-serial-box">{flashLog}</pre>
            </div>
          )}
        </div>
      }
    />
  );
};
