/* assets/iot-engine.js
   IoT & Sensors Lab simulation engine (NodeMCU ESP8266, DHT11, HC-SR04,
   Soil Moisture ADC, SG90 Servo, Opto-isolated Relay, Fan Hysteresis,
   ESP8266WebServer, Blynk IoT Virtual Pins, and interactive SVGs).
   Zero external dependencies; works offline in browser and Node.js. */
(function (root, factory) {
  var mod = factory();
  root.IoTEngine = mod;
  if (typeof module === 'object' && module.exports) {
    module.exports = mod;
  }
}(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this), function () {
  'use strict';

  // Verified NodeMCU 1.0 (ESP-12E Module) pin map (3.3 V logic, NOT 5 V tolerant)
  var NODEMCU_PINS = [
    { label: 'A0',  gpio: 'ADC0',  side: 'L', idx: 0,  safe: true,  note: '10-bit ADC (0–1023). Bare chip is 0–1.0 V; NodeMCU onboard 220 kΩ/100 kΩ divider scales 0–3.3 V.' },
    { label: 'RSV', gpio: '—',     side: 'L', idx: 1,  safe: false, note: 'Reserved pin — do not connect.' },
    { label: 'RSV', gpio: '—',     side: 'L', idx: 2,  safe: false, note: 'Reserved pin — do not connect.' },
    { label: 'SD3', gpio: 'GPIO10',side: 'L', idx: 3,  safe: false, note: 'Connected to internal SPI Flash (GPIO6–11). Do not use for sensors.' },
    { label: 'SD2', gpio: 'GPIO9', side: 'L', idx: 4,  safe: false, note: 'Connected to internal SPI Flash (GPIO6–11). Do not use for sensors.' },
    { label: 'SD1', gpio: 'GPIO8', side: 'L', idx: 5,  safe: false, note: 'Internal SPI Flash MOSI. Never use.' },
    { label: 'CMD', gpio: 'GPIO11',side: 'L', idx: 6,  safe: false, note: 'Internal SPI Flash CS. Never use.' },
    { label: 'SD0', gpio: 'GPIO7', side: 'L', idx: 7,  safe: false, note: 'Internal SPI Flash MISO. Never use.' },
    { label: 'CLK', gpio: 'GPIO6', side: 'L', idx: 8,  safe: false, note: 'Internal SPI Flash SCLK. Never use.' },
    { label: 'GND', gpio: 'GND',   side: 'L', idx: 9,  safe: true,  note: 'Ground reference (0 V). Always common-ground with 5 V supplies.' },
    { label: '3V3', gpio: '3.3V',  side: 'L', idx: 10, safe: true,  note: 'Regulated 3.3 V output (~500 mA max). Do NOT power servos or relay coils from 3V3.' },
    { label: 'EN',  gpio: 'CH_PD', side: 'L', idx: 11, safe: false, note: 'Chip enable (active HIGH, pulled up onboard).' },
    { label: 'RST', gpio: 'RESET', side: 'L', idx: 12, safe: false, note: 'Hardware reset (active LOW).' },
    { label: 'GND', gpio: 'GND',   side: 'L', idx: 13, safe: true,  note: 'Ground reference (0 V).' },
    { label: 'VIN', gpio: '5V',    side: 'L', idx: 14, safe: true,  note: '5 V power input (or ~4.7 V out from USB). Feeds onboard 3.3 V regulator.' },

    { label: 'D0',  gpio: 'GPIO16',side: 'R', idx: 0,  safe: true,  note: 'HIGH at boot; no PWM/I2C/interrupt. Often wired to onboard LED2 (active-LOW) & deep-sleep wake.' },
    { label: 'D1',  gpio: 'GPIO5', side: 'R', idx: 1,  safe: true,  note: 'Safe general-purpose I/O (PWM ok). Default Arduino I2C SCL.' },
    { label: 'D2',  gpio: 'GPIO4', side: 'R', idx: 2,  safe: true,  note: 'Safe general-purpose I/O (PWM ok). Default Arduino I2C SDA.' },
    { label: 'D3',  gpio: 'GPIO0', side: 'R', idx: 3,  safe: false, note: 'Boot-strap pin (FLASH button): LOW at boot enters flash mode. Avoid relays/sensors that pull LOW.' },
    { label: 'D4',  gpio: 'GPIO2', side: 'R', idx: 4,  safe: false, note: 'Boot-strap pin: must be HIGH at boot. Wired to onboard ESP-12E blue LED (active-LOW).' },
    { label: '3V3', gpio: '3.3V',  side: 'R', idx: 5,  safe: true,  note: 'Regulated 3.3 V output.' },
    { label: 'GND', gpio: 'GND',   side: 'R', idx: 6,  safe: true,  note: 'Ground reference (0 V).' },
    { label: 'D5',  gpio: 'GPIO14',side: 'R', idx: 7,  safe: true,  note: 'Safe general-purpose I/O (PWM ok). Hardware SPI SCLK.' },
    { label: 'D6',  gpio: 'GPIO12',side: 'R', idx: 8,  safe: true,  note: 'Safe general-purpose I/O (PWM ok). Hardware SPI MISO.' },
    { label: 'D7',  gpio: 'GPIO13',side: 'R', idx: 9,  safe: true,  note: 'Safe general-purpose I/O (PWM ok). Hardware SPI MOSI.' },
    { label: 'D8',  gpio: 'GPIO15',side: 'R', idx: 10, safe: false, note: 'Boot-strap pin: pulled LOW onboard; boot fails if pulled HIGH externally. SPI CS.' },
    { label: 'RX',  gpio: 'GPIO3', side: 'R', idx: 11, safe: false, note: 'UART0 Receive (USB Serial Monitor / flashing).' },
    { label: 'TX',  gpio: 'GPIO1', side: 'R', idx: 12, safe: false, note: 'UART0 Transmit (USB Serial Monitor / boot log).' },
    { label: 'GND', gpio: 'GND',   side: 'R', idx: 13, safe: true,  note: 'Ground reference (0 V).' },
    { label: '3V3', gpio: '3.3V',  side: 'R', idx: 14, safe: true,  note: 'Regulated 3.3 V output.' }
  ];

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  // 1. DHT11 Sensor Model: whole-number resolution, 0..50 C (+/-2 C), 20..80 %RH (+/-5 %), min 1 s interval
  function dht11Read(envTempC, envHumPct, opts) {
    opts = opts || {};
    var nowMs = typeof opts.nowMs === 'number' ? opts.nowMs : 2000;
    var lastReadMs = typeof opts.lastReadMs === 'number' ? opts.lastReadMs : 0;
    var fault = !!opts.fault;
    var warnings = [];

    if (fault) {
      return {
        ok: false,
        tempC: NaN,
        humPct: NaN,
        throttled: false,
        warnings: ['DHT11 read failed (isnan): check 3.3 V/VCC, GND, data pin pull-up resistor, and wiring.']
      };
    }

    if (nowMs - lastReadMs < 1000) {
      return {
        ok: false,
        tempC: NaN,
        humPct: NaN,
        throttled: true,
        warnings: ['DHT11 sampling too fast (< 1000 ms interval). Wait at least 1–2 s between reads.']
      };
    }

    var qTemp = Math.round(envTempC);
    var qHum = Math.round(envHumPct);

    if (qTemp < 0 || qTemp > 50) {
      warnings.push('Temperature ' + qTemp + ' °C is outside rated DHT11 range (0–50 °C, ±2 °C). Clamped to sensor limits.');
      qTemp = clamp(qTemp, 0, 50);
    }
    if (qHum < 20 || qHum > 80) {
      warnings.push('Humidity ' + qHum + ' %RH is outside rated DHT11 range (20–80 %RH, ±5 %RH). Clamped to sensor limits.');
      qHum = clamp(qHum, 20, 80);
    }

    return {
      ok: true,
      tempC: qTemp,
      humPct: qHum,
      throttled: false,
      resolution: 1,
      warnings: warnings
    };
  }

  // 2. HC-SR04 Ultrasonic Sensor Model
  // Speed of sound: c = 331.3 + 0.606 * T(C) m/s
  function speedOfSound(tempC) {
    var t = typeof tempC === 'number' && !isNaN(tempC) ? tempC : 20;
    return 331.3 + 0.606 * t;
  }

  function hcsr04Measure(targetDistCm, ambientTempC, opts) {
    opts = opts || {};
    var t = typeof ambientTempC === 'number' && !isNaN(ambientTempC) ? ambientTempC : 20;
    var timeoutUs = typeof opts.timeoutUs === 'number' ? opts.timeoutUs : 30000; // ~514 cm at 20 C
    var fault = !!opts.fault;
    var c = speedOfSound(t); // m/s
    var cCmPerUs = c / 10000; // cm/us
    var warnings = [];

    if (fault) {
      return {
        ok: false,
        timeout: true,
        outOfRange: true,
        speedMs: c,
        echoUs: 0,
        distCm: NaN,
        distStd20Cm: NaN,
        warnings: ['HC-SR04 echo timeout (pulseIn returned 0): check TRIG/ECHO wiring, 5 V VCC, and ECHO voltage divider.']
      };
    }

    if (targetDistCm < 2) {
      warnings.push('Target closer than 2 cm blind zone; HC-SR04 readings below 2 cm are unreliable.');
    }
    var echoUs = (2 * targetDistCm) / cCmPerUs;
    if (targetDistCm > 400 || echoUs > timeoutUs) {
      return {
        ok: false,
        timeout: true,
        outOfRange: true,
        speedMs: c,
        echoUs: 0,
        distCm: NaN,
        distStd20Cm: NaN,
        warnings: ['Target out of HC-SR04 range (> 400 cm) or exceeded pulseIn timeout (' + timeoutUs + ' µs).']
      };
    }

    // Quantize echo time to 1 us (microsecond timer resolution on ESP8266 pulseIn)
    var measEchoUs = Math.round(echoUs);
    var measDistCm = (measEchoUs * cCmPerUs) / 2;
    var distStd20Cm = (measEchoUs * 0.034342) / 2; // 343.42 m/s at 20 C

    return {
      ok: true,
      timeout: false,
      outOfRange: targetDistCm < 2,
      speedMs: c,
      echoUs: measEchoUs,
      theoEchoUs: echoUs,
      distCm: measDistCm,
      distStd20Cm: distStd20Cm,
      warnings: warnings
    };
  }

  // 3. Soil Moisture Sensor Model (10-bit ADC 0..1023, inverted typical module: dry > wet)
  function soilMoisturePercent(rawAdc, dryVal, wetVal) {
    var raw = clamp(Math.round(rawAdc), 0, 1023);
    var dry = typeof dryVal === 'number' ? dryVal : 1023;
    var wet = typeof wetVal === 'number' ? wetVal : 350;
    var warnings = [];

    if (dry === wet) {
      return {
        ok: false,
        raw: raw,
        voltageV: (raw / 1023) * 3.3,
        unclampedPct: NaN,
        percent: NaN,
        warnings: ['Calibration error: dryValue and wetValue cannot be equal (division by zero).']
      };
    }

    var unclamped = ((raw - dry) * 100) / (wet - dry);
    var clamped = clamp(Math.round(unclamped), 0, 100);
    if (unclamped < 0 || unclamped > 100) {
      warnings.push('Raw ADC ' + raw + ' is outside calibrated [' + wet + '..' + dry + '] range; percentage clamped to ' + clamped + '%.');
    }

    return {
      ok: true,
      raw: raw,
      voltageV: (raw / 1023) * 3.3,
      unclampedPct: unclamped,
      percent: clamped,
      warnings: warnings
    };
  }

  // 4. SG90 Servo Motor PWM Model (50 Hz, 500..2400 us for 0..180 deg)
  function servoAngleToPulseUs(angleDeg, minUs, maxUs) {
    var lo = typeof minUs === 'number' ? minUs : 500;
    var hi = typeof maxUs === 'number' ? maxUs : 2400;
    var warnings = [];
    if (isNaN(angleDeg)) {
      return { ok: false, angleDeg: NaN, pulseUs: NaN, dutyPct: NaN, freqHz: 50, warnings: ['Invalid angle.'] };
    }
    var clamped = clamp(angleDeg, 0, 180);
    if (angleDeg < 0 || angleDeg > 180) {
      warnings.push('Requested angle ' + angleDeg + '° clamped to SG90 mechanical range (0°–180°).');
    }
    var pulseUs = lo + (clamped / 180) * (hi - lo);
    var periodUs = 20000;
    return {
      ok: true,
      angleDeg: clamped,
      pulseUs: pulseUs,
      dutyPct: (pulseUs / periodUs) * 100,
      freqHz: 50,
      warnings: warnings
    };
  }

  // 5. Relay Polarity Model (active-HIGH vs active-LOW optocoupler relay module)
  function relayOutput(commandOn, activeLow) {
    var on = !!commandOn;
    var inv = !!activeLow;
    return {
      loadOn: on,
      activeLow: inv,
      gpioLevel: inv ? (on ? 0 : 1) : (on ? 1 : 0),
      gpioLabel: inv ? (on ? 'LOW (0 V)' : 'HIGH (3.3 V)') : (on ? 'HIGH (3.3 V)' : 'LOW (0 V)')
    };
  }

  // 6. Fan Hysteresis Controller (Exp 11)
  function fanHysteresisStep(tempC, prevFanOn, thresholdHigh, hysteresisDeg) {
    var th = typeof thresholdHigh === 'number' ? thresholdHigh : 32;
    var hyst = typeof hysteresisDeg === 'number' && hysteresisDeg >= 0 ? hysteresisDeg : 2;
    var tLow = th - hyst;

    if (isNaN(tempC)) {
      return {
        fanOn: !!prevFanOn,
        state: 'FAULT_HOLD',
        tHigh: th,
        tLow: tLow,
        reason: 'Sensor read failed (NaN) — holding previous fan state safely.'
      };
    }

    var fanOn = !!prevFanOn;
    var state = 'DEADBAND_HOLD';
    var reason = 'Inside hysteresis band (' + tLow.toFixed(1) + '–' + th.toFixed(1) + ' °C): holding ' + (fanOn ? 'ON' : 'OFF') + ' to prevent relay chatter.';

    if (tempC >= th) {
      fanOn = true;
      state = 'ABOVE_HIGH';
      reason = 'Temp ' + tempC + ' °C >= ' + th + ' °C threshold: Fan ON.';
    } else if (tempC <= tLow) {
      fanOn = false;
      state = 'BELOW_LOW';
      reason = 'Temp ' + tempC + ' °C <= ' + tLow + ' °C release point: Fan OFF.';
    }

    return {
      fanOn: fanOn,
      state: state,
      tHigh: th,
      tLow: tLow,
      reason: reason
    };
  }

  // 7. ESP8266WebServer Simulator (Exp 12)
  function createWebServer(opts) {
    opts = opts || {};
    var ip = opts.ip || '192.168.1.42';
    var ledOn = !!opts.initialLed;
    var wifiUp = opts.wifiUp !== false;
    var activeLow = !!opts.activeLow;
    var logs = [];

    function handleRequest(method, path) {
      var m = (method || 'GET').toUpperCase();
      var p = path || '/';
      if (!wifiUp) {
        var failLog = '[ERR] Cannot reach http://' + ip + p + ' — ESP8266 Wi-Fi is offline.';
        logs.push(failLog);
        return { status: 0, ok: false, contentType: 'text/plain', body: 'ERR_CONNECTION_TIMED_OUT (ESP8266 offline)', ledOn: ledOn, gpioLevel: relayOutput(ledOn, activeLow).gpioLevel, logLine: failLog };
      }

      var status = 200;
      var contentType = 'text/html';
      var body = '';

      if (p === '/' || p === '/index.html') {
        body = '<h1>ESP8266 LED Control</h1><p>LED is <b>' + (ledOn ? 'ON' : 'OFF') + '</b></p><a href="/led/on">ON</a> | <a href="/led/off">OFF</a>';
      } else if (p === '/led/on') {
        ledOn = true;
        body = '<h1>ESP8266 LED Control</h1><p>LED turned <b>ON</b> (GPIO5 = ' + relayOutput(ledOn, activeLow).gpioLabel + ')</p>';
      } else if (p === '/led/off') {
        ledOn = false;
        body = '<h1>ESP8266 LED Control</h1><p>LED turned <b>OFF</b> (GPIO5 = ' + relayOutput(ledOn, activeLow).gpioLabel + ')</p>';
      } else if (p === '/status') {
        contentType = 'application/json';
        body = JSON.stringify({ ip: ip, led: ledOn ? 'ON' : 'OFF', gpio5: relayOutput(ledOn, activeLow).gpioLevel });
      } else {
        status = 404;
        contentType = 'text/plain';
        body = '404 Not Found: ' + p;
      }

      var line = m + ' ' + p + ' HTTP/1.1 -> ' + status + ' (LED=' + (ledOn ? 'ON' : 'OFF') + ')';
      logs.push(line);
      return {
        status: status,
        ok: status === 200,
        contentType: contentType,
        body: body,
        ledOn: ledOn,
        gpioLevel: relayOutput(ledOn, activeLow).gpioLevel,
        logLine: line
      };
    }

    return {
      ip: ip,
      setWifi: function (up) { wifiUp = !!up; },
      isWifiUp: function () { return wifiUp; },
      getLed: function () { return ledOn; },
      getLogs: function () { return logs.slice(); },
      handleRequest: handleRequest
    };
  }

  // 8. Blynk IoT Virtual Pin Bus Simulator (Simulation only — does not connect to real Blynk cloud)
  function createBlynkBus(opts) {
    opts = opts || {};
    var wifiUp = opts.wifiUp !== false;
    var authValid = opts.authValid !== false;
    var vpins = {};
    var writeHandlers = {};
    var serialLog = [];

    function isOnline() { return wifiUp && authValid; }

    function onWrite(vpin, fn) {
      writeHandlers[vpin] = fn;
    }

    // Device -> App (Blynk.virtualWrite)
    function virtualWrite(vpin, value) {
      if (!isOnline()) {
        serialLog.push('[Blynk] Offline — dropped virtualWrite(' + vpin + ', ' + value + ')');
        return { delivered: false, reason: 'Device offline (Wi-Fi or Auth Token)' };
      }
      vpins[vpin] = value;
      return { delivered: true, vpin: vpin, value: value };
    }

    // App -> Device (BLYNK_WRITE)
    function appSend(vpin, value) {
      if (!isOnline()) {
        serialLog.push('[App] Device OFFLINE — command ' + vpin + '=' + value + ' not delivered.');
        return { delivered: false, reason: 'Device offline' };
      }
      vpins[vpin] = value;
      if (typeof writeHandlers[vpin] === 'function') {
        writeHandlers[vpin](value);
      }
      return { delivered: true, vpin: vpin, value: value };
    }

    return {
      setWifi: function (up) { wifiUp = !!up; },
      setAuthValid: function (v) { authValid = !!v; },
      isOnline: isOnline,
      onWrite: onWrite,
      virtualWrite: virtualWrite,
      appSend: appSend,
      getPin: function (vpin) { return vpins[vpin]; },
      getAllPins: function () { return Object.assign({}, vpins); },
      getLog: function () { return serialLog.slice(); }
    };
  }

  // 9. Interactive SVGs for IoT components
  function svgNodeMCU(highlightLabels) {
    var hi = {};
    (highlightLabels || []).forEach(function (l) { hi[l] = true; });
    var leftPins = NODEMCU_PINS.filter(function (p) { return p.side === 'L'; });
    var rightPins = NODEMCU_PINS.filter(function (p) { return p.side === 'R'; });

    var rows = '';
    for (var i = 0; i < 15; i++) {
      var y = 52 + i * 16;
      var lp = leftPins[i];
      var rp = rightPins[i];
      var lHi = hi[lp.label] || hi[lp.gpio];
      var rHi = hi[rp.label] || hi[rp.gpio];
      var lFill = lHi ? '#4dff88' : (lp.safe ? '#d7eee2' : '#ffe3c4');
      var rFill = rHi ? '#4dff88' : (rp.safe ? '#d7eee2' : '#ffe3c4');

      rows += '<g class="mcu-pin" data-pin-idx="' + NODEMCU_PINS.indexOf(lp) + '" style="cursor:pointer">' +
        '<rect x="6" y="' + (y - 6) + '" width="56" height="13" rx="2" fill="' + lFill + '" stroke="#172a1e" stroke-width="0.9"/>' +
        '<text x="34" y="' + (y + 3) + '" text-anchor="middle" font-size="8.5" font-family="monospace" font-weight="700" fill="#132419">' + lp.label + '</text>' +
        '<circle cx="68" cy="' + y + '" r="3.2" fill="#d4a017" stroke="#172a1e" stroke-width="0.8"/>' +
      '</g>';

      rows += '<g class="mcu-pin" data-pin-idx="' + NODEMCU_PINS.indexOf(rp) + '" style="cursor:pointer">' +
        '<circle cx="212" cy="' + y + '" r="3.2" fill="#d4a017" stroke="#172a1e" stroke-width="0.8"/>' +
        '<rect x="218" y="' + (y - 6) + '" width="56" height="13" rx="2" fill="' + rFill + '" stroke="#172a1e" stroke-width="0.9"/>' +
        '<text x="246" y="' + (y + 3) + '" text-anchor="middle" font-size="8.5" font-family="monospace" font-weight="700" fill="#132419">' + rp.label + '</text>' +
      '</g>';
    }

    return '<svg viewBox="0 0 280 305" width="100%" style="max-width:280px;display:block;margin:0 auto;" role="img" aria-label="NodeMCU ESP8266 1.0 ESP-12E pinout diagram">' +
      '<rect x="64" y="14" width="152" height="278" rx="8" fill="#1d3528" stroke="#132419" stroke-width="2"/>' +
      // Wi-Fi meander antenna
      '<path d="M96 24 h88 v14 h-76 v-8 h64 v16 h-52" fill="none" stroke="#d4a017" stroke-width="2"/>' +
      // ESP-12E metal shield
      '<rect x="88" y="54" width="104" height="106" rx="4" fill="#c9d4cc" stroke="#132419" stroke-width="1.3"/>' +
      '<text x="140" y="96" text-anchor="middle" font-size="11" font-family="monospace" font-weight="700" fill="#132419">ESP-12E</text>' +
      '<text x="140" y="112" text-anchor="middle" font-size="8.5" font-family="monospace" fill="#3d5244">Wi-Fi 2.4 GHz</text>' +
      '<text x="140" y="126" text-anchor="middle" font-size="8" font-family="monospace" fill="#3d5244">3.3 V Logic ONLY</text>' +
      // Onboard LED indicator
      '<circle cx="176" cy="70" r="4" fill="#38bdf8" stroke="#132419" stroke-width="0.8"/>' +
      '<text x="176" y="84" text-anchor="middle" font-size="6.5" fill="#132419">LED</text>' +
      // CP2102 USB-UART chip
      '<rect x="118" y="182" width="44" height="34" rx="2" fill="#2a2f2c" stroke="#132419"/>' +
      '<text x="140" y="202" text-anchor="middle" font-size="7.5" font-family="monospace" fill="#eaf2ea">USB-UART</text>' +
      // RST & FLASH buttons
      '<rect x="86" y="244" width="24" height="18" rx="3" fill="#d9e3dc" stroke="#132419"/>' +
      '<text x="98" y="256" text-anchor="middle" font-size="6.5" font-family="monospace" fill="#132419">RST</text>' +
      '<rect x="170" y="244" width="26" height="18" rx="3" fill="#d9e3dc" stroke="#132419"/>' +
      '<text x="183" y="256" text-anchor="middle" font-size="6.5" font-family="monospace" fill="#132419">FLASH</text>' +
      // Micro-USB port
      '<rect x="118" y="274" width="44" height="22" rx="2" fill="#bfc9c2" stroke="#132419" stroke-width="1.3"/>' +
      '<text x="140" y="288" text-anchor="middle" font-size="7.5" font-family="monospace" fill="#132419">USB 5V</text>' +
      rows +
    '</svg>';
  }

  function svgDHT11() {
    return '<svg viewBox="0 0 220 120" width="100%" style="max-width:220px;" role="img" aria-label="DHT11 sensor 3-pin and 4-pin variants">' +
      '<rect x="20" y="12" width="68" height="62" rx="4" fill="#2589bd" stroke="#132419" stroke-width="1.5"/>' +
      '<path d="M30 24 h48 M30 34 h48 M30 44 h48 M30 54 h48 M42 20 v44 M54 20 v44 M66 20 v44" stroke="#174c6b" stroke-width="1"/>' +
      '<line x1="34" y1="74" x2="34" y2="98" stroke="#132419" stroke-width="2"/>' +
      '<line x1="54" y1="74" x2="54" y2="98" stroke="#132419" stroke-width="2"/>' +
      '<line x1="74" y1="74" x2="74" y2="98" stroke="#132419" stroke-width="2"/>' +
      '<text x="34" y="110" text-anchor="middle" font-size="8" font-family="monospace">VCC</text>' +
      '<text x="54" y="110" text-anchor="middle" font-size="8" font-family="monospace">DATA</text>' +
      '<text x="74" y="110" text-anchor="middle" font-size="8" font-family="monospace">GND</text>' +
      '<text x="155" y="26" text-anchor="middle" font-size="9" font-weight="700" fill="#132419">Check Silkscreen!</text>' +
      '<text x="155" y="42" text-anchor="middle" font-size="8" fill="#3d5244">3-pin PCB: +, OUT, −</text>' +
      '<text x="155" y="55" text-anchor="middle" font-size="8" fill="#3d5244">(has built-in pull-up)</text>' +
      '<text x="155" y="72" text-anchor="middle" font-size="8" fill="#3d5244">4-pin bare: 1:VCC 2:DATA</text>' +
      '<text x="155" y="85" text-anchor="middle" font-size="8" fill="#3d5244">3:NC 4:GND (+10k pull-up)</text>' +
    '</svg>';
  }

  function svgHCSR04() {
    return '<svg viewBox="0 0 220 115" width="100%" style="max-width:220px;" role="img" aria-label="HC-SR04 ultrasonic sensor">' +
      '<rect x="24" y="14" width="172" height="62" rx="5" fill="#1f5c8a" stroke="#132419" stroke-width="1.5"/>' +
      '<circle cx="64" cy="45" r="22" fill="#d9e2e8" stroke="#132419" stroke-width="1.5"/>' +
      '<circle cx="64" cy="45" r="14" fill="#9fb0bd" stroke="#132419" stroke-width="1"/>' +
      '<text x="64" y="48" text-anchor="middle" font-size="9" font-weight="700">T</text>' +
      '<circle cx="156" cy="45" r="22" fill="#d9e2e8" stroke="#132419" stroke-width="1.5"/>' +
      '<circle cx="156" cy="45" r="14" fill="#9fb0bd" stroke="#132419" stroke-width="1"/>' +
      '<text x="156" y="48" text-anchor="middle" font-size="9" font-weight="700">R</text>' +
      '<text x="110" y="34" text-anchor="middle" font-size="8" font-family="monospace" fill="#eaf2ea">HC-SR04</text>' +
      '<text x="110" y="47" text-anchor="middle" font-size="7" font-family="monospace" fill="#ffd98a">ECHO=5V!</text>' +
      '<text x="110" y="59" text-anchor="middle" font-size="6.8" font-family="monospace" fill="#eaf2ea">Use 1k/2k div</text>' +
      '<line x1="76" y1="76" x2="76" y2="96" stroke="#c92a2a" stroke-width="2"/>' +
      '<line x1="98" y1="76" x2="98" y2="96" stroke="#d97706" stroke-width="2"/>' +
      '<line x1="122" y1="76" x2="122" y2="96" stroke="#0f6b47" stroke-width="2"/>' +
      '<line x1="144" y1="76" x2="144" y2="96" stroke="#132419" stroke-width="2"/>' +
      '<text x="76" y="108" text-anchor="middle" font-size="8" font-family="monospace">VCC</text>' +
      '<text x="98" y="108" text-anchor="middle" font-size="8" font-family="monospace">TRIG</text>' +
      '<text x="122" y="108" text-anchor="middle" font-size="8" font-family="monospace">ECHO</text>' +
      '<text x="144" y="108" text-anchor="middle" font-size="8" font-family="monospace">GND</text>' +
    '</svg>';
  }

  function svgSoilSensor() {
    return '<svg viewBox="0 0 220 115" width="100%" style="max-width:220px;" role="img" aria-label="Soil moisture probe and LM393 module">' +
      '<path d="M22 18 h44 v26 l-10 56 h-8 l-4 -48 h-4 l-4 48 h-8 l-6 -56 z" fill="#b07d4f" stroke="#132419" stroke-width="1.3"/>' +
      '<rect x="92" y="18" width="104" height="58" rx="4" fill="#1e4e79" stroke="#132419" stroke-width="1.4"/>' +
      '<rect x="126" y="30" width="24" height="24" rx="2" fill="#38bdf8" stroke="#132419"/>' +
      '<circle cx="138" cy="42" r="6" fill="#d9e3dc" stroke="#132419"/>' +
      '<text x="144" y="68" text-anchor="middle" font-size="7.5" font-family="monospace" fill="#eaf2ea">LM393 Module</text>' +
      '<line x1="66" y1="30" x2="92" y2="30" stroke="#132419" stroke-width="1.5"/>' +
      '<line x1="66" y1="42" x2="92" y2="42" stroke="#132419" stroke-width="1.5"/>' +
      '<text x="110" y="96" font-size="8" font-family="monospace" fill="#132419">VCC  GND  DO  AO(→A0)</text>' +
      '<text x="110" y="109" font-size="7.5" fill="#3d5244">Dry ≈ 1023, Wet ≈ 350 (calibrate)</text>' +
    '</svg>';
  }

  function svgRelayModule() {
    return '<svg viewBox="0 0 220 115" width="100%" style="max-width:220px;" role="img" aria-label="5V opto-isolated single-channel relay module">' +
      '<rect x="14" y="16" width="192" height="72" rx="5" fill="#1c5c3f" stroke="#132419" stroke-width="1.5"/>' +
      '<rect x="78" y="24" width="66" height="54" rx="3" fill="#2563eb" stroke="#132419" stroke-width="1.3"/>' +
      '<text x="111" y="48" text-anchor="middle" font-size="8" font-family="monospace" fill="#fff">SRD-05VDC</text>' +
      '<text x="111" y="61" text-anchor="middle" font-size="7.5" font-family="monospace" fill="#dbeafe">10A 250VAC</text>' +
      '<rect x="46" y="40" width="20" height="22" fill="#222" stroke="#132419"/>' +
      '<text x="56" y="74" text-anchor="middle" font-size="6.8" fill="#eaf2ea">OPTO</text>' +
      '<rect x="156" y="24" width="40" height="54" rx="2" fill="#16a34a" stroke="#132419"/>' +
      '<text x="176" y="39" text-anchor="middle" font-size="7.5" font-family="monospace" fill="#fff">NO</text>' +
      '<text x="176" y="54" text-anchor="middle" font-size="7.5" font-family="monospace" fill="#fff">COM</text>' +
      '<text x="176" y="69" text-anchor="middle" font-size="7.5" font-family="monospace" fill="#fff">NC</text>' +
      '<text x="30" y="42" font-size="7.5" font-family="monospace" fill="#fff">VCC</text>' +
      '<text x="30" y="54" font-size="7.5" font-family="monospace" fill="#fff">GND</text>' +
      '<text x="30" y="66" font-size="7.5" font-family="monospace" fill="#fff">IN</text>' +
      '<text x="110" y="106" text-anchor="middle" font-size="7.8" fill="#7a1216" font-weight="700">Check active-LOW vs active-HIGH • Mains on COM/NO only</text>' +
    '</svg>';
  }

  function svgSG90Servo() {
    return '<svg viewBox="0 0 220 115" width="100%" style="max-width:220px;" role="img" aria-label="SG90 micro servo motor wire colours">' +
      '<rect x="42" y="22" width="76" height="58" rx="4" fill="#2b7bbb" stroke="#132419" stroke-width="1.5"/>' +
      '<circle cx="96" cy="50" r="14" fill="#eef4f8" stroke="#132419" stroke-width="1.3"/>' +
      '<rect x="92" y="20" width="8" height="32" rx="3" fill="#fff" stroke="#132419"/>' +
      '<line x1="118" y1="36" x2="156" y2="36" stroke="#f97316" stroke-width="3"/>' +
      '<line x1="118" y1="50" x2="156" y2="50" stroke="#dc2626" stroke-width="3"/>' +
      '<line x1="118" y1="64" x2="156" y2="64" stroke="#78350f" stroke-width="3"/>' +
      '<text x="162" y="39" font-size="8" font-family="monospace">Orange: PWM</text>' +
      '<text x="162" y="53" font-size="8" font-family="monospace">Red: +5V</text>' +
      '<text x="162" y="67" font-size="8" font-family="monospace">Brown: GND</text>' +
      '<text x="110" y="102" text-anchor="middle" font-size="8" fill="#3d5244">50 Hz PWM • 500–2400 µs (0°–180°) • Power from 5 V</text>' +
    '</svg>';
  }

  function svgFanLoad() {
    return '<svg viewBox="0 0 220 105" width="100%" style="max-width:220px;" role="img" aria-label="DC cooling fan driven via relay">' +
      '<rect x="65" y="10" width="76" height="76" rx="10" fill="#2d3748" stroke="#132419" stroke-width="1.5"/>' +
      '<circle cx="103" cy="48" r="30" fill="#1a202c" stroke="#4a5568"/>' +
      '<path d="M103 48 C95 26 112 22 115 36 C126 42 124 58 110 56 C106 70 90 68 92 54 C78 48 84 32 98 38 Z" fill="#a0aec0"/>' +
      '<circle cx="103" cy="48" r="7" fill="#e2e8f0" stroke="#132419"/>' +
      '<text x="110" y="100" text-anchor="middle" font-size="8" fill="#3d5244">5 V / 12 V Fan switched via Relay COM &amp; NO</text>' +
    '</svg>';
  }

  function svgLEDModule() {
    return '<svg viewBox="0 0 220 100" width="100%" style="max-width:220px;" role="img" aria-label="LED with 220 ohm series resistor">' +
      '<line x1="20" y1="45" x2="62" y2="45" stroke="#132419" stroke-width="2"/>' +
      '<rect x="62" y="36" width="44" height="18" rx="3" fill="#e6cfa3" stroke="#132419" stroke-width="1.3"/>' +
      '<line x1="72" y1="36" x2="72" y2="54" stroke="#dc2626" stroke-width="3"/>' +
      '<line x1="80" y1="36" x2="80" y2="54" stroke="#dc2626" stroke-width="3"/>' +
      '<line x1="88" y1="36" x2="88" y2="54" stroke="#78350f" stroke-width="3"/>' +
      '<line x1="106" y1="45" x2="132" y2="45" stroke="#132419" stroke-width="2"/>' +
      '<polygon points="132,31 132,59 156,45" fill="#4dff88" stroke="#132419" stroke-width="1.5"/>' +
      '<line x1="156" y1="31" x2="156" y2="59" stroke="#132419" stroke-width="2.2"/>' +
      '<line x1="156" y1="45" x2="198" y2="45" stroke="#132419" stroke-width="2"/>' +
      '<text x="24" y="35" font-size="8" font-family="monospace">D1 (3.3V)</text>' +
      '<text x="84" y="70" text-anchor="middle" font-size="8" font-family="monospace">220 Ω</text>' +
      '<text x="144" y="75" text-anchor="middle" font-size="8" font-family="monospace">A(+) K(−)</text>' +
      '<text x="190" y="35" text-anchor="middle" font-size="8" font-family="monospace">GND</text>' +
    '</svg>';
  }

  return {
    NODEMCU_PINS: NODEMCU_PINS,
    speedOfSound: speedOfSound,
    dht11Read: dht11Read,
    hcsr04Measure: hcsr04Measure,
    soilMoisturePercent: soilMoisturePercent,
    servoAngleToPulseUs: servoAngleToPulseUs,
    relayOutput: relayOutput,
    fanHysteresisStep: fanHysteresisStep,
    createWebServer: createWebServer,
    createBlynkBus: createBlynkBus,
    svgNodeMCU: svgNodeMCU,
    svgDHT11: svgDHT11,
    svgHCSR04: svgHCSR04,
    svgSoilSensor: svgSoilSensor,
    svgRelayModule: svgRelayModule,
    svgSG90Servo: svgSG90Servo,
    svgFanLoad: svgFanLoad,
    svgLEDModule: svgLEDModule
  };
}));
