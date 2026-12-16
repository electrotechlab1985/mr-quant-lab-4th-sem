import React, { useEffect, useState } from 'react';
import { Check, Eye, HelpCircle, Printer } from 'lucide-react';
import { printOrShareLabRecord } from '../../services/nativeExport';
import { Badge, Button } from '../ui';

interface TruthRow {
  t: number;
  ins: Record<string, string>;
  outs: Record<string, string>;
}

interface PredictTruthTableProps {
  rows: TruthRow[];
  variant: any;
}

export const PredictTruthTable: React.FC<PredictTruthTableProps> = ({ rows, variant }) => {
  const [predictMode, setPredictMode] = useState(false);
  const [checked, setChecked] = useState(false);
  const [guesses, setGuesses] = useState<Record<string, string>>({});

  useEffect(() => {
    setChecked(false);
    setGuesses({});
  }, [variant?.id, rows.length]);

  if (!variant) return null;

  const inCols: string[] = variant.inCols || [];
  const outCols: string[] = variant.outCols || [];

  let passCnt = 0;
  if (predictMode && checked) {
    rows.forEach((r, rIdx) => {
      const ok = outCols.every(
        (c) => (guesses[`${rIdx}:${c}`] || '').trim().toLowerCase() === r.outs[c]
      );
      if (ok) passCnt++;
    });
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <div className="mq-btn-group no-print">
        <Button
          size="sm"
          variant={predictMode && !checked ? 'primary' : 'default'}
          onClick={() => {
            setPredictMode(true);
            setChecked(false);
          }}
        >
          <HelpCircle size={14} /> Predict Mode
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={() => {
            setPredictMode(true);
            setChecked(true);
          }}
        >
          <Check size={14} /> Check Predictions
        </Button>
        <Button
          size="sm"
          onClick={() => {
            setPredictMode(false);
            setChecked(false);
          }}
        >
          <Eye size={14} /> Fill from Simulation
        </Button>
        <Button size="sm" onClick={() => void printOrShareLabRecord(document.title)}>
          <Printer size={14} /> Print Lab Record
        </Button>
      </div>

      <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
        {predictMode && checked ? (
          <strong>
            Prediction Score: {passCnt} / {rows.length} rows correct (verified live against Verilog simulator).
          </strong>
        ) : predictMode ? (
          'Predict Mode: enter expected binary output values (0/1/x) in the boxes, then click "Check Predictions".'
        ) : (
          `Populated directly from live Verilog simulation (${rows.length} sampled states).`
        )}
      </div>

      <div className="mq-table-wrap">
        <table className="mq-table">
          <thead>
            <tr>
              <th>t (ns)</th>
              {inCols.map((c) => (
                <th key={`in-${c}`} className="mono">{c} (in)</th>
              ))}
              {outCols.map((c) => (
                <th key={`out-${c}`} className="mono">{c} (out)</th>
              ))}
              {predictMode && <th>Check</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, rIdx) => {
              const rowOk = outCols.every(
                (c) => (guesses[`${rIdx}:${c}`] || '').trim().toLowerCase() === r.outs[c]
              );
              return (
                <tr key={rIdx}>
                  <td className="mono">{r.t}</td>
                  {inCols.map((c) => (
                    <td key={`iv-${c}`} className="mono">{r.ins[c]}</td>
                  ))}
                  {outCols.map((c) => {
                    const actual = r.outs[c];
                    if (!predictMode) {
                      return <td key={`ov-${c}`} className="mono">{actual}</td>;
                    }
                    const key = `${rIdx}:${c}`;
                    const val = guesses[key] || '';
                    const cellOk = checked ? val.trim().toLowerCase() === actual : null;
                    return (
                      <td key={`ov-${c}`}>
                        <input
                          type="text"
                          className="mq-input mono"
                          value={val}
                          placeholder="?"
                          onChange={(e) => setGuesses((prev) => ({ ...prev, [key]: e.target.value }))}
                          style={{
                            width: 66,
                            padding: '0.22rem 0.4rem',
                            fontSize: '0.8rem',
                            background:
                              cellOk === true
                                ? 'var(--pass-bg)'
                                : cellOk === false
                                  ? 'var(--err-bg)'
                                  : 'var(--bg-input)',
                            borderColor:
                              cellOk === true
                                ? 'var(--pass-border)'
                                : cellOk === false
                                  ? 'var(--err-border)'
                                  : 'var(--border-color)'
                          }}
                        />
                      </td>
                    );
                  })}
                  {predictMode && (
                    <td>
                      {checked ? (
                        <Badge tone={rowOk ? 'pass' : 'err'}>{rowOk ? 'RIGHT' : 'WRONG'}</Badge>
                      ) : (
                        '—'
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
