/* assets/iot-labs.js
   All 13 SBTET AP Diploma ECE experiments for Subject 3: IoT and Sensors Lab.
   Single source of truth for pin wiring, compile-ready Arduino C++ sketches,
   5-section lab guide, and interactive ESP8266 / Blynk IoT / WebServer simulations. */
(function (root) {
  'use strict';

  var E = root.IoTEngine;

  function escHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // Reusable component visual cards
  function compCard(name, svgFn, role, pins) {
    return { name: name, svgFn: svgFn, role: role, pins: pins || [] };
  }

  var EXPS = {
    1: {
      id: 1,
      section: 'I. Familiarization with ESP8266 board (or equivalent board)',
      shortTitle: 'Familiarize with ESP8266 board (NodeMCU)',
      aim: 'Familiarize with ESP8266 board (NodeMCU)',
      mode: 'board_tour',
      highlightPins: ['A0', 'D0', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', '3V3', 'VIN', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E Module) Wi-Fi development board',
        'Micro-USB data cable (not charge-only)',
        'Breadboard and jumper wires',
        'Digital multimeter (to verify 3.3 V rail and 5 V VIN)'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D1', 'D2', 'D4', 'A0', '3V3', 'GND']); }, '32-bit 80 MHz Wi-Fi MCU (2.4 GHz), 3.3 V logic ONLY (pins are NOT 5 V tolerant). Click any pin below.'),
        compCard('Onboard LED (GPIO2 / D4)', E.svgLEDModule, 'Active-LOW blue LED on ESP-12E (LOW = ON, HIGH = OFF). Some carrier boards also have a second LED on GPIO16 (D0).')
      ],
      steps: [
        { from: 'PC USB Port', to: 'NodeMCU Micro-USB', text: 'Connect the NodeMCU using a data-capable Micro-USB cable. The onboard LED briefly flashes during boot.' },
        { from: 'DMM Red/Black', to: '3V3 & GND pins', text: 'Verify the onboard AMS1117 regulator outputs ~3.3 V between 3V3 and GND (and ~4.7–5.0 V on VIN).' },
        { from: 'Safe GPIOs', to: 'D1, D2, D5, D6, D7', text: 'Identify safe general-purpose I/O pins (GPIO5, 4, 14, 12, 13) that do not interfere with boot strapping.' },
        { from: 'Restricted Pins', to: 'GPIO6–11 & Boot Pins', text: 'Note that SD0–SD3/CMD/CLK (GPIO6–11) are wired to internal SPI Flash (never use), and D3(GPIO0)/D4(GPIO2)/D8(GPIO15) are boot-strap pins.' }
      ],
      theory: 'The NodeMCU 1.0 (ESP-12E) integrates a 32-bit Tensilica L106 microcontroller (80/160 MHz), 4 MB SPI Flash, 2.4 GHz 802.11 b/g/n Wi-Fi, USB-to-UART bridge (CP2102 or CH340), and a 3.3 V regulator. All GPIO pins operate at 3.3 V logic and are NOT 5 V tolerant. NodeMCU labels D0–D8 map to GPIO16, 5, 4, 0, 2, 14, 12, 13, 15. The single 10-bit ADC (A0, 0–1023) reads 0–1.0 V at the bare chip; most NodeMCU boards include an onboard 220 kΩ / 100 kΩ voltage divider so A0 accepts 0–3.3 V (verify on your specific board).',
      code: '// Exp 1: NodeMCU Onboard LED & Chip Info Test\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(LED_BUILTIN, OUTPUT); // Typically GPIO2 (D4), active-LOW\n  Serial.println("NodeMCU ESP8266 Ready!");\n  Serial.print("Chip ID: ");\n  Serial.println(ESP.getChipId(), HEX);\n  Serial.print("Flash Size (bytes): ");\n  Serial.println(ESP.getFlashChipSize());\n}\n\nvoid loop() {\n  digitalWrite(LED_BUILTIN, LOW);   // Active-LOW: ON\n  Serial.println("Onboard LED: ON (GPIO2 = LOW)");\n  delay(1000);\n  digitalWrite(LED_BUILTIN, HIGH);  // Active-LOW: OFF\n  Serial.println("Onboard LED: OFF (GPIO2 = HIGH)");\n  delay(1000);\n}\n',
      procedureSteps: [
        'Inspect the NodeMCU silkscreen and identify the ESP-12E metal shield, Wi-Fi antenna, USB-UART IC (CP2102 or CH340), RST button, and FLASH button.',
        'Click each pin on the interactive NodeMCU diagram in Section 5 to inspect its GPIO number, special function (I2C, SPI, ADC), and boot-strap constraints.',
        'Check the safe vs restricted pin table and note which pins must NOT be pulled LOW or HIGH at power-on.',
        'Test the virtual onboard LED (active-LOW on GPIO2/D4) and verify A0 voltage-to-ADC conversion (0–3.3 V -> 0–1023).'
      ],
      whatToVary: ['Selected NodeMCU pin to inspect (D0–D8, A0, SD0–SD3)', 'Onboard LED GPIO2 logic level (LOW/HIGH)', 'A0 analog test voltage (0.0 V to 3.3 V)'],
      whatToObserve: ['Exact NodeMCU label-to-GPIO mapping', 'Boot-strap warnings on D3(GPIO0), D4(GPIO2), D8(GPIO15)', 'Active-LOW LED turning ON when GPIO2 = LOW', '10-bit ADC reading matching round(Vin / 3.3 * 1023)'],
      obsColumns: ['NodeMCU Pin', 'GPIO / Function', 'Boot / Voltage Rule', 'Safe for Sensors?'],
      workedExample: 'At A0 input Vin = 1.65 V (with onboard 220 kΩ / 100 kΩ divider scaling 3.3 V -> 1.0 V): ADC_raw = round((1.65 / 3.3) * 1023) = 512.',
      expectedResult: 'All 30 NodeMCU pins, GPIO mappings, 3.3 V logic limit, boot-strap constraints, and 10-bit ADC scaling are identified accurately.',
      conclusion: 'NodeMCU ESP8266 pinouts, safe I/O pins (D1, D2, D5, D6, D7), active-LOW onboard LED behaviour, and 0–3.3 V ADC scaling were verified.',
      viva: [
        { q: 'Are ESP8266 GPIO pins 5 V tolerant?', a: 'No. ESP8266 runs at 3.3 V logic; applying 5 V directly to a GPIO can permanently damage the chip. Use a voltage divider (e.g., 1 kΩ / 2 kΩ) for 5 V sensor outputs.' },
        { q: 'Which NodeMCU pins are default I2C SCL and SDA?', a: 'D1 (GPIO5) is SCL and D2 (GPIO4) is SDA in the ESP8266 Arduino core.' },
        { q: 'Why should we avoid connecting relays or pull-downs to D3 (GPIO0), D4 (GPIO2), and D8 (GPIO15)?', a: 'They are boot-strap pins: GPIO0 LOW enters flash mode, GPIO2 must be HIGH at boot, and GPIO15 must be LOW at boot.' },
        { q: 'Why must GPIO6–GPIO11 (SD0–SD3, CMD, CLK) never be used?', a: 'They are internally wired to the SPI Flash memory chip; using them crashes or hangs the ESP8266.' },
        { q: 'What is the ADC resolution and voltage range on NodeMCU A0?', a: '10-bit (0–1023). The bare ESP8266 chip accepts 0–1.0 V, and most NodeMCU boards add a 220 kΩ / 100 kΩ voltage divider so A0 accepts 0–3.3 V.' }
      ]
    },

    2: {
      id: 2,
      section: 'I. Familiarization with ESP8266 board (or equivalent board)',
      shortTitle: 'Familiarize with Arduino IDE (or equivalent software)',
      aim: 'Familiarize with Arduino IDE (or equivalent software)',
      mode: 'ide_flow',
      highlightPins: ['TX', 'RX', 'D4', 'GND'],
      apparatus: [
        'PC with Arduino IDE (1.8.x or 2.x) installed',
        'Internet connection (first-time board & library installation)',
        'NodeMCU 1.0 (ESP-12E) + Micro-USB data cable',
        'CP2102 or CH340 USB-to-Serial driver (if required by OS)'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['TX', 'RX', 'D4']); }, 'Flashed over UART0 (TX/RX) via USB-UART bridge at 115200 baud.')
      ],
      steps: [
        { from: 'File > Preferences', to: 'Additional Boards Manager URLs', text: 'Paste https://arduino.esp8266.com/stable/package_esp8266com_index.json and click OK. (Menu wording varies slightly between IDE 1.x and 2.x.)' },
        { from: 'Tools > Board > Boards Manager', to: 'esp8266 by ESP8266 Community', text: 'Search for "esp8266" and install the package by ESP8266 Community.' },
        { from: 'Tools > Board & Port', to: 'NodeMCU 1.0 (ESP-12E Module)', text: 'Select Board: NodeMCU 1.0 (ESP-12E Module), Upload Speed: 115200, and the detected COM/ttyUSB port.' },
        { from: 'Sketch > Upload & Serial Monitor', to: '115200 baud', text: 'Click Verify, then Upload. Open Tools > Serial Monitor and match the baud rate to 115200 to read prints.' }
      ],
      theory: 'Arduino IDE compiles C++ sketches using the xtensa-lx106-elf GCC toolchain provided by the ESP8266 Community board package and flashes the binary via esptool over USB-UART. Every Arduino sketch contains setup() (runs once at boot) and loop() (runs repeatedly). Libraries such as Blynk, DHT sensor library, and Servo are installed via Sketch > Include Library > Manage Libraries.',
      code: '// Exp 2: Arduino IDE Verification & Serial Monitor Sketch\nconst int LED_PIN = D4; // GPIO2 onboard blue LED (active-LOW)\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(LED_PIN, OUTPUT);\n  Serial.println("Arduino IDE + ESP8266 Setup Verified!");\n}\n\nvoid loop() {\n  digitalWrite(LED_PIN, LOW);   // ON\n  Serial.println("Blink: ON");\n  delay(500);\n  digitalWrite(LED_PIN, HIGH);  // OFF\n  Serial.println("Blink: OFF");\n  delay(500);\n}\n',
      procedureSteps: [
        'Configure the ESP8266 Boards Manager URL in Preferences and install "esp8266 by ESP8266 Community".',
        'Select "NodeMCU 1.0 (ESP-12E Module)", set Upload Speed to 115200, and select the assigned COM port.',
        'Install required libraries (Blynk by Volodymyr Shymanskyy, DHT sensor library by Adafruit, Adafruit Unified Sensor).',
        'In the interactive simulator below, select matching vs mismatched board/baud settings and observe the Compile, Upload, and Serial Monitor output.'
      ],
      whatToVary: ['Selected Board (NodeMCU 1.0 vs wrong board)', 'Serial Monitor Baud Rate (9600 vs 115200)', 'COM Port connection state'],
      whatToObserve: ['Successful compile/upload output when NodeMCU 1.0 + COM port are selected', 'Garbled characters when Serial Monitor baud does not match Serial.begin(115200)', 'Clean text output at 115200 baud'],
      obsColumns: ['Board Selected', 'Port Status', 'Monitor Baud', 'Upload / Serial Result'],
      workedExample: 'Sketch uses Serial.begin(115200). Setting Serial Monitor to 115200 displays clean ASCII; setting 9600 displays garbled framing characters.',
      expectedResult: 'ESP8266 board package is configured, Blink/Serial sketch compiles and uploads cleanly, and Serial Monitor prints readable messages at 115200 baud.',
      conclusion: 'Arduino IDE environment setup for NodeMCU ESP8266, library installation, uploading, and Serial Monitor debugging were verified.',
      viva: [
        { q: 'What URL is added to Additional Boards Manager URLs for ESP8266?', a: 'https://arduino.esp8266.com/stable/package_esp8266com_index.json' },
        { q: 'What happens if the Serial Monitor baud rate does not match Serial.begin()?', a: 'The UART bit timing mismatches, producing garbled/unreadable symbols in the Serial Monitor.' },
        { q: 'What is the difference between setup() and loop()?', a: 'setup() runs once after power-on or reset (pinMode, Serial.begin, Wi-Fi init); loop() executes continuously afterwards.' },
        { q: 'Why might the COM port not appear when plugging in NodeMCU?', a: 'Either the Micro-USB cable is charge-only (no data lines) or the CP2102/CH340 USB-to-Serial driver is not installed.' },
        { q: 'Which board option is selected for standard NodeMCU v2/v3 ESP-12E?', a: 'NodeMCU 1.0 (ESP-12E Module) under Tools > Board > esp8266.' }
      ]
    },

    3: {
      id: 3,
      section: 'I. Familiarization with ESP8266 board (or equivalent board)',
      shortTitle: 'Familiarize with Blynk IoT (or equivalent software)',
      aim: 'Familiarize with Blynk IoT (or equivalent software)',
      mode: 'blynk_intro',
      highlightPins: ['D1', 'D4', '3V3', 'GND'],
      apparatus: [
        'PC with web browser (blynk.cloud — Blynk.Console)',
        'Smartphone with Blynk IoT app (Android / iOS)',
        'NodeMCU 1.0 (ESP-12E) + 2.4 GHz Wi-Fi hotspot/router',
        'Arduino IDE with Blynk library (v1.x+ for current Blynk IoT)'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D4']); }, 'Connects over 2.4 GHz Wi-Fi to Blynk Cloud using Template ID, Template Name, and Auth Token.')
      ],
      steps: [
        { from: 'blynk.cloud (Web)', to: 'My Profile > Developer Mode ON', text: 'Sign in to Blynk.Console and turn on Developer Mode to create templates and datastreams. (Exact menu labels can change between Blynk updates.)' },
        { from: 'Developer Zone > My Templates', to: '+ New Template', text: 'Create a template: Hardware = ESP8266, Connection = WiFi. Copy BLYNK_TEMPLATE_ID and BLYNK_TEMPLATE_NAME.' },
        { from: 'Template > Datastreams', to: '+ New Datastream > Virtual Pin', text: 'Define Virtual Pins (e.g., V0 Integer 0–1 for Switch, V1 Double for Sensor). Assign widgets in Web Dashboard and Mobile App.' },
        { from: 'My Devices > + New Device', to: 'From Template -> Auth Token', text: 'Create a device from your template and copy BLYNK_AUTH_TOKEN. Place all three #define lines BEFORE #include <BlynkSimpleEsp8266.h>.' }
      ],
      theory: 'Blynk IoT (current platform, NOT legacy Blynk 0.1) organizes projects into Templates, Datastreams (Virtual Pins V0, V1, ...), Devices, and Dashboards. Firmware uses BLYNK_WRITE(Vx) to receive commands from the app and Blynk.virtualWrite(Vx, value) to send telemetry to the app. Always use BlynkTimer instead of blocking delay() in loop() so the Blynk cloud heartbeat stays alive.',
      code: '// Exp 3: Blynk IoT Virtual Pin Loopback Template\n#define BLYNK_TEMPLATE_ID   "TMPL00000000"\n#define BLYNK_TEMPLATE_NAME "ESP8266 Lab Template"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\nBlynkTimer timer;\nint uptimeSec = 0;\n\nBLYNK_WRITE(V0) {\n  int cmd = param.asInt();\n  Serial.print("Received V0 from App: ");\n  Serial.println(cmd);\n}\n\nvoid sendUptime() {\n  uptimeSec++;\n  Blynk.virtualWrite(V1, uptimeSec);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n  timer.setInterval(1000L, sendUptime);\n}\n\nvoid loop() {\n  Blynk.run();\n  timer.run();\n}\n',
      procedureSteps: [
        'Create a Template, Virtual Pin Datastreams (V0 Switch, V1 Uptime Value), and a Device in Blynk.Console.',
        'Note that ESP8266 only connects to 2.4 GHz Wi-Fi networks (not 5 GHz).',
        'In the simulator below, toggle Wi-Fi and Auth Token status, flip Virtual Pin V0 from the simulated app, and observe BLYNK_WRITE(V0) and V1 telemetry updates.',
        'Verify that turning Wi-Fi OFF marks the device Offline and prevents app commands from arriving.'
      ],
      whatToVary: ['Wi-Fi connection (Online / Offline)', 'Auth Token validity (Valid / Invalid)', 'App Virtual Pin V0 switch (0 / 1)'],
      whatToObserve: ['Online badge & immediate BLYNK_WRITE(V0) delivery when connected', 'Device Offline warning and dropped commands when Wi-Fi or Auth Token fails', 'Non-blocking BlynkTimer telemetry increments on V1'],
      obsColumns: ['Wi-Fi', 'Auth Token', 'App V0 Command', 'Device Status & Delivery'],
      workedExample: 'With Wi-Fi ON and Auth Token valid, toggling V0=1 delivers BLYNK_WRITE(V0)=1 to NodeMCU; turning Wi-Fi OFF drops commands and flags Offline.',
      expectedResult: 'Blynk IoT template/datastream workflow, virtual pin communication (V0 down, V1 up), and offline behaviour are verified.',
      conclusion: 'Blynk IoT architecture (Templates, Virtual Pins, BLYNK_WRITE, Blynk.virtualWrite, and BlynkTimer) was understood and simulated.',
      viva: [
        { q: 'Why must #define BLYNK_TEMPLATE_ID, BLYNK_TEMPLATE_NAME, and BLYNK_AUTH_TOKEN appear before #include <BlynkSimpleEsp8266.h>?', a: 'The Blynk header checks those preprocessor macros at compile time to configure cloud authentication.' },
        { q: 'What is a Virtual Pin in Blynk IoT?', a: 'A software data channel (V0, V1, ...) defined as a Datastream to exchange integers, floats, or strings between firmware and widgets without tying directly to a hardware pin.' },
        { q: 'Why should we use BlynkTimer instead of delay() in loop()?', a: 'delay() blocks Blynk.run(), causing heartbeat timeouts and disconnecting the ESP8266 from the Blynk server.' },
        { q: 'What is the difference between BLYNK_WRITE(V0) and Blynk.virtualWrite(V1, val)?', a: 'BLYNK_WRITE receives data sent from the App/Cloud to the device; Blynk.virtualWrite sends data from the device to the App/Cloud.' },
        { q: 'Can ESP8266 connect to a 5 GHz Wi-Fi router?', a: 'No. ESP8266 only supports 2.4 GHz 802.11 b/g/n Wi-Fi.' }
      ]
    },

    4: {
      id: 4,
      section: 'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      shortTitle: 'Control LED via ESP8266 and Blynk IoT',
      aim: 'Interface LED with ESP8266 and control it through mobile using Blynk IoT app',
      mode: 'blynk_led',
      highlightPins: ['D1', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        '5 mm LED (Red or Green)',
        '220 Ω resistor (Red-Red-Brown-Gold)',
        'Breadboard, jumper wires, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D1', 'GND']); }, 'Drives LED via safe pin D1 (GPIO5) at 3.3 V logic.'),
        compCard('LED + 220 Ω Resistor', E.svgLEDModule, 'Limits current to I = (3.3 V − 2.0 V) / 220 Ω ≈ 5.9 mA (safe for 12 mA max ESP8266 GPIO).')
      ],
      steps: [
        { from: 'NodeMCU D1 (GPIO5)', to: '220 Ω Resistor (end 1)', text: 'Connect safe GPIO pin D1 (GPIO5) to one leg of the 220 Ω current-limiting resistor.' },
        { from: '220 Ω Resistor (end 2)', to: 'LED Anode (+, long leg)', text: 'Connect the other leg of the resistor to the LED anode.' },
        { from: 'LED Cathode (−, flat edge)', to: 'NodeMCU GND', text: 'Connect the LED cathode to NodeMCU GND.' },
        { from: 'Blynk IoT Datastream', to: 'Virtual Pin V0 (Integer 0..1)', text: 'Add a Switch widget bound to V0 in Blynk.Console / Mobile App.' }
      ],
      theory: 'When the Blynk Switch widget on V0 is toggled, the cloud triggers BLYNK_WRITE(V0) on the ESP8266. The sketch writes HIGH (3.3 V) or LOW (0 V) to D1 (GPIO5). With a 220 Ω series resistor and typical LED forward voltage Vf ≈ 2.0 V, LED current is I_LED = (3.3 − 2.0) / 220 = 5.91 mA, well within the 12 mA per-pin rating of ESP8266.',
      code: '// Exp 4: Control LED on D1 (GPIO5) via Blynk IoT (V0)\n#define BLYNK_TEMPLATE_ID   "TMPL00000001"\n#define BLYNK_TEMPLATE_NAME "ESP8266 LED Control"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\nconst int LED_PIN = D1; // GPIO5\n\nBLYNK_WRITE(V0) {\n  int state = param.asInt();\n  digitalWrite(LED_PIN, state ? HIGH : LOW);\n  Serial.print("V0 Switch -> LED ");\n  Serial.println(state ? "ON (3.3V)" : "OFF (0V)");\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(LED_PIN, OUTPUT);\n  digitalWrite(LED_PIN, LOW);\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n}\n\nvoid loop() {\n  Blynk.run();\n}\n',
      procedureSteps: [
        'Wire the 220 Ω resistor and LED from D1 (GPIO5) to GND on the breadboard.',
        'Create Datastream V0 (Integer, 0–1) and attach a Switch widget in Blynk IoT.',
        'Upload the sketch with your Template ID, Template Name, Auth Token, and 2.4 GHz Wi-Fi credentials.',
        'Toggle the V0 switch in the simulator below, vary the series resistor, and test Wi-Fi offline behaviour.'
      ],
      whatToVary: ['Blynk Switch V0 (0 = OFF, 1 = ON)', 'Series resistor R (150 Ω to 1000 Ω)', 'Wi-Fi / Blynk connection (Online / Offline)'],
      whatToObserve: ['LED illuminates when V0=1 and GPIO5=3.3 V', 'Current I = (3.3 − Vf) / R updates in Theoretical vs Measured table', 'Commands are ignored and status shows Offline when Wi-Fi disconnects'],
      obsColumns: ['Wi-Fi', 'V0 Switch', 'GPIO5 Voltage', 'LED Current & State'],
      workedExample: 'With V0 = 1, Vcc = 3.3 V, Vf = 2.0 V, R = 220 Ω: I_LED = (3.3 − 2.0) / 220 = 5.91 mA (safe, < 12 mA GPIO limit).',
      expectedResult: 'The LED connected to D1 (GPIO5) turns ON and OFF smoothly from the Blynk IoT V0 switch when online.',
      conclusion: 'Remote LED control over Wi-Fi using ESP8266 and Blynk IoT Virtual Pin V0 was implemented and verified.',
      viva: [
        { q: 'Why is a series resistor mandatory with an LED on ESP8266?', a: 'It limits current below the 12 mA max ESP8266 GPIO rating and prevents burning out the LED or GPIO driver.' },
        { q: 'Calculate the LED current for 3.3 V supply, 2.0 V red LED, and 220 Ω resistor.', a: 'I = (3.3 − 2.0) / 220 = 1.3 / 220 = 5.91 mA.' },
        { q: 'Why did we pick D1 (GPIO5) instead of D3 (GPIO0) or D8 (GPIO15)?', a: 'D1 (GPIO5) is a safe general-purpose pin with no boot-strap conflicts.' },
        { q: 'What happens in Blynk if the ESP8266 loses Wi-Fi?', a: 'The device appears Offline in the app and V0 commands do not reach the board until it reconnects.' },
        { q: 'How do you identify the anode and cathode of a 5 mm LED?', a: 'The longer lead is the Anode (+); the shorter lead next to the flat edge of the lens is the Cathode (−).' }
      ]
    },

    5: {
      id: 5,
      section: 'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      shortTitle: 'DHT11 Temperature Monitor via Blynk IoT',
      aim: 'Interface DHT11 sensor with ESP8266 and display temperature in Blynk IoT app',
      mode: 'blynk_dht_temp',
      highlightPins: ['D2', '3V3', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        'DHT11 temperature & humidity sensor (3-pin PCB module or 4-pin bare sensor + 10 kΩ pull-up)',
        'Breadboard, jumper wires, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D2', '3V3', 'GND']); }, 'Reads 1-wire digital DHT11 packets on D2 (GPIO4) every 2 seconds via BlynkTimer.'),
        compCard('DHT11 Sensor', E.svgDHT11, '0–50 °C (±2 °C), whole-number resolution, max 1 Hz sampling. Check 3-pin vs 4-pin silkscreen!')
      ],
      steps: [
        { from: 'NodeMCU 3V3', to: 'DHT11 VCC (+)', text: 'Power DHT11 from 3.3 V so its data line stays at safe 3.3 V logic.' },
        { from: 'NodeMCU GND', to: 'DHT11 GND (−)', text: 'Connect ground pins together.' },
        { from: 'NodeMCU D2 (GPIO4)', to: 'DHT11 DATA (OUT)', text: 'Connect DHT11 DATA to D2 (GPIO4). If using a bare 4-pin DHT11, add a 10 kΩ pull-up resistor between DATA and 3V3.' },
        { from: 'Blynk IoT Datastream', to: 'Virtual Pin V1 (Double, 0–50 °C)', text: 'Add a Gauge or Labelled Value widget bound to V1.' }
      ],
      theory: 'The DHT11 sends a 40-bit digital frame (humidity integer/decimal, temperature integer/decimal, checksum) over a single data wire. Its temperature range is 0–50 °C (±2 °C accuracy) with 1 °C whole-number resolution and a minimum 1 s interval between reads. Always check isnan(t) to handle failed reads without sending garbage to Blynk.',
      code: '// Exp 5: DHT11 Temperature on Blynk IoT (V1)\n#define BLYNK_TEMPLATE_ID   "TMPL00000002"\n#define BLYNK_TEMPLATE_NAME "ESP8266 DHT11 Temp"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n#include <DHT.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\n#define DHTPIN  D2\n#define DHTTYPE DHT11\n\nDHT dht(DHTPIN, DHTTYPE);\nBlynkTimer timer;\n\nvoid readTemp() {\n  float t = dht.readTemperature();\n  if (isnan(t)) {\n    Serial.println("Failed to read temperature from DHT11!");\n    return;\n  }\n  Serial.print("Temperature: ");\n  Serial.print(t);\n  Serial.println(" C");\n  Blynk.virtualWrite(V1, t);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  dht.begin();\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n  timer.setInterval(2000L, readTemp); // >= 1 s interval\n}\n\nvoid loop() {\n  Blynk.run();\n  timer.run();\n}\n',
      procedureSteps: [
        'Check your DHT11 module silkscreen (3-pin PCB has built-in pull-up; 4-pin bare sensor needs an external 10 kΩ pull-up to 3V3).',
        'Wire VCC→3V3, DATA→D2 (GPIO4), GND→GND.',
        'Configure Datastream V1 (Double, 0–50 °C) and a Gauge widget in Blynk IoT.',
        'Vary ambient temperature, sample interval, and Sensor Fault in the simulator below; verify whole-number quantisation and isnan() handling.'
      ],
      whatToVary: ['Ambient temperature (0.0 °C to 55.0 °C)', 'Sampling interval (500 ms to 3000 ms)', 'Sensor fault / Wi-Fi state'],
      whatToObserve: ['DHT11 outputs whole-number °C (e.g., 28.6 °C quantises to 29 °C)', 'Interval < 1000 ms triggers sampling-too-fast warning', 'Sensor fault prints NaN warning and skips Blynk.virtualWrite'],
      obsColumns: ['Ambient Temp (°C)', 'Interval (ms)', 'DHT11 Measured (°C)', 'Blynk V1 & Status'],
      workedExample: 'Ambient = 28.6 °C, interval = 2000 ms: DHT11 quantises to 29 °C (whole-number resolution, ±2 °C tolerance) and publishes V1 = 29.',
      expectedResult: 'DHT11 temperature readings are acquired every 2 s, checked with isnan(), and displayed on Blynk V1.',
      conclusion: 'DHT11 temperature sensing, whole-number quantisation, 1 s minimum sampling rule, and Blynk telemetry were verified.',
      viva: [
        { q: 'What is the temperature range and accuracy of the DHT11?', a: '0 to 50 °C with ±2 °C accuracy and 1 °C whole-number resolution.' },
        { q: 'Why must DHT11 not be polled faster than once per second?', a: 'Its internal conversion takes ~1 s; polling faster causes stale reads or timeout/NaN errors.' },
        { q: 'Why is isnan(t) checked before calling Blynk.virtualWrite?', a: 'A loose wire or checksum error returns NaN; checking isnan() prevents corrupting dashboard charts.' },
        { q: 'What is the difference between a 3-pin DHT11 module and a 4-pin bare DHT11?', a: 'The 3-pin module mounts the sensor on a PCB with an onboard pull-up resistor and decoupling capacitor; the 4-pin bare sensor needs an external 10 kΩ pull-up.' },
        { q: 'Why power DHT11 from 3.3 V instead of 5 V on NodeMCU?', a: 'So the DATA pin idles at 3.3 V, protecting the non-5 V-tolerant ESP8266 GPIO.' }
      ]
    },

    6: {
      id: 6,
      section: 'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      shortTitle: 'DHT11 Humidity Monitor via Blynk IoT',
      aim: 'Interface DHT11 sensor with ESP8266 and display humidity in Blynk IoT app',
      mode: 'blynk_dht_hum',
      highlightPins: ['D2', '3V3', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        'DHT11 sensor (3-pin module or 4-pin + 10 kΩ pull-up)',
        'Breadboard, jumper wires, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D2', '3V3', 'GND']); }, 'Reads relative humidity (%RH) from DHT11 on D2 (GPIO4) and publishes to Virtual Pin V2.'),
        compCard('DHT11 Sensor', E.svgDHT11, 'Capacitive/resistive humidity element: 20–80 %RH (±5 %RH), 1 %RH resolution, max 1 reading/s.')
      ],
      steps: [
        { from: 'NodeMCU 3V3', to: 'DHT11 VCC (+)', text: 'Supply 3.3 V to DHT11 VCC.' },
        { from: 'NodeMCU GND', to: 'DHT11 GND (−)', text: 'Connect common GND.' },
        { from: 'NodeMCU D2 (GPIO4)', to: 'DHT11 DATA (OUT)', text: 'Connect DATA to D2 (GPIO4); include 10 kΩ pull-up to 3V3 for bare 4-pin DHT11.' },
        { from: 'Blynk IoT Datastream', to: 'Virtual Pin V2 (Double, 0–100 %)', text: 'Bind a Gauge widget on V2 with unit "%RH".' }
      ],
      theory: 'The DHT11 measures relative humidity (%RH) from 20% to 80% with ±5 %RH accuracy and 1 %RH integer resolution. Values outside 20–80 %RH exceed the sensor rating. Polling via BlynkTimer every 2000 ms avoids blocking Blynk.run() and respects the 1 Hz limit.',
      code: '// Exp 6: DHT11 Humidity on Blynk IoT (V2)\n#define BLYNK_TEMPLATE_ID   "TMPL00000003"\n#define BLYNK_TEMPLATE_NAME "ESP8266 DHT11 Humidity"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n#include <DHT.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\n#define DHTPIN  D2\n#define DHTTYPE DHT11\n\nDHT dht(DHTPIN, DHTTYPE);\nBlynkTimer timer;\n\nvoid readHumidity() {\n  float h = dht.readHumidity();\n  if (isnan(h)) {\n    Serial.println("Failed to read humidity from DHT11!");\n    return;\n  }\n  Serial.print("Humidity: ");\n  Serial.print(h);\n  Serial.println(" %RH");\n  Blynk.virtualWrite(V2, h);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  dht.begin();\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n  timer.setInterval(2000L, readHumidity);\n}\n\nvoid loop() {\n  Blynk.run();\n  timer.run();\n}\n',
      procedureSteps: [
        'Wire DHT11 to 3V3, GND, and D2 (GPIO4).',
        'Create Datastream V2 (0–100 %RH) and attach a Gauge widget in Blynk IoT.',
        'Upload the sketch and open Serial Monitor at 115200 baud.',
        'Vary ambient humidity from 15% to 90% in the simulator below and observe clamping warnings outside 20–80 %RH.'
      ],
      whatToVary: ['Ambient humidity (15.0 %RH to 90.0 %RH)', 'Sampling interval (500 ms to 3000 ms)', 'Sensor fault / Wi-Fi state'],
      whatToObserve: ['Whole-number %RH displayed on Serial Monitor and Blynk Gauge V2', 'Out-of-range warning below 20% or above 80% RH', 'Graceful NaN handling when Sensor Fault is toggled'],
      obsColumns: ['Ambient (%RH)', 'Interval (ms)', 'DHT11 Measured (%RH)', 'Blynk V2 & Status'],
      workedExample: 'Ambient = 64.4 %RH, interval = 2000 ms: DHT11 reports 64 %RH (±5 %RH rated tolerance) on V2.',
      expectedResult: 'Relative humidity from DHT11 is read reliably every 2 s and displayed on Blynk V2.',
      conclusion: 'DHT11 humidity interfacing with ESP8266 and Blynk IoT was verified including range limits and fault handling.',
      viva: [
        { q: 'What is the rated humidity range and accuracy of DHT11?', a: '20% to 80% RH with ±5 %RH accuracy.' },
        { q: 'How does DHT22 differ from DHT11?', a: 'DHT22 covers 0–100 %RH (±2%) and −40 to +80 °C (±0.5 °C) with 0.1 resolution, at a 0.5 Hz max rate.' },
        { q: 'How does the DHT11 detect data transmission errors?', a: 'Its 40-bit packet ends with an 8-bit checksum equal to the low 8 bits of the sum of the first 4 bytes.' },
        { q: 'Why should DHT11 not be placed directly above a hot voltage regulator?', a: 'Self-heating raises local temperature and artificially lowers relative humidity readings.' },
        { q: 'What happens if you breathe gently on a real DHT11 in lab?', a: 'The measured %RH rises quickly (e.g., from ~50% to ~75–80%) and returns to ambient after a few seconds.' }
      ]
    },

    7: {
      id: 7,
      section: 'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      shortTitle: 'Control AC Load via Relay & Blynk IoT',
      aim: 'Interface AC load with ESP8266 and control it through Blynk IoT app',
      mode: 'blynk_relay',
      safetyHtml: '<strong>DANGER — MAINS VOLTAGE (230 V AC):</strong> Perform AC mains wiring ONLY under direct lab instructor supervision. Use an opto-isolated relay module and a fully enclosed lamp holder. NEVER touch exposed screw terminals or PCB underside when plugged in. Always switch OFF and UNPLUG the mains cord before wiring or modifying connections. <em>Note: Many colleges substitute a safe 12 V DC lamp for student bench demonstrations.</em>',
      highlightPins: ['D1', 'VIN', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        '5 V single-channel opto-isolated relay module (SRD-05VDC-SL-C, check active-LOW vs active-HIGH)',
        'Enclosed AC bulb + holder (or safe 12 V DC demo lamp per college lab policy)',
        '5 V power supply for relay coil, insulated wires, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D1', 'VIN', 'GND']); }, 'Drives relay IN pin via safe GPIO D1 (GPIO5) so boot states do not falsely trip the relay.'),
        compCard('Opto-Isolated Relay Module', E.svgRelayModule, 'Electrically isolates 3.3 V logic from AC mains. Wire COM and NO in series with the LIVE wire only.')
      ],
      steps: [
        { from: '5 V Supply / VIN', to: 'Relay VCC & GND', text: 'Power the 5 V relay coil from VIN (5 V) and share GND with NodeMCU. (Do not draw relay coil current from 3V3.)' },
        { from: 'NodeMCU D1 (GPIO5)', to: 'Relay IN', text: 'Connect safe pin D1 (GPIO5) to Relay IN. Check whether your relay module is active-LOW or active-HIGH.' },
        { from: 'Mains LIVE (Phase) [UNPLUGGED!]', to: 'Relay COM -> Relay NO -> Bulb', text: 'With mains UNPLUGGED and under instructor check, break ONLY the LIVE wire through COM and NO.' },
        { from: 'Mains NEUTRAL', to: 'Bulb Neutral', text: 'Connect Neutral directly to the enclosed bulb holder. Verify enclosure before applying power.' }
      ],
      theory: 'An opto-isolated relay lets a 3.3 V ESP8266 safely switch a high-voltage AC load by separating the low-voltage control side from the mains contacts. Breaking only the LIVE wire through COM and NO ensures the bulb is disconnected when the relay is de-energized. Many blue relay modules are active-LOW (GPIO LOW turns relay ON), while others are active-HIGH — always match the code polarity to your physical module.',
      code: '// Exp 7: AC Load Control via Opto-Isolated Relay & Blynk IoT (V0)\n#define BLYNK_TEMPLATE_ID   "TMPL00000004"\n#define BLYNK_TEMPLATE_NAME "ESP8266 Relay AC Load"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\nconst int RELAY_PIN = D1;      // GPIO5 (safe at boot)\nconst bool RELAY_ACTIVE_LOW = true; // Set false for active-HIGH modules\n\nvoid setRelay(bool on) {\n  int level = RELAY_ACTIVE_LOW ? (on ? LOW : HIGH) : (on ? HIGH : LOW);\n  digitalWrite(RELAY_PIN, level);\n  Serial.print("Relay Load: ");\n  Serial.print(on ? "ON" : "OFF");\n  Serial.print(" | GPIO5=");\n  Serial.println(level == HIGH ? "HIGH" : "LOW");\n}\n\nBLYNK_WRITE(V0) {\n  setRelay(param.asInt() == 1);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  setRelay(false); // Safe OFF state on boot\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n}\n\nvoid loop() {\n  Blynk.run();\n}\n',
      procedureSteps: [
        'Read the MAINS SAFETY warning above and verify whether your lab uses an enclosed AC lamp or a 12 V DC demo lamp.',
        'Check your relay module polarity (active-LOW vs active-HIGH) and set RELAY_ACTIVE_LOW in the sketch to match.',
        'Wire Relay VCC→5V/VIN, GND→GND, IN→D1 (GPIO5), and load LIVE wire through COM and NO only.',
        'In the simulator below, toggle Relay Polarity, V0 Switch, and Wi-Fi state; verify GPIO5 logic level matches the selected polarity.'
      ],
      whatToVary: ['Blynk V0 Switch (OFF / ON)', 'Relay Module Polarity (Active-LOW vs Active-HIGH)', 'Wi-Fi state (Online / Offline)'],
      whatToObserve: ['Active-LOW: Load ON -> GPIO5 = LOW (0 V); Load OFF -> GPIO5 = HIGH (3.3 V)', 'Active-HIGH: Load ON -> GPIO5 = HIGH (3.3 V); Load OFF -> GPIO5 = LOW (0 V)', 'Load remains safely in last state if Wi-Fi drops'],
      obsColumns: ['Relay Type', 'V0 Command', 'GPIO5 Level', 'COM–NO Contact & Load'],
      workedExample: 'For an active-LOW relay module with V0 = 1 (ON): GPIO5 = LOW (0 V), optocoupler conducts, coil energizes, COM–NO closes, Load turns ON.',
      expectedResult: 'The relay switches the load ON/OFF cleanly from Blynk V0 with correct GPIO polarity and safe OFF default on boot.',
      conclusion: 'Opto-isolated relay interfacing with ESP8266 and Blynk IoT was verified for both active-LOW and active-HIGH modules.',
      viva: [
        { q: 'Why must only the LIVE wire (not Neutral) be connected through Relay COM and NO?', a: 'Switching the Live wire disconnects hazardous mains voltage from the lamp holder when the switch is OFF.' },
        { q: 'What is the purpose of the optocoupler on a relay module?', a: 'It provides galvanic isolation between the 3.3 V ESP8266 logic and the 5 V coil / 230 V AC switching side.' },
        { q: 'Why do we use NO (Normally Open) instead of NC (Normally Closed) for a lamp?', a: 'With NO, the lamp stays safely OFF if the ESP8266 loses power or resets.' },
        { q: 'What happens if you upload active-HIGH code to an active-LOW relay module?', a: 'The switch works backwards: Blynk OFF turns the load ON, and the load turns ON at boot.' },
        { q: 'Why should a relay coil NOT be powered from the NodeMCU 3V3 pin?', a: 'A 5 V relay coil needs 5 V and draws ~70 mA surge current, which can brown out the 3.3 V ESP8266 rail and cause resets.' }
      ]
    },

    8: {
      id: 8,
      section: 'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      shortTitle: 'Ultrasonic Distance Measurement via Blynk IoT',
      aim: 'Interface ultrasonic sensor with ESP8266 to measure the distance from the target and display it in Blynk IoT app',
      mode: 'blynk_ultrasonic',
      highlightPins: ['D5', 'D6', 'VIN', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        'HC-SR04 ultrasonic sensor (or 3.3 V-compatible HC-SR04P)',
        '1 kΩ and 2 kΩ resistors (voltage divider on ECHO: 5 V × 2/(1+2) = 3.33 V)',
        'Breadboard, jumper wires, ruler/target, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D5', 'D6', 'VIN', 'GND']); }, 'Sends 10 µs TRIG pulse on D5 (GPIO14) and measures ECHO pulse duration on D6 (GPIO12).'),
        compCard('HC-SR04 Ultrasonic Sensor', E.svgHCSR04, '40 kHz sonar (2–400 cm). Standard HC-SR04 ECHO is 5 V — MUST use 1 kΩ/2 kΩ divider into D6!')
      ],
      steps: [
        { from: 'NodeMCU VIN (5 V) & GND', to: 'HC-SR04 VCC & GND', text: 'Power standard HC-SR04 from 5 V (VIN) and GND. (If using 3.3 V HC-SR04P, power from 3V3 and skip the divider.)' },
        { from: 'NodeMCU D5 (GPIO14)', to: 'HC-SR04 TRIG', text: 'Connect TRIG directly to D5 (3.3 V HIGH reliably triggers HC-SR04).' },
        { from: 'HC-SR04 ECHO (5 V)', to: '1 kΩ -> D6 (GPIO12) -> 2 kΩ -> GND', text: 'Build a 1 kΩ / 2 kΩ voltage divider so the 5 V ECHO pulse drops to ~3.33 V before entering D6.' },
        { from: 'Blynk IoT Datastream', to: 'Virtual Pin V3 (Double, 0–400 cm)', text: 'Bind a Gauge / Labelled Value widget to V3.' }
      ],
      theory: 'HC-SR04 transmits an 8-cycle 40 kHz ultrasonic burst when TRIG receives a 10 µs HIGH pulse, then holds ECHO HIGH for the round-trip travel time t_echo. Distance is d = (t_echo × c) / 2, where speed of sound in air is c = 331.3 + 0.606 × T(°C) m/s (≈ 343.4 m/s or 0.03434 cm/µs at 20 °C). Always set a pulseIn() timeout (e.g., 30000 µs) and check for 0 or out-of-range (< 2 cm or > 400 cm).',
      code: '// Exp 8: HC-SR04 Distance Measurement via Blynk IoT (V3)\n#define BLYNK_TEMPLATE_ID   "TMPL00000005"\n#define BLYNK_TEMPLATE_NAME "ESP8266 Ultrasonic"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\nconst int TRIG_PIN = D5; // GPIO14\nconst int ECHO_PIN = D6; // GPIO12 (via 1k/2k divider!)\nconst float AMBIENT_TEMP_C = 25.0;\nBlynkTimer timer;\n\nvoid measureDistance() {\n  digitalWrite(TRIG_PIN, LOW);\n  delayMicroseconds(2);\n  digitalWrite(TRIG_PIN, HIGH);\n  delayMicroseconds(10);\n  digitalWrite(TRIG_PIN, LOW);\n\n  unsigned long duration = pulseIn(ECHO_PIN, HIGH, 30000UL);\n  if (duration == 0) {\n    Serial.println("HC-SR04 timeout / out of range!");\n    return;\n  }\n  float speedCmPerUs = (331.3 + 0.606 * AMBIENT_TEMP_C) / 10000.0;\n  float distCm = (duration * speedCmPerUs) / 2.0;\n  if (distCm < 2.0 || distCm > 400.0) {\n    Serial.println("Distance out of 2-400 cm rated range!");\n    return;\n  }\n  Serial.print("Distance: ");\n  Serial.print(distCm, 1);\n  Serial.println(" cm");\n  Blynk.virtualWrite(V3, distCm);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(TRIG_PIN, OUTPUT);\n  pinMode(ECHO_PIN, INPUT);\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n  timer.setInterval(500L, measureDistance);\n}\n\nvoid loop() {\n  Blynk.run();\n  timer.run();\n}\n',
      procedureSteps: [
        'Wire HC-SR04 with the 1 kΩ / 2 kΩ resistor divider on ECHO (unless your lab provides the 3.3 V HC-SR04P).',
        'Set up Datastream V3 (Double, 0–400 cm) in Blynk IoT.',
        'Vary target distance (1 cm to 450 cm) and ambient temperature (0 °C to 45 °C) in the simulator below.',
        'Compare the temperature-corrected distance against the fixed 20 °C formula and observe timeout/blind-zone warnings.'
      ],
      whatToVary: ['Target distance (1 cm to 450 cm)', 'Ambient temperature (0 °C to 45 °C)', 'Sensor fault / Wi-Fi state'],
      whatToObserve: ['Echo pulse width (µs) increases linearly with distance', 'Higher ambient temperature increases speed of sound c = 331.3 + 0.606·T', 'Distance > 400 cm triggers pulseIn timeout (0 µs)'],
      obsColumns: ['Target (cm)', 'Temp (°C)', 'Echo (µs)', 'Measured Dist (cm)'],
      workedExample: 'At T = 30 °C: c = 331.3 + 0.606(30) = 349.48 m/s = 0.034948 cm/µs. For d = 50 cm, t_echo = 2×50 / 0.034948 = 2861 µs.',
      expectedResult: 'Ultrasonic distance matches the physical target within ±0.5 cm across 2–400 cm and updates live on Blynk V3.',
      conclusion: 'HC-SR04 ultrasonic ranging with 5 V-to-3.3 V ECHO level shifting, temperature-compensated speed of sound, and timeout handling was verified.',
      viva: [
        { q: 'Why do we divide the round-trip time by 2 in the ultrasonic distance formula?', a: 'The ultrasonic pulse travels to the target AND reflects back to the receiver, covering twice the target distance.' },
        { q: 'Why is a 1 kΩ / 2 kΩ voltage divider needed on the HC-SR04 ECHO pin?', a: 'Standard HC-SR04 outputs a 5 V ECHO pulse, while ESP8266 GPIOs are 3.3 V max; 5 V × 2/(1+2) = 3.33 V.' },
        { q: 'How does ambient temperature affect ultrasonic measurement?', a: 'Speed of sound increases by ~0.606 m/s per °C (c = 331.3 + 0.606·T), causing ~1.7% error per 10 °C if uncorrected.' },
        { q: 'Why pass a timeout argument (30000 µs) to pulseIn()?', a: 'Without a timeout, pulseIn() blocks for 1 second if no echo returns, stalling Blynk.run().' },
        { q: 'What is the usable range of a standard HC-SR04?', a: 'Approximately 2 cm to 400 cm (below 2 cm is the transducer blind zone).' }
      ]
    },

    9: {
      id: 9,
      section: 'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      shortTitle: 'Soil Moisture Percentage via Blynk IoT',
      aim: 'Interface soil moisture sensor with ESP8266 to measure the percentage of soil moisture and display it in Blynk IoT app',
      mode: 'blynk_soil',
      highlightPins: ['A0', '3V3', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        'Soil moisture sensor probe + LM393 amplifier module (or capacitive v1.2 sensor)',
        'Breadboard, jumper wires, dry & wet soil samples for calibration, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['A0', '3V3', 'GND']); }, 'Reads 10-bit analog value (0–1023) on A0 via onboard 0–3.3 V divider.'),
        compCard('Soil Moisture Module', E.svgSoilSensor, 'AO outputs analog voltage proportional to probe resistance: raw ADC DROPS as moisture rises.')
      ],
      steps: [
        { from: 'NodeMCU 3V3 & GND', to: 'Soil Module VCC & GND', text: 'Power the sensor module from 3.3 V so AO never exceeds 3.3 V.' },
        { from: 'Soil Module AO', to: 'NodeMCU A0', text: 'Connect analog output AO to NodeMCU A0 (10-bit ADC).' },
        { from: 'Calibration Step', to: 'dryValue & wetValue', text: 'Record raw ADC in dry air/soil (dryValue ≈ 1023) and in wet soil (wetValue ≈ 350).' },
        { from: 'Blynk IoT Datastream', to: 'Virtual Pin V4 (Integer, 0–100 %)', text: 'Bind a Gauge widget to V4 for soil moisture %.' }
      ],
      theory: 'On typical resistive and capacitive soil moisture modules, the analog voltage and 10-bit ADC raw reading DROP as soil moisture rises. Percentage is computed by linear calibration: moisture% = constrain(map(raw, dryValue, wetValue, 0, 100), 0, 100). Always calibrate dryValue and wetValue for your specific probe and soil type.',
      code: '// Exp 9: Soil Moisture % on Blynk IoT (V4)\n#define BLYNK_TEMPLATE_ID   "TMPL00000006"\n#define BLYNK_TEMPLATE_NAME "ESP8266 Soil Moisture"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\nconst int SOIL_PIN  = A0;\nconst int DRY_VALUE = 1023; // Calibrate in dry soil/air\nconst int WET_VALUE = 350;  // Calibrate in wet soil\nBlynkTimer timer;\n\nvoid readSoil() {\n  int raw = analogRead(SOIL_PIN);\n  int pct = map(raw, DRY_VALUE, WET_VALUE, 0, 100);\n  pct = constrain(pct, 0, 100);\n  Serial.print("Raw ADC: ");\n  Serial.print(raw);\n  Serial.print(" -> Moisture: ");\n  Serial.print(pct);\n  Serial.println("%");\n  Blynk.virtualWrite(V4, pct);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n  timer.setInterval(2000L, readSoil);\n}\n\nvoid loop() {\n  Blynk.run();\n  timer.run();\n}\n',
      procedureSteps: [
        'Power the soil moisture module from 3V3 and connect AO to A0.',
        'Measure and enter dryValue (in dry soil) and wetValue (in saturated soil) before testing.',
        'In the simulator below, sweep raw ADC from 1023 (dry) down to 200 (very wet) and adjust dryValue/wetValue calibration.',
        'Verify that values outside [wetValue..dryValue] clamp cleanly to 0% or 100%.'
      ],
      whatToVary: ['Soil Raw ADC (0 to 1023)', 'Calibration dryValue (700 to 1023)', 'Calibration wetValue (150 to 600)'],
      whatToObserve: ['Moisture % rises as Raw ADC drops', 'Values below wetValue clamp to 100% with calibration warning', 'Blynk V4 gauge tracks percentage live'],
      obsColumns: ['Raw ADC', 'A0 Voltage (V)', 'Dry / Wet Cal', 'Moisture (%)'],
      workedExample: 'With dryValue = 1023, wetValue = 350, raw = 686: pct = round((686 − 1023) × 100 / (350 − 1023)) = round(33700 / 673) = 50%.',
      expectedResult: 'Calibrated soil moisture percentage (0–100%) updates accurately on Serial Monitor and Blynk V4.',
      conclusion: 'ESP8266 10-bit ADC soil moisture measurement with two-point calibration and clamping was verified.',
      viva: [
        { q: 'Why does the raw ADC value decrease when the soil becomes wetter?', a: 'Water lowers the resistance between the probe electrodes, pulling the voltage divider output lower.' },
        { q: 'Why is constrain(pct, 0, 100) needed after map()?', a: 'Arduino map() does not clamp out-of-range inputs; if raw drops below wetValue, map() would return > 100%.' },
        { q: 'How many analog input pins does ESP8266 NodeMCU have?', a: 'Only one (A0), with 10-bit resolution (0–1023).' },
        { q: 'Why are capacitive soil moisture sensors preferred over resistive probes for long-term use?', a: 'Resistive probes corrode via electrolysis when DC current flows through wet soil; capacitive probes have no exposed copper.' },
        { q: 'What happens if you power the soil module from 5 V and wire AO directly to A0?', a: 'In dry soil AO can reach 5 V, exceeding NodeMCU A0 max 3.3 V and risking ADC damage.' }
      ]
    },

    10: {
      id: 10,
      section: 'II. Basic interfacing programming using ESP8266 and Blynk IoT',
      shortTitle: 'SG90 Servo Motor Control (0°–180°) via Blynk IoT',
      aim: 'Interface servo motor with ESP8266 and rotate it (0 to 180 degrees)',
      mode: 'blynk_servo',
      highlightPins: ['D5', 'VIN', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        'SG90 micro servo motor (Orange=PWM, Red=+5V, Brown=GND)',
        'External 5 V power supply (recommended; >= 500 mA) with common GND',
        'Breadboard, jumper wires, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D5', 'GND']); }, 'Generates 50 Hz servo PWM (500–2400 µs) on D5 (GPIO14) using Servo.h.'),
        compCard('SG90 Micro Servo', E.svgSG90Servo, '50 Hz control signal (20 ms period); 500 µs ≈ 0°, 1450 µs ≈ 90°, 2400 µs ≈ 180°. Power from 5 V, NEVER 3V3!')
      ],
      steps: [
        { from: 'External 5 V Supply (+5 V)', to: 'SG90 Red Wire (+5 V)', text: 'Power the servo from 5 V (not NodeMCU 3V3, which cannot handle servo stall current).' },
        { from: 'External 5 V GND', to: 'SG90 Brown Wire & NodeMCU GND', text: 'Tie servo GND, external 5 V GND, and NodeMCU GND together (common ground is mandatory!).' },
        { from: 'NodeMCU D5 (GPIO14)', to: 'SG90 Orange/Yellow Signal Wire', text: 'Connect PWM signal wire to safe pin D5 (GPIO14).' },
        { from: 'Blynk IoT Datastream', to: 'Virtual Pin V5 (Integer, 0–180°)', text: 'Attach a Slider widget (0 to 180) to V5.' }
      ],
      theory: 'Standard hobby servos like the SG90 expect a 50 Hz PWM signal (20 ms period). Pulse width maps linearly to shaft angle: approximately 500 µs for 0°, 1450 µs for 90°, and 2400 µs for 180° (call servo.attach(D5, 500, 2400) so the ESP8266 Servo library uses the full 0–180° SG90 travel). Always power the servo from 5 V with a common ground to prevent ESP8266 brownout resets.',
      code: '// Exp 10: SG90 Servo Motor (0-180 deg) via Blynk IoT (V5)\n#define BLYNK_TEMPLATE_ID   "TMPL00000007"\n#define BLYNK_TEMPLATE_NAME "ESP8266 Servo Control"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n#include <Servo.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\nconst int SERVO_PIN = D5; // GPIO14\nServo myServo;\n\nBLYNK_WRITE(V5) {\n  int angle = constrain(param.asInt(), 0, 180);\n  myServo.write(angle);\n  Serial.print("Servo Angle: ");\n  Serial.print(angle);\n  Serial.println(" deg");\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  myServo.attach(SERVO_PIN, 500, 2400); // SG90 0-180 deg pulse limits\n  myServo.write(90);\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n}\n\nvoid loop() {\n  Blynk.run();\n}\n',
      procedureSteps: [
        'Connect SG90 Red→+5 V external supply, Brown→common GND with NodeMCU, Orange→D5 (GPIO14).',
        'Create Datastream V5 (Integer, 0–180) and add a Slider widget in Blynk IoT.',
        'Move the V5 angle slider across 0°, 45°, 90°, 135°, and 180° in the simulator below.',
        'Observe the animated servo horn rotation, exact pulse width (µs), and 50 Hz duty cycle (%).'
      ],
      whatToVary: ['Blynk V5 Angle Slider (0° to 180°)', 'Quick preset buttons (0°, 90°, 180°)', 'Wi-Fi state (Online / Offline)'],
      whatToObserve: ['Servo horn rotates smoothly to target angle', 'Pulse width = 500 + (angle/180) × 1900 µs', 'Duty cycle = pulseUs / 20000 × 100% at 50 Hz'],
      obsColumns: ['Target Angle (°)', 'Pulse Width (µs)', 'Duty Cycle (%)', 'Horn Position'],
      workedExample: 'At 90°: pulseUs = 500 + (90/180) × (2400 − 500) = 1450 µs; duty cycle at 50 Hz (20,000 µs) = 1450 / 20000 = 7.25%.',
      expectedResult: 'The SG90 servo rotates accurately from 0° to 180° in response to Blynk Slider V5.',
      conclusion: 'Servo motor PWM control (50 Hz, 500–2400 µs) with ESP8266 and Blynk IoT was verified.',
      viva: [
        { q: 'What PWM frequency and pulse width range does an SG90 servo use?', a: '50 Hz (20 ms period), with roughly 500 µs for 0° and 2400 µs for 180°.' },
        { q: 'Why must the SG90 servo NOT be powered from NodeMCU 3V3?', a: 'SG90 requires 4.8–6 V and draws 200–500 mA spikes that brown out the 3.3 V regulator and reset the ESP8266.' },
        { q: 'Why is a common ground required when using an external 5 V supply for the servo?', a: 'The PWM signal on D5 is referenced to NodeMCU GND; without a shared GND, the servo sees floating/garbled pulses.' },
        { q: 'What are the three wire colours on an SG90 servo?', a: 'Orange (or Yellow) = PWM Signal, Red = +5 V, Brown (or Black) = GND.' },
        { q: 'Why pass (500, 2400) to myServo.attach(D5, 500, 2400)?', a: 'Default attach() limits may restrict SG90 travel to ~140°; specifying 500–2400 µs achieves full 0–180° travel.' }
      ]
    },

    11: {
      id: 11,
      section: 'III. Application development using ESP8266 and Blynk IoT',
      shortTitle: 'Auto Temperature-Controlled Fan with Hysteresis & IoT',
      aim: 'Interface temperature sensor with ESP8266 and turn on the fan when temperature exceeds the threshold level, and observe the status of temperature and fan through IoT',
      mode: 'blynk_fan_hyst',
      highlightPins: ['D2', 'D1', '3V3', 'VIN', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        'DHT11 temperature sensor',
        '5 V opto-isolated relay module + 5 V / 12 V DC cooling fan',
        'Breadboard, jumper wires, smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D2', 'D1', '3V3', 'GND']); }, 'Reads DHT11 on D2, runs hysteresis controller, drives Relay/Fan on D1, publishes V1 (Temp) & V6 (Fan LED).'),
        compCard('DHT11 + Relay + Fan', E.svgFanLoad, 'Hysteresis band (ON >= T_high, OFF <= T_high − H) prevents rapid relay chatter near threshold.')
      ],
      steps: [
        { from: 'DHT11 (VCC, DATA, GND)', to: 'NodeMCU 3V3, D2 (GPIO4), GND', text: 'Wire the DHT11 temperature sensor to 3V3, D2, and GND.' },
        { from: 'Relay Module (VCC, IN, GND)', to: 'VIN (5 V), D1 (GPIO5), GND', text: 'Wire the relay control pin to safe pin D1 (GPIO5).' },
        { from: 'Fan Power (+)', to: 'Relay COM -> NO -> Fan (+)', text: 'Switch the fan supply through Relay COM and NO.' },
        { from: 'Blynk IoT Datastreams', to: 'V1 (Temp), V6 (Fan Status), V7 (Threshold)', text: 'Monitor temperature & fan status live and optionally tune threshold from Blynk.' }
      ],
      theory: 'A simple comparator (if T > 32 turn ON else OFF) causes relay chatter when noisy readings hover around 32 °C. Adding hysteresis solves this: Fan turns ON when T >= T_high, and stays ON until T drops to T <= (T_high − H). Inside the deadband (T_high − H < T < T_high), the fan holds its previous state.',
      code: '// Exp 11: Temperature-Controlled Fan with Hysteresis + Blynk IoT\n#define BLYNK_TEMPLATE_ID   "TMPL00000008"\n#define BLYNK_TEMPLATE_NAME "ESP8266 Smart Fan"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n#include <DHT.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\n#define DHTPIN  D2\n#define DHTTYPE DHT11\nconst int RELAY_PIN = D1; // GPIO5\nconst bool RELAY_ACTIVE_LOW = true;\n\nDHT dht(DHTPIN, DHTTYPE);\nBlynkTimer timer;\nfloat thresholdHigh = 32.0;\nconst float HYSTERESIS = 2.0; // Turns OFF at <= 30.0 C\nbool fanOn = false;\n\nBLYNK_WRITE(V7) { thresholdHigh = param.asFloat(); }\n\nvoid controlFan() {\n  float t = dht.readTemperature();\n  if (isnan(t)) {\n    Serial.println("DHT11 read failed — holding fan state.");\n    return;\n  }\n  if (t >= thresholdHigh) fanOn = true;\n  else if (t <= thresholdHigh - HYSTERESIS) fanOn = false;\n\n  int level = RELAY_ACTIVE_LOW ? (fanOn ? LOW : HIGH) : (fanOn ? HIGH : LOW);\n  digitalWrite(RELAY_PIN, level);\n  Blynk.virtualWrite(V1, t);\n  Blynk.virtualWrite(V6, fanOn ? 255 : 0); // Blynk LED widget\n  Serial.print("T="); Serial.print(t); Serial.print(" C | Fan="); Serial.println(fanOn ? "ON" : "OFF");\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(RELAY_PIN, OUTPUT);\n  digitalWrite(RELAY_PIN, RELAY_ACTIVE_LOW ? HIGH : LOW);\n  dht.begin();\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n  timer.setInterval(2000L, controlFan);\n}\n\nvoid loop() {\n  Blynk.run();\n  timer.run();\n}\n',
      procedureSteps: [
        'Wire DHT11 to D2 and Relay+Fan to D1 (matching active-LOW / active-HIGH polarity).',
        'Set Threshold T_high = 32 °C and Hysteresis H = 2 °C (so T_low = 30 °C).',
        'In the simulator below, raise temperature past 32 °C (fan turns ON), then lower to 31 °C (fan stays ON in deadband!), then lower to 30 °C (fan turns OFF).',
        'Confirm both the fan rotor animation and the Blynk V1/V6 dashboard widgets update together.'
      ],
      whatToVary: ['Ambient temperature (20 °C to 45 °C)', 'Threshold T_high (25 °C to 40 °C)', 'Hysteresis margin H (0 °C to 5 °C)'],
      whatToObserve: ['Fan turns ON at T >= T_high', 'Fan holds previous state inside deadband (T_high − H, T_high)', 'Fan turns OFF at T <= T_high − H; Blynk V1 and V6 update live'],
      obsColumns: ['Temp (°C)', 'T_high / T_low', 'Controller Region', 'Fan & Blynk V6'],
      workedExample: 'With T_high = 32 °C, H = 2 °C (T_low = 30 °C): 33 °C -> ON; cool to 31 °C -> still ON (deadband hold); cool to 30 °C -> OFF; warm to 31 °C -> still OFF.',
      expectedResult: 'The fan switches ON above threshold, avoids relay chatter via hysteresis, and reports temperature & fan status to Blynk IoT.',
      conclusion: 'Closed-loop temperature-based fan automation with hysteresis and IoT telemetry was implemented and verified.',
      viva: [
        { q: 'Why do we add hysteresis to a temperature-controlled fan?', a: 'To prevent rapid ON/OFF relay chattering when sensor readings fluctuate by ±1 °C around the threshold.' },
        { q: 'If T_high = 32 °C and hysteresis = 2 °C, at what temperature does the fan turn OFF?', a: 'At or below 30 °C (T_high − 2 °C).' },
        { q: 'What should the controller do if dht.readTemperature() returns NaN?', a: 'Log a fault and hold the previous safe state rather than comparing NaN or flickering the relay.' },
        { q: 'Why does Blynk.virtualWrite(V6, fanOn ? 255 : 0) send 255 for ON?', a: 'The Blynk LED widget uses brightness 0 (OFF) to 255 (full brightness ON) in classic/compat mode, or 0/1 for integer status.' },
        { q: 'Can the fan operate automatically even if Wi-Fi temporarily drops?', a: 'Yes, if the control loop uses non-blocking reconnect logic; Blynk.begin() blocks on initial boot, whereas Blynk.config() + manual Wi-Fi reconnect allows offline autonomy.' }
      ]
    },

    12: {
      id: 12,
      section: 'III. Application development using ESP8266 and Blynk IoT',
      shortTitle: 'ESP8266 Local Web Server for LED Control',
      aim: 'Build a web server on ESP8266 to control LED',
      mode: 'web_server',
      highlightPins: ['D1', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        '5 mm LED + 220 Ω resistor',
        'Breadboard, jumper wires',
        'Phone or PC connected to the SAME 2.4 GHz Wi-Fi network (no Blynk cloud required)'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D1', 'GND']); }, 'Runs ESP8266WebServer on HTTP port 80; prints DHCP IP address to Serial Monitor.'),
        compCard('LED + 220 Ω Resistor', E.svgLEDModule, 'Controlled via HTTP GET /led/on and /led/off routes on D1 (GPIO5).')
      ],
      steps: [
        { from: 'NodeMCU D1 (GPIO5)', to: '220 Ω -> LED Anode -> Cathode -> GND', text: 'Wire the LED and 220 Ω current-limiting resistor to D1 and GND.' },
        { from: 'WiFi.begin(ssid, pass)', to: 'Serial Monitor (115200 baud)', text: 'Upload the sketch and read the assigned DHCP IP address (e.g., 192.168.1.42) from Serial Monitor.' },
        { from: 'Phone/PC Browser (Same Wi-Fi)', to: 'http://<ESP_IP>/', text: 'Open the IP address in any browser on the same local Wi-Fi network.' },
        { from: 'HTTP Routes', to: '/led/on & /led/off', text: 'Click ON/OFF buttons to send GET /led/on or GET /led/off to port 80.' }
      ],
      theory: 'Using the built-in ESP8266WebServer library, the NodeMCU acts as an HTTP server on TCP port 80 over your local Wi-Fi LAN (no external cloud needed). When a client requests GET /led/on or GET /led/off, server.handleClient() dispatches the matching C++ handler, updates GPIO5, and returns an HTML response with status 200 OK (or 404 Not Found for unknown paths).',
      code: '// Exp 12: Local HTTP Web Server on ESP8266 (Port 80)\n#include <ESP8266WiFi.h>\n#include <ESP8266WebServer.h>\n\nconst char* ssid = "YourWiFiName";\nconst char* pass = "YourWiFiPassword";\nconst int LED_PIN = D1; // GPIO5\n\nESP8266WebServer server(80);\nbool ledState = false;\n\nString buildPage() {\n  String html = "<!DOCTYPE html><html><body><h1>ESP8266 LED Server</h1>";\n  html += "<p>LED is <b>" + String(ledState ? "ON" : "OFF") + "</b></p>";\n  html += "<p><a href=\\"/led/on\\">Turn ON</a> | <a href=\\"/led/off\\">Turn OFF</a></p>";\n  html += "</body></html>";\n  return html;\n}\n\nvoid handleRoot() { server.send(200, "text/html", buildPage()); }\nvoid handleOn()   { ledState = true;  digitalWrite(LED_PIN, HIGH); server.send(200, "text/html", buildPage()); }\nvoid handleOff()  { ledState = false; digitalWrite(LED_PIN, LOW);  server.send(200, "text/html", buildPage()); }\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(LED_PIN, OUTPUT);\n  digitalWrite(LED_PIN, LOW);\n  WiFi.begin(ssid, pass);\n  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }\n  Serial.print("\\nConnected! Open http://");\n  Serial.println(WiFi.localIP());\n\n  server.on("/", handleRoot);\n  server.on("/led/on", handleOn);\n  server.on("/led/off", handleOff);\n  server.begin();\n}\n\nvoid loop() {\n  server.handleClient();\n}\n',
      procedureSteps: [
        'Wire LED + 220 Ω resistor to D1 (GPIO5) and GND.',
        'Upload the sketch and note the DHCP IP address printed on Serial Monitor at 115200 baud.',
        'In the simulated browser below, navigate to /, /led/on, /led/off, /status, or an invalid route (e.g., /test) to verify HTTP 200 vs 404 responses.',
        'Toggle Wi-Fi Offline to confirm local browser requests time out when disconnected.'
      ],
      whatToVary: ['Requested URL route (/, /led/on, /led/off, /status, /invalid)', 'Wi-Fi connection (Online / Offline)'],
      whatToObserve: ['DHCP IP printed in Serial Monitor at boot', 'GET /led/on returns HTTP 200 and lights LED on D1', 'Unknown route returns HTTP 404 Not Found', 'HTTP request log records every request and status'],
      obsColumns: ['HTTP Request', 'Status Code', 'GPIO5 Level', 'LED State'],
      workedExample: 'Browser requests GET http://192.168.1.42/led/on -> server responds HTTP 200 OK, sets GPIO5 = HIGH (3.3 V), LED turns ON.',
      expectedResult: 'The ESP8266 serves a web page on port 80 and switches the LED ON/OFF reliably via local browser requests.',
      conclusion: 'A standalone local HTTP web server on ESP8266 (port 80) was built and tested without any cloud dependency.',
      viva: [
        { q: 'Why must your phone or PC be on the same Wi-Fi network as the ESP8266?', a: 'The ESP8266 receives a private LAN IP (e.g., 192.168.x.x) that is only routable inside that local network.' },
        { q: 'What port does standard HTTP use in ESP8266WebServer server(80)?', a: 'TCP port 80, so browsers do not need to type a port number after the IP.' },
        { q: 'What does server.handleClient() do inside loop()?', a: 'It listens for incoming HTTP requests and invokes the matching server.on() route handler.' },
        { q: 'How do you find the ESP8266 IP address after uploading?', a: 'Open Serial Monitor at 115200 baud and read the address printed by WiFi.localIP().' },
        { q: 'What HTTP status code is returned for an unregistered URL path?', a: '404 Not Found.' }
      ]
    },

    13: {
      id: 13,
      section: 'III. Application development using ESP8266 and Blynk IoT',
      shortTitle: '3-Sensor Smart Plant & Tank Prototype (Blynk IoT)',
      aim: 'Build any small prototype by using any three sensors mentioned above and Blynk IoT',
      mode: 'blynk_prototype',
      highlightPins: ['D2', 'D5', 'D6', 'A0', 'D1', '3V3', 'VIN', 'GND'],
      apparatus: [
        'NodeMCU 1.0 (ESP-12E)',
        'Sensor 1: DHT11 (ambient temperature & humidity on D2)',
        'Sensor 2: HC-SR04 + 1 kΩ/2 kΩ ECHO divider (water tank level on D5/D6)',
        'Sensor 3: Soil moisture sensor (on A0)',
        'Actuator: 5 V opto-isolated relay module (pump on D1), smartphone with Blynk IoT app'
      ],
      components: [
        compCard('NodeMCU 1.0 (ESP-12E)', function () { return E.svgNodeMCU(['D1', 'D2', 'D5', 'D6', 'A0']); }, 'Uses 5 safe pins (D1, D2, D5, D6, A0) — zero boot-strap conflicts! (3-sensor choice is flexible per lab manual.)'),
        compCard('DHT11 + HC-SR04 + Soil + Relay', E.svgSoilSensor, 'Combines climate (V1/V2), tank water level (V3), soil moisture % (V4), and automatic/manual pump control (V0/V6).')
      ],
      steps: [
        { from: 'DHT11', to: '3V3, D2 (GPIO4), GND', text: 'Wire Sensor 1 (DHT11) for ambient temperature & humidity.' },
        { from: 'HC-SR04 (Tank Top)', to: 'VIN(5V), D5(TRIG), D6(ECHO via 1k/2k), GND', text: 'Wire Sensor 2 (HC-SR04) to measure tank air gap and compute water level %.' },
        { from: 'Soil Moisture Sensor', to: '3V3, A0, GND', text: 'Wire Sensor 3 (Soil Moisture AO) to NodeMCU A0.' },
        { from: 'Pump Relay', to: 'VIN(5V), D1 (GPIO5), GND', text: 'Wire Pump Relay to D1: auto-irrigates when soil < 35% AND tank is NOT empty (dry-run protection!).' }
      ],
      theory: 'This 3-sensor Smart Plant & Tank Irrigation Prototype integrates DHT11 (T & %RH), HC-SR04 (tank level from air gap: level% = clamp((tankHeight − dist) / tankHeight × 100)), and Soil Moisture (0–100%). In Auto mode, the pump turns ON when soil moisture drops below 35% ONLY IF tank level >= 15% (dry-run protection), and stops above 55% (hysteresis). Note: the syllabus allows any three sensors from Experiments 5–9; check your lab manual if a different trio is preferred.',
      code: '// Exp 13: 3-Sensor Smart Plant & Tank Monitor (DHT11 + HC-SR04 + Soil + Pump)\n#define BLYNK_TEMPLATE_ID   "TMPL00000009"\n#define BLYNK_TEMPLATE_NAME "ESP8266 Smart Plant"\n#define BLYNK_AUTH_TOKEN    "YourAuthToken"\n\n#include <ESP8266WiFi.h>\n#include <BlynkSimpleEsp8266.h>\n#include <DHT.h>\n\nchar ssid[] = "YourWiFiName";\nchar pass[] = "YourWiFiPassword";\n#define DHTPIN  D2\n#define DHTTYPE DHT11\nconst int TRIG_PIN  = D5;\nconst int ECHO_PIN  = D6;\nconst int SOIL_PIN  = A0;\nconst int PUMP_PIN  = D1;\nconst float TANK_HEIGHT_CM = 30.0;\n\nDHT dht(DHTPIN, DHTTYPE);\nBlynkTimer timer;\nbool pumpOn = false;\n\nvoid updatePrototype() {\n  float t = dht.readTemperature();\n  float h = dht.readHumidity();\n\n  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);\n  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);\n  digitalWrite(TRIG_PIN, LOW);\n  unsigned long dur = pulseIn(ECHO_PIN, HIGH, 30000UL);\n  float cCmUs = (331.3 + 0.606 * (isnan(t) ? 25.0 : t)) / 10000.0;\n  float dist = (dur > 0) ? (dur * cCmUs / 2.0) : TANK_HEIGHT_CM;\n  int tankPct = constrain((int)(((TANK_HEIGHT_CM - dist) / TANK_HEIGHT_CM) * 100.0), 0, 100);\n\n  int soilPct = constrain((int)map(analogRead(SOIL_PIN), 1023, 350, 0, 100), 0, 100);\n\n  if (tankPct < 15) pumpOn = false;             // Dry-run safety cutoff\n  else if (soilPct < 35) pumpOn = true;         // Irrigate dry soil\n  else if (soilPct > 55) pumpOn = false;        // Hysteresis stop\n\n  digitalWrite(PUMP_PIN, pumpOn ? LOW : HIGH);  // Active-LOW relay\n  if (!isnan(t)) Blynk.virtualWrite(V1, t);\n  if (!isnan(h)) Blynk.virtualWrite(V2, h);\n  Blynk.virtualWrite(V3, tankPct);\n  Blynk.virtualWrite(V4, soilPct);\n  Blynk.virtualWrite(V6, pumpOn ? 255 : 0);\n}\n\nvoid setup() {\n  Serial.begin(115200);\n  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT);\n  pinMode(PUMP_PIN, OUTPUT); digitalWrite(PUMP_PIN, HIGH);\n  dht.begin();\n  Blynk.begin(BLYNK_AUTH_TOKEN, ssid, pass);\n  timer.setInterval(2000L, updatePrototype);\n}\n\nvoid loop() {\n  Blynk.run();\n  timer.run();\n}\n',
      procedureSteps: [
        'Verify all 5 used pins (D1, D2, D5, D6, A0) have no pin conflicts and avoid boot-strap pins D3, D4, D8.',
        'Create 5 Blynk Datastreams: V1 Temp, V2 Humidity, V3 Tank Level %, V4 Soil %, V6 Pump Status.',
        'In the simulator below, lower soil moisture below 35% with tank level > 15% and verify the pump turns ON.',
        'Increase ultrasonic air-gap distance so tank level drops below 15% and verify dry-run protection cuts the pump OFF immediately.'
      ],
      whatToVary: ['Ambient Temperature & Humidity (DHT11)', 'Tank Air-Gap Distance (2–35 cm, HC-SR04)', 'Soil Raw ADC (350–1023)', 'Wi-Fi state'],
      whatToObserve: ['All 3 sensors report simultaneously to Blynk V1–V4', 'Pump turns ON when Soil < 35% and Tank >= 15%', 'Dry-run cutoff forces Pump OFF when Tank < 15%'],
      obsColumns: ['Temp/Hum', 'Tank Level (%)', 'Soil (%)', 'Pump & Safety Rule'],
      workedExample: 'Tank height = 30 cm, air gap = 6 cm -> Tank = 80%; Soil raw = 850 -> Soil = 26% (< 35%) -> Pump ON. If air gap = 27 cm -> Tank = 10% (< 15%) -> Dry-run cutoff: Pump OFF.',
      expectedResult: 'All three sensors publish live data to Blynk IoT and drive safe, hysteretic pump automation with dry-run protection.',
      conclusion: 'Multi-sensor IoT integration on ESP8266 with safe pin allocation, BlynkTimer scheduling, and fail-safe pump logic was verified.',
      viva: [
        { q: 'Why did we choose D1, D2, D5, D6, and A0 for this 3-sensor prototype?', a: 'All five are safe NodeMCU pins with zero boot-strap or SPI-flash conflicts.' },
        { q: 'What is dry-run protection in the smart irrigation prototype?', a: 'Using the ultrasonic tank level sensor to prevent the water pump from running when the tank is nearly empty (< 15%).' },
        { q: 'Why use one BlynkTimer callback every 2 s instead of delay() between sensors?', a: 'It respects the DHT11 1 Hz limit while keeping Blynk.run() responsive.' },
        { q: 'How can you add more analog sensors if ESP8266 only has one A0 pin?', a: 'Use an external I2C ADC module (such as ADS1115 on D1/D2) or an analog multiplexer (CD4051).' },
        { q: 'What happens if the DHT11 fails during operation?', a: 'isnan(t) skips V1/V2 updates and falls back to 25 °C for speed-of-sound compensation so tank and soil sensing keep working.' }
      ]
    }
  };

  // --- Renderer ---
  function mountExperiment(expId) {
    var exp = EXPS[expId];
    var rootEl = document.getElementById('exp-root');
    if (!exp || !rootEl) return;

    var prevLink = expId > 1 ? '<a class="btn btn-sm" href="exp-' + String(expId - 1).padStart(2, '0') + '.html">&larr; Exp ' + (expId - 1) + '</a>' : '';
    var nextLink = expId < 13 ? '<a class="btn btn-sm btn-primary" href="exp-' + String(expId + 1).padStart(2, '0') + '.html">Exp ' + (expId + 1) + ' &rarr;</a>' : '';

    var safetyBanner = exp.safetyHtml ? '<div class="callout callout-err" style="margin-bottom:1rem;border-width:2px;">' + exp.safetyHtml + '</div>' : '';

    var compCardsHtml = exp.components.map(function (c) {
      return '<div class="comp-card">' +
        '<h4>' + escHtml(c.name) + '</h4>' +
        '<div class="comp-svg">' + c.svgFn() + '</div>' +
        '<p class="comp-role">' + escHtml(c.role) + '</p>' +
      '</div>';
    }).join('');

    var vivaHtml = exp.viva.map(function (v, idx) {
      return '<div class="viva-item">' +
        '<p><strong>Q' + (idx + 1) + '.</strong> ' + escHtml(v.q) + '</p>' +
        '<button type="button" class="btn btn-sm viva-toggle" data-viva="' + idx + '">Show answer</button>' +
        '<div class="viva-ans" id="viva-ans-' + idx + '" hidden>' + escHtml(v.a) + '</div>' +
      '</div>';
    }).join('');

    rootEl.innerHTML =
      '<div class="breadcrumb"><a href="../index.html">Subjects</a> / <a href="index.html">IoT and Sensors Lab</a> / Experiment ' + exp.id + '</div>' +
      '<div class="card-header" style="border:none;padding:0;margin-bottom:0.6rem;">' +
        '<div><span class="badge badge-pass">' + escHtml(exp.section) + '</span>' +
        '<h1 style="margin-top:0.35rem;">Experiment ' + exp.id + ': ' + escHtml(exp.shortTitle) + '</h1></div>' +
        '<div class="btn-group no-print">' + prevLink + nextLink + '</div>' +
      '</div>' +
      safetyBanner +

      // Section 1: Aim & Apparatus
      '<section class="card">' +
        '<h2>1. Aim and Apparatus</h2>' +
        '<p><strong>Aim:</strong> ' + escHtml(exp.aim) + '</p>' +
        '<h3>Apparatus &amp; Software Required</h3>' +
        '<ul>' + exp.apparatus.map(function (a) { return '<li>' + escHtml(a) + '</li>'; }).join('') + '</ul>' +
      '</section>' +

      // Section 2: Component Visualisation
      '<section class="card">' +
        '<h2>2. Component Visualisation &amp; Pinouts</h2>' +
        '<p style="font-size:0.88rem;color:var(--ink-muted);">Click any pin on the NodeMCU diagram to inspect its GPIO number, function, and boot-strap safety rule.</p>' +
        '<div class="comp-grid">' + compCardsHtml + '</div>' +
        '<div id="pin-inspector" class="callout callout-info" style="margin-top:0.75rem;">Tip: Click any highlighted or coloured pin on the NodeMCU board SVG above to view its exact GPIO mapping and voltage warning.</div>' +
      '</section>' +

      // Section 3: Step-by-Step Wiring / Workflow Tutorial
      '<section class="card">' +
        '<div class="card-header"><h2>3. Step-by-Step Connection &amp; Setup Tutorial</h2><span class="mono" id="tut-counter">Step 1 of ' + exp.steps.length + '</span></div>' +
        '<div id="tut-active" class="callout callout-info"></div>' +
        '<div class="btn-group no-print" style="margin:0.6rem 0;">' +
          '<button type="button" class="btn btn-sm" id="tut-prev">&larr; Previous</button>' +
          '<button type="button" class="btn btn-sm btn-primary" id="tut-next">Next &rarr;</button>' +
          '<button type="button" class="btn btn-sm" id="tut-all">Show all</button>' +
        '</div>' +
        '<div class="table-wrap"><table><thead><tr><th>Step</th><th>From / Menu</th><th>To / Target</th><th>Instruction</th></tr></thead><tbody id="tut-tbody"></tbody></table></div>' +
      '</section>' +

      // Section 4: Full Experiment Procedure & Printable Record
      '<section class="card">' +
        '<div class="card-header"><h2>4. Experiment Procedure &amp; Lab Record</h2><button type="button" class="btn btn-sm no-print" id="print-record-btn">Print Lab Record</button></div>' +
        '<h3>Theory &amp; Governing Equations</h3><p>' + escHtml(exp.theory) + '</p>' +
        '<h3>Arduino C++ Sketch (ESP8266)</h3>' +
        '<p style="font-size:0.84rem;color:var(--ink-muted);">Replace <code>YourAuthToken</code>, <code>YourWiFiName</code>, and <code>YourWiFiPassword</code> with your own lab credentials. Menus and library versions vary slightly across Arduino IDE / Blynk updates.</p>' +
        '<pre class="code-box"><code>' + escHtml(exp.code) + '</code></pre>' +
        '<h3>Procedure Steps</h3><ol>' + exp.procedureSteps.map(function (s) { return '<li>' + escHtml(s) + '</li>'; }).join('') + '</ol>' +
        '<div class="two-col">' +
          '<div><h3>What to Vary</h3><ul>' + exp.whatToVary.map(function (v) { return '<li>' + escHtml(v) + '</li>'; }).join('') + '</ul></div>' +
          '<div><h3>What to Observe</h3><ul>' + exp.whatToObserve.map(function (v) { return '<li>' + escHtml(v) + '</li>'; }).join('') + '</ul></div>' +
        '</div>' +
        '<div class="card-header" style="margin-top:0.85rem;"><h3>Observation Table</h3><div class="btn-group no-print"><button type="button" class="btn btn-sm btn-primary" id="obs-fill-btn">Fill from simulation</button><button type="button" class="btn btn-sm" id="obs-clear-btn">Clear</button></div></div>' +
        '<div class="table-wrap"><table><thead><tr><th>#</th>' + exp.obsColumns.map(function (c) { return '<th>' + escHtml(c) + '</th>'; }).join('') + '</tr></thead><tbody id="obs-tbody"></tbody></table></div>' +
        '<h3>Worked Example</h3><div class="formula-box">' + escHtml(exp.workedExample) + '</div>' +
        '<h3>Expected Result</h3><p>' + escHtml(exp.expectedResult) + '</p>' +
        '<h3>Conclusion</h3><p>' + escHtml(exp.conclusion) + '</p>' +
        '<h3>Viva Questions</h3>' + vivaHtml +
      '</section>' +

      // Section 5: Live Simulator
      '<section class="card">' +
        '<div class="card-header"><h2>5. Live Interactive Simulator</h2><span class="badge badge-warn">Simulation only: does not connect to the real Blynk cloud</span></div>' +
        '<div id="iot-sim-mount"></div>' +
      '</section>' +

      '<div class="btn-group no-print" style="justify-content:space-between;margin-top:1rem;">' + prevLink + '<a class="btn btn-sm" href="index.html">All IoT Experiments</a>' + nextLink + '</div>';

    // Wire interactive NodeMCU pin click inspector
    var pinInspector = rootEl.querySelector('#pin-inspector');
    rootEl.querySelectorAll('.mcu-pin').forEach(function (g) {
      g.addEventListener('click', function () {
        var idx = parseInt(g.getAttribute('data-pin-idx'), 10);
        var p = E.NODEMCU_PINS[idx];
        if (p && pinInspector) {
          pinInspector.className = 'callout ' + (p.safe ? 'callout-info' : 'callout-warn');
          pinInspector.innerHTML = '<strong>Pin ' + escHtml(p.label) + ' (' + escHtml(p.gpio) + ')</strong> — ' + escHtml(p.note);
        }
      });
    });

    // Wire Tutorial stepper
    var tutIdx = 0;
    var showAll = false;
    function renderTut() {
      var s = exp.steps[tutIdx];
      rootEl.querySelector('#tut-counter').textContent = showAll ? ('All ' + exp.steps.length + ' steps') : ('Step ' + (tutIdx + 1) + ' of ' + exp.steps.length);
      rootEl.querySelector('#tut-active').innerHTML = '<strong>Step ' + (tutIdx + 1) + ' (' + escHtml(s.from) + ' &rarr; ' + escHtml(s.to) + '):</strong> ' + escHtml(s.text);
      var list = showAll ? exp.steps : exp.steps.slice(0, tutIdx + 1);
      rootEl.querySelector('#tut-tbody').innerHTML = list.map(function (st, i) {
        var hl = (!showAll && i === tutIdx) ? ' style="background:var(--accent-soft);font-weight:600;"' : '';
        return '<tr' + hl + '><td class="mono">' + (i + 1) + '</td><td class="mono">' + escHtml(st.from) + '</td><td class="mono">' + escHtml(st.to) + '</td><td>' + escHtml(st.text) + '</td></tr>';
      }).join('');
    }
    rootEl.querySelector('#tut-prev').addEventListener('click', function () { showAll = false; tutIdx = Math.max(0, tutIdx - 1); renderTut(); });
    rootEl.querySelector('#tut-next').addEventListener('click', function () { showAll = false; tutIdx = Math.min(exp.steps.length - 1, tutIdx + 1); renderTut(); });
    rootEl.querySelector('#tut-all').addEventListener('click', function () { showAll = true; renderTut(); });
    renderTut();

    // Wire Viva toggles & Print
    rootEl.querySelectorAll('.viva-toggle').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ans = rootEl.querySelector('#viva-ans-' + btn.getAttribute('data-viva'));
        var hidden = ans.hasAttribute('hidden');
        if (hidden) { ans.removeAttribute('hidden'); btn.textContent = 'Hide answer'; }
        else { ans.setAttribute('hidden', ''); btn.textContent = 'Show answer'; }
      });
    });
    rootEl.querySelector('#print-record-btn').addEventListener('click', function () { window.print(); });

    // Wire Observation Table
    var obsRows = [];
    var getObsRow = function () { return exp.obsColumns.map(function () { return '—'; }); };
    function renderObs() {
      var tb = rootEl.querySelector('#obs-tbody');
      if (!obsRows.length) {
        tb.innerHTML = '<tr><td colspan="' + (exp.obsColumns.length + 1) + '" style="text-align:center;color:var(--ink-muted);">Click "Fill from simulation" after adjusting values in Section 5 to record a trial.</td></tr>';
        return;
      }
      tb.innerHTML = obsRows.map(function (r, idx) {
        return '<tr><td class="mono">' + (idx + 1) + '</td>' + r.map(function (c) { return '<td contenteditable="true">' + escHtml(c) + '</td>'; }).join('') + '</tr>';
      }).join('');
    }
    rootEl.querySelector('#obs-fill-btn').addEventListener('click', function () {
      obsRows.push(getObsRow());
      renderObs();
    });
    rootEl.querySelector('#obs-clear-btn').addEventListener('click', function () { obsRows = []; renderObs(); });
    renderObs();

    // Mount Experiment-Specific Simulator
    mountSim(rootEl.querySelector('#iot-sim-mount'), exp, function (fn) { getObsRow = fn; });
  }

  function renderTheoMeasTable(rows) {
    return '<div class="table-wrap" style="margin-top:0.75rem;"><table><thead><tr><th>Metric</th><th class="num">Theoretical</th><th class="num">Measured (Sim)</th><th>Status / Note</th></tr></thead><tbody>' +
      rows.map(function (r) {
        var cls = r.warn ? 'badge-warn' : (r.ok === false ? 'badge-fail' : 'badge-pass');
        var lbl = r.warn ? 'CHECK' : (r.ok === false ? 'FAULT' : 'MATCH');
        return '<tr><td>' + escHtml(r.metric) + '</td><td class="num mono">' + escHtml(r.theo) + '</td><td class="num mono">' + escHtml(r.meas) + '</td><td><span class="badge ' + cls + '">' + lbl + '</span> ' + escHtml(r.note || '') + '</td></tr>';
      }).join('') +
    '</tbody></table></div>';
  }

  function mountSim(el, exp, setObsCb) {
    var mode = exp.mode;
    var serialLines = ['[Boot] NodeMCU 1.0 (ESP-12E) @ 80 MHz | Serial 115200 baud'];

    function addSerial(msg) {
      serialLines.push(msg);
      if (serialLines.length > 8) serialLines.shift();
    }

    if (mode === 'board_tour') {
      var st = { pinIdx: 16, ledLow: true, a0Volt: 1.65 };
      function drawBoard() {
        var p = E.NODEMCU_PINS[st.pinIdx];
        var raw = Math.round((st.a0Volt / 3.3) * 1023);
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Virtual NodeMCU Controls</h3>' +
              '<label>Inspect Pin: <select id="bt-pin">' + E.NODEMCU_PINS.map(function (x, i) { return '<option value="' + i + '"' + (i === st.pinIdx ? ' selected' : '') + '>' + x.label + ' (' + x.gpio + ')</option>'; }).join('') + '</select></label>' +
              '<label style="margin-top:0.5rem;">Onboard LED (GPIO2/D4 active-LOW): <button type="button" class="btn btn-sm ' + (st.ledLow ? 'btn-primary' : '') + '" id="bt-led">' + (st.ledLow ? 'GPIO2 = LOW (LED ON)' : 'GPIO2 = HIGH (LED OFF)') + '</button></label>' +
              '<label style="margin-top:0.5rem;">A0 Input Voltage: <strong>' + st.a0Volt.toFixed(2) + ' V</strong><input type="range" id="bt-a0" min="0" max="3.3" step="0.05" value="' + st.a0Volt + '"></label>' +
              '<div class="callout ' + (p.safe ? 'callout-info' : 'callout-warn') + '" style="margin-top:0.6rem;"><strong>' + escHtml(p.label + ' / ' + p.gpio) + ':</strong> ' + escHtml(p.note) + '</div>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Board Telemetry &amp; Serial Monitor</h3>' +
              renderTheoMeasTable([
                { metric: 'A0 10-bit ADC', theo: String(Math.round((st.a0Volt / 3.3) * 1023)), meas: String(raw), ok: true, note: '0–3.3 V -> 0–1023' },
                { metric: 'Onboard LED (D4)', theo: st.ledLow ? 'ON (LOW)' : 'OFF (HIGH)', meas: st.ledLow ? 'ON' : 'OFF', ok: true, note: 'Active-LOW' }
              ]) +
              '<pre class="serial-box">' + escHtml(serialLines.join('\n')) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#bt-pin').addEventListener('change', function (e) { st.pinIdx = parseInt(e.target.value, 10); drawBoard(); });
        el.querySelector('#bt-led').addEventListener('click', function () { st.ledLow = !st.ledLow; addSerial('Onboard LED: ' + (st.ledLow ? 'ON (GPIO2=LOW)' : 'OFF (GPIO2=HIGH)')); drawBoard(); });
        el.querySelector('#bt-a0').addEventListener('input', function (e) { st.a0Volt = parseFloat(e.target.value); drawBoard(); });
      }
      setObsCb(function () { var p = E.NODEMCU_PINS[st.pinIdx]; return [p.label, p.gpio, p.note.slice(0, 42) + '...', p.safe ? 'Yes' : 'Avoid/Boot']; });
      drawBoard();
      return;
    }

    if (mode === 'ide_flow') {
      var st2 = { board: 'nodemcu', portOk: true, baud: 115200 };
      function drawIde() {
        var uploadOk = st2.board === 'nodemcu' && st2.portOk;
        var serialOk = uploadOk && st2.baud === 115200;
        var outMsg = !st2.portOk ? 'esptool.FatalError: No serial port detected (check USB data cable / CP2102 driver).' :
          (st2.board !== 'nodemcu' ? 'Error compiling for board Arduino Uno: D4 / ESP8266WiFi.h not found!' :
            (st2.baud !== 115200 ? '??x?~?`?f? (Baud mismatch! Sketch uses 115200, Monitor set to ' + st2.baud + ')' :
              'Arduino IDE + ESP8266 Setup Verified!\nBlink: ON\nBlink: OFF'));
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Arduino IDE Settings</h3>' +
              '<label>Tools &gt; Board: <select id="ide-board"><option value="nodemcu"' + (st2.board === 'nodemcu' ? ' selected' : '') + '>NodeMCU 1.0 (ESP-12E Module)</option><option value="uno"' + (st2.board === 'uno' ? ' selected' : '') + '>Arduino Uno (Wrong Board)</option></select></label>' +
              '<label style="margin-top:0.5rem;">COM Port: <select id="ide-port"><option value="1"' + (st2.portOk ? ' selected' : '') + '>COM4 / ttyUSB0 (Connected)</option><option value="0"' + (!st2.portOk ? ' selected' : '') + '>None (Charge-only cable)</option></select></label>' +
              '<label style="margin-top:0.5rem;">Serial Monitor Baud: <select id="ide-baud"><option value="115200"' + (st2.baud === 115200 ? ' selected' : '') + '>115200 baud (Match)</option><option value="9600"' + (st2.baud === 9600 ? ' selected' : '') + '>9600 baud (Mismatch)</option></select></label>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Compile / Serial Monitor Output</h3>' +
              renderTheoMeasTable([
                { metric: 'Upload Status', theo: 'Success', meas: uploadOk ? 'Uploaded 100%' : 'Failed', ok: uploadOk, note: uploadOk ? 'esptool verified' : 'Fix board/port' },
                { metric: 'Serial Output', theo: 'Readable @ 115200', meas: serialOk ? 'Clean ASCII' : 'Garbled / None', ok: serialOk, warn: uploadOk && !serialOk, note: 'Match Serial.begin(115200)' }
              ]) +
              '<pre class="serial-box">' + escHtml(outMsg) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#ide-board').addEventListener('change', function (e) { st2.board = e.target.value; drawIde(); });
        el.querySelector('#ide-port').addEventListener('change', function (e) { st2.portOk = e.target.value === '1'; drawIde(); });
        el.querySelector('#ide-baud').addEventListener('change', function (e) { st2.baud = parseInt(e.target.value, 10); drawIde(); });
      }
      setObsCb(function () { return [st2.board === 'nodemcu' ? 'NodeMCU 1.0' : 'Arduino Uno', st2.portOk ? 'Connected' : 'Missing', String(st2.baud), (st2.board === 'nodemcu' && st2.portOk && st2.baud === 115200) ? 'OK' : 'Error/Garbled']; });
      drawIde();
      return;
    }

    if (mode === 'blynk_intro') {
      var bus = E.createBlynkBus({ wifiUp: true, authValid: true });
      var v0 = 0, uptime = 1;
      bus.onWrite('V0', function (val) { v0 = val; addSerial('BLYNK_WRITE(V0) received: ' + val); });
      function drawBlynkIntro() {
        var online = bus.isOnline();
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Connection Controls</h3>' +
              '<label><input type="checkbox" id="bi-wifi"' + (online ? ' checked' : '') + '> 2.4 GHz Wi-Fi &amp; Auth Token Online</label>' +
              '<div class="btn-group" style="margin-top:0.6rem;">' +
                '<button type="button" class="btn btn-sm btn-primary" id="bi-v0">Toggle App Switch V0 (Now: ' + v0 + ')</button>' +
                '<button type="button" class="btn btn-sm" id="bi-tick">Trigger BlynkTimer (+1 s -> V1)</button>' +
              '</div>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Simulated Blynk Mobile Dashboard</h3>' +
              '<p>Status: <span class="badge ' + (online ? 'badge-pass' : 'badge-fail') + '">' + (online ? 'ONLINE' : 'OFFLINE') + '</span> &bull; V0 = <strong>' + v0 + '</strong> &bull; V1 (Uptime) = <strong>' + uptime + ' s</strong></p>' +
              renderTheoMeasTable([
                { metric: 'Cloud Link', theo: 'Online', meas: online ? 'Connected' : 'Offline', ok: online, note: '2.4 GHz Wi-Fi + Auth Token' },
                { metric: 'Virtual Pin V0', theo: String(v0), meas: String(bus.getPin('V0') || 0), ok: online, note: online ? 'Delivered' : 'Blocked while offline' }
              ]) +
              '<pre class="serial-box">' + escHtml(serialLines.join('\n')) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#bi-wifi').addEventListener('change', function (e) { bus.setWifi(e.target.checked); addSerial(e.target.checked ? '[WiFi] Connected to Blynk Cloud' : '[WiFi] Disconnected — Device OFFLINE'); drawBlynkIntro(); });
        el.querySelector('#bi-v0').addEventListener('click', function () {
          var next = v0 ? 0 : 1;
          var r = bus.appSend('V0', next);
          if (!r.delivered) addSerial('[Blynk App] Device OFFLINE — V0=' + next + ' not delivered.');
          drawBlynkIntro();
        });
        el.querySelector('#bi-tick').addEventListener('click', function () {
          uptime++;
          var r = bus.virtualWrite('V1', uptime);
          addSerial(r.delivered ? 'Blynk.virtualWrite(V1, ' + uptime + ')' : '[Offline] V1=' + uptime + ' dropped');
          drawBlynkIntro();
        });
      }
      setObsCb(function () { return [bus.isOnline() ? 'Online' : 'Offline', 'Valid', String(v0), bus.isOnline() ? 'Delivered (V1=' + uptime + 's)' : 'Offline/Blocked']; });
      drawBlynkIntro();
      return;
    }

    if (mode === 'blynk_led') {
      var stL = { wifi: true, sw: 0, R: 220 };
      function drawLed() {
        var gpioV = (stL.sw && stL.wifi) ? 3.3 : (stL.sw ? 3.3 : 0);
        var iTheo = stL.sw ? ((3.3 - 2.0) / stL.R) * 1000 : 0;
        var over = iTheo > 12;
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Simulated Blynk App &amp; Hardware</h3>' +
              '<label><input type="checkbox" id="bl-wifi"' + (stL.wifi ? ' checked' : '') + '> Wi-Fi / Blynk Online</label>' +
              '<div class="btn-group" style="margin:0.6rem 0;"><button type="button" class="btn btn-sm ' + (stL.sw ? 'btn-primary' : '') + '" id="bl-sw">Blynk Switch V0: ' + (stL.sw ? 'ON (1)' : 'OFF (0)') + '</button></div>' +
              '<label>Series Resistor R: <strong>' + stL.R + ' Ω</strong><input type="range" id="bl-r" min="100" max="1000" step="20" value="' + stL.R + '"></label>' +
              '<div style="margin-top:0.6rem;display:flex;align-items:center;gap:0.75rem;">' +
                '<span class="led-dot" style="display:inline-block;width:24px;height:24px;border-radius:50%;border:2px solid #132419;background:' + (stL.sw ? '#22c55e;box-shadow:0 0 12px #22c55e' : '#334155') + ';"></span>' +
                '<strong>D1 (GPIO5) LED: ' + (stL.sw ? 'ON' : 'OFF') + '</strong>' +
              '</div>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Measurements &amp; Serial Monitor</h3>' +
              renderTheoMeasTable([
                { metric: 'GPIO5 Voltage', theo: stL.sw ? '3.30 V' : '0.00 V', meas: gpioV.toFixed(2) + ' V', ok: true, note: '3.3 V ESP8266 logic' },
                { metric: 'LED Current', theo: iTheo.toFixed(2) + ' mA', meas: iTheo.toFixed(2) + ' mA', ok: !over, warn: over, note: over ? 'Exceeds 12 mA GPIO limit!' : 'Safe (< 12 mA)' }
              ]) +
              '<pre class="serial-box">' + escHtml(serialLines.join('\n')) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#bl-wifi').addEventListener('change', function (e) { stL.wifi = e.target.checked; addSerial(stL.wifi ? '[WiFi] Online' : '[WiFi] Offline — App cannot control LED'); drawLed(); });
        el.querySelector('#bl-sw').addEventListener('click', function () {
          if (!stL.wifi) { addSerial('[App] Device OFFLINE — V0 command ignored.'); drawLed(); return; }
          stL.sw = stL.sw ? 0 : 1;
          addSerial('BLYNK_WRITE(V0)=' + stL.sw + ' -> D1(GPIO5)=' + (stL.sw ? 'HIGH' : 'LOW'));
          drawLed();
        });
        el.querySelector('#bl-r').addEventListener('input', function (e) { stL.R = parseInt(e.target.value, 10); drawLed(); });
      }
      setObsCb(function () { var i = stL.sw ? ((3.3 - 2.0) / stL.R * 1000).toFixed(2) + ' mA' : '0 mA'; return [stL.wifi ? 'Online' : 'Offline', String(stL.sw), stL.sw ? '3.3 V' : '0 V', i + ' (' + (stL.sw ? 'ON' : 'OFF') + ')']; });
      drawLed();
      return;
    }

    if (mode === 'blynk_dht_temp' || mode === 'blynk_dht_hum') {
      var isTemp = mode === 'blynk_dht_temp';
      var stD = { temp: 28.6, hum: 64.4, interval: 2000, fault: false, wifi: true };
      function drawDht() {
        var r = E.dht11Read(stD.temp, stD.hum, { nowMs: stD.interval, lastReadMs: 0, fault: stD.fault });
        var vpin = isTemp ? 'V1' : 'V2';
        var val = isTemp ? r.tempC : r.humPct;
        var envVal = isTemp ? stD.temp : stD.hum;
        var unit = isTemp ? ' °C' : ' %RH';
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Virtual Environment &amp; DHT11 Controls</h3>' +
              '<label>' + (isTemp ? 'Ambient Temperature: <strong>' + stD.temp.toFixed(1) + ' °C</strong><input type="range" id="dh-val" min="0" max="55" step="0.2" value="' + stD.temp + '">' :
                'Ambient Humidity: <strong>' + stD.hum.toFixed(1) + ' %RH</strong><input type="range" id="dh-val" min="15" max="90" step="0.5" value="' + stD.hum + '">') + '</label>' +
              '<label style="margin-top:0.5rem;">BlynkTimer Interval: <strong>' + stD.interval + ' ms</strong><input type="range" id="dh-int" min="500" max="3000" step="250" value="' + stD.interval + '"></label>' +
              '<div class="btn-group" style="margin-top:0.5rem;">' +
                '<label><input type="checkbox" id="dh-fault"' + (stD.fault ? ' checked' : '') + '> Simulate Sensor Fault (NaN)</label>' +
                '<label><input type="checkbox" id="dh-wifi"' + (stD.wifi ? ' checked' : '') + '> Wi-Fi Online</label>' +
              '</div>' +
              (r.warnings.length ? '<div class="callout callout-warn" style="margin-top:0.5rem;">' + escHtml(r.warnings.join(' ')) + '</div>' : '') +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Blynk ' + vpin + ' Gauge &amp; Serial Monitor</h3>' +
              '<p>Status: <span class="badge ' + (stD.wifi ? 'badge-pass' : 'badge-fail') + '">' + (stD.wifi ? 'ONLINE' : 'OFFLINE') + '</span> &bull; <strong>' + vpin + ' = ' + (r.ok && stD.wifi ? (val + unit) : '—') + '</strong></p>' +
              renderTheoMeasTable([
                { metric: isTemp ? 'Temperature' : 'Humidity', theo: envVal.toFixed(1) + unit, meas: r.ok ? (val + unit) : 'NaN / Throttled', ok: r.ok, warn: r.warnings.length > 0, note: r.ok ? '1-unit whole-number quantisation' : 'Read skipped (isnan / <1s)' }
              ]) +
              '<pre class="serial-box">' + escHtml(r.ok ? (vpin + ' published: ' + val + unit + (stD.wifi ? '' : ' [DROPPED: Wi-Fi Offline]')) : ('Failed to read from DHT11! ' + r.warnings[0])) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#dh-val').addEventListener('input', function (e) { if (isTemp) stD.temp = parseFloat(e.target.value); else stD.hum = parseFloat(e.target.value); drawDht(); });
        el.querySelector('#dh-int').addEventListener('input', function (e) { stD.interval = parseInt(e.target.value, 10); drawDht(); });
        el.querySelector('#dh-fault').addEventListener('change', function (e) { stD.fault = e.target.checked; drawDht(); });
        el.querySelector('#dh-wifi').addEventListener('change', function (e) { stD.wifi = e.target.checked; drawDht(); });
      }
      setObsCb(function () {
        var r = E.dht11Read(stD.temp, stD.hum, { nowMs: stD.interval, lastReadMs: 0, fault: stD.fault });
        return [(isTemp ? stD.temp.toFixed(1) : stD.hum.toFixed(1)), String(stD.interval), r.ok ? String(isTemp ? r.tempC : r.humPct) : 'NaN/Fast', stD.wifi && r.ok ? 'Published' : 'Skipped/Offline'];
      });
      drawDht();
      return;
    }

    if (mode === 'blynk_relay') {
      var stR = { cmd: false, activeLow: true, wifi: true };
      function drawRelay() {
        var out = E.relayOutput(stR.cmd, stR.activeLow);
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Relay &amp; Blynk V0 Controls</h3>' +
              '<label>Relay Module Polarity: <select id="rl-pol"><option value="1"' + (stR.activeLow ? ' selected' : '') + '>Active-LOW (most blue modules)</option><option value="0"' + (!stR.activeLow ? ' selected' : '') + '>Active-HIGH</option></select></label>' +
              '<label style="margin-top:0.5rem;"><input type="checkbox" id="rl-wifi"' + (stR.wifi ? ' checked' : '') + '> Wi-Fi / Blynk Online</label>' +
              '<div class="btn-group" style="margin-top:0.6rem;"><button type="button" class="btn btn-sm ' + (stR.cmd ? 'btn-primary' : '') + '" id="rl-cmd">Blynk V0 Load Switch: ' + (stR.cmd ? 'ON' : 'OFF') + '</button></div>' +
              '<div style="margin-top:0.75rem;padding:0.65rem;border:1.5px solid #132419;border-radius:6px;background:' + (out.loadOn ? '#fef08a' : '#1e293b') + ';color:' + (out.loadOn ? '#132419' : '#e2e8f0') + ';text-align:center;font-weight:700;">' +
                (out.loadOn ? 'LOAD LAMP: ON (COM–NO CLOSED)' : 'LOAD LAMP: OFF (COM–NO OPEN)') +
              '</div>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>GPIO &amp; Contact Verification</h3>' +
              renderTheoMeasTable([
                { metric: 'GPIO5 (D1) Output', theo: out.gpioLabel, meas: out.gpioLabel, ok: true, note: stR.activeLow ? 'Active-LOW inverted' : 'Active-HIGH direct' },
                { metric: 'Relay Contact (COM–NO)', theo: out.loadOn ? 'CLOSED' : 'OPEN', meas: out.loadOn ? 'CLOSED' : 'OPEN', ok: true, note: 'Breaks LIVE wire only' }
              ]) +
              '<pre class="serial-box">' + escHtml(serialLines.join('\n')) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#rl-pol').addEventListener('change', function (e) { stR.activeLow = e.target.value === '1'; drawRelay(); });
        el.querySelector('#rl-wifi').addEventListener('change', function (e) { stR.wifi = e.target.checked; drawRelay(); });
        el.querySelector('#rl-cmd').addEventListener('click', function () {
          if (!stR.wifi) { addSerial('[Blynk] Device OFFLINE — command ignored.'); drawRelay(); return; }
          stR.cmd = !stR.cmd;
          var o = E.relayOutput(stR.cmd, stR.activeLow);
          addSerial('Relay Load: ' + (o.loadOn ? 'ON' : 'OFF') + ' | GPIO5=' + o.gpioLabel);
          drawRelay();
        });
      }
      setObsCb(function () { var o = E.relayOutput(stR.cmd, stR.activeLow); return [stR.activeLow ? 'Active-LOW' : 'Active-HIGH', stR.cmd ? 'ON (1)' : 'OFF (0)', o.gpioLabel, o.loadOn ? 'CLOSED / ON' : 'OPEN / OFF']; });
      drawRelay();
      return;
    }

    if (mode === 'blynk_ultrasonic') {
      var stU = { dist: 50, temp: 25, fault: false, wifi: true };
      function drawUltra() {
        var r = E.hcsr04Measure(stU.dist, stU.temp, { fault: stU.fault });
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Target &amp; Environment Controls</h3>' +
              '<label>Target Distance: <strong>' + stU.dist + ' cm</strong><input type="range" id="us-dist" min="1" max="450" step="1" value="' + stU.dist + '"></label>' +
              '<label style="margin-top:0.5rem;">Ambient Temperature: <strong>' + stU.temp + ' °C</strong> (c = ' + r.speedMs.toFixed(2) + ' m/s)<input type="range" id="us-temp" min="0" max="45" step="1" value="' + stU.temp + '"></label>' +
              '<div class="btn-group" style="margin-top:0.5rem;">' +
                '<label><input type="checkbox" id="us-fault"' + (stU.fault ? ' checked' : '') + '> Simulate Timeout</label>' +
                '<label><input type="checkbox" id="us-wifi"' + (stU.wifi ? ' checked' : '') + '> Wi-Fi Online</label>' +
              '</div>' +
              (r.warnings.length ? '<div class="callout callout-warn" style="margin-top:0.5rem;">' + escHtml(r.warnings.join(' ')) + '</div>' : '') +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Blynk V3 &amp; Echo Timing</h3>' +
              renderTheoMeasTable([
                { metric: 'Echo Pulse Width', theo: r.ok ? r.theoEchoUs.toFixed(1) + ' µs' : 'Timeout', meas: r.ok ? r.echoUs + ' µs' : '0 µs', ok: r.ok, note: '1 µs pulseIn() resolution' },
                { metric: 'Distance (Temp-Comp)', theo: stU.dist.toFixed(2) + ' cm', meas: r.ok ? r.distCm.toFixed(2) + ' cm' : 'Out of range', ok: r.ok && !r.outOfRange, warn: r.outOfRange, note: 'c = ' + r.speedMs.toFixed(1) + ' m/s' },
                { metric: 'Distance (Fixed 20 °C)', theo: stU.dist.toFixed(2) + ' cm', meas: r.ok ? r.distStd20Cm.toFixed(2) + ' cm' : '—', ok: r.ok, warn: r.ok && Math.abs(r.distStd20Cm - stU.dist) > 0.5, note: 'Shows error without temp comp' }
              ]) +
              '<pre class="serial-box">' + escHtml(r.ok ? ('ECHO=' + r.echoUs + ' us -> Distance: ' + r.distCm.toFixed(1) + ' cm -> Blynk V3' + (stU.wifi ? '' : ' [OFFLINE]')) : 'HC-SR04 timeout / out of range!') + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#us-dist').addEventListener('input', function (e) { stU.dist = parseInt(e.target.value, 10); drawUltra(); });
        el.querySelector('#us-temp').addEventListener('input', function (e) { stU.temp = parseInt(e.target.value, 10); drawUltra(); });
        el.querySelector('#us-fault').addEventListener('change', function (e) { stU.fault = e.target.checked; drawUltra(); });
        el.querySelector('#us-wifi').addEventListener('change', function (e) { stU.wifi = e.target.checked; drawUltra(); });
      }
      setObsCb(function () { var r = E.hcsr04Measure(stU.dist, stU.temp, { fault: stU.fault }); return [stU.dist + ' cm', stU.temp + ' °C', r.ok ? r.echoUs + ' µs' : 'Timeout', r.ok ? r.distCm.toFixed(1) + ' cm' : 'Out of range']; });
      drawUltra();
      return;
    }

    if (mode === 'blynk_soil') {
      var stS = { raw: 686, dry: 1023, wet: 350, wifi: true };
      function drawSoil() {
        var r = E.soilMoisturePercent(stS.raw, stS.dry, stS.wet);
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Soil Probe &amp; Calibration</h3>' +
              '<label>Raw ADC (A0): <strong>' + stS.raw + '</strong> (' + r.voltageV.toFixed(2) + ' V)<input type="range" id="sm-raw" min="0" max="1023" step="1" value="' + stS.raw + '"></label>' +
              '<label style="margin-top:0.5rem;">Dry Calibration (dryValue): <strong>' + stS.dry + '</strong><input type="range" id="sm-dry" min="700" max="1023" step="1" value="' + stS.dry + '"></label>' +
              '<label style="margin-top:0.5rem;">Wet Calibration (wetValue): <strong>' + stS.wet + '</strong><input type="range" id="sm-wet" min="150" max="600" step="1" value="' + stS.wet + '"></label>' +
              '<label style="margin-top:0.5rem;"><input type="checkbox" id="sm-wifi"' + (stS.wifi ? ' checked' : '') + '> Wi-Fi Online</label>' +
              (r.warnings.length ? '<div class="callout callout-warn" style="margin-top:0.5rem;">' + escHtml(r.warnings.join(' ')) + '</div>' : '') +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Blynk V4 Soil Moisture Gauge</h3>' +
              '<div style="background:#dbe7dd;border:1.5px solid #132419;border-radius:6px;height:24px;overflow:hidden;margin-bottom:0.6rem;">' +
                '<div style="height:100%;width:' + (r.ok ? r.percent : 0) + '%;background:#0f6b47;color:#fff;font-size:0.8rem;font-weight:700;text-align:center;line-height:22px;">' + (r.ok ? r.percent + '%' : 'ERR') + '</div>' +
              '</div>' +
              renderTheoMeasTable([
                { metric: 'Unclamped Map %', theo: r.ok ? r.unclampedPct.toFixed(1) + '%' : 'NaN', meas: r.ok ? r.percent + '%' : 'Err', ok: r.ok, warn: r.warnings.length > 0, note: 'Clamped to 0–100%' },
                { metric: 'A0 Voltage', theo: r.voltageV.toFixed(2) + ' V', meas: r.voltageV.toFixed(2) + ' V', ok: true, note: '10-bit ADC (0–3.3 V)' }
              ]) +
              '<pre class="serial-box">' + escHtml('Raw ADC: ' + stS.raw + ' -> Moisture: ' + (r.ok ? r.percent + '%' : 'ERR') + (stS.wifi ? ' -> Blynk V4' : ' [OFFLINE]')) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#sm-raw').addEventListener('input', function (e) { stS.raw = parseInt(e.target.value, 10); drawSoil(); });
        el.querySelector('#sm-dry').addEventListener('input', function (e) { stS.dry = parseInt(e.target.value, 10); drawSoil(); });
        el.querySelector('#sm-wet').addEventListener('input', function (e) { stS.wet = parseInt(e.target.value, 10); drawSoil(); });
        el.querySelector('#sm-wifi').addEventListener('change', function (e) { stS.wifi = e.target.checked; drawSoil(); });
      }
      setObsCb(function () { var r = E.soilMoisturePercent(stS.raw, stS.dry, stS.wet); return [String(stS.raw), r.voltageV.toFixed(2) + ' V', stS.dry + '/' + stS.wet, r.ok ? r.percent + '%' : 'Err']; });
      drawSoil();
      return;
    }

    if (mode === 'blynk_servo') {
      var stV = { angle: 90, wifi: true };
      function drawServo() {
        var r = E.servoAngleToPulseUs(stV.angle);
        var rot = stV.angle - 90;
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Blynk V5 Servo Slider</h3>' +
              '<label>Target Angle: <strong>' + stV.angle + '°</strong><input type="range" id="sv-ang" min="0" max="180" step="5" value="' + stV.angle + '"></label>' +
              '<div class="btn-group" style="margin:0.5rem 0;">' +
                '<button type="button" class="btn btn-sm" data-ang="0">0°</button>' +
                '<button type="button" class="btn btn-sm" data-ang="45">45°</button>' +
                '<button type="button" class="btn btn-sm" data-ang="90">90°</button>' +
                '<button type="button" class="btn btn-sm" data-ang="135">135°</button>' +
                '<button type="button" class="btn btn-sm" data-ang="180">180°</button>' +
              '</div>' +
              '<label><input type="checkbox" id="sv-wifi"' + (stV.wifi ? ' checked' : '') + '> Wi-Fi Online</label>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>SG90 Shaft &amp; 50 Hz PWM</h3>' +
              '<svg viewBox="0 0 180 105" width="180" style="display:block;margin:0 auto;">' +
                '<path d="M25 85 A65 65 0 0 1 155 85" fill="none" stroke="#b8c9bc" stroke-width="4" stroke-dasharray="4 3"/>' +
                '<text x="18" y="95" font-size="9" font-family="monospace">0°</text>' +
                '<text x="84" y="15" font-size="9" font-family="monospace">90°</text>' +
                '<text x="150" y="95" font-size="9" font-family="monospace">180°</text>' +
                '<g transform="translate(90,85) rotate(' + rot + ')">' +
                  '<rect x="-6" y="-56" width="12" height="58" rx="5" fill="#0f6b47" stroke="#132419" stroke-width="1.5"/>' +
                  '<circle cx="0" cy="0" r="10" fill="#fbfdf9" stroke="#132419" stroke-width="1.5"/>' +
                '</g>' +
              '</svg>' +
              renderTheoMeasTable([
                { metric: 'PWM Pulse Width', theo: r.pulseUs.toFixed(0) + ' µs', meas: r.pulseUs.toFixed(0) + ' µs', ok: true, note: '500–2400 µs (SG90)' },
                { metric: 'Duty Cycle @ 50 Hz', theo: r.dutyPct.toFixed(2) + '%', meas: r.dutyPct.toFixed(2) + '%', ok: true, note: '20 ms period' }
              ]) +
            '</div>' +
          '</div>';
        el.querySelector('#sv-ang').addEventListener('input', function (e) { if (stV.wifi) { stV.angle = parseInt(e.target.value, 10); drawServo(); } });
        el.querySelectorAll('[data-ang]').forEach(function (b) { b.addEventListener('click', function () { if (stV.wifi) { stV.angle = parseInt(b.getAttribute('data-ang'), 10); drawServo(); } }); });
        el.querySelector('#sv-wifi').addEventListener('change', function (e) { stV.wifi = e.target.checked; drawServo(); });
      }
      setObsCb(function () { var r = E.servoAngleToPulseUs(stV.angle); return [stV.angle + '°', r.pulseUs.toFixed(0) + ' µs', r.dutyPct.toFixed(2) + '%', stV.angle + '°']; });
      drawServo();
      return;
    }

    if (mode === 'blynk_fan_hyst') {
      var stF = { temp: 29, th: 32, hyst: 2, fanOn: false, wifi: true };
      function drawFan() {
        var r = E.fanHysteresisStep(stF.temp, stF.fanOn, stF.th, stF.hyst);
        stF.fanOn = r.fanOn;
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Temperature &amp; Hysteresis Controls</h3>' +
              '<label>Ambient Temp (DHT11): <strong>' + stF.temp + ' °C</strong><input type="range" id="fn-t" min="20" max="45" step="1" value="' + stF.temp + '"></label>' +
              '<label style="margin-top:0.5rem;">Threshold T_high: <strong>' + stF.th + ' °C</strong> (T_low = ' + (stF.th - stF.hyst) + ' °C)<input type="range" id="fn-th" min="25" max="40" step="1" value="' + stF.th + '"></label>' +
              '<label style="margin-top:0.5rem;">Hysteresis Margin H: <strong>' + stF.hyst + ' °C</strong><input type="range" id="fn-h" min="0" max="5" step="1" value="' + stF.hyst + '"></label>' +
              '<label style="margin-top:0.5rem;"><input type="checkbox" id="fn-wifi"' + (stF.wifi ? ' checked' : '') + '> Wi-Fi Online</label>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Fan &amp; Blynk IoT Status</h3>' +
              '<p>Fan State: <span class="badge ' + (r.fanOn ? 'badge-pass' : 'badge-warn') + '">' + (r.fanOn ? 'FAN RUNNING (ON)' : 'FAN STOPPED (OFF)') + '</span> &bull; Blynk V1: <strong>' + stF.temp + ' °C</strong> &bull; V6: <strong>' + (r.fanOn ? '255 (ON)' : '0 (OFF)') + '</strong></p>' +
              '<div class="callout callout-info" style="margin:0.5rem 0;">' + escHtml(r.reason) + '</div>' +
              renderTheoMeasTable([
                { metric: 'Controller Region', theo: r.state, meas: r.fanOn ? 'Fan ON' : 'Fan OFF', ok: true, note: 'Band: ' + r.tLow + '–' + r.tHigh + ' °C' }
              ]) +
            '</div>' +
          '</div>';
        el.querySelector('#fn-t').addEventListener('input', function (e) { stF.temp = parseInt(e.target.value, 10); drawFan(); });
        el.querySelector('#fn-th').addEventListener('input', function (e) { stF.th = parseInt(e.target.value, 10); drawFan(); });
        el.querySelector('#fn-h').addEventListener('input', function (e) { stF.hyst = parseInt(e.target.value, 10); drawFan(); });
        el.querySelector('#fn-wifi').addEventListener('change', function (e) { stF.wifi = e.target.checked; drawFan(); });
      }
      setObsCb(function () { var r = E.fanHysteresisStep(stF.temp, stF.fanOn, stF.th, stF.hyst); return [stF.temp + ' °C', r.tHigh + '/' + r.tLow + ' °C', r.state, r.fanOn ? 'ON (V6=255)' : 'OFF (V6=0)']; });
      drawFan();
      return;
    }

    if (mode === 'web_server') {
      var srv = E.createWebServer({ ip: '192.168.1.42', initialLed: false });
      var lastRes = srv.handleRequest('GET', '/');
      function drawSrv() {
        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>Simulated Phone Browser (Same LAN)</h3>' +
              '<p class="mono" style="font-size:0.85rem;">ESP8266 DHCP IP: <strong>http://' + srv.ip + '</strong></p>' +
              '<label><input type="checkbox" id="ws-wifi"' + (srv.isWifiUp() ? ' checked' : '') + '> ESP8266 Connected to Local Wi-Fi</label>' +
              '<div class="btn-group" style="margin:0.6rem 0;">' +
                '<button type="button" class="btn btn-sm" data-path="/">GET /</button>' +
                '<button type="button" class="btn btn-sm btn-primary" data-path="/led/on">GET /led/on</button>' +
                '<button type="button" class="btn btn-sm" data-path="/led/off">GET /led/off</button>' +
                '<button type="button" class="btn btn-sm" data-path="/status">GET /status</button>' +
                '<button type="button" class="btn btn-sm" data-path="/unknown">GET /unknown (404)</button>' +
              '</div>' +
              '<div style="padding:0.75rem;border:1.5px solid #132419;border-radius:6px;background:#fff;">' +
                '<div class="mono" style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:0.35rem;">HTTP ' + lastRes.status + ' (' + lastRes.contentType + ')</div>' +
                '<div>' + escHtml(lastRes.body) + '</div>' +
              '</div>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>NodeMCU LED &amp; HTTP Request Log</h3>' +
              renderTheoMeasTable([
                { metric: 'HTTP Status', theo: '200 / 404', meas: String(lastRes.status), ok: lastRes.status === 200, warn: lastRes.status === 404, note: lastRes.ok ? 'Route matched' : 'Not found / offline' },
                { metric: 'LED (GPIO5)', theo: lastRes.ledOn ? 'ON (3.3V)' : 'OFF (0V)', meas: lastRes.ledOn ? 'ON' : 'OFF', ok: true, note: 'Updated by HTTP handler' }
              ]) +
              '<pre class="serial-box">' + escHtml(srv.getLogs().slice(-6).join('\n')) + '</pre>' +
            '</div>' +
          '</div>';
        el.querySelector('#ws-wifi').addEventListener('change', function (e) { srv.setWifi(e.target.checked); drawSrv(); });
        el.querySelectorAll('[data-path]').forEach(function (b) {
          b.addEventListener('click', function () { lastRes = srv.handleRequest('GET', b.getAttribute('data-path')); drawSrv(); });
        });
      }
      setObsCb(function () { return [lastRes.logLine.split(' -> ')[0], String(lastRes.status), lastRes.gpioLevel ? 'HIGH (3.3V)' : 'LOW (0V)', lastRes.ledOn ? 'ON' : 'OFF']; });
      drawSrv();
      return;
    }

    if (mode === 'blynk_prototype') {
      var stP = { temp: 29, hum: 62, gapCm: 8, soilRaw: 820, pumpOn: false, wifi: true };
      function drawProto() {
        var dhtR = E.dht11Read(stP.temp, stP.hum, { nowMs: 2000, lastReadMs: 0 });
        var usR = E.hcsr04Measure(stP.gapCm, dhtR.tempC);
        var tankPct = usR.ok ? Math.max(0, Math.min(100, Math.round(((30 - usR.distCm) / 30) * 100))) : 0;
        var soilR = E.soilMoisturePercent(stP.soilRaw, 1023, 350);
        var reason = 'Holding previous pump state (deadband 35–55%).';
        if (tankPct < 15) { stP.pumpOn = false; reason = 'DRY-RUN PROTECTION: Tank < 15%, pump forced OFF!'; }
        else if (soilR.percent < 35) { stP.pumpOn = true; reason = 'Soil < 35% and Tank OK: Pump ON.'; }
        else if (soilR.percent > 55) { stP.pumpOn = false; reason = 'Soil > 55%: Pump OFF.'; }

        el.innerHTML =
          '<div class="sim-grid">' +
            '<div class="inst-panel">' +
              '<h3>3-Sensor Environment Inputs</h3>' +
              '<label>1. DHT11 Temp: <strong>' + stP.temp + ' °C</strong><input type="range" id="pr-t" min="15" max="45" step="1" value="' + stP.temp + '"></label>' +
              '<label style="margin-top:0.4rem;">1b. DHT11 Humidity: <strong>' + stP.hum + ' %RH</strong><input type="range" id="pr-h" min="20" max="80" step="1" value="' + stP.hum + '"></label>' +
              '<label style="margin-top:0.4rem;">2. Tank Air-Gap (HC-SR04): <strong>' + stP.gapCm + ' cm</strong> (Tank = ' + tankPct + '%)<input type="range" id="pr-g" min="2" max="30" step="1" value="' + stP.gapCm + '"></label>' +
              '<label style="margin-top:0.4rem;">3. Soil Raw ADC: <strong>' + stP.soilRaw + '</strong> (Soil = ' + soilR.percent + '%)<input type="range" id="pr-s" min="350" max="1023" step="5" value="' + stP.soilRaw + '"></label>' +
              '<label style="margin-top:0.4rem;"><input type="checkbox" id="pr-w"' + (stP.wifi ? ' checked' : '') + '> Wi-Fi / Blynk Online</label>' +
            '</div>' +
            '<div class="inst-panel">' +
              '<h3>Smart Plant Blynk Dashboard</h3>' +
              '<div class="callout ' + (tankPct < 15 ? 'callout-err' : 'callout-info') + '">' + escHtml(reason) + '</div>' +
              renderTheoMeasTable([
                { metric: 'V1 / V2 (DHT11)', theo: stP.temp + '°C / ' + stP.hum + '%', meas: dhtR.tempC + '°C / ' + dhtR.humPct + '%', ok: true, note: 'D2 (GPIO4)' },
                { metric: 'V3 Tank Level', theo: tankPct + '%', meas: tankPct + '%', ok: tankPct >= 15, warn: tankPct < 15, note: '30 cm tank via HC-SR04' },
                { metric: 'V4 Soil Moisture', theo: soilR.percent + '%', meas: soilR.percent + '%', ok: true, note: 'A0 calibrated' },
                { metric: 'V6 Pump Relay', theo: stP.pumpOn ? 'ON' : 'OFF', meas: stP.pumpOn ? 'ON (D1=LOW)' : 'OFF (D1=HIGH)', ok: true, note: 'Auto + dry-run guard' }
              ]) +
            '</div>' +
          '</div>';
        el.querySelector('#pr-t').addEventListener('input', function (e) { stP.temp = parseInt(e.target.value, 10); drawProto(); });
        el.querySelector('#pr-h').addEventListener('input', function (e) { stP.hum = parseInt(e.target.value, 10); drawProto(); });
        el.querySelector('#pr-g').addEventListener('input', function (e) { stP.gapCm = parseInt(e.target.value, 10); drawProto(); });
        el.querySelector('#pr-s').addEventListener('input', function (e) { stP.soilRaw = parseInt(e.target.value, 10); drawProto(); });
        el.querySelector('#pr-w').addEventListener('change', function (e) { stP.wifi = e.target.checked; drawProto(); });
      }
      setObsCb(function () {
        var soilR = E.soilMoisturePercent(stP.soilRaw, 1023, 350);
        var tankPct = Math.max(0, Math.min(100, Math.round(((30 - stP.gapCm) / 30) * 100)));
        return [stP.temp + '°C/' + stP.hum + '%', tankPct + '%', soilR.percent + '%', stP.pumpOn ? 'Pump ON' : (tankPct < 15 ? 'Cutoff (Low Tank)' : 'Pump OFF')];
      });
      drawProto();
    }
  }

  root.IoTLabs = {
    experiments: EXPS,
    mountExperiment: mountExperiment
  };
}(typeof self !== 'undefined' ? self : this));
