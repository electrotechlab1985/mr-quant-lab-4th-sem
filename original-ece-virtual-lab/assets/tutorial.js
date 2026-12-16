/* ECE Lab — Shared Interactive Lab UI & Experiment Page Engine
 * Drives all 5 required sections of every experiment page from a single circuit definition:
 *   1. Aim and apparatus
 *   2. Component visualisation
 *   3. Circuit connection tutorial (Previous / Next / Show all)
 *   4. Experiment procedure (Theory, Steps, Vary, Observe, Observation table, Calculations, Result, Viva)
 *   5. Live simulation (Function generator, DC supply, Params, Theoretical vs Measured, CRO / Probe)
 */
(function (root) {
  'use strict';

  /* 1. Step-by-step Connection Tutorial */
  function initTutorial(container, circuitDef) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el || !circuitDef) return;
    var steps = circuitDef.steps || [];
    var idx = 0;
    var showAll = false;

    function render() {
      var stepObj = steps[idx] || { text: '', from: '', to: '' };
      var svgHtml = root.Components
        ? root.Components.renderSchematic(circuitDef.schematic, showAll ? -1 : idx)
        : '';

      var rowsHtml = '';
      var list = showAll ? steps : (steps.length ? [stepObj] : []);
      for (var i = 0; i < list.length; i++) {
        var st = list[i];
        var num = showAll ? (i + 1) : (idx + 1);
        rowsHtml +=
          '<tr>' +
            '<td class="mono">' + num + '</td>' +
            '<td class="mono">' + st.from + '</td>' +
            '<td class="mono">' + st.to + '</td>' +
            '<td>' + st.text + '</td>' +
          '</tr>';
      }

      el.innerHTML =
        '<div class="schematic-box">' + svgHtml + '</div>' +
        '<div class="btn-group no-print" style="margin-bottom:0.75rem;">' +
          '<button type="button" class="btn btn-sm" data-tut="prev"' + (idx === 0 && !showAll ? ' disabled' : '') + '>Previous</button>' +
          '<button type="button" class="btn btn-sm btn-primary" data-tut="next"' + (idx >= steps.length - 1 && !showAll ? ' disabled' : '') + '>Next</button>' +
          '<button type="button" class="btn btn-sm" data-tut="all">' + (showAll ? 'Step-by-step view' : 'Show all connections') + '</button>' +
          '<span class="mono" style="margin-left:auto;font-size:0.84rem;">' +
            (showAll ? ('Showing all ' + steps.length + ' steps') : ('Step ' + (idx + 1) + ' of ' + steps.length)) +
          '</span>' +
        '</div>' +
        '<div class="table-wrap">' +
          '<table>' +
            '<thead><tr><th>Step</th><th>From</th><th>To</th><th>Wiring instruction</th></tr></thead>' +
            '<tbody>' + rowsHtml + '</tbody>' +
          '</table>' +
        '</div>';
    }

    el.addEventListener('click', function (e) {
      var act = e.target.getAttribute('data-tut');
      if (!act) return;
      if (act === 'prev') { showAll = false; idx = Math.max(0, idx - 1); }
      else if (act === 'next') { showAll = false; idx = Math.min(steps.length - 1, idx + 1); }
      else if (act === 'all') { showAll = !showAll; }
      render();
    });

    render();
  }

  /* 2. Fillable Observation Table */
  function initObservationTable(container, columns, getSimRowFn) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return;
    var rows = [columns.map(function () { return ''; })];

    function render() {
      var head = '<tr><th>S.No</th>' + columns.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr>';
      var body = rows.map(function (r, rIdx) {
        return '<tr><td class="mono">' + (rIdx + 1) + '</td>' + r.map(function (val, cIdx) {
          return '<td><input type="text" data-r="' + rIdx + '" data-c="' + cIdx + '" value="' + String(val).replace(/"/g, '&quot;') + '" aria-label="Row ' + (rIdx + 1) + ' ' + columns[cIdx] + '"></td>';
        }).join('') + '</tr>';
      }).join('');

      el.innerHTML =
        '<div class="btn-group no-print" style="margin-bottom:0.5rem;">' +
          '<button type="button" class="btn btn-sm btn-primary" data-obs="fill">Fill from simulation</button>' +
          '<button type="button" class="btn btn-sm" data-obs="add">Add blank row</button>' +
          '<button type="button" class="btn btn-sm" data-obs="clear">Clear table</button>' +
          '<button type="button" class="btn btn-sm" data-obs="print">Print lab record</button>' +
        '</div>' +
        '<div class="table-wrap"><table><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>';
    }

    el.addEventListener('input', function (e) {
      var r = e.target.getAttribute('data-r');
      var c = e.target.getAttribute('data-c');
      if (r !== null && c !== null) {
        rows[parseInt(r, 10)][parseInt(c, 10)] = e.target.value;
      }
    });

    el.addEventListener('click', function (e) {
      var act = e.target.getAttribute('data-obs');
      if (!act) return;
      if (act === 'fill' && typeof getSimRowFn === 'function') {
        var vals = getSimRowFn();
        if (vals && vals.length) {
          var emptyIdx = -1;
          for (var i = 0; i < rows.length; i++) {
            if (rows[i].every(function (v) { return v === ''; })) { emptyIdx = i; break; }
          }
          if (emptyIdx >= 0) rows[emptyIdx] = vals;
          else rows.push(vals);
          render();
        }
      } else if (act === 'add') {
        rows.push(columns.map(function () { return ''; }));
        render();
      } else if (act === 'clear') {
        rows = [columns.map(function () { return ''; })];
        render();
      } else if (act === 'print') {
        window.print();
      }
    });

    render();
  }

  /* 3. Viva Questions Accordion */
  function initViva(container, items) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el || !items) return;
    el.innerHTML = items.map(function (item, idx) {
      return (
        '<div class="viva-item">' +
          '<div class="viva-q">' + (idx + 1) + '. ' + item.q + '</div>' +
          '<button type="button" class="btn btn-sm viva-toggle" aria-expanded="false" data-viva="' + idx + '">Show answer</button>' +
          '<div class="viva-a hidden" id="viva-ans-' + idx + '">' + item.a + '</div>' +
        '</div>'
      );
    }).join('');

    el.addEventListener('click', function (e) {
      var idx = e.target.getAttribute('data-viva');
      if (idx === null) return;
      var ans = el.querySelector('#viva-ans-' + idx);
      var open = ans.classList.toggle('hidden') === false;
      e.target.setAttribute('aria-expanded', open ? 'true' : 'false');
      e.target.textContent = open ? 'Hide answer' : 'Show answer';
    });
  }

  /* 4. Theoretical vs Measured Comparison Table */
  function renderComparison(container, rows, warnings) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return;
    var warnHtml = '';
    if (warnings && warnings.length) {
      warnHtml = warnings.map(function (w) {
        return '<div class="callout callout-warn"><strong>Operating limit warning:</strong> ' + w + '</div>';
      }).join('');
    }
    var trs = rows.map(function (r) {
      var badge = r.ok === false
        ? '<span class="badge badge-warn">Differs</span>'
        : '<span class="badge badge-pass">Matches</span>';
      return (
        '<tr>' +
          '<td>' + r.label + '</td>' +
          '<td class="num">' + r.theo + '</td>' +
          '<td class="num">' + r.meas + '</td>' +
          '<td>' + badge + (r.note ? ' <span style="font-size:0.84rem;color:var(--ink-muted);">' + r.note + '</span>' : '') + '</td>' +
        '</tr>'
      );
    }).join('');

    el.innerHTML =
      warnHtml +
      '<div class="table-wrap">' +
        '<table>' +
          '<thead><tr><th>Parameter</th><th class="num">Theoretical</th><th class="num">Measured (sim)</th><th>Check &amp; reason</th></tr></thead>' +
          '<tbody>' + trs + '</tbody>' +
        '</table>' +
      '</div>';
  }

  /* 5. Parameter Control Panel Builder */
  function buildControls(container, groups, values, onChange) {
    var el = typeof container === 'string' ? document.querySelector(container) : container;
    if (!el) return;

    el.innerHTML = groups.map(function (grp) {
      var itemsHtml = grp.items.map(function (item) {
        var val = values[item.key];
        if (item.type === 'select') {
          var opts = item.options.map(function (o) {
            var ov = typeof o === 'object' ? o.value : o;
            var ol = typeof o === 'object' ? o.label : o;
            return '<option value="' + ov + '"' + (String(ov) === String(val) ? ' selected' : '') + '>' + ol + '</option>';
          }).join('');
          return (
            '<div class="param-item">' +
              '<div class="param-head"><label for="ctrl-' + item.key + '">' + item.label + '</label></div>' +
              '<select id="ctrl-' + item.key + '" data-param="' + item.key + '">' + opts + '</select>' +
            '</div>'
          );
        }
        if (item.type === 'checkbox') {
          return (
            '<div class="param-item">' +
              '<label style="display:flex;align-items:center;gap:0.5rem;font-size:0.88rem;cursor:pointer;">' +
                '<input type="checkbox" data-param="' + item.key + '"' + (val ? ' checked' : '') + '> ' + item.label +
              '</label>' +
            '</div>'
          );
        }
        var disp = item.format ? item.format(val) : (val + (item.unit ? ' ' + item.unit : ''));
        return (
          '<div class="param-item">' +
            '<div class="param-head">' +
              '<label for="ctrl-' + item.key + '">' + item.label + '</label>' +
              '<span class="param-val" data-val-for="' + item.key + '">' + disp + '</span>' +
            '</div>' +
            '<input type="range" id="ctrl-' + item.key + '" data-param="' + item.key + '" min="' + item.min + '" max="' + item.max + '" step="' + item.step + '" value="' + val + '">' +
          '</div>'
        );
      }).join('');
      return '<div class="inst-panel"><h3>' + grp.title + '</h3>' + itemsHtml + '</div>';
    }).join('');

    var itemMap = {};
    groups.forEach(function (g) { g.items.forEach(function (it) { itemMap[it.key] = it; }); });

    function handle(e) {
      var key = e.target.getAttribute('data-param');
      if (!key) return;
      var it = itemMap[key];
      var val;
      if (it.type === 'checkbox') val = e.target.checked;
      else if (it.type === 'select') val = it.numeric ? parseFloat(e.target.value) : e.target.value;
      else val = parseFloat(e.target.value);
      values[key] = val;
      var dispEl = el.querySelector('[data-val-for="' + key + '"]');
      if (dispEl) dispEl.textContent = it.format ? it.format(val) : (val + (it.unit ? ' ' + it.unit : ''));
      onChange(values, key);
    }

    el.addEventListener('input', handle);
    el.addEventListener('change', handle);
  }

  /* 6. Full Experiment Page Mounter (Single Source of Truth) */
  function mountExperiment(subjectId, expId) {
    var rootEl = document.getElementById('exp-root');
    if (!rootEl || !root.Circuits || !root.Circuits[subjectId]) return;
    var exp = root.Circuits[subjectId].experiments[expId];
    if (!exp) return;

    var prevLink = expId > 1
      ? '<a class="btn btn-sm" href="exp-' + String(expId - 1).padStart(2, '0') + '.html">&larr; Exp ' + (expId - 1) + '</a>'
      : '';
    var nextLink = expId < 16
      ? '<a class="btn btn-sm" href="exp-' + String(expId + 1).padStart(2, '0') + '.html">Exp ' + (expId + 1) + ' &rarr;</a>'
      : '';

    var noticeHtml = exp.notice
      ? '<div class="callout callout-warn"><strong>Lab manual check:</strong> ' + exp.notice + '</div>'
      : '';

    var pspiceBanner = exp.isPSpice
      ? '<div class="callout callout-info"><strong>PSpice version note:</strong> Menu paths and library part names (such as <code>D1N4148</code>, <code>uA741</code>, <code>555D</code>, <code>VSIN</code>, <code>VPULSE</code>, <code>VDC</code>) vary slightly between OrCAD Capture/PSpice 9.1, 16.x, 17.x, and PSpice for TI. Verify exact library names against your college lab PC installation.</div>'
      : '';

    var appRows = exp.apparatus.map(function (a, i) {
      return '<tr><td class="mono">' + (i + 1) + '</td><td>' + a.item + '</td><td class="mono">' + a.spec + '</td><td class="num">' + a.qty + '</td></tr>';
    }).join('');

    var procStepsHtml = '<ol>' + exp.procedureSteps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
    var varyHtml = '<ul>' + exp.whatToVary.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>';
    var observeHtml = '<ul>' + exp.whatToObserve.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>';

    var audioHtml = exp.audioBell
      ? '<div class="inst-panel" id="bell-audio-panel"><h3>Multi-Tone Bell Audible Output (Web Audio)</h3>' +
        '<p style="font-size:0.86rem;">Select a tone resistor position below and click <strong>Play tone</strong> to hear the simulated op-amp astable square-wave bell pitch.</p>' +
        '<div class="btn-group"><button type="button" class="btn btn-sm btn-primary" id="bell-play-btn">Play tone</button>' +
        '<button type="button" class="btn btn-sm" id="bell-stop-btn">Stop</button>' +
        '<span class="mono" id="bell-freq-label" style="font-size:0.84rem;"></span></div></div>'
      : '';

    var ledHtml = exp.ledSequencer
      ? '<div class="led-strip" id="led-strip" aria-label="8-LED sequencer output"></div>'
      : '';

    rootEl.innerHTML =
      '<div class="breadcrumb no-print"><a href="../index.html">Subjects</a> / <a href="index.html">Electronic Circuits Lab</a> / Experiment ' + expId + '</div>' +
      '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:0.5rem;margin-bottom:0.5rem;">' +
        '<div><span class="badge badge-pass" style="margin-bottom:0.35rem;">' + exp.section + '</span><h1>Experiment ' + expId + ': ' + exp.shortTitle + '</h1></div>' +
        '<div class="btn-group no-print">' + prevLink + nextLink + '</div>' +
      '</div>' +
      noticeHtml + pspiceBanner +

      // SECTION 1: AIM & APPARATUS
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">1</span>Aim and apparatus</h2></div>' +
        '<p><strong>Aim:</strong> ' + exp.aim + '</p>' +
        '<h3>Apparatus required</h3>' +
        '<div class="table-wrap"><table><thead><tr><th>S.No</th><th>Component / Instrument</th><th>Specification / Range</th><th class="num">Qty</th></tr></thead><tbody>' + appRows + '</tbody></table></div>' +
      '</section>' +

      // SECTION 2: COMPONENT VISUALISATION
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">2</span>Component visualisation</h2></div>' +
        '<div id="exp-components"></div>' +
      '</section>' +

      // SECTION 3: CIRCUIT CONNECTION TUTORIAL
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">3</span>' + (exp.isPSpice ? 'PSpice schematic capture &amp; wiring workflow' : 'Circuit connection tutorial') + '</h2></div>' +
        '<div id="exp-tutorial"></div>' +
      '</section>' +

      // SECTION 4: EXPERIMENT PROCEDURE
      '<section class="card">' +
        '<div class="card-header"><h2><span class="section-num">4</span>Experiment procedure &amp; lab record</h2></div>' +
        '<h3>Theory &amp; governing formulas</h3>' +
        '<p>' + exp.theory + '</p>' +
        '<div class="formula-box">' + exp.formulas + '</div>' +
        '<h3>' + (exp.isPSpice ? 'PSpice setup &amp; transient simulation profile' : 'Step-by-step lab procedure &amp; CRO setup') + '</h3>' +
        procStepsHtml +
        '<h3>What to vary</h3>' + varyHtml +
        '<h3>What to observe on ' + (exp.isPSpice ? 'Probe' : 'CRO') + '</h3>' + observeHtml +
        '<h3>Observation table (fillable for lab record)</h3>' +
        '<div id="exp-obs-table"></div>' +
        '<h3>Calculations &amp; worked example (default values)</h3>' +
        '<div class="formula-box">' + exp.workedExample + '</div>' +
        '<h3>Expected result &amp; conclusion</h3>' +
        '<p><strong>Expected result:</strong> ' + exp.expectedResult + '</p>' +
        '<p><strong>Conclusion:</strong> ' + exp.conclusion + '</p>' +
        '<h3>Viva questions</h3>' +
        '<div id="exp-viva"></div>' +
      '</section>' +

      // SECTION 5: LIVE SIMULATION
      '<section class="card sim-section">' +
        '<div class="card-header"><h2><span class="section-num">5</span>' + (exp.isPSpice ? 'In-browser PSpice Transient Simulation &amp; Probe' : 'Live circuit simulator &amp; CRO') + '</h2></div>' +
        '<p style="font-size:0.88rem;color:var(--ink-muted);margin-bottom:0.75rem;">' + (exp.modelAssumptions || 'Device model assumptions: Silicon diode Vf ≈ 0.7 V; IC 741 AOL = 2×10⁵, GBW = 1 MHz, SR = 0.5 V/µs, Vsat = ±(Vcc − 1.5 V); IC 555 comparators at Vcc/3 and 2Vcc/3.') + '</p>' +
        ledHtml +
        '<div class="sim-grid">' +
          '<div>' +
            '<div id="exp-cro"></div>' +
            '<div id="exp-comparison" style="margin-top:0.85rem;"></div>' +
          '</div>' +
          '<div>' +
            audioHtml +
            '<div id="exp-controls"></div>' +
          '</div>' +
        '</div>' +
      '</section>' +
      '<div class="btn-group no-print" style="justify-content:space-between;margin-top:0.5rem;">' + prevLink + nextLink + '</div>';

    // Mount Section 2: Components
    root.Components.renderComponentGrid('#exp-components', exp.components);

    // Mount Section 3: Wiring Tutorial
    initTutorial('#exp-tutorial', { schematic: exp.schematic, steps: exp.steps });

    // Mount Section 4: Viva
    initViva('#exp-viva', exp.viva);

    // Mount Section 5: Live Simulation & CRO
    var simState = JSON.parse(JSON.stringify(exp.simDefaults));
    var lastResult = null;
    var cro = new root.CROEmulator('#exp-cro', {
      probeMode: !!exp.isPSpice,
      xyMode: !!exp.defaultXY,
      ch1VDiv: (exp.croDefaults && exp.croDefaults.ch1VDiv) || 2,
      ch2VDiv: (exp.croDefaults && exp.croDefaults.ch2VDiv) || 2,
      tDiv: (exp.croDefaults && exp.croDefaults.tDiv) || 0.5e-3
    });

    // Optional LED Sequencer animation (Exp 12)
    var ledTimer = null;
    var ledIdx = 0;
    function setupLEDStrip(freqHz) {
      var strip = document.getElementById('led-strip');
      if (!strip) return;
      if (!strip.children.length) {
        var pins = [3, 2, 4, 7, 10, 1, 5, 6]; // Exact CD4017 Q0..Q7 pin numbers
        var html = '';
        for (var i = 0; i < 8; i++) {
          html += '<div class="led-bulb"><div class="led-dot" id="led-dot-' + i + '"></div><span>LED ' + (i + 1) + '</span><span style="font-size:0.68rem;opacity:0.8;">Q' + i + ' (P' + pins[i] + ')</span></div>';
        }
        strip.innerHTML = html;
      }
      if (ledTimer) clearInterval(ledTimer);
      var intervalMs = Math.max(60, Math.min(1500, Math.round(1000 / Math.max(freqHz || 2, 0.2))));
      var tick = function () {
        for (var j = 0; j < 8; j++) {
          var d = document.getElementById('led-dot-' + j);
          if (d) d.classList.toggle('on', j === ledIdx);
        }
        ledIdx = (ledIdx + 1) % 8;
      };
      tick();
      ledTimer = setInterval(tick, intervalMs);
    }

    // Optional Web Audio Bell (Exp 7)
    var audioCtx = null, audioOsc = null, audioGain = null;
    function stopBell() {
      if (audioOsc) { try { audioOsc.stop(); } catch (e) {} audioOsc = null; }
      if (audioGain) { audioGain.disconnect(); audioGain = null; }
    }
    function playBell(freq) {
      stopBell();
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      audioOsc = audioCtx.createOscillator();
      audioGain = audioCtx.createGain();
      audioOsc.type = 'square';
      audioOsc.frequency.setValueAtTime(Math.max(80, Math.min(4000, freq || 440)), audioCtx.currentTime);
      audioGain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      audioOsc.connect(audioGain);
      audioGain.connect(audioCtx.destination);
      audioOsc.start();
    }
    if (exp.audioBell) {
      document.getElementById('bell-play-btn').addEventListener('click', function () {
        var f = (lastResult && lastResult.measured && lastResult.measured.freq) || 440;
        playBell(f);
      });
      document.getElementById('bell-stop-btn').addEventListener('click', stopBell);
      window.addEventListener('beforeunload', stopBell);
    }

    function runSim(autoFit) {
      lastResult = exp.runSim(simState, root.SimEngine);
      if (autoFit) cro.autoScale(lastResult);
      cro.setData(lastResult, true);
      var cmp = exp.compare(lastResult, simState, root.SimEngine);
      renderComparison('#exp-comparison', cmp, lastResult.warnings);
      if (exp.audioBell) {
        var f = lastResult.measured.freq;
        var lbl = document.getElementById('bell-freq-label');
        if (lbl) lbl.textContent = f ? ('Active tone: ' + f.toFixed(1) + ' Hz') : '';
        if (audioOsc && f) audioOsc.frequency.setValueAtTime(Math.max(80, Math.min(4000, f)), audioCtx.currentTime);
      }
      if (exp.ledSequencer) {
        setupLEDStrip(lastResult.measured.clockFreq);
      }
    }

    buildControls('#exp-controls', exp.controlGroups, simState, function () {
      runSim(false);
    });

    // Mount Section 4: Observation Table (wired to live simulator!)
    initObservationTable('#exp-obs-table', exp.obsColumns, function () {
      return lastResult ? exp.getObsRow(lastResult, simState, root.SimEngine) : [];
    });

    runSim(true);
  }

  root.LabUI = {
    initTutorial: initTutorial,
    initObservationTable: initObservationTable,
    initViva: initViva,
    renderComparison: renderComparison,
    buildControls: buildControls,
    mountExperiment: mountExperiment
  };
}(typeof self !== 'undefined' ? self : this));
