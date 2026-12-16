import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import type { VivaItem } from '../../types/lab';
import { Button } from '../ui';

export const VivaAccordion: React.FC<{ items: VivaItem[] }> = ({ items }) => {
  const [openMap, setOpenMap] = useState<Record<number, boolean>>({});

  if (!items || !items.length) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      {items.map((item, idx) => {
        const isOpen = Boolean(openMap[idx]);
        return (
          <div
            key={idx}
            style={{
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem 0.9rem'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
              <div style={{ fontWeight: 500, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                <span className="mono" style={{ color: 'var(--accent-secondary)', marginRight: '0.4rem' }}>
                  Q{idx + 1}.
                </span>
                {item.q}
              </div>
              <Button
                size="sm"
                aria-expanded={isOpen}
                onClick={() => setOpenMap((prev) => ({ ...prev, [idx]: !isOpen }))}
                className="no-print"
              >
                {isOpen ? (
                  <>
                    Hide <ChevronUp size={13} />
                  </>
                ) : (
                  <>
                    Answer <ChevronDown size={13} />
                  </>
                )}
              </Button>
            </div>
            {isOpen && (
              <div
                style={{
                  marginTop: '0.55rem',
                  paddingTop: '0.55rem',
                  borderTop: '1px solid var(--border-color)',
                  fontSize: '0.86rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.55
                }}
              >
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
