import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Clock,
  Cpu,
  FlaskConical,
  Layers,
  Radio,
  Sparkles
} from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import {
  ALL_EXPERIMENTS,
  SIMULATOR_TOOLS,
  SUBJECTS,
  getExperimentSummaryByUid,
  searchExperiments
} from '../services/catalog';
import { Badge, Button, Card, ProgressBar, SearchBar } from '../components/ui';

const subjectIcon = (id: string) => {
  switch (id) {
    case 'electronic-circuits':
      return <Activity size={20} style={{ color: 'var(--accent-secondary)' }} />;
    case 'mcu-8051':
      return <Cpu size={20} style={{ color: 'var(--accent-primary)' }} />;
    case 'iot-sensors':
      return <Radio size={20} style={{ color: 'var(--pass-text)' }} />;
    default:
      return <Layers size={20} style={{ color: 'var(--warn-text)' }} />;
  }
};

export const DashboardPage: React.FC = () => {
  const { progress } = useProgress();
  const navigate = useNavigate();
  const [explorerQuery, setExplorerQuery] = useState('');
  const [explorerSubject, setExplorerSubject] = useState<'all' | any>('all');

  const completedSet = useMemo(() => new Set(progress.completed), [progress.completed]);
  const savedSet = useMemo(() => new Set(progress.saved), [progress.saved]);

  const recentItems = useMemo(
    () =>
      progress.recent
        .map((r) => getExperimentSummaryByUid(r.uid))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .slice(0, 4),
    [progress.recent]
  );

  const savedItems = useMemo(
    () =>
      progress.saved
        .map((uid) => getExperimentSummaryByUid(uid))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .slice(0, 4),
    [progress.saved]
  );

  const explorerResults = useMemo(
    () => searchExperiments(explorerQuery, { subjectId: explorerSubject }).slice(0, 8),
    [explorerQuery, explorerSubject]
  );

  const continueExp = recentItems[0] || ALL_EXPERIMENTS[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Welcome Hero */}
      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1.25rem', alignItems: 'center' }}>
          <div style={{ flex: '1 1 460px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
              <Badge tone="accent">
                <Sparkles size={12} /> MR. QUANT &bull; THE LAB ASSISTANT
              </Badge>
              <Badge>Created by Khizar Shaik</Badge>
            </div>
            <h1 style={{ marginBottom: '0.55rem' }}>Interactive Engineering Laboratory Workstation</h1>
            <p style={{ maxWidth: 740, fontSize: '0.94rem' }}>
              Mr. Quant is an independently developed interactive engineering laboratory platform designed to help Electronics and Communication Engineering students understand theoretical concepts through practical digital experiments and in-browser simulations.
            </p>
            <div className="mq-btn-group" style={{ marginTop: '1rem' }}>
              <Link to={`/labs/${continueExp.subjectSlug}/exp/${continueExp.id}`} className="mq-btn mq-btn-primary">
                {recentItems.length ? 'Continue Learning' : 'Start First Experiment'} <ArrowRight size={15} />
              </Link>
              <Link to="/simulators" className="mq-btn">
                <FlaskConical size={15} /> Open Simulators
              </Link>
              <Link to="/experiments" className="mq-btn">
                Browse All 60 Experiments
              </Link>
            </div>
          </div>

          <div style={{ flex: '1 1 280px', maxWidth: 380 }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.4rem' }}>
              Quick Experiment Search
            </div>
            <SearchBar
              value={explorerQuery}
              onChange={setExplorerQuery}
              placeholder="Search title, IC 741, 8051, DHT11, Verilog..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && explorerQuery.trim()) {
                  navigate(`/experiments?q=${encodeURIComponent(explorerQuery.trim())}`);
                }
              }}
            />
          </div>
        </div>
      </Card>

      {/* Statistics */}
      <div className="mq-grid-4">
        <Card>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Total Experiments
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 700, marginTop: '0.25rem' }}>
            {ALL_EXPERIMENTS.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Complete syllabus coverage</div>
        </Card>

        <Card>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Laboratory Subjects
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 700, marginTop: '0.25rem' }}>
            {SUBJECTS.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Circuits, 8051, IoT, Verilog</div>
        </Card>

        <Card>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Simulation Tools
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 700, marginTop: '0.25rem', color: 'var(--accent-secondary)' }}>
            {SIMULATOR_TOOLS.length}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Dedicated engineering benches</div>
        </Card>

        <Card>
          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Completed Experiments
          </div>
          <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 700, marginTop: '0.25rem', color: 'var(--pass-text)' }}>
            {progress.completed.length} / {ALL_EXPERIMENTS.length}
          </div>
          <ProgressBar value={progress.completed.length} max={ALL_EXPERIMENTS.length} />
        </Card>
      </div>

      {/* Laboratory Overview */}
      <div>
        <div className="mq-card-header" style={{ marginBottom: '0.75rem' }}>
          <h2>Laboratory Subjects</h2>
          <Link to="/experiments" style={{ fontSize: '0.84rem' }}>
            View full catalog &rarr;
          </Link>
        </div>

        <div className="mq-grid-2">
          {SUBJECTS.map((subj) => {
            const subjDone = ALL_EXPERIMENTS.filter(
              (e) => e.subjectId === subj.id && completedSet.has(e.uid)
            ).length;
            return (
              <Card key={subj.id} interactive>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', height: '100%', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        {subjectIcon(subj.id)}
                        <h3 style={{ fontSize: '1.05rem' }}>{subj.name}</h3>
                      </div>
                      <Badge tone="accent">{subj.experimentCount} Experiments</Badge>
                    </div>
                    <p style={{ fontSize: '0.86rem' }}>{subj.description}</p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      <span>Completion progress</span>
                      <span className="mono">{subjDone} / {subj.experimentCount}</span>
                    </div>
                    <ProgressBar value={subjDone} max={subj.experimentCount} />
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.2rem' }}>
                      <Link to={`/labs/${subj.slug}`} className="mq-btn mq-btn-sm mq-btn-primary">
                        Open Subject <ArrowRight size={13} />
                      </Link>
                      <Link to={`/workstation/${subj.simulatorTool}`} className="mq-btn mq-btn-sm">
                        Launch Workstation
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Quick Access Row */}
      <div className="mq-grid-2">
        <Card>
          <div className="mq-card-header">
            <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Clock size={16} style={{ color: 'var(--accent-secondary)' }} /> Recently Accessed
            </h3>
            <Link to="/recent" style={{ fontSize: '0.8rem' }}>See all &rarr;</Link>
          </div>
          {recentItems.length === 0 ? (
            <p style={{ fontSize: '0.85rem' }}>No experiments opened yet. Open any laboratory experiment to track your recent history locally.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {recentItems.map((item) => (
                <Link
                  key={item.uid}
                  to={`/labs/${item.subjectSlug}/exp/${item.id}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    textDecoration: 'none'
                  }}
                >
                  <span style={{ fontSize: '0.84rem' }}>
                    <strong className="mono" style={{ color: 'var(--accent-secondary)', marginRight: '0.4rem' }}>
                      Exp {String(item.id).padStart(2, '0')}
                    </strong>
                    {item.shortTitle}
                  </span>
                  <Badge>{item.subjectName}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mq-card-header">
            <h3 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Bookmark size={16} style={{ color: 'var(--accent-primary)' }} /> Saved Experiments
            </h3>
            <Link to="/experiments?saved=1" style={{ fontSize: '0.8rem' }}>Manage &rarr;</Link>
          </div>
          {savedItems.length === 0 ? (
            <p style={{ fontSize: '0.85rem' }}>Bookmark experiments while studying to keep quick shortcuts here.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {savedItems.map((item) => (
                <Link
                  key={item.uid}
                  to={`/labs/${item.subjectSlug}/exp/${item.id}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem 0.65rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-primary)',
                    textDecoration: 'none'
                  }}
                >
                  <span style={{ fontSize: '0.84rem' }}>
                    <strong className="mono" style={{ color: 'var(--accent-secondary)', marginRight: '0.4rem' }}>
                      Exp {String(item.id).padStart(2, '0')}
                    </strong>
                    {item.shortTitle}
                  </span>
                  <Badge>{item.subjectName}</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Inline Experiment Explorer */}
      <Card>
        <div className="mq-card-header">
          <div>
            <h2>Experiment Explorer</h2>
            <p style={{ fontSize: '0.84rem' }}>Filter across all 60 syllabus experiments or jump straight into a simulator.</p>
          </div>
          <div className="mq-btn-group">
            <select
              className="mq-select"
              style={{ width: 'auto', minWidth: 180 }}
              value={explorerSubject}
              onChange={(e) => setExplorerSubject(e.target.value)}
              aria-label="Filter explorer by subject"
            >
              <option value="all">All 4 Subjects (60)</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName} ({s.experimentCount})
                </option>
              ))}
            </select>
            <Button size="sm" onClick={() => navigate('/experiments')}>
              Full Filter View
            </Button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(260px, 100%), 1fr))', gap: '0.75rem' }}>
          {explorerResults.map((exp) => (
            <Link
              key={exp.uid}
              to={`/labs/${exp.subjectSlug}/exp/${exp.id}`}
              style={{
                padding: '0.8rem',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                textDecoration: 'none',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.45rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.4rem' }}>
                <span className="mono" style={{ fontSize: '0.76rem', color: 'var(--accent-secondary)', fontWeight: 700 }}>
                  EXP {String(exp.id).padStart(2, '0')} &bull; {exp.subjectName}
                </span>
                <div style={{ display: 'flex', gap: '0.3rem' }}>
                  {savedSet.has(exp.uid) && <Bookmark size={13} style={{ color: 'var(--accent-primary)' }} />}
                  {completedSet.has(exp.uid) && <CheckCircle2 size={13} style={{ color: 'var(--pass-text)' }} />}
                </div>
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 500 }}>{exp.shortTitle}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{exp.section}</div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
};
