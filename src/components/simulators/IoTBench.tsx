import React, { useEffect, useMemo, useRef, useState } from 'react';
import { IoTEngine } from '../../engines/iot';
import { Alert, Badge, Button } from '../ui';
import { WorkstationShell } from '../workstation/WorkstationShell';

interface IoTBenchProps {
  exp: any;
  onObsSampleChange?: (rowFn: () => string[]) => void;
}

export const IoTBench: React.FC<IoTBenchProps> = ({ exp, onObsSampleChange }) => {
  const mode = exp.mode as string;

  // Shared serial log
  const [serialLines, setSerialLines] = useState<string[]>([
    '[Boot] NodeMCU 1.0 (ESP-12E) @ 80 MHz | Serial 115200 baud (Local Sim)'
  ]);
  const pushSerial = (line: string) =>
    setSerialLines((prev) => [...prev.slice(-7), line]);

  // Mode 1: board_tour
  const [pinIdx, setPinIdx] = useState(16);
  const [boardLedLow, setBoardLedLow] = useState(true);
  const [a0Volt, setA0Volt] = useState(1.65);

  // Mode 2: ide_flow
  const [ideBoard, setIdeBoard] = useState<'nodemcu' | 'uno'>('nodemcu');
  const [idePortOk, setIdePortOk] = useState(true);
  const [ideBaud, setIdeBaud] = useState<115200 | 9600>(115200);

  // Mode 3: blynk_intro
  const blynkBusRef = useRef<any>(null);
  if (!blynkBusRef.current) {
    blynkBusRef.current = IoTEngine.createBlynkBus({ wifiUp: true, authValid: true });
  }
  const [blynkOnline, setBlynkOnline] = useState(true);
  const [blynkV0, setBlynkV0] = useState(0);
  const [blynkUptime, setBlynkUptime] = useState(1);

  // Mode 4: blynk_led
  const [ledWifi, setLedWifi] = useState(true);
  const [ledSw, setLedSw] = useState(0);
  const [ledR, setLedR] = useState(220);

  // Mode 5/6: DHT11
  const [dhtTemp, setDhtTemp] = useState(28.6);
  const [dhtHum, setDhtHum] = useState(64.4);
  const [dhtInterval, setDhtInterval] = useState(2000);
  const [dhtFault, setDhtFault] = useState(false);
  const [dhtWifi, setDhtWifi] = useState(true);

  // Mode 7: Relay
  const [relayCmd, setRelayCmd] = useState(false);
  const [relayActiveLow, setRelayActiveLow] = useState(true);
  const [relayWifi, setRelayWifi] = useState(true);

  // Mode 8: Ultrasonic HC-SR04
  const [usDist, setUsDist] = useState(50);
  const [usTemp, setUsTemp] = useState(25);
  const [usFault, setUsFault] = useState(false);
  const [usWifi, setUsWifi] = useState(true);

  // Mode 9: Soil Moisture
  const [soilRaw, setSoilRaw] = useState(686);
  const [soilDry, setSoilDry] = useState(1023);
  const [soilWet, setSoilWet] = useState(350);
  const [soilWifi, setSoilWifi] = useState(true);

  // Mode 10: SG90 Servo
  const [servoAngle, setServoAngle] = useState(90);
  const [servoWifi, setServoWifi] = useState(true);

  // Mode 11: Fan Hysteresis
  const [fanTemp, setFanTemp] = useState(29);
  const [fanTh, setFanTh] = useState(32);
  const [fanHyst, setFanHyst] = useState(2);
  const [fanPrevOn, setFanPrevOn] = useState(false);
  const [fanWifi, setFanWifi] = useState(true);

  // Mode 12: Local WebServer
  const webSrvRef = useRef<any>(null);
  if (!webSrvRef.current) {
    webSrvRef.current = IoTEngine.createWebServer({ ip: '192.168.1.42', initialLed: false });
  }
  const [wsWifi, setWsWifi] = useState(true);
  const [wsLastRes, setWsLastRes] = useState<any>(() => webSrvRef.current.handleRequest('GET', '/'));

  // Mode 13: 3-Sensor Prototype
  const [protoTemp, setProtoTemp] = useState(29);
  const [protoHum, setProtoHum] = useState(62);
  const [protoGapCm, setProtoGapCm] = useState(8);
  const [protoSoilRaw, setProtoSoilRaw] = useState(820);
  const [protoPumpPrev, setProtoPumpPrev] = useState(false);
  const [protoWifi, setProtoWifi] = useState(true);

  // Computed outputs
  const dhtRes = useMemo(
    () => IoTEngine.dht11Read(dhtTemp, dhtHum, { nowMs: dhtInterval, lastReadMs: 0, fault: dhtFault }),
    [dhtTemp, dhtHum, dhtInterval, dhtFault]
  );

  const usRes = useMemo(
    () => IoTEngine.hcsr04Measure(usDist, usTemp, { fault: usFault }),
    [usDist, usTemp, usFault]
  );

  const soilRes = useMemo(
    () => IoTEngine.soilMoisturePercent(soilRaw, soilDry, soilWet),
    [soilRaw, soilDry, soilWet]
  );

  const servoRes = useMemo(() => IoTEngine.servoAngleToPulseUs(servoAngle), [servoAngle]);
  const relayOut = useMemo(() => IoTEngine.relayOutput(relayCmd, relayActiveLow), [relayCmd, relayActiveLow]);

  const fanRes = useMemo(
    () => IoTEngine.fanHysteresisStep(fanTemp, fanPrevOn, fanTh, fanHyst),
    [fanTemp, fanPrevOn, fanTh, fanHyst]
  );

  useEffect(() => {
    if (fanRes.fanOn !== fanPrevOn) setFanPrevOn(fanRes.fanOn);
  }, [fanRes.fanOn, fanPrevOn]);

  const protoEval = useMemo(() => {
    const dR = IoTEngine.dht11Read(protoTemp, protoHum, { nowMs: 2000, lastReadMs: 0 });
    const uR = IoTEngine.hcsr04Measure(protoGapCm, dR.tempC);
    const tankPct = uR.ok ? Math.max(0, Math.min(100, Math.round(((30 - uR.distCm) / 30) * 100))) : 0;
    const sR = IoTEngine.soilMoisturePercent(protoSoilRaw, 1023, 350);
    let pumpOn = protoPumpPrev;
    let reason = 'Holding previous pump state (deadband 35–55%).';
    if (tankPct < 15) {
      pumpOn = false;
      reason = 'DRY-RUN PROTECTION: Tank < 15%, pump forced OFF!';
    } else if (sR.percent < 35) {
      pumpOn = true;
      reason = 'Soil < 35% and Tank OK: Pump ON.';
    } else if (sR.percent > 55) {
      pumpOn = false;
      reason = 'Soil > 55%: Pump OFF.';
    }
    return { dR, tankPct, sR, pumpOn, reason };
  }, [protoTemp, protoHum, protoGapCm, protoSoilRaw, protoPumpPrev]);

  useEffect(() => {
    if (protoEval.pumpOn !== protoPumpPrev) setProtoPumpPrev(protoEval.pumpOn);
  }, [protoEval.pumpOn, protoPumpPrev]);

  // Register observation row sampler
  useEffect(() => {
    if (!onObsSampleChange) return;
    onObsSampleChange(() => {
      if (mode === 'board_tour') {
        const p = IoTEngine.NODEMCU_PINS[pinIdx];
        return [p.label, p.gpio, `${p.note.slice(0, 42)}...`, p.safe ? 'Yes' : 'Avoid/Boot'];
      }
      if (mode === 'ide_flow') {
        return [
          ideBoard === 'nodemcu' ? 'NodeMCU 1.0' : 'Arduino Uno',
          idePortOk ? 'Connected' : 'Missing',
          String(ideBaud),
          ideBoard === 'nodemcu' && idePortOk && ideBaud === 115200 ? 'OK' : 'Error/Garbled'
        ];
      }
      if (mode === 'blynk_intro') {
        return [
          blynkOnline ? 'Online' : 'Offline',
          'Valid',
          String(blynkV0),
          blynkOnline ? `Delivered (V1=${blynkUptime}s)` : 'Offline/Blocked'
        ];
      }
      if (mode === 'blynk_led') {
        const i = ledSw ? (((3.3 - 2.0) / ledR) * 1000).toFixed(2) + ' mA' : '0 mA';
        return [ledWifi ? 'Online' : 'Offline', String(ledSw), ledSw ? '3.3 V' : '0 V', `${i} (${ledSw ? 'ON' : 'OFF'})`];
      }
      if (mode === 'blynk_dht_temp' || mode === 'blynk_dht_hum') {
        const isTemp = mode === 'blynk_dht_temp';
        return [
          isTemp ? dhtTemp.toFixed(1) : dhtHum.toFixed(1),
          String(dhtInterval),
          dhtRes.ok ? String(isTemp ? dhtRes.tempC : dhtRes.humPct) : 'NaN/Fast',
          dhtWifi && dhtRes.ok ? 'Published' : 'Skipped/Offline'
        ];
      }
      if (mode === 'blynk_relay') {
        return [
          relayActiveLow ? 'Active-LOW' : 'Active-HIGH',
          relayCmd ? 'ON (1)' : 'OFF (0)',
          relayOut.gpioLabel,
          relayOut.loadOn ? 'CLOSED / ON' : 'OPEN / OFF'
        ];
      }
      if (mode === 'blynk_ultrasonic') {
        return [
          `${usDist} cm`,
          `${usTemp} °C`,
          usRes.ok ? `${usRes.echoUs} µs` : 'Timeout',
          usRes.ok ? `${usRes.distCm.toFixed(1)} cm` : 'Out of range'
        ];
      }
      if (mode === 'blynk_soil') {
        return [
          String(soilRaw),
          `${soilRes.voltageV.toFixed(2)} V`,
          `${soilDry}/${soilWet}`,
          soilRes.ok ? `${soilRes.percent}%` : 'Err'
        ];
      }
      if (mode === 'blynk_servo') {
        return [`${servoAngle}°`, `${servoRes.pulseUs.toFixed(0)} µs`, `${servoRes.dutyPct.toFixed(2)}%`, `${servoAngle}°`];
      }
      if (mode === 'blynk_fan_hyst') {
        return [`${fanTemp} °C`, `${fanRes.tHigh}/${fanRes.tLow} °C`, fanRes.state, fanRes.fanOn ? 'ON (V6=255)' : 'OFF (V6=0)'];
      }
      if (mode === 'web_server') {
        return [
          wsLastRes.logLine.split(' -> ')[0],
          String(wsLastRes.status),
          wsLastRes.gpioLevel ? 'HIGH (3.3V)' : 'LOW (0V)',
          wsLastRes.ledOn ? 'ON' : 'OFF'
        ];
      }
      return [
        `${protoTemp}°C/${protoHum}%`,
        `${protoEval.tankPct}%`,
        `${protoEval.sR.percent}%`,
        protoEval.pumpOn ? 'Pump ON' : protoEval.tankPct < 15 ? 'Cutoff (Low Tank)' : 'Pump OFF'
      ];
    });
  }, [
    onObsSampleChange, mode, pinIdx, ideBoard, idePortOk, ideBaud,
    blynkOnline, blynkV0, blynkUptime, ledWifi, ledSw, ledR,
    dhtTemp, dhtHum, dhtInterval, dhtRes, dhtWifi,
    relayActiveLow, relayCmd, relayOut, usDist, usTemp, usRes,
    soilRaw, soilDry, soilWet, soilRes, servoAngle, servoRes,
    fanTemp, fanRes, wsLastRes, protoTemp, protoHum, protoEval
  ]);

  const renderMetricTable = (
    rows: Array<{ metric: string; theo: string; meas: string; ok: boolean; warn?: boolean; note?: string }>
  ) => (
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
          {rows.map((r, i) => (
            <tr key={i}>
              <td>
                <div>{r.metric}</div>
                {r.note && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{r.note}</div>}
              </td>
              <td className="num">{r.theo}</td>
              <td className="num">{r.meas}</td>
              <td>
                <Badge tone={r.warn ? 'warn' : r.ok ? 'pass' : 'err'}>
                  {r.warn ? 'Check' : r.ok ? 'Match' : 'Fault'}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderContent = () => {
    if (mode === 'board_tour') {
      const p = IoTEngine.NODEMCU_PINS[pinIdx];
      const raw = Math.round((a0Volt / 3.3) * 1023);
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
              <span>Inspect NodeMCU Pin</span>
              <select className="mq-select" value={pinIdx} onChange={(e) => setPinIdx(Number(e.target.value))}>
                {IoTEngine.NODEMCU_PINS.map((x: any, i: number) => (
                  <option key={i} value={i}>{x.label} ({x.gpio})</option>
                ))}
              </select>
            </label>
            <div>
              <Button
                size="sm"
                variant={boardLedLow ? 'primary' : 'default'}
                onClick={() => {
                  const next = !boardLedLow;
                  setBoardLedLow(next);
                  pushSerial(`Onboard LED: ${next ? 'ON (GPIO2=LOW)' : 'OFF (GPIO2=HIGH)'}`);
                }}
              >
                {boardLedLow ? 'GPIO2 = LOW (Onboard LED ON)' : 'GPIO2 = HIGH (Onboard LED OFF)'}
              </Button>
            </div>
            <label style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>A0 Input Voltage</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{a0Volt.toFixed(2)} V</span>
              </div>
              <input type="range" min={0} max={3.3} step={0.05} value={a0Volt} onChange={(e) => setA0Volt(Number(e.target.value))} />
            </label>
            <Alert tone={p.safe ? 'info' : 'warn'} title={`${p.label} / ${p.gpio}`}>
              {p.note}
            </Alert>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {renderMetricTable([
              { metric: 'A0 10-bit ADC', theo: String(raw), meas: String(raw), ok: true, note: '0–3.3 V -> 0–1023' },
              { metric: 'Onboard LED (D4)', theo: boardLedLow ? 'ON (LOW)' : 'OFF (HIGH)', meas: boardLedLow ? 'ON' : 'OFF', ok: true, note: 'Active-LOW' }
            ])}
            <pre className="mq-serial-box">{serialLines.join('\n')}</pre>
          </div>
        </div>
      );
    }

    if (mode === 'ide_flow') {
      const uploadOk = ideBoard === 'nodemcu' && idePortOk;
      const serialOk = uploadOk && ideBaud === 115200;
      const outMsg = !idePortOk
        ? 'esptool.FatalError: No serial port detected (check USB data cable / CP2102 driver).'
        : ideBoard !== 'nodemcu'
          ? 'Error compiling for board Arduino Uno: D4 / ESP8266WiFi.h not found!'
          : ideBaud !== 115200
            ? `??x?~?` + '`?f? (Baud mismatch! Sketch uses 115200, Monitor set to ' + ideBaud + ')'
            : 'Arduino IDE + ESP8266 Setup Verified!\nBlink: ON\nBlink: OFF';
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
              <span>Tools &gt; Board</span>
              <select className="mq-select" value={ideBoard} onChange={(e) => setIdeBoard(e.target.value as any)}>
                <option value="nodemcu">NodeMCU 1.0 (ESP-12E Module)</option>
                <option value="uno">Arduino Uno (Wrong Board)</option>
              </select>
            </label>
            <label style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
              <span>COM Port</span>
              <select className="mq-select" value={idePortOk ? '1' : '0'} onChange={(e) => setIdePortOk(e.target.value === '1')}>
                <option value="1">COM4 / ttyUSB0 (Connected)</option>
                <option value="0">None (Charge-only cable)</option>
              </select>
            </label>
            <label style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
              <span>Serial Monitor Baud</span>
              <select className="mq-select" value={ideBaud} onChange={(e) => setIdeBaud(Number(e.target.value) as any)}>
                <option value={115200}>115200 baud (Match)</option>
                <option value={9600}>9600 baud (Mismatch)</option>
              </select>
            </label>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {renderMetricTable([
              { metric: 'Upload Status', theo: 'Success', meas: uploadOk ? 'Uploaded 100%' : 'Failed', ok: uploadOk, note: uploadOk ? 'esptool verified' : 'Fix board/port' },
              { metric: 'Serial Output', theo: 'Readable @ 115200', meas: serialOk ? 'Clean ASCII' : 'Garbled / None', ok: serialOk, warn: uploadOk && !serialOk, note: 'Match Serial.begin(115200)' }
            ])}
            <pre className="mq-serial-box">{outMsg}</pre>
          </div>
        </div>
      );
    }

    if (mode === 'blynk_intro') {
      const bus = blynkBusRef.current;
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <input
                type="checkbox"
                checked={blynkOnline}
                onChange={(e) => {
                  const up = e.target.checked;
                  bus.setWifi(up);
                  setBlynkOnline(up);
                  pushSerial(up ? '[WiFi] Connected to simulated Blynk bus' : '[WiFi] Disconnected — Device OFFLINE');
                }}
              />
              2.4 GHz Wi-Fi &amp; Auth Token Online (Simulated)
            </label>
            <div className="mq-btn-group">
              <Button
                size="sm"
                variant="primary"
                onClick={() => {
                  const next = blynkV0 ? 0 : 1;
                  const res = bus.appSend('V0', next);
                  if (res.delivered) {
                    setBlynkV0(next);
                    pushSerial(`BLYNK_WRITE(V0) received: ${next}`);
                  } else {
                    pushSerial(`[Blynk Sim] Device OFFLINE — V0=${next} not delivered.`);
                  }
                }}
              >
                Toggle App Switch V0 (Now: {blynkV0})
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  const next = blynkUptime + 1;
                  setBlynkUptime(next);
                  const r = bus.virtualWrite('V1', next);
                  pushSerial(r.delivered ? `Blynk.virtualWrite(V1, ${next})` : `[Offline] V1=${next} dropped`);
                }}
              >
                Trigger BlynkTimer (+1 s → V1)
              </Button>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <Badge tone={blynkOnline ? 'pass' : 'err'}>{blynkOnline ? 'ONLINE (SIM)' : 'OFFLINE'}</Badge>
              <span className="mono" style={{ fontSize: '0.84rem' }}>V0 = {blynkV0} &bull; V1 = {blynkUptime} s</span>
            </div>
            {renderMetricTable([
              { metric: 'Simulated Link', theo: 'Online', meas: blynkOnline ? 'Connected' : 'Offline', ok: blynkOnline, note: 'Local browser bus only' },
              { metric: 'Virtual Pin V0', theo: String(blynkV0), meas: String(bus.getPin('V0') || 0), ok: blynkOnline, note: blynkOnline ? 'Delivered' : 'Blocked offline' }
            ])}
            <pre className="mq-serial-box">{serialLines.join('\n')}</pre>
          </div>
        </div>
      );
    }

    if (mode === 'blynk_led') {
      const iTheo = ledSw ? ((3.3 - 2.0) / ledR) * 1000 : 0;
      const over = iTheo > 12;
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
              <input
                type="checkbox"
                checked={ledWifi}
                onChange={(e) => {
                  const up = e.target.checked;
                  setLedWifi(up);
                  pushSerial(up ? '[WiFi] Online' : '[WiFi] Offline — App cannot control LED');
                }}
              />
              Wi-Fi / Blynk Online (Simulated)
            </label>
            <div>
              <Button
                size="sm"
                variant={ledSw ? 'primary' : 'default'}
                onClick={() => {
                  if (!ledWifi) {
                    pushSerial('[App] Device OFFLINE — V0 command ignored.');
                    return;
                  }
                  const next = ledSw ? 0 : 1;
                  setLedSw(next);
                  pushSerial(`BLYNK_WRITE(V0)=${next} -> D1(GPIO5)=${next ? 'HIGH' : 'LOW'}`);
                }}
              >
                Blynk Switch V0: {ledSw ? 'ON (1)' : 'OFF (0)'}
              </Button>
            </div>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Series Resistor R</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{ledR} Ω</span>
              </div>
              <input type="range" min={100} max={1000} step={20} value={ledR} onChange={(e) => setLedR(Number(e.target.value))} />
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span className={`mq-led-dot ${ledSw ? 'on' : ''}`} />
              <strong>D1 (GPIO5) LED: {ledSw ? 'ON' : 'OFF'}</strong>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {renderMetricTable([
              { metric: 'GPIO5 Voltage', theo: ledSw ? '3.30 V' : '0.00 V', meas: ledSw ? '3.30 V' : '0.00 V', ok: true, note: '3.3 V ESP8266 logic' },
              { metric: 'LED Current', theo: `${iTheo.toFixed(2)} mA`, meas: `${iTheo.toFixed(2)} mA`, ok: !over, warn: over, note: over ? 'Exceeds 12 mA GPIO limit!' : 'Safe (< 12 mA)' }
            ])}
            <pre className="mq-serial-box">{serialLines.join('\n')}</pre>
          </div>
        </div>
      );
    }

    if (mode === 'blynk_dht_temp' || mode === 'blynk_dht_hum') {
      const isTemp = mode === 'blynk_dht_temp';
      const vpin = isTemp ? 'V1' : 'V2';
      const val = isTemp ? dhtRes.tempC : dhtRes.humPct;
      const envVal = isTemp ? dhtTemp : dhtHum;
      const unit = isTemp ? ' °C' : ' %RH';
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{isTemp ? 'Ambient Temperature' : 'Ambient Humidity'}</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{envVal.toFixed(1)}{unit}</span>
              </div>
              <input
                type="range"
                min={isTemp ? 0 : 15}
                max={isTemp ? 55 : 90}
                step={isTemp ? 0.2 : 0.5}
                value={envVal}
                onChange={(e) => (isTemp ? setDhtTemp(Number(e.target.value)) : setDhtHum(Number(e.target.value)))}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>BlynkTimer Interval</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{dhtInterval} ms</span>
              </div>
              <input type="range" min={500} max={3000} step={250} value={dhtInterval} onChange={(e) => setDhtInterval(Number(e.target.value))} />
            </label>
            <div className="mq-btn-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem' }}>
                <input type="checkbox" checked={dhtFault} onChange={(e) => setDhtFault(e.target.checked)} />
                Simulate Sensor Fault (NaN)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem' }}>
                <input type="checkbox" checked={dhtWifi} onChange={(e) => setDhtWifi(e.target.checked)} />
                Wi-Fi Online
              </label>
            </div>
            {dhtRes.warnings.map((w: string, i: number) => <Alert key={i} tone="warn">{w}</Alert>)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <Badge tone={dhtWifi ? 'pass' : 'err'}>{dhtWifi ? 'ONLINE' : 'OFFLINE'}</Badge>
              <strong className="mono">{vpin} = {dhtRes.ok && dhtWifi ? `${val}${unit}` : '—'}</strong>
            </div>
            {renderMetricTable([
              { metric: isTemp ? 'Temperature' : 'Humidity', theo: `${envVal.toFixed(1)}${unit}`, meas: dhtRes.ok ? `${val}${unit}` : 'NaN / Throttled', ok: dhtRes.ok, warn: dhtRes.warnings.length > 0, note: dhtRes.ok ? '1-unit whole-number quantisation' : 'Read skipped (isnan / <1s)' }
            ])}
            <pre className="mq-serial-box">
              {dhtRes.ok
                ? `${vpin} published: ${val}${unit}${dhtWifi ? '' : ' [DROPPED: Wi-Fi Offline]'}`
                : `Failed to read from DHT11! ${dhtRes.warnings[0]}`}
            </pre>
          </div>
        </div>
      );
    }

    if (mode === 'blynk_relay') {
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ fontSize: '0.84rem', display: 'flex', flexDirection: 'column', gap: '0.28rem' }}>
              <span>Relay Module Polarity</span>
              <select className="mq-select" value={relayActiveLow ? '1' : '0'} onChange={(e) => setRelayActiveLow(e.target.value === '1')}>
                <option value="1">Active-LOW (most blue modules)</option>
                <option value="0">Active-HIGH</option>
              </select>
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
              <input type="checkbox" checked={relayWifi} onChange={(e) => setRelayWifi(e.target.checked)} />
              Wi-Fi / Blynk Online
            </label>
            <div>
              <Button
                size="sm"
                variant={relayCmd ? 'primary' : 'default'}
                onClick={() => {
                  if (!relayWifi) {
                    pushSerial('[Blynk] Device OFFLINE — command ignored.');
                    return;
                  }
                  const next = !relayCmd;
                  setRelayCmd(next);
                  const o = IoTEngine.relayOutput(next, relayActiveLow);
                  pushSerial(`Relay Load: ${o.loadOn ? 'ON' : 'OFF'} | GPIO5=${o.gpioLabel}`);
                }}
              >
                Blynk V0 Load Switch: {relayCmd ? 'ON' : 'OFF'}
              </Button>
            </div>
            <div
              style={{
                padding: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                background: relayOut.loadOn ? 'var(--warn-bg)' : 'var(--bg-secondary)',
                color: relayOut.loadOn ? 'var(--warn-text)' : 'var(--text-secondary)',
                textAlign: 'center',
                fontWeight: 700
              }}
            >
              {relayOut.loadOn ? 'LOAD LAMP: ON (COM–NO CLOSED)' : 'LOAD LAMP: OFF (COM–NO OPEN)'}
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {renderMetricTable([
              { metric: 'GPIO5 (D1) Output', theo: relayOut.gpioLabel, meas: relayOut.gpioLabel, ok: true, note: relayActiveLow ? 'Active-LOW inverted' : 'Active-HIGH direct' },
              { metric: 'Relay Contact (COM–NO)', theo: relayOut.loadOn ? 'CLOSED' : 'OPEN', meas: relayOut.loadOn ? 'CLOSED' : 'OPEN', ok: true, note: 'Breaks LIVE wire only' }
            ])}
            <pre className="mq-serial-box">{serialLines.join('\n')}</pre>
          </div>
        </div>
      );
    }

    if (mode === 'blynk_ultrasonic') {
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Target Distance</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{usDist} cm</span>
              </div>
              <input type="range" min={1} max={450} step={1} value={usDist} onChange={(e) => setUsDist(Number(e.target.value))} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Ambient Temperature (c = {usRes.speedMs.toFixed(2)} m/s)</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{usTemp} °C</span>
              </div>
              <input type="range" min={0} max={45} step={1} value={usTemp} onChange={(e) => setUsTemp(Number(e.target.value))} />
            </label>
            <div className="mq-btn-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem' }}>
                <input type="checkbox" checked={usFault} onChange={(e) => setUsFault(e.target.checked)} />
                Simulate Timeout
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.82rem' }}>
                <input type="checkbox" checked={usWifi} onChange={(e) => setUsWifi(e.target.checked)} />
                Wi-Fi Online
              </label>
            </div>
            {usRes.warnings.map((w: string, i: number) => <Alert key={i} tone="warn">{w}</Alert>)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {renderMetricTable([
              { metric: 'Echo Pulse Width', theo: usRes.ok ? `${usRes.theoEchoUs.toFixed(1)} µs` : 'Timeout', meas: usRes.ok ? `${usRes.echoUs} µs` : '0 µs', ok: usRes.ok, note: '1 µs pulseIn() resolution' },
              { metric: 'Distance (Temp-Comp)', theo: `${usDist.toFixed(2)} cm`, meas: usRes.ok ? `${usRes.distCm.toFixed(2)} cm` : 'Out of range', ok: usRes.ok && !usRes.outOfRange, warn: usRes.outOfRange, note: `c = ${usRes.speedMs.toFixed(1)} m/s` },
              { metric: 'Distance (Fixed 20 °C)', theo: `${usDist.toFixed(2)} cm`, meas: usRes.ok ? `${usRes.distStd20Cm.toFixed(2)} cm` : '—', ok: usRes.ok, warn: usRes.ok && Math.abs(usRes.distStd20Cm - usDist) > 0.5, note: 'Error without temp comp' }
            ])}
            <pre className="mq-serial-box">
              {usRes.ok
                ? `ECHO=${usRes.echoUs} us -> Distance: ${usRes.distCm.toFixed(1)} cm -> Blynk V3${usWifi ? '' : ' [OFFLINE]'}`
                : 'HC-SR04 timeout / out of range!'}
            </pre>
          </div>
        </div>
      );
    }

    if (mode === 'blynk_soil') {
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Raw ADC (A0)</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{soilRaw} ({soilRes.voltageV.toFixed(2)} V)</span>
              </div>
              <input type="range" min={0} max={1023} step={1} value={soilRaw} onChange={(e) => setSoilRaw(Number(e.target.value))} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Dry Calibration (dryValue)</span>
                <span className="mono">{soilDry}</span>
              </div>
              <input type="range" min={700} max={1023} step={1} value={soilDry} onChange={(e) => setSoilDry(Number(e.target.value))} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Wet Calibration (wetValue)</span>
                <span className="mono">{soilWet}</span>
              </div>
              <input type="range" min={150} max={600} step={1} value={soilWet} onChange={(e) => setSoilWet(Number(e.target.value))} />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
              <input type="checkbox" checked={soilWifi} onChange={(e) => setSoilWifi(e.target.checked)} />
              Wi-Fi Online
            </label>
            {soilRes.warnings.map((w: string, i: number) => <Alert key={i} tone="warn">{w}</Alert>)}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                <span>Blynk V4 Soil Moisture</span>
                <strong className="mono" style={{ color: 'var(--accent-secondary)' }}>{soilRes.ok ? `${soilRes.percent}%` : 'ERR'}</strong>
              </div>
              <div className="mq-progress-track" style={{ height: 12 }}>
                <div className="mq-progress-fill" style={{ width: `${soilRes.ok ? soilRes.percent : 0}%` }} />
              </div>
            </div>
            {renderMetricTable([
              { metric: 'Unclamped Map %', theo: soilRes.ok ? `${soilRes.unclampedPct.toFixed(1)}%` : 'NaN', meas: soilRes.ok ? `${soilRes.percent}%` : 'Err', ok: soilRes.ok, warn: soilRes.warnings.length > 0, note: 'Clamped to 0–100%' },
              { metric: 'A0 Voltage', theo: `${soilRes.voltageV.toFixed(2)} V`, meas: `${soilRes.voltageV.toFixed(2)} V`, ok: true, note: '10-bit ADC (0–3.3 V)' }
            ])}
            <pre className="mq-serial-box">
              {`Raw ADC: ${soilRaw} -> Moisture: ${soilRes.ok ? `${soilRes.percent}%` : 'ERR'}${soilWifi ? ' -> Blynk V4' : ' [OFFLINE]'}`}
            </pre>
          </div>
        </div>
      );
    }

    if (mode === 'blynk_servo') {
      const rot = servoAngle - 90;
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Target Angle (Blynk V5)</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{servoAngle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={180}
                step={5}
                value={servoAngle}
                disabled={!servoWifi}
                onChange={(e) => setServoAngle(Number(e.target.value))}
              />
            </label>
            <div className="mq-btn-group">
              {[0, 45, 90, 135, 180].map((a) => (
                <Button key={a} size="sm" variant={servoAngle === a ? 'primary' : 'default'} disabled={!servoWifi} onClick={() => setServoAngle(a)}>
                  {a}°
                </Button>
              ))}
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
              <input type="checkbox" checked={servoWifi} onChange={(e) => setServoWifi(e.target.checked)} />
              Wi-Fi Online {!servoWifi && <span style={{ color: 'var(--warn-text)' }}>(Controls paused offline)</span>}
            </label>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <svg viewBox="0 0 180 105" width="180" style={{ display: 'block', margin: '0 auto' }}>
              <path d="M25 85 A65 65 0 0 1 155 85" fill="none" stroke="var(--border-strong)" strokeWidth="4" strokeDasharray="4 3" />
              <text x="18" y="95" fontSize="9" fontFamily="monospace" fill="var(--text-secondary)">0°</text>
              <text x="84" y="15" fontSize="9" fontFamily="monospace" fill="var(--text-secondary)">90°</text>
              <text x="150" y="95" fontSize="9" fontFamily="monospace" fill="var(--text-secondary)">180°</text>
              <g transform={`translate(90,85) rotate(${rot})`}>
                <rect x="-6" y="-56" width="12" height="58" rx="5" fill="var(--accent-primary)" stroke="var(--text-primary)" strokeWidth="1.5" />
                <circle cx="0" cy="0" r="10" fill="var(--bg-card)" stroke="var(--text-primary)" strokeWidth="1.5" />
              </g>
            </svg>
            {renderMetricTable([
              { metric: 'PWM Pulse Width', theo: `${servoRes.pulseUs.toFixed(0)} µs`, meas: `${servoRes.pulseUs.toFixed(0)} µs`, ok: true, note: '500–2400 µs (SG90)' },
              { metric: 'Duty Cycle @ 50 Hz', theo: `${servoRes.dutyPct.toFixed(2)}%`, meas: `${servoRes.dutyPct.toFixed(2)}%`, ok: true, note: '20 ms period' }
            ])}
          </div>
        </div>
      );
    }

    if (mode === 'blynk_fan_hyst') {
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Ambient Temp (DHT11)</span>
                <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{fanTemp} °C</span>
              </div>
              <input type="range" min={20} max={45} step={1} value={fanTemp} onChange={(e) => setFanTemp(Number(e.target.value))} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Threshold T_high (T_low = {fanTh - fanHyst} °C)</span>
                <span className="mono">{fanTh} °C</span>
              </div>
              <input type="range" min={25} max={40} step={1} value={fanTh} onChange={(e) => setFanTh(Number(e.target.value))} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.84rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Hysteresis Margin H</span>
                <span className="mono">{fanHyst} °C</span>
              </div>
              <input type="range" min={0} max={5} step={1} value={fanHyst} onChange={(e) => setFanHyst(Number(e.target.value))} />
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
              <input type="checkbox" checked={fanWifi} onChange={(e) => setFanWifi(e.target.checked)} />
              Wi-Fi Telemetry Online
            </label>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center', flexWrap: 'wrap' }}>
              <Badge tone={fanRes.fanOn ? 'pass' : 'warn'}>
                {fanRes.fanOn ? 'FAN RUNNING (ON)' : 'FAN STOPPED (OFF)'}
              </Badge>
              <span className="mono" style={{ fontSize: '0.82rem' }}>
                V1: {fanTemp} °C &bull; V6: {fanRes.fanOn ? '255 (ON)' : '0 (OFF)'} {!fanWifi && '[OFFLINE]'}
              </span>
            </div>
            <Alert tone="info">{fanRes.reason}</Alert>
            {renderMetricTable([
              { metric: 'Controller Region', theo: fanRes.state, meas: fanRes.fanOn ? 'Fan ON' : 'Fan OFF', ok: true, note: `Band: ${fanRes.tLow}–${fanRes.tHigh} °C` }
            ])}
          </div>
        </div>
      );
    }

    if (mode === 'web_server') {
      const srv = webSrvRef.current;
      const sendReq = (path: string) => {
        setWsLastRes(srv.handleRequest('GET', path));
      };
      return (
        <div className="mq-grid-2">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div className="mono" style={{ fontSize: '0.84rem' }}>
              Simulated LAN Endpoint: <strong>http://{srv.ip}</strong>
            </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
              <input
                type="checkbox"
                checked={wsWifi}
                onChange={(e) => {
                  srv.setWifi(e.target.checked);
                  setWsWifi(e.target.checked);
                }}
              />
              ESP8266 Connected to Local Wi-Fi
            </label>
            <div className="mq-btn-group">
              <Button size="sm" onClick={() => sendReq('/')}>GET /</Button>
              <Button size="sm" variant="primary" onClick={() => sendReq('/led/on')}>GET /led/on</Button>
              <Button size="sm" onClick={() => sendReq('/led/off')}>GET /led/off</Button>
              <Button size="sm" onClick={() => sendReq('/status')}>GET /status</Button>
              <Button size="sm" onClick={() => sendReq('/unknown')}>GET /unknown (404)</Button>
            </div>
            <div className="mq-card" style={{ background: 'var(--bg-input)', padding: '0.75rem' }}>
              <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                HTTP {wsLastRes.status} ({wsLastRes.contentType})
              </div>
              <div style={{ fontSize: '0.84rem', wordBreak: 'break-word' }}>{wsLastRes.body}</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {renderMetricTable([
              { metric: 'HTTP Status', theo: '200 / 404', meas: String(wsLastRes.status), ok: wsLastRes.status === 200, warn: wsLastRes.status === 404, note: wsLastRes.ok ? 'Route matched' : 'Not found / offline' },
              { metric: 'LED (GPIO5)', theo: wsLastRes.ledOn ? 'ON (3.3V)' : 'OFF (0V)', meas: wsLastRes.ledOn ? 'ON' : 'OFF', ok: true, note: 'Updated by HTTP handler' }
            ])}
            <pre className="mq-serial-box">{srv.getLogs().slice(-6).join('\n')}</pre>
          </div>
        </div>
      );
    }

    // Mode 13: blynk_prototype
    return (
      <div className="mq-grid-2">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>1. DHT11 Temp</span>
              <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{protoTemp} °C</span>
            </div>
            <input type="range" min={15} max={45} step={1} value={protoTemp} onChange={(e) => setProtoTemp(Number(e.target.value))} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>1b. DHT11 Humidity</span>
              <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{protoHum} %RH</span>
            </div>
            <input type="range" min={20} max={80} step={1} value={protoHum} onChange={(e) => setProtoHum(Number(e.target.value))} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>2. Tank Air-Gap (HC-SR04)</span>
              <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{protoGapCm} cm (Tank = {protoEval.tankPct}%)</span>
            </div>
            <input type="range" min={2} max={30} step={1} value={protoGapCm} onChange={(e) => setProtoGapCm(Number(e.target.value))} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', fontSize: '0.84rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>3. Soil Raw ADC</span>
              <span className="mono" style={{ color: 'var(--accent-secondary)' }}>{protoSoilRaw} ({protoEval.sR.percent}%)</span>
            </div>
            <input type="range" min={350} max={1023} step={5} value={protoSoilRaw} onChange={(e) => setProtoSoilRaw(Number(e.target.value))} />
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem' }}>
            <input type="checkbox" checked={protoWifi} onChange={(e) => setProtoWifi(e.target.checked)} />
            Wi-Fi / Blynk Online {!protoWifi && '(Offline)'}
          </label>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <Alert tone={protoEval.tankPct < 15 ? 'err' : 'info'}>{protoEval.reason}</Alert>
          {renderMetricTable([
            { metric: 'V1 / V2 (DHT11)', theo: `${protoTemp}°C / ${protoHum}%`, meas: `${protoEval.dR.tempC}°C / ${protoEval.dR.humPct}%`, ok: true, note: 'D2 (GPIO4)' },
            { metric: 'V3 Tank Level', theo: `${protoEval.tankPct}%`, meas: `${protoEval.tankPct}%`, ok: protoEval.tankPct >= 15, warn: protoEval.tankPct < 15, note: '30 cm tank via HC-SR04' },
            { metric: 'V4 Soil Moisture', theo: `${protoEval.sR.percent}%`, meas: `${protoEval.sR.percent}%`, ok: true, note: 'A0 calibrated' },
            { metric: 'V6 Pump Relay', theo: protoEval.pumpOn ? 'ON' : 'OFF', meas: protoEval.pumpOn ? 'ON (D1=LOW)' : 'OFF (D1=HIGH)', ok: true, note: 'Auto + dry-run guard' }
          ])}
        </div>
      </div>
    );
  };

  return (
    <WorkstationShell
      title={`Exp ${exp.id}: ${exp.shortTitle}`}
      subtitle="Local Browser Simulation — ESP8266 NodeMCU, Sensors, HTTP & Virtual Pin Models"
      statusBadge={<Badge tone="warn">Local Simulation Only (No External Cloud/Hardware)</Badge>}
      centerPanel={renderContent()}
    />
  );
};
