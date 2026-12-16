import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, FlaskConical } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { getSubjectBySlug, searchExperiments } from '../services/catalog';
import { Badge, Button, Card, EmptyState, ProgressBar, SearchBar } from '../components/ui';

export const SubjectPage: React.FC = () => {
  const { subjectSlug } = useParams();
  const subject = getSubjectBySlug(subjectSlug);
  const { progress, toggleSaved, toggleComplete } = useProgress();

  const [query, setQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('all');

  const completedSet = useMemo(() => new Set(progress.completed), [progress.completed]);
  const savedSet = useMemo(() => new Set(progress.saved), [progress.saved]);

  if (!subject) {
    return (
      <EmptyState
        title="Laboratory subject not found"
        description="The requested laboratory route does not exist."
        action={<Link to="/" className="mq-btn mq-btn-primary">Return to Dashboard</Link>}
      />
    );
  }

  const allInSubject = useMemo(
    () => searchExperiments('', { subjectId: subject.id }),
    [subject.id]
  );

  const filtered = useMemo(
    () =>
      searchExperiments(query, {
        subjectId: subject.id,
        category: sectionFilter
      }),
    [query, subject.id, sectionFilter]
  );

  const doneCount = allInSubject.filter((e) => completedSet.has(e.uid)).length;

  // Group filtered experiments by their syllabus section
  const grouped = useMemo(() => {
    const map = new Map<string, typeof filtered>();
    for (const item of filtered) {
      const list = map.get(item.section) || [];
      list.push(item);
      map.set(item.section, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
        <Link to="/">Dashboard</Link> / <span>{subject.name}</span>
      </div>

      <Card>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '1rem', alignItems: 'flex-start' }}>
          <div style={{ flex: '1 1 460px' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <Badge tone="accent">{subject.experimentCount} Experiments</Badge>
              <Badge tone="pass">{doneCount} Completed</Badge>
            </div>
            <h1 style={{ marginBottom: '0.5rem' }}>{subject.name}</h1>
            <p style={{ fontSize: '0.92rem' }}>{subject.description}</p>
            <div style={{ maxWidth: 360, marginTop: '0.75rem' }}>
              <ProgressBar value={doneCount} max={subject.experimentCount} />
            </div>
          </div>

          <div className="mq-btn-group">
            <Link to={`/workstation/${subject.simulatorTool}`} className="mq-btn mq-btn-primary">
              <FlaskConical size={15} /> Open Subject Simulator
            </Link>
            <Link to="/experiments" className="mq-btn">
              All Subjects
            </Link>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mq-split-filter">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder={`Search within ${subject.shortName}...`}
          />
          <select
            className="mq-select"
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            aria-label="Filter by syllabus section"
          >
            <option value="all">All Sections ({subject.experimentCount})</option>
            {subject.categories.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </Card>

      {grouped.length === 0 ? (
        <EmptyState
          title="No matching experiments"
          description="Adjust your search text or section filter."
          action={
            <Button onClick={() => { setQuery(''); setSectionFilter('all'); }}>
              Clear Filters
            </Button>
          }
        />
      ) : (
        grouped.map(([sectionName, items]) => (
          <Card key={sectionName}>
            <div className="mq-card-header">
              <h2>{sectionName}</h2>
              <Badge>{items.length} Exp{items.length === 1 ? '' : 's'}</Badge>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {items.map((exp) => {
                const done = completedSet.has(exp.uid);
                const saved = savedSet.has(exp.uid);
                return (
                  <div
                    key={exp.uid}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '0.65rem 1rem',
                      padding: '0.8rem 0.95rem',
                      borderRadius: 'var(--radius-sm)',
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{ flex: '1 1 320px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.2rem' }}>
                        <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-secondary)', fontSize: '0.84rem' }}>
                          Exp {String(exp.id).padStart(2, '0')}
                        </span>
                        {done && <Badge tone="pass">Completed</Badge>}
                      </div>
                      <div style={{ fontSize: '0.92rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                        {exp.shortTitle}
                      </div>
                    </div>

                    <div className="mq-btn-group">
                      <Button size="sm" onClick={() => toggleSaved(exp.uid)}>
                        <Bookmark size={13} style={{ color: saved ? 'var(--accent-primary)' : undefined }} />
                        {saved ? 'Saved' : 'Save'}
                      </Button>
                      <Button size="sm" onClick={() => toggleComplete(exp.uid)}>
                        <CheckCircle2 size={13} style={{ color: done ? 'var(--pass-text)' : undefined }} />
                        {done ? 'Done' : 'Complete'}
                      </Button>
                      <Link
                        to={`/labs/${subject.slug}/exp/${exp.id}`}
                        className="mq-btn mq-btn-sm mq-btn-primary"
                      >
                        Open Lab <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        ))
      )}
    </div>
  );
};
