import React, { useEffect, useState } from 'react';
import { Plus, Printer, Trash2, Download } from 'lucide-react';
import { printOrShareLabRecord } from '../../services/nativeExport';
import { Button } from '../ui';

interface ObservationTableProps {
  columns: string[];
  initialRows?: string[][];
  onSampleRow?: () => string[];
  onRowsChange?: (rows: string[][]) => void;
}

export const ObservationTable: React.FC<ObservationTableProps> = ({
  columns,
  initialRows,
  onSampleRow,
  onRowsChange
}) => {
  const blankRow = () => columns.map(() => '');
  const [rows, setRows] = useState<string[][]>(() =>
    initialRows && initialRows.length ? initialRows : [blankRow()]
  );

  useEffect(() => {
    setRows(initialRows && initialRows.length ? initialRows : [blankRow()]);
  }, [columns.join('|')]);

  const commit = (next: string[][]) => {
    setRows(next);
    onRowsChange?.(next);
  };

  const handleFillFromSim = () => {
    if (!onSampleRow) return;
    const vals = onSampleRow();
    if (!vals || !vals.length) return;
    const emptyIdx = rows.findIndex((r) => r.every((c) => c === ''));
    if (emptyIdx >= 0) {
      const next = rows.slice();
      next[emptyIdx] = vals;
      commit(next);
    } else {
      commit([...rows, vals]);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
      <div className="mq-btn-group no-print">
        {onSampleRow && (
          <Button size="sm" variant="primary" onClick={handleFillFromSim}>
            <Download size={14} /> Fill from Simulation
          </Button>
        )}
        <Button size="sm" onClick={() => commit([...rows, blankRow()])}>
          <Plus size={14} /> Add Blank Row
        </Button>
        <Button size="sm" onClick={() => commit([blankRow()])}>
          <Trash2 size={14} /> Clear Table
        </Button>
        <Button size="sm" onClick={() => void printOrShareLabRecord(document.title)}>
          <Printer size={14} /> Print Lab Record
        </Button>
      </div>

      <div className="mq-table-wrap">
        <table className="mq-table">
          <thead>
            <tr>
              <th>S.No</th>
              {columns.map((c, idx) => (
                <th key={idx}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, rIdx) => (
              <tr key={rIdx}>
                <td className="mono">{rIdx + 1}</td>
                {columns.map((colName, cIdx) => (
                  <td key={cIdx}>
                    <input
                      type="text"
                      className="mq-input mono"
                      style={{ padding: '0.28rem 0.45rem', fontSize: '0.8rem' }}
                      value={r[cIdx] ?? ''}
                      onChange={(e) => {
                        const next = rows.map((row, ri) =>
                          ri === rIdx ? row.map((v, ci) => (ci === cIdx ? e.target.value : v)) : row
                        );
                        commit(next);
                      }}
                      aria-label={`Row ${rIdx + 1} ${colName}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
