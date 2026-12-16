import React, { useEffect, useRef } from 'react';
import { CROEmulator } from '../../engines/cro';
import type { CircuitSimResult } from '../../types/simulator';

interface CroCanvasProps {
  simResult: CircuitSimResult | null;
  probeMode?: boolean;
  defaultXY?: boolean;
  ch1VDiv?: number;
  ch2VDiv?: number;
  tDiv?: number;
  autoScaleKey?: string | number;
}

export const CroCanvas: React.FC<CroCanvasProps> = ({
  simResult,
  probeMode = false,
  defaultXY = false,
  ch1VDiv = 2,
  ch2VDiv = 2,
  tDiv = 0.5e-3,
  autoScaleKey
}) => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const croRef = useRef<any>(null);
  const lastAutoKeyRef = useRef<string | number | undefined>(undefined);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const cro = new CROEmulator(el, {
      probeMode,
      xyMode: defaultXY,
      ch1VDiv,
      ch2VDiv,
      tDiv
    });
    croRef.current = cro;

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            cro.draw();
          })
        : null;
    ro?.observe(el);

    return () => {
      ro?.disconnect();
      croRef.current = null;
      el.innerHTML = '';
    };
  }, [probeMode, defaultXY]);

  useEffect(() => {
    const cro = croRef.current;
    if (!cro || !simResult) return;
    if (lastAutoKeyRef.current !== autoScaleKey) {
      lastAutoKeyRef.current = autoScaleKey;
      cro.autoScale(simResult);
    }
    cro.setData(simResult, true);
  }, [simResult, autoScaleKey]);

  return <div ref={hostRef} />;
};
