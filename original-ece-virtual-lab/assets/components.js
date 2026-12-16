/* ECE Lab — SVG Component Visualisations (with Resistor Colour-Band Reader & Exact IC Pinouts)
 * and Single-Source-of-Truth Schematic Renderer.
 */
(function (root) {
  'use strict';

  var BAND_COLORS = [
    { name: 'Black', hex: '#1a1a1a' },
    { name: 'Brown', hex: '#7c4318' },
    { name: 'Red', hex: '#cc2222' },
    { name: 'Orange', hex: '#e67300' },
    { name: 'Yellow', hex: '#e6c200' },
    { name: 'Green', hex: '#1b8a3e' },
    { name: 'Blue', hex: '#1c5ec9' },
    { name: 'Violet', hex: '#7a2fa8' },
    { name: 'Grey', hex: '#777777' },
    { name: 'White', hex: '#f0f0f0' }
  ];

  function resistorBands(ohms) {
    if (!ohms || ohms <= 0) return [1, 0, 2]; // 1 kOhm fallback
    var exp = Math.floor(Math.log10(ohms)) - 1;
    var sig = Math.round(ohms / Math.pow(10, exp));
    if (sig >= 100) { sig = Math.round(sig / 10); exp += 1; }
    if (sig < 10) { sig *= 10; exp -= 1; }
    var d1 = Math.floor(sig / 10);
    var d2 = sig % 10;
    var mul = Math.max(0, Math.min(9, exp));
    return [d1, d2, mul];
  }

  function svgResistor(ohms) {
    var b = resistorBands(ohms || 1000);
    var c1 = BAND_COLORS[b[0]], c2 = BAND_COLORS[b[1]], c3 = BAND_COLORS[b[2]];
    var label = c1.name + '-' + c2.name + '-' + c3.name + '-Gold (5%)';
    return (
      '<svg viewBox="0 0 260 120" role="img" aria-label="Resistor ' + label + '">' +
        // Real-look carbon film resistor
        '<line x1="15" y1="36" x2="62" y2="36" stroke="#555" stroke-width="3"/>' +
        '<line x1="198" y1="36" x2="245" y2="36" stroke="#555" stroke-width="3"/>' +
        '<rect x="62" y="20" width="136" height="32" rx="10" fill="#e8cfa0" stroke="#4a3820" stroke-width="1.5"/>' +
        '<rect x="82" y="20.5" width="12" height="31" fill="' + c1.hex + '"/>' +
        '<rect x="106" y="20.5" width="12" height="31" fill="' + c2.hex + '"/>' +
        '<rect x="130" y="20.5" width="12" height="31" fill="' + c3.hex + '"/>' +
        '<rect x="166" y="20.5" width="10" height="31" fill="#c9a227"/>' +
        '<text x="130" y="66" text-anchor="middle" font-size="10" font-family="ui-monospace,monospace" fill="#172a1e">' + label + '</text>' +
        // Schematic symbol
        '<line x1="55" y1="96" x2="90" y2="96" stroke="#172a1e" stroke-width="2"/>' +
        '<polyline points="90,96 97,86 109,106 121,86 133,106 145,86 157,106 164,96" fill="none" stroke="#172a1e" stroke-width="2"/>' +
        '<line x1="164" y1="96" x2="205" y2="96" stroke="#172a1e" stroke-width="2"/>' +
        '<text x="130" y="116" text-anchor="middle" font-size="10" fill="#3d5244">Schematic symbol (non-polarised)</text>' +
      '</svg>'
    );
  }

  function svgCapacitor(polarized) {
    if (polarized) {
      return (
        '<svg viewBox="0 0 260 120" role="img" aria-label="Polarised electrolytic capacitor">' +
          // Electrolytic can
          '<rect x="42" y="16" width="54" height="62" rx="6" fill="#234d7a" stroke="#132419" stroke-width="1.5"/>' +
          '<rect x="82" y="16.5" width="13" height="61" fill="#d9e6f2"/>' +
          '<text x="88" y="36" text-anchor="middle" font-size="14" font-weight="bold" fill="#132419">-</text>' +
          '<text x="88" y="56" text-anchor="middle" font-size="14" font-weight="bold" fill="#132419">-</text>' +
          '<line x1="58" y1="78" x2="58" y2="108" stroke="#555" stroke-width="3"/>' +
          '<line x1="80" y1="78" x2="80" y2="98" stroke="#555" stroke-width="3"/>' +
          '<text x="48" y="104" font-size="11" font-weight="bold" fill="#0f6b47">+</text>' +
          '<text x="88" y="100" font-size="11" font-weight="bold" fill="#a61e22">-</text>' +
          // Symbol
          '<line x1="145" y1="54" x2="184" y2="54" stroke="#172a1e" stroke-width="2"/>' +
          '<line x1="184" y1="36" x2="184" y2="72" stroke="#172a1e" stroke-width="2.5"/>' +
          '<path d="M196,36 Q188,54 196,72" fill="none" stroke="#172a1e" stroke-width="2.5"/>' +
          '<line x1="193" y1="54" x2="235" y2="54" stroke="#172a1e" stroke-width="2"/>' +
          '<text x="172" y="42" font-size="12" font-weight="bold" fill="#0f6b47">+</text>' +
          '<text x="190" y="96" text-anchor="middle" font-size="10" fill="#3d5244">Long lead = +, stripe = -</text>' +
        '</svg>'
      );
    }
    return (
      '<svg viewBox="0 0 260 120" role="img" aria-label="Ceramic / film capacitor">' +
        '<ellipse cx="70" cy="44" rx="22" ry="20" fill="#d98b3a" stroke="#5c3610" stroke-width="1.5"/>' +
        '<line x1="60" y1="63" x2="60" y2="98" stroke="#555" stroke-width="2.5"/>' +
        '<line x1="80" y1="63" x2="80" y2="98" stroke="#555" stroke-width="2.5"/>' +
        '<text x="70" y="48" text-anchor="middle" font-size="10" fill="#2b1905">103</text>' +
        '<line x1="145" y1="54" x2="184" y2="54" stroke="#172a1e" stroke-width="2"/>' +
        '<line x1="184" y1="34" x2="184" y2="74" stroke="#172a1e" stroke-width="2.5"/>' +
        '<line x1="194" y1="34" x2="194" y2="74" stroke="#172a1e" stroke-width="2.5"/>' +
        '<line x1="194" y1="54" x2="235" y2="54" stroke="#172a1e" stroke-width="2"/>' +
        '<text x="190" y="96" text-anchor="middle" font-size="10" fill="#3d5244">Non-polarised ceramic/film</text>' +
      '</svg>'
    );
  }

  function svgDiode(isZener) {
    var bodyFill = isZener ? '#c96b3b' : '#262b28';
    var bandFill = isZener ? '#1a1a1a' : '#d8e0db';
    var symCathode = isZener
      ? '<polyline points="146,84 152,88 152,108 158,112" fill="none" stroke="#172a1e" stroke-width="2"/>'
      : '<line x1="152" y1="86" x2="152" y2="110" stroke="#172a1e" stroke-width="2.5"/>';
    return (
      '<svg viewBox="0 0 260 120" role="img" aria-label="' + (isZener ? 'Zener diode' : 'Silicon PN diode') + '">' +
        '<line x1="20" y1="36" x2="72" y2="36" stroke="#555" stroke-width="3"/>' +
        '<line x1="188" y1="36" x2="240" y2="36" stroke="#555" stroke-width="3"/>' +
        '<rect x="72" y="22" width="116" height="28" rx="4" fill="' + bodyFill + '" stroke="#132419" stroke-width="1.5"/>' +
        '<rect x="158" y="22.5" width="14" height="27" fill="' + bandFill + '"/>' +
        '<text x="45" y="24" text-anchor="middle" font-size="10" font-weight="bold" fill="#0f6b47">Anode (+)</text>' +
        '<text x="214" y="24" text-anchor="middle" font-size="10" font-weight="bold" fill="#a61e22">Cathode (-)</text>' +
        // Symbol
        '<line x1="65" y1="98" x2="122" y2="98" stroke="#172a1e" stroke-width="2"/>' +
        '<polygon points="122,86 122,110 152,98" fill="#172a1e"/>' +
        symCathode +
        '<line x1="152" y1="98" x2="205" y2="98" stroke="#172a1e" stroke-width="2"/>' +
        '<text x="95" y="90" font-size="10" fill="#172a1e">A</text>' +
        '<text x="165" y="90" font-size="10" fill="#172a1e">K</text>' +
      '</svg>'
    );
  }

  function svgLED() {
    return (
      '<svg viewBox="0 0 260 120" role="img" aria-label="Light Emitting Diode (LED)">' +
        '<path d="M52,66 L52,36 A18,18 0 0,1 88,36 L88,66 Z" fill="#e63946" stroke="#7a1216" stroke-width="1.5"/>' +
        '<rect x="48" y="64" width="44" height="6" fill="#c92a36"/>' +
        '<line x1="62" y1="70" x2="62" y2="108" stroke="#555" stroke-width="2.5"/>' +
        '<line x1="78" y1="70" x2="78" y2="96" stroke="#555" stroke-width="2.5"/>' +
        '<text x="50" y="106" font-size="10" font-weight="bold" fill="#0f6b47">A (+)</text>' +
        '<text x="84" y="98" font-size="10" font-weight="bold" fill="#a61e22">K (-)</text>' +
        // Symbol + arrows
        '<line x1="138" y1="64" x2="174" y2="64" stroke="#172a1e" stroke-width="2"/>' +
        '<polygon points="174,52 174,76 200,64" fill="#172a1e"/>' +
        '<line x1="200" y1="52" x2="200" y2="76" stroke="#172a1e" stroke-width="2.5"/>' +
        '<line x1="200" y1="64" x2="236" y2="64" stroke="#172a1e" stroke-width="2"/>' +
        '<line x1="184" y1="44" x2="198" y2="30" stroke="#cc2222" stroke-width="1.8"/>' +
        '<line x1="196" y1="48" x2="210" y2="34" stroke="#cc2222" stroke-width="1.8"/>' +
        '<text x="188" y="102" text-anchor="middle" font-size="10" fill="#3d5244">Long lead = Anode, flat edge = K</text>' +
      '</svg>'
    );
  }

  function svgPotentiometer() {
    return (
      '<svg viewBox="0 0 260 120" role="img" aria-label="Potentiometer (3-terminal variable resistor)">' +
        '<circle cx="70" cy="46" r="24" fill="#466987" stroke="#132419" stroke-width="1.5"/>' +
        '<circle cx="70" cy="46" r="10" fill="#dbe6ee" stroke="#132419" stroke-width="1.2"/>' +
        '<line x1="70" y1="46" x2="78" y2="38" stroke="#132419" stroke-width="2"/>' +
        '<line x1="56" y1="70" x2="56" y2="96" stroke="#555" stroke-width="2.5"/>' +
        '<line x1="70" y1="70" x2="70" y2="96" stroke="#555" stroke-width="2.5"/>' +
        '<line x1="84" y1="70" x2="84" y2="96" stroke="#555" stroke-width="2.5"/>' +
        '<text x="56" y="109" text-anchor="middle" font-size="10">1</text>' +
        '<text x="70" y="109" text-anchor="middle" font-size="10" font-weight="bold">2(W)</text>' +
        '<text x="84" y="109" text-anchor="middle" font-size="10">3</text>' +
        // Symbol
        '<line x1="138" y1="64" x2="156" y2="64" stroke="#172a1e" stroke-width="2"/>' +
        '<polyline points="156,64 162,54 172,74 182,54 192,74 202,54 210,64" fill="none" stroke="#172a1e" stroke-width="2"/>' +
        '<line x1="210" y1="64" x2="232" y2="64" stroke="#172a1e" stroke-width="2"/>' +
        '<line x1="183" y1="30" x2="183" y2="52" stroke="#0f6b47" stroke-width="2"/>' +
        '<polygon points="178,48 188,48 183,56" fill="#0f6b47"/>' +
        '<text x="184" y="24" text-anchor="middle" font-size="10" fill="#0f6b47">Wiper (Pin 2)</text>' +
      '</svg>'
    );
  }

  function svgDIP(title, leftPins, rightPins) {
    var rows = leftPins.length;
    var h = Math.max(130, 32 + rows * 20);
    var bodyH = rows * 20 + 8;
    var out = '<svg viewBox="0 0 280 ' + h + '" role="img" aria-label="' + title + ' DIP pinout">';
    out += '<rect x="104" y="14" width="72" height="' + bodyH + '" rx="4" fill="#232c27" stroke="#0d1410" stroke-width="1.5"/>';
    out += '<path d="M132,14 A8,8 0 0,0 148,14" fill="none" stroke="#9ec4ab" stroke-width="1.8"/>';
    out += '<text x="140" y="' + (14 + bodyH / 2 + 4) + '" text-anchor="middle" font-size="11" font-weight="bold" font-family="ui-monospace,monospace" fill="#e6f5ea">' + title + '</text>';

    for (var i = 0; i < rows; i++) {
      var y = 26 + i * 20;
      var lp = leftPins[i];
      var rp = rightPins[i];
      // Left pin
      out += '<rect x="92" y="' + (y - 4) + '" width="12" height="8" fill="#b8c4bc" stroke="#333" stroke-width="0.8"/>';
      out += '<text x="87" y="' + (y + 3) + '" text-anchor="end" font-size="9.5" font-family="ui-monospace,monospace" fill="#132419">' + lp.num + ' ' + lp.name + '</text>';
      // Right pin
      out += '<rect x="176" y="' + (y - 4) + '" width="12" height="8" fill="#b8c4bc" stroke="#333" stroke-width="0.8"/>';
      out += '<text x="193" y="' + (y + 3) + '" text-anchor="start" font-size="9.5" font-family="ui-monospace,monospace" fill="#132419">' + rp.num + ' ' + rp.name + '</text>';
    }
    out += '</svg>';
    return out;
  }

  function svgIC741() {
    // Exact datasheet pinout: 1 Offset Null, 2 Inv (-), 3 Non-Inv (+), 4 V-, 5 Offset Null, 6 Output, 7 V+, 8 NC
    return svgDIP('IC 741',
      [
        { num: 1, name: 'Offset Null' },
        { num: 2, name: 'Inv In (-)' },
        { num: 3, name: 'Non-Inv (+)' },
        { num: 4, name: 'V- (-Vcc)' }
      ],
      [
        { num: 8, name: 'NC' },
        { num: 7, name: 'V+ (+Vcc)' },
        { num: 6, name: 'Output' },
        { num: 5, name: 'Offset Null' }
      ]
    );
  }

  function svgIC555() {
    // Exact datasheet pinout: 1 GND, 2 Trigger, 3 Output, 4 Reset, 5 Ctrl V, 6 Threshold, 7 Discharge, 8 Vcc
    return svgDIP('IC 555',
      [
        { num: 1, name: 'GND' },
        { num: 2, name: 'Trigger' },
        { num: 3, name: 'Output' },
        { num: 4, name: 'Reset' }
      ],
      [
        { num: 8, name: 'Vcc' },
        { num: 7, name: 'Discharge' },
        { num: 6, name: 'Threshold' },
        { num: 5, name: 'Ctrl Volt' }
      ]
    );
  }

  function svgCD4017() {
    // Exact datasheet pinout:
    // Left 1..8: 1=Q5, 2=Q1, 3=Q0, 4=Q2, 5=Q6, 6=Q7, 7=Q3, 8=Vss(GND)
    // Right 16..9: 16=Vdd, 15=Reset, 14=Clock, 13=Clk En, 12=Carry Out, 11=Q9, 10=Q4, 9=Q8
    return svgDIP('CD4017',
      [
        { num: 1, name: 'Q5' },
        { num: 2, name: 'Q1' },
        { num: 3, name: 'Q0' },
        { num: 4, name: 'Q2' },
        { num: 5, name: 'Q6' },
        { num: 6, name: 'Q7' },
        { num: 7, name: 'Q3' },
        { num: 8, name: 'Vss (GND)' }
      ],
      [
        { num: 16, name: 'Vdd (+V)' },
        { num: 15, name: 'Reset' },
        { num: 14, name: 'Clock' },
        { num: 13, name: 'Clk En' },
        { num: 12, name: 'Carry Out' },
        { num: 11, name: 'Q9' },
        { num: 10, name: 'Q4' },
        { num: 9, name: 'Q8' }
      ]
    );
  }

  function svgInstrument(kind) {
    if (kind === 'funcgen') {
      return (
        '<svg viewBox="0 0 260 110" role="img" aria-label="Function generator">' +
          '<rect x="16" y="14" width="228" height="82" rx="6" fill="#eef4ef" stroke="#172a1e" stroke-width="1.8"/>' +
          '<rect x="28" y="24" width="110" height="32" rx="3" fill="#0d2217"/>' +
          '<text x="83" y="44" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" fill="#4dff88">1.00 kHz</text>' +
          '<circle cx="172" cy="40" r="14" fill="#d0ddd3" stroke="#172a1e" stroke-width="1.4"/>' +
          '<circle cx="212" cy="40" r="14" fill="#d0ddd3" stroke="#172a1e" stroke-width="1.4"/>' +
          '<text x="172" y="66" text-anchor="middle" font-size="9">FREQ</text>' +
          '<text x="212" y="66" text-anchor="middle" font-size="9">AMPL</text>' +
          '<circle cx="52" cy="78" r="7" fill="#cc2222"/><circle cx="80" cy="78" r="7" fill="#1a1a1a"/>' +
          '<text x="116" y="81" font-size="9.5" fill="#172a1e">OUT / GND</text>' +
        '</svg>'
      );
    }
    if (kind === 'cro') {
      return (
        '<svg viewBox="0 0 260 110" role="img" aria-label="Dual-trace CRO">' +
          '<rect x="16" y="12" width="228" height="86" rx="6" fill="#eef4ef" stroke="#172a1e" stroke-width="1.8"/>' +
          '<rect x="26" y="22" width="118" height="66" rx="4" fill="#08140d" stroke="#172a1e" stroke-width="1.4"/>' +
          '<path d="M30,55 Q48,25 66,55 T102,55 T138,55" fill="none" stroke="#4dff88" stroke-width="2"/>' +
          '<circle cx="176" cy="38" r="11" fill="#d0ddd3" stroke="#172a1e"/>' +
          '<circle cx="214" cy="38" r="11" fill="#d0ddd3" stroke="#172a1e"/>' +
          '<circle cx="176" cy="72" r="11" fill="#d0ddd3" stroke="#172a1e"/>' +
          '<circle cx="214" cy="72" r="11" fill="#d0ddd3" stroke="#172a1e"/>' +
          '<text x="176" y="57" text-anchor="middle" font-size="8">V/div</text>' +
          '<text x="214" y="57" text-anchor="middle" font-size="8">T/div</text>' +
        '</svg>'
      );
    }
    if (kind === 'dcsupply') {
      return (
        '<svg viewBox="0 0 260 110" role="img" aria-label="Dual DC regulated power supply">' +
          '<rect x="16" y="14" width="228" height="82" rx="6" fill="#eef4ef" stroke="#172a1e" stroke-width="1.8"/>' +
          '<rect x="28" y="24" width="90" height="28" rx="3" fill="#1c1111"/>' +
          '<text x="73" y="43" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" fill="#ff6b6b">+12.0 V</text>' +
          '<rect x="142" y="24" width="90" height="28" rx="3" fill="#1c1111"/>' +
          '<text x="187" y="43" text-anchor="middle" font-family="ui-monospace,monospace" font-size="13" fill="#ff6b6b">-12.0 V</text>' +
          '<circle cx="52" cy="76" r="8" fill="#cc2222"/><text x="52" y="92" text-anchor="middle" font-size="8.5">+V</text>' +
          '<circle cx="130" cy="76" r="8" fill="#1a1a1a"/><text x="130" y="92" text-anchor="middle" font-size="8.5">GND</text>' +
          '<circle cx="208" cy="76" r="8" fill="#1c5ec9"/><text x="208" y="92" text-anchor="middle" font-size="8.5">-V</text>' +
        '</svg>'
      );
    }
    // Breadboard
    return (
      '<svg viewBox="0 0 260 110" role="img" aria-label="Solderless breadboard">' +
        '<rect x="16" y="14" width="228" height="82" rx="5" fill="#f7f9f5" stroke="#172a1e" stroke-width="1.5"/>' +
        '<line x1="24" y1="24" x2="236" y2="24" stroke="#cc2222" stroke-width="1.5"/>' +
        '<line x1="24" y1="32" x2="236" y2="32" stroke="#1c5ec9" stroke-width="1.5"/>' +
        '<rect x="24" y="52" width="212" height="6" fill="#dce6de"/>' +
        '<line x1="24" y1="80" x2="236" y2="80" stroke="#cc2222" stroke-width="1.5"/>' +
        '<line x1="24" y1="88" x2="236" y2="88" stroke="#1c5ec9" stroke-width="1.5"/>' +
        '<text x="130" y="48" text-anchor="middle" font-size="9" fill="#3d5244">5-hole vertical strips | center IC trench</text>' +
        '<text x="130" y="72" text-anchor="middle" font-size="9" fill="#3d5244">Top & bottom horizontal power rails</text>' +
      '</svg>'
    );
  }

  function renderCard(item) {
    var svg = '';
    switch (item.type) {
      case 'resistor': svg = svgResistor(item.value); break;
      case 'capacitor': svg = svgCapacitor(!!item.polarized); break;
      case 'diode': svg = svgDiode(false); break;
      case 'zener': svg = svgDiode(true); break;
      case 'led': svg = svgLED(); break;
      case 'pot': svg = svgPotentiometer(); break;
      case 'ic741': svg = svgIC741(); break;
      case 'ic555': svg = svgIC555(); break;
      case 'cd4017': svg = svgCD4017(); break;
      default: svg = svgInstrument(item.type);
    }
    return (
      '<div class="comp-card">' +
        svg +
        '<div class="comp-title">' + item.name + '</div>' +
        '<div class="comp-role">' + item.role + '</div>' +
      '</div>'
    );
  }

  function renderComponentGrid(container, items) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return;
    el.innerHTML = '<div class="comp-grid">' + items.map(renderCard).join('') + '</div>';
  }

  /* =========================================================================
   * SINGLE-SOURCE-OF-TRUTH SCHEMATIC RENDERER
   * Renders a declarative circuit definition:
   *   { viewBox: "0 0 640 300", parts: [...], wires: [{ step, points, label }, ...] }
   * activeStep:
   *   -1 or null -> show all wires equally
   *   N >= 0     -> show wires with step <= N, highlight wires with step === N
   * ========================================================================= */
  function drawPart(p) {
    var x = p.x, y = p.y, rot = p.rot || 0;
    var g = '<g transform="translate(' + x + ',' + y + ')' + (rot ? ' rotate(' + rot + ')' : '') + '">';
    if (p.kind === 'resistor') {
      g += '<line x1="-30" y1="0" x2="-18" y2="0" stroke="#172a1e" stroke-width="2"/>' +
           '<polyline points="-18,0 -14,-8 -8,8 -2,-8 4,8 10,-8 16,8 18,0" fill="none" stroke="#172a1e" stroke-width="2"/>' +
           '<line x1="18" y1="0" x2="30" y2="0" stroke="#172a1e" stroke-width="2"/>';
    } else if (p.kind === 'capacitor') {
      g += '<line x1="-26" y1="0" x2="-4" y2="0" stroke="#172a1e" stroke-width="2"/>' +
           '<line x1="-4" y1="-14" x2="-4" y2="14" stroke="#172a1e" stroke-width="2.5"/>' +
           '<line x1="4" y1="-14" x2="4" y2="14" stroke="#172a1e" stroke-width="2.5"/>' +
           '<line x1="4" y1="0" x2="26" y2="0" stroke="#172a1e" stroke-width="2"/>';
    } else if (p.kind === 'diode') {
      g += '<line x1="-26" y1="0" x2="-10" y2="0" stroke="#172a1e" stroke-width="2"/>' +
           '<polygon points="-10,-10 -10,10 10,0" fill="#172a1e"/>' +
           '<line x1="10" y1="-10" x2="10" y2="10" stroke="#172a1e" stroke-width="2.5"/>' +
           '<line x1="10" y1="0" x2="26" y2="0" stroke="#172a1e" stroke-width="2"/>';
    } else if (p.kind === 'opamp') {
      g += '<polygon points="-34,-34 -34,34 36,0" fill="#f1f6f1" stroke="#172a1e" stroke-width="2"/>' +
           '<text x="-26" y="-11" font-size="13" font-weight="bold" fill="#172a1e">-</text>' +
           '<text x="-26" y="19" font-size="13" font-weight="bold" fill="#172a1e">+</text>' +
           '<text x="-43" y="-12" font-size="9" font-family="ui-monospace,monospace" fill="#3d5244">2</text>' +
           '<text x="-43" y="18" font-size="9" font-family="ui-monospace,monospace" fill="#3d5244">3</text>' +
           '<text x="38" y="-4" font-size="9" font-family="ui-monospace,monospace" fill="#3d5244">6</text>' +
           '<text x="-6" y="-22" font-size="9" font-family="ui-monospace,monospace" fill="#3d5244">7(+V)</text>' +
           '<text x="-6" y="30" font-size="9" font-family="ui-monospace,monospace" fill="#3d5244">4(-V)</text>' +
           '<text x="-10" y="4" font-size="10" font-weight="bold" fill="#0f6b47">741</text>';
    } else if (p.kind === 'ic555') {
      g += '<rect x="-42" y="-48" width="84" height="96" rx="4" fill="#f1f6f1" stroke="#172a1e" stroke-width="2"/>' +
           '<text x="0" y="4" text-anchor="middle" font-size="12" font-weight="bold" fill="#0f6b47">IC 555</text>' +
           '<text x="-38" y="-28" font-size="8.5" font-family="ui-monospace,monospace">8 Vcc</text>' +
           '<text x="-38" y="-8" font-size="8.5" font-family="ui-monospace,monospace">7 Dis</text>' +
           '<text x="-38" y="12" font-size="8.5" font-family="ui-monospace,monospace">6 Thr</text>' +
           '<text x="-38" y="32" font-size="8.5" font-family="ui-monospace,monospace">2 Trg</text>' +
           '<text x="38" y="-28" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">4 Rst</text>' +
           '<text x="38" y="0" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">3 Out</text>' +
           '<text x="38" y="20" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">5 Ctl</text>' +
           '<text x="38" y="40" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">1 GND</text>';
    } else if (p.kind === 'gnd') {
      g += '<line x1="0" y1="0" x2="0" y2="10" stroke="#172a1e" stroke-width="2"/>' +
           '<line x1="-12" y1="10" x2="12" y2="10" stroke="#172a1e" stroke-width="2"/>' +
           '<line x1="-7" y1="15" x2="7" y2="15" stroke="#172a1e" stroke-width="2"/>' +
           '<line x1="-3" y1="20" x2="3" y2="20" stroke="#172a1e" stroke-width="2"/>';
    } else if (p.kind === 'source') {
      g += '<circle cx="0" cy="0" r="16" fill="#ffffff" stroke="#172a1e" stroke-width="2"/>' +
           '<path d="M-9,0 Q-4.5,-8 0,0 T9,0" fill="none" stroke="#0f6b47" stroke-width="1.8"/>';
    } else if (p.kind === 'node') {
      g += '<circle cx="0" cy="0" r="3.5" fill="#172a1e"/>';
    } else if (p.kind === 'terminal') {
      g += '<circle cx="0" cy="0" r="4.5" fill="#ffffff" stroke="#172a1e" stroke-width="2"/>';
    } else if (p.kind === 'cd4017') {
      g += '<rect x="-44" y="-56" width="88" height="112" rx="4" fill="#f1f6f1" stroke="#172a1e" stroke-width="2"/>' +
           '<text x="0" y="4" text-anchor="middle" font-size="11" font-weight="bold" fill="#0f6b47">CD4017</text>' +
           '<text x="-40" y="-36" font-size="8.5" font-family="ui-monospace,monospace">14 CLK</text>' +
           '<text x="-40" y="-12" font-size="8.5" font-family="ui-monospace,monospace">13 EN</text>' +
           '<text x="-40" y="12" font-size="8.5" font-family="ui-monospace,monospace">15 RST</text>' +
           '<text x="-40" y="38" font-size="8.5" font-family="ui-monospace,monospace">8 VSS</text>' +
           '<text x="40" y="-36" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">16 VDD</text>' +
           '<text x="40" y="-12" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">Q0..Q7</text>' +
           '<text x="40" y="12" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">9 Q8</text>' +
           '<text x="40" y="38" text-anchor="end" font-size="8.5" font-family="ui-monospace,monospace">12 CO</text>';
    } else if (p.kind === 'vdc') {
      g += '<line x1="0" y1="-16" x2="0" y2="-4" stroke="#172a1e" stroke-width="2"/>' +
           '<line x1="-12" y1="-4" x2="12" y2="-4" stroke="#172a1e" stroke-width="2.5"/>' +
           '<line x1="-6" y1="4" x2="6" y2="4" stroke="#172a1e" stroke-width="2.5"/>' +
           '<line x1="0" y1="4" x2="0" y2="16" stroke="#172a1e" stroke-width="2"/>' +
           '<text x="15" y="-2" font-size="10" font-weight="bold" fill="#0f6b47">+</text>';
    } else if (p.kind === 'speaker') {
      g += '<rect x="-12" y="-10" width="10" height="20" fill="#eef4ef" stroke="#172a1e" stroke-width="1.8"/>' +
           '<polygon points="-2,-10 14,-20 14,20 -2,10" fill="#eef4ef" stroke="#172a1e" stroke-width="1.8"/>';
    } else if (p.kind === 'led') {
      g += '<line x1="-22" y1="0" x2="-8" y2="0" stroke="#172a1e" stroke-width="2"/>' +
           '<polygon points="-8,-8 -8,8 8,0" fill="#cc2222"/>' +
           '<line x1="8" y1="-8" x2="8" y2="8" stroke="#172a1e" stroke-width="2"/>' +
           '<line x1="8" y1="0" x2="22" y2="0" stroke="#172a1e" stroke-width="2"/>';
    } else if (p.kind === 'box') {
      var w = p.w || 80, h = p.h || 50;
      g += '<rect x="' + (-w / 2) + '" y="' + (-h / 2) + '" width="' + w + '" height="' + h + '" rx="4" fill="#f1f6f1" stroke="#172a1e" stroke-width="1.8"/>';
    }
    g += '</g>';

    if (p.label) {
      var lx = x + (p.dx || 0);
      var ly = y + (p.dy !== undefined ? p.dy : -16);
      g += '<text x="' + lx + '" y="' + ly + '" text-anchor="middle" font-size="11" font-weight="600" font-family="ui-monospace,monospace" fill="#132419">' + p.label + '</text>';
    }
    return g;
  }

  function renderSchematic(def, activeStep) {
    if (!def) return '';
    var vb = def.viewBox || '0 0 640 280';
    var showAll = (activeStep === null || activeStep === undefined || activeStep < 0);
    var out = '<svg viewBox="' + vb + '" role="img" aria-label="' + (def.title || 'Circuit schematic') + '">';

    // Draw wires
    var wires = def.wires || [];
    for (var i = 0; i < wires.length; i++) {
      var w = wires[i];
      if (!showAll && w.step > activeStep) continue;
      var isNew = (!showAll && w.step === activeStep);
      var stroke = isNew ? '#d9480f' : '#172a1e';
      var width = isNew ? 3.5 : 2;
      out += '<polyline points="' + w.points + '" fill="none" stroke="' + stroke + '" stroke-width="' + width + '" stroke-linecap="round" stroke-linejoin="round"/>';
    }

    // Draw parts
    var parts = def.parts || [];
    for (var j = 0; j < parts.length; j++) {
      out += drawPart(parts[j]);
    }

    out += '</svg>';
    return out;
  }

  root.Components = {
    resistorBands: resistorBands,
    renderCard: renderCard,
    renderComponentGrid: renderComponentGrid,
    renderSchematic: renderSchematic
  };
}(typeof self !== 'undefined' ? self : this));
