import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  SIMULATOR_TOOLS,
  getExperimentDetail,
  searchExperiments
} from '../services/catalog';
import type { SimulatorToolId, SubjectId } from '../types/lab';
import { Badge, Card, EmptyState } from '../components/ui';
import { CroBench } from '../components/simulators/CroBench';
import { CircuitsBench } from '../components/simulators/CircuitsBench';
import { Mcu8051Bench } from '../components/simulators/Mcu8051Bench';
import { IoTBench } from '../components/simulators/IoTBench';
import { VerilogBench } from '../components/simulators/VerilogBench';

const TOOL_TO_SUBJECT: Partial<Record<SimulatorToolId, SubjectId>> = {
  circuits: 'electronic-circuits',
  mcu8051: 'mcu-8051',
  iot: 'iot-sensors',
  verilog: 'verilog-hdl'
};

export const WorkstationPage: React.FC = () => {
  const { tool } = useParams();
  const toolMeta = SIMULATOR_TOOLS.find((t) => t.id === tool);

  const subjectId = toolMeta ? TOOL_TO_SUBJECT[toolMeta.id] : undefined;
  const exps = useMemo(
    () => (subjectId ? searchExperiments('', { subjectId }) : []),
    [subjectId]
  );

  const [selectedExpId, setSelectedExpId] = useState<number>(1);
  const activeExp = useMemo(
    () => (subjectId ? getExperimentDetail(subjectId, selectedExpId) : null),
    [subjectId, selectedExpId]
  );

  if (!toolMeta) {
    return (
      <EmptyState
        title="Workstation not found"
        description="Choose one of the 5 available engineering simulation workstations."
        action={<Link to="/simulators" className="mq-btn mq-btn-primary">Simulators Hub</Link>}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            <Link to="/simulators" className="mq-btn mq-btn-sm">
              <ArrowLeft size={13} /> Simulators
            </Link>
            <strong style={{ fontSize: '1rem' }}>{toolMeta.name}</strong>
            <Badge tone="accent">{toolMeta.tagline}</Badge>
          </div>

          {exps.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} htmlFor="ws-exp-select">
                Experiment Preset:
              </label>
              <select
                id="ws-exp-select"
                className="mq-select"
                style={{ width: '100%', maxWidth: 420 }}
                value={selectedExpId}
                onChange={(e) => setSelectedExpId(Number(e.target.value))}
              >
                {exps.map((e) => (
                  <option key={e.id} value={e.id}>
                    Exp {String(e.id).padStart(2, '0')}: {e.shortTitle}
                  </option>
                ))}
              </select>
              {subjectId && (
                <Link
                  to={`/labs/${exps[0].subjectSlug}/exp/${selectedExpId}`}
                  className="mq-btn mq-btn-sm"
                >
                  Open Full Lab Guide &rarr;
                </Link>
              )}
            </div>
          )}
        </div>
      </Card>

      {toolMeta.id === 'cro' && <CroBench />}
      {toolMeta.id === 'circuits' && activeExp && <CircuitsBench exp={activeExp} />}
      {toolMeta.id === 'mcu8051' && activeExp && <Mcu8051Bench exp={activeExp} />}
      {toolMeta.id === 'iot' && activeExp && <IoTBench exp={activeExp} />}
      {toolMeta.id === 'verilog' && activeExp && <VerilogBench exp={activeExp} />}
    </div>
  );
};
