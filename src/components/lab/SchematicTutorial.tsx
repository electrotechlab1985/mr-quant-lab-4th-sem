import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, List } from 'lucide-react';
import { Components } from '../../engines/circuits';
import { IoTEngine } from '../../engines/iot';
import type { TutorialStep } from '../../types/lab';
import { Alert, Button } from '../ui';

interface SchematicTutorialProps {
  schematic?: any;
  steps: TutorialStep[];
  iotHighlightPins?: string[];
  isIoT?: boolean;
}

export const SchematicTutorial: React.FC<SchematicTutorialProps> = ({
  schematic,
  steps,
  iotHighlightPins,
  isIoT = false
}) => {
  const [idx, setIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const [selectedPin, setSelectedPin] = useState<any | null>(null);
  const iotSvgRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setIdx(0);
    setShowAll(false);
    setSelectedPin(null);
  }, [steps, schematic]);

  useEffect(() => {
    const el = iotSvgRef.current;
    if (!isIoT || !el) return;
    const onClick = (e: Event) => {
      const target = (e.target as HTMLElement).closest('.mcu-pin');
      if (!target) return;
      const pinIndex = Number(target.getAttribute('data-pin-idx'));
      const pin = IoTEngine.NODEMCU_PINS[pinIndex];
      if (pin) setSelectedPin(pin);
    };
    el.addEventListener('click', onClick);
    return () => el.removeEventListener('click', onClick);
  }, [isIoT, iotHighlightPins]);

  const schematicHtml = schematic
    ? Components.renderSchematic(schematic, showAll ? -1 : idx)
    : '';

  const nodeMcuHtml = isIoT ? IoTEngine.svgNodeMCU(iotHighlightPins || []) : '';

  const activeList = showAll ? steps : steps.slice(0, idx + 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      {schematic && (
        <div
          className="mq-svg-adapt"
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-sm)',
            padding: '0.75rem'
          }}
          dangerouslySetInnerHTML={{ __html: schematicHtml }}
        />
      )}

      {isIoT && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div
            ref={iotSvgRef}
            className="mq-svg-adapt"
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem'
            }}
            dangerouslySetInnerHTML={{ __html: nodeMcuHtml }}
          />
          {selectedPin ? (
            <Alert tone={selectedPin.safe ? 'info' : 'warn'} title={`Pin ${selectedPin.label} (${selectedPin.gpio})`}>
              {selectedPin.note}
            </Alert>
          ) : (
            <Alert tone="info">
              Click any pin on the NodeMCU diagram above to inspect its GPIO number, voltage rules, and boot constraints.
            </Alert>
          )}
        </div>
      )}

      {steps.length > 0 && (
        <>
          <div className="mq-btn-group no-print">
            <Button
              size="sm"
              disabled={!showAll && idx === 0}
              onClick={() => {
                setShowAll(false);
                setIdx((v) => Math.max(0, v - 1));
              }}
            >
              <ChevronLeft size={14} /> Previous
            </Button>
            <Button
              size="sm"
              variant="primary"
              disabled={!showAll && idx >= steps.length - 1}
              onClick={() => {
                setShowAll(false);
                setIdx((v) => Math.min(steps.length - 1, v + 1));
              }}
            >
              Next <ChevronRight size={14} />
            </Button>
            <Button size="sm" onClick={() => setShowAll((v) => !v)}>
              <List size={14} /> {showAll ? 'Step-by-step view' : 'Show all steps'}
            </Button>
            <span className="mono" style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {showAll ? `Showing all ${steps.length} steps` : `Step ${idx + 1} of ${steps.length}`}
            </span>
          </div>

          <div className="mq-table-wrap">
            <table className="mq-table">
              <thead>
                <tr>
                  <th>Step</th>
                  <th>From / Stage</th>
                  <th>To / Target</th>
                  <th>Instruction</th>
                </tr>
              </thead>
              <tbody>
                {activeList.map((st, i) => {
                  const isCurrent = !showAll && i === idx;
                  return (
                    <tr
                      key={i}
                      style={
                        isCurrent
                          ? { background: 'var(--accent-soft)' }
                          : undefined
                      }
                    >
                      <td className="mono">{i + 1}</td>
                      <td className="mono">{st.from}</td>
                      <td className="mono">{st.to}</td>
                      <td>{st.text}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
