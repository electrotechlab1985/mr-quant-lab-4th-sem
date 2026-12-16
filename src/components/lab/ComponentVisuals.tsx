import React from 'react';
import { Components } from '../../engines/circuits';
import { MCU8051 } from '../../engines/mcu8051';

function svgMcuBox(title: string, lines: string[]) {
  const body = lines
    .map(
      (l, i) =>
        `<text x="130" y="${48 + i * 16}" text-anchor="middle" font-size="9.5" font-family="ui-monospace,monospace" fill="#172a1e">${l}</text>`
    )
    .join('');
  return (
    `<svg viewBox="0 0 260 115" role="img" aria-label="${title}">` +
    `<rect x="14" y="12" width="232" height="90" rx="6" fill="#eef4ef" stroke="#172a1e" stroke-width="1.6"/>` +
    `<rect x="14" y="12" width="232" height="22" rx="4" fill="#3478F6"/>` +
    `<text x="130" y="27" text-anchor="middle" font-size="10.5" font-weight="bold" fill="#ffffff">${title}</text>` +
    `${body}</svg>`
  );
}

function getMcuCardHtml(item: any): string {
  let svg = '';
  if (item.type === 'at89c51') svg = MCU8051.svgAT89C51();
  else if (item.type === 'l293d') svg = MCU8051.svgL293D();
  else if (item.type === 'seg7') svg = MCU8051.svg7SegInteractive(8, false);
  else if (item.type === 'crystal') {
    svg = svgMcuBox('11.0592 MHz Crystal + Reset', [
      'XTAL1 (P19), XTAL2 (P18) + 2x33pF',
      'RST (P9): 10uF to +5V, 10k to GND',
      'EA (P31) tied to +5V (internal ROM)'
    ]);
  } else if (item.type === 'keil') {
    svg = svgMcuBox('Keil uVision IDE (C51)', [
      'Target: Atmel AT89C51',
      'Write .asm or .c -> Build (F7)',
      'Debug -> Registers & Memory (D:0x30)'
    ]);
  } else if (item.type === 'proteus') {
    svg = svgMcuBox('Proteus ISIS Simulator', [
      'Place AT89C51, LED, BUTTON, RES',
      'Double-click MCU -> Load .HEX file',
      'Click Play -> Test live I/O pins'
    ]);
  } else if (item.type === 'burner') {
    svg = svgMcuBox('89C51 Flash Programmer', [
      'ProgISP / Universal Programmer',
      'Select AT89C51 -> Load .HEX',
      'Erase -> Program -> Verify -> Test'
    ]);
  } else if (item.type === 'dcmotor') {
    svg = svgMcuBox('Small DC Motor (5V-12V)', [
      'Driven via L293D OUT1 (P3) & OUT2 (P6)',
      'IN1=1, IN2=0 -> Clockwise (CW)',
      'IN1=0, IN2=1 -> Anti-Clockwise (CCW)'
    ]);
  } else if (Components) {
    return Components.renderCard(item);
  }
  return `<div class="mq-comp-card"><div class="mq-svg-adapt">${svg}</div><div class="mq-comp-title">${item.name}</div><div class="mq-comp-role">${item.role}</div></div>`;
}

export const ComponentVisuals: React.FC<{
  subjectId: string;
  components: any[];
}> = ({ subjectId, components }) => {
  if (!components || !components.length) return null;

  if (subjectId === 'electronic-circuits') {
    return (
      <div className="mq-comp-grid mq-svg-adapt">
        {components.map((item, idx) => (
          <div
            key={idx}
            dangerouslySetInnerHTML={{
              __html: Components.renderCard(item)
                .replace('class="comp-card"', 'class="mq-comp-card"')
                .replace('class="comp-title"', 'class="mq-comp-title"')
                .replace('class="comp-role"', 'class="mq-comp-role"')
            }}
          />
        ))}
      </div>
    );
  }

  if (subjectId === 'mcu-8051') {
    return (
      <div className="mq-comp-grid mq-svg-adapt">
        {components.map((item, idx) => (
          <div
            key={idx}
            dangerouslySetInnerHTML={{
              __html: getMcuCardHtml(item)
                .replace('class="comp-card"', 'class="mq-comp-card"')
                .replace('class="comp-title"', 'class="mq-comp-title"')
                .replace('class="comp-role"', 'class="mq-comp-role"')
            }}
          />
        ))}
      </div>
    );
  }

  // IoT & Sensors
  return (
    <div className="mq-comp-grid">
      {components.map((item, idx) => (
        <div key={idx} className="mq-comp-card">
          {item.svgFn && (
            <div
              className="mq-svg-adapt"
              dangerouslySetInnerHTML={{ __html: item.svgFn() }}
            />
          )}
          <div className="mq-comp-title">{item.name}</div>
          <div className="mq-comp-role">{item.role}</div>
        </div>
      ))}
    </div>
  );
};
