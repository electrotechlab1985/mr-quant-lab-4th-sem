import React, { useState } from 'react';
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '../ui';

interface WorkstationShellProps {
  title: string;
  subtitle?: string;
  statusBadge?: React.ReactNode;
  onRun?: () => void;
  runLabel?: string;
  running?: boolean;
  onTogglePause?: () => void;
  onReset?: () => void;
  extraActions?: React.ReactNode;
  leftPanel?: React.ReactNode;
  leftTitle?: string;
  centerPanel: React.ReactNode;
  rightPanel?: React.ReactNode;
  rightTitle?: string;
  bottomPanel?: React.ReactNode;
}

export const WorkstationShell: React.FC<WorkstationShellProps> = ({
  title,
  subtitle,
  statusBadge,
  onRun,
  runLabel = 'Run',
  running,
  onTogglePause,
  onReset,
  extraActions,
  leftPanel,
  leftTitle = 'Controls & Tools',
  centerPanel,
  rightPanel,
  rightTitle = 'Live Measurements',
  bottomPanel
}) => {
  const [showLeft, setShowLeft] = useState(true);
  const [showRight, setShowRight] = useState(true);

  const hasLeft = Boolean(leftPanel && showLeft);
  const hasRight = Boolean(rightPanel && showRight);
  const gridClass =
    hasLeft && hasRight
      ? 'mq-ws-grid'
      : !hasLeft && hasRight
        ? 'mq-ws-grid no-left'
        : hasLeft && !hasRight
          ? 'mq-ws-grid no-right'
          : 'mq-ws-grid center-only';

  return (
    <div className="mq-ws">
      <div className="mq-ws-topbar">
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '0.95rem' }}>{title}</strong>
            {statusBadge}
          </div>
          {subtitle && (
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 2 }}>
              {subtitle}
            </div>
          )}
        </div>

        <div className="mq-btn-group">
          {onRun && (
            <Button size="sm" variant="primary" onClick={onRun}>
              <Play size={14} /> {runLabel}
            </Button>
          )}
          {onTogglePause && (
            <Button size="sm" onClick={onTogglePause}>
              {running ? <Pause size={14} /> : <Play size={14} />}
              {running ? 'Pause' : 'Resume'}
            </Button>
          )}
          {onReset && (
            <Button size="sm" onClick={onReset}>
              <RotateCcw size={14} /> Reset
            </Button>
          )}
          {extraActions}
          {leftPanel && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowLeft((v) => !v)}
              title={showLeft ? 'Hide left panel' : 'Show left panel'}
            >
              {showLeft ? <PanelLeftClose size={15} /> : <PanelLeftOpen size={15} />}
            </Button>
          )}
          {rightPanel && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setShowRight((v) => !v)}
              title={showRight ? 'Hide right panel' : 'Show right panel'}
            >
              {showRight ? <PanelRightClose size={15} /> : <PanelRightOpen size={15} />}
            </Button>
          )}
        </div>
      </div>

      <div className={gridClass}>
        {hasLeft && (
          <aside className="mq-ws-panel" aria-label={leftTitle}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
              {leftTitle}
            </div>
            {leftPanel}
          </aside>
        )}

        <div className="mq-ws-panel" aria-label="Simulation workspace">
          {centerPanel}
        </div>

        {hasRight && (
          <aside className="mq-ws-panel" aria-label={rightTitle}>
            <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
              {rightTitle}
            </div>
            {rightPanel}
          </aside>
        )}
      </div>

      {bottomPanel && <div className="mq-ws-bottom">{bottomPanel}</div>}
    </div>
  );
};
