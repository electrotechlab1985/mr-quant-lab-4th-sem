import React, { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { runAllSelfTests, type SimpleTestRow } from '../services/selfTestRunner';
import { Alert, Badge, Button, Card } from '../components/ui';
import { CroBench } from '../components/simulators/CroBench';

export const SelfTestPage: React.FC = () => {
  const [runKey, setRunKey] = useState(0);

  const summary = useMemo(() => runAllSelfTests(), [runKey]);

  const cnt = (arr: Array<{ pass: boolean }>) =>
    `${arr.filter((r) => r.pass).length}/${arr.length}`;

  const renderSimpleTable = (rows: SimpleTestRow[], theoColLabel: string, measColLabel: string) => (
    <div className="mq-table-wrap">
      <table className="mq-table">
        <thead>
          <tr>
            <th>Exp</th>
            <th>Program / Module</th>
            <th>Check</th>
            <th className="num">{theoColLabel}</th>
            <th className="num">{measColLabel}</th>
            <th>Status</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td className="mono">{r.exp}</td>
              <td>{r.name}</td>
              <td>{r.metric}</td>
              <td className="num">{r.theoStr}</td>
              <td className="num">{r.measStr}</td>
              <td>
                <Badge tone={r.pass ? 'pass' : 'err'}>{r.pass ? 'PASS' : 'FAIL'}</Badge>
              </td>
              <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{r.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
        <div>
          <h1>Simulation Engine Self-Test Suite</h1>
          <p>
            Live automated verification of all four laboratory engines: Electronic Circuits, 8051 MCU, IoT &amp; Sensors, and Verilog-2001 HDL.
          </p>
        </div>
        <Button variant="primary" onClick={() => setRunKey((k) => k + 1)}>
          <RefreshCw size={15} /> Re-run All Tests
        </Button>
      </div>

      <Alert tone={summary.passed === summary.total ? 'pass' : 'err'} title="Live Self-Test Result">
        <strong>
          {summary.passed} / {summary.total} checks PASSED
        </strong>{' '}
        (Electronic Circuits: {cnt(summary.ecl)} &bull; 8051 MCU: {cnt(summary.mcu)} &bull; IoT &amp; Sensors: {cnt(summary.iot)} &bull; Verilog HDL: {cnt(summary.verilog)})
      </Alert>

      <Card>
        <div className="mq-card-header">
          <h2>1. Electronic Circuits Lab — Numerical Accuracy Checks</h2>
          <Badge tone="accent">{cnt(summary.ecl)}</Badge>
        </div>
        <div className="mq-table-wrap">
          <table className="mq-table">
            <thead>
              <tr>
                <th>Exp</th>
                <th>Circuit / Mode</th>
                <th>Metric</th>
                <th className="num">Theoretical</th>
                <th className="num">Simulated</th>
                <th className="num">Diff</th>
                <th className="num">Tolerance</th>
                <th>Status</th>
                <th>Physical Note</th>
              </tr>
            </thead>
            <tbody>
              {summary.ecl.map((r, i) => (
                <tr key={i}>
                  <td className="mono">{r.exp}</td>
                  <td>{r.name}</td>
                  <td>{r.metric}</td>
                  <td className="num">{r.theoStr}</td>
                  <td className="num">{r.measStr}</td>
                  <td className="num">{r.diffStr}</td>
                  <td className="num">{r.tolStr}</td>
                  <td>
                    <Badge tone={r.pass ? 'pass' : 'err'}>{r.pass ? 'PASS' : 'FAIL'}</Badge>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <div className="mq-card-header">
          <h2>2. Microcontroller &amp; Interfacing Lab — 8051 Engine Self-Tests</h2>
          <Badge tone="accent">{cnt(summary.mcu)}</Badge>
        </div>
        {renderSimpleTable(summary.mcu, 'Expected', 'Simulated')}
      </Card>

      <Card>
        <div className="mq-card-header">
          <h2>3. IoT &amp; Sensors Lab — ESP8266 &amp; Sensor Engine Self-Tests</h2>
          <Badge tone="accent">{cnt(summary.iot)}</Badge>
        </div>
        {renderSimpleTable(summary.iot, 'Theoretical', 'Measured')}
      </Card>

      <Card>
        <div className="mq-card-header">
          <h2>4. Verilog HDL Lab — Golden-Model Simulator Self-Tests</h2>
          <Badge tone="accent">{cnt(summary.verilog)}</Badge>
        </div>
        {renderSimpleTable(summary.verilog, 'Golden', 'Simulated')}
      </Card>

      <Card>
        <div className="mq-card-header">
          <h2>5. Interactive CRO Playground</h2>
          <Badge>Dual-Trace Verification</Badge>
        </div>
        <CroBench />
      </Card>
    </div>
  );
};
