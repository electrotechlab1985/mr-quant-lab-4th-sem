import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Bookmark, CheckCircle2, Printer } from 'lucide-react';
import { printOrShareLabRecord } from '../services/nativeExport';
import { useProgress } from '../hooks/useProgress';
import { getExperimentDetail, getSubjectBySlug } from '../services/catalog';
import { Alert, Badge, Button, Card, EmptyState } from '../components/ui';
import { ComponentVisuals } from '../components/lab/ComponentVisuals';
import { SchematicTutorial } from '../components/lab/SchematicTutorial';
import { ObservationTable } from '../components/lab/ObservationTable';
import { PredictTruthTable } from '../components/lab/PredictTruthTable';
import { VivaAccordion } from '../components/lab/VivaAccordion';
import { CircuitsBench } from '../components/simulators/CircuitsBench';
import { Mcu8051Bench } from '../components/simulators/Mcu8051Bench';
import { IoTBench } from '../components/simulators/IoTBench';
import { VerilogBench } from '../components/simulators/VerilogBench';

export const ExperimentPage: React.FC = () => {
  const { subjectSlug, expId: expIdParam } = useParams();
  const subject = getSubjectBySlug(subjectSlug);
  const expId = Number(expIdParam);
  const exp = subject && !Number.isNaN(expId) ? getExperimentDetail(subject.id, expId) : null;

  const { progress, toggleComplete, toggleSaved, recordAccess, saveObservationDraft } = useProgress();

  const obsSamplerRef = useRef<() => string[]>(() => []);
  const [verilogTruthRows, setVerilogTruthRows] = useState<any[]>([]);
  const [verilogVariant, setVerilogVariant] = useState<any>(null);

  const uid = subject ? `${subject.id}:${expId}` : '';

  useEffect(() => {
    if (uid && exp) {
      recordAccess(uid);
      document.title = `Exp ${expId}: ${exp.shortTitle} — Mr. Quant`;
    }
  }, [uid, expId]);

  const handleObsSampler = useCallback((fn: () => string[]) => {
    obsSamplerRef.current = fn;
  }, []);

  const handleVerilogTruth = useCallback((rows: any[], variant: any) => {
    setVerilogTruthRows(rows);
    setVerilogVariant(variant);
  }, []);

  if (!subject || !exp) {
    return (
      <EmptyState
        title="Experiment not found"
        description="Check the laboratory subject and experiment number."
        action={<Link to="/experiments" className="mq-btn mq-btn-primary">Browse All 60 Experiments</Link>}
      />
    );
  }

  const isCompleted = progress.completed.includes(uid);
  const isSaved = progress.saved.includes(uid);
  const prevId = expId > 1 ? expId - 1 : null;
  const nextId = expId < subject.experimentCount ? expId + 1 : null;

  // Normalize apparatus rows across the 4 subject schemas
  const apparatusList: Array<{ item: string; spec?: string; qty?: number | string }> = (exp.apparatus || []).map(
    (a: any) => (typeof a === 'string' ? { item: a, spec: 'Lab Standard', qty: 1 } : a)
  );

  const savedDraftRows = progress.observationDrafts[uid];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Breadcrumb & Top Bar */}
      <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <Link to="/">Dashboard</Link> / <Link to={`/labs/${subject.slug}`}>{subject.shortName}</Link> /{' '}
          <span>Experiment {expId}</span>
        </div>
        <div className="mq-btn-group">
          <Link to={`/labs/${subject.slug}`} className="mq-btn mq-btn-sm">
            <ArrowLeft size={13} /> Back to Subject
          </Link>
          {prevId && (
            <Link to={`/labs/${subject.slug}/exp/${prevId}`} className="mq-btn mq-btn-sm">
              <ArrowLeft size={13} /> Exp {prevId}
            </Link>
          )}
          {nextId && (
            <Link to={`/labs/${subject.slug}/exp/${nextId}`} className="mq-btn mq-btn-sm mq-btn-primary">
              Exp {nextId} <ArrowRight size={13} />
            </Link>
          )}
        </div>
      </div>

      {/* 1. Experiment Overview */}
      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 480px' }}>
            <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <Badge tone="accent">{subject.shortName}</Badge>
              <Badge>{exp.section}</Badge>
              {isCompleted && <Badge tone="pass">Completed</Badge>}
            </div>
            <h1>
              Experiment {expId}: {exp.shortTitle}
            </h1>
          </div>

          <div className="mq-btn-group no-print">
            <Button size="sm" onClick={() => toggleSaved(uid)}>
              <Bookmark size={14} style={{ color: isSaved ? 'var(--accent-primary)' : undefined }} />
              {isSaved ? 'Saved' : 'Save Experiment'}
            </Button>
            <Button size="sm" variant={isCompleted ? 'primary' : 'default'} onClick={() => toggleComplete(uid)}>
              <CheckCircle2 size={14} />
              {isCompleted ? 'Completed' : 'Mark as Completed'}
            </Button>
            <Button size="sm" onClick={() => void printOrShareLabRecord(`Exp-${expId}-${exp.shortTitle}`)}>
              <Printer size={14} /> Print Lab Record
            </Button>
          </div>
        </div>

        {exp.notice && (
          <Alert tone="warn" title="Lab Manual Note" className="mq-mt">
            {exp.notice}
          </Alert>
        )}
        {exp.isPSpice && (
          <div style={{ marginTop: '0.75rem' }}>
            <Alert tone="info" title="PSpice Version Note">
              Menu paths and library part names (such as <code>D1N4148</code>, <code>uA741</code>, <code>555D</code>, <code>VSIN</code>, <code>VPULSE</code>, <code>VDC</code>) vary slightly between OrCAD Capture/PSpice versions. Verify exact library names against your lab installation.
            </Alert>
          </div>
        )}
      </Card>

      {/* 2. Aim & 3. Required Components */}
      <Card>
        <div className="mq-card-header">
          <h2>1. Aim &amp; Required Components</h2>
        </div>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '1rem' }}>
          <strong>Aim:</strong> {exp.aim}
        </p>

        {apparatusList.length > 0 && (
          <div className="mq-table-wrap" style={{ marginBottom: exp.components?.length ? '1rem' : 0 }}>
            <table className="mq-table">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Component / Instrument / Software</th>
                  <th>Specification / Range</th>
                  <th className="num">Qty</th>
                </tr>
              </thead>
              <tbody>
                {apparatusList.map((a, idx) => (
                  <tr key={idx}>
                    <td className="mono">{idx + 1}</td>
                    <td>{a.item}</td>
                    <td className="mono">{a.spec || '—'}</td>
                    <td className="num">{a.qty ?? 1}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {exp.components && exp.components.length > 0 && (
          <ComponentVisuals subjectId={subject.id} components={exp.components} />
        )}
      </Card>

      {/* 4. Circuit Diagram / Pinout & Wiring Tutorial */}
      {(exp.schematic || (exp.steps && exp.steps.length > 0) || subject.id === 'iot-sensors') && (
        <Card>
          <div className="mq-card-header">
            <h2>
              2. {exp.isPSpice ? 'PSpice Schematic Capture & Wiring Workflow' : subject.id === 'verilog-hdl' ? 'Design Build-Up & Tool Flow' : 'Circuit Diagram & Connection Tutorial'}
            </h2>
          </div>
          <SchematicTutorial
            schematic={exp.schematic}
            steps={exp.steps || []}
            isIoT={subject.id === 'iot-sensors'}
            iotHighlightPins={exp.highlightPins}
          />
        </Card>
      )}

      {/* 5. Theory & 6. Procedure */}
      <Card>
        <div className="mq-card-header">
          <h2>3. Theory &amp; Procedure</h2>
        </div>

        <h3 style={{ marginBottom: '0.4rem' }}>Theory</h3>
        <p style={{ marginBottom: '0.85rem' }}>{exp.theory}</p>

        {exp.formulas && (
          <div className="mq-formula-box" style={{ marginBottom: '1rem' }}>
            {exp.formulas}
          </div>
        )}

        {exp.code && (
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ marginBottom: '0.4rem' }}>{exp.codeLang || 'Reference Program / Sketch'}</h3>
            {subject.id === 'iot-sensors' && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                Replace <code>YourAuthToken</code>, <code>YourWiFiName</code>, and <code>YourWiFiPassword</code> with your own lab credentials when flashing physical hardware.
              </p>
            )}
            <pre className="mq-formula-box">{exp.code}</pre>
          </div>
        )}

        {exp.procedureSteps && exp.procedureSteps.length > 0 && (
          <div style={{ marginBottom: '0.9rem' }}>
            <h3 style={{ marginBottom: '0.4rem' }}>Step-by-Step Procedure</h3>
            <ol style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }}>
              {exp.procedureSteps.map((s: string, i: number) => (
                <li key={i} style={{ marginBottom: '0.3rem' }}>{s}</li>
              ))}
            </ol>
          </div>
        )}

        <div className="mq-grid-2">
          {exp.whatToVary && (
            <div>
              <h3 style={{ marginBottom: '0.35rem' }}>What to Vary</h3>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                {exp.whatToVary.map((v: string, i: number) => (
                  <li key={i} style={{ marginBottom: '0.25rem' }}>{v}</li>
                ))}
              </ul>
            </div>
          )}
          {exp.whatToObserve && (
            <div>
              <h3 style={{ marginBottom: '0.35rem' }}>What to Observe</h3>
              <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                {exp.whatToObserve.map((v: string, i: number) => (
                  <li key={i} style={{ marginBottom: '0.25rem' }}>{v}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </Card>

      {/* 7. Interactive Simulation Workstation */}
      <section aria-label="Interactive Engineering Simulation Workstation">
        {subject.id === 'electronic-circuits' && (
          <CircuitsBench exp={exp} onObsSampleChange={handleObsSampler} />
        )}
        {subject.id === 'mcu-8051' && (
          <Mcu8051Bench exp={exp} onObsSampleChange={handleObsSampler} />
        )}
        {subject.id === 'iot-sensors' && (
          <IoTBench exp={exp} onObsSampleChange={handleObsSampler} />
        )}
        {subject.id === 'verilog-hdl' && (
          <VerilogBench exp={exp} onTruthRowsChange={handleVerilogTruth} />
        )}
      </section>

      {/* 8. Observations */}
      <Card>
        <div className="mq-card-header">
          <h2>4. Observations &amp; Lab Record</h2>
        </div>
        {subject.id === 'verilog-hdl' ? (
          <PredictTruthTable rows={verilogTruthRows} variant={verilogVariant} />
        ) : (
          <ObservationTable
            columns={exp.obsColumns || ['Trial', 'Measured Value', 'Remarks']}
            initialRows={savedDraftRows}
            onSampleRow={() => obsSamplerRef.current()}
            onRowsChange={(rows) => saveObservationDraft(uid, rows)}
          />
        )}
      </Card>

      {/* 9. Results */}
      <Card>
        <div className="mq-card-header">
          <h2>5. Calculations, Expected Result &amp; Conclusion</h2>
        </div>
        {exp.workedExample && (
          <div style={{ marginBottom: '0.85rem' }}>
            <h3 style={{ marginBottom: '0.35rem' }}>Worked Example</h3>
            <div className="mq-formula-box">{exp.workedExample}</div>
          </div>
        )}
        <p>
          <strong style={{ color: 'var(--text-primary)' }}>Expected Result:</strong> {exp.expectedResult}
        </p>
        <p>
          <strong style={{ color: 'var(--text-primary)' }}>Conclusion:</strong> {exp.conclusion}
        </p>
      </Card>

      {/* 10. Viva Questions */}
      {exp.viva && exp.viva.length > 0 && (
        <Card>
          <div className="mq-card-header">
            <h2>6. Viva Questions</h2>
          </div>
          <VivaAccordion items={exp.viva} />
        </Card>
      )}

      {/* Bottom Prev/Next Navigation */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
        {prevId ? (
          <Link to={`/labs/${subject.slug}/exp/${prevId}`} className="mq-btn">
            <ArrowLeft size={14} /> Previous (Exp {prevId})
          </Link>
        ) : (
          <span />
        )}
        {nextId ? (
          <Link to={`/labs/${subject.slug}/exp/${nextId}`} className="mq-btn mq-btn-primary">
            Next (Exp {nextId}) <ArrowRight size={14} />
          </Link>
        ) : (
          <Link to={`/labs/${subject.slug}`} className="mq-btn mq-btn-primary">
            Finish Subject &rarr;
          </Link>
        )}
      </div>
    </div>
  );
};
