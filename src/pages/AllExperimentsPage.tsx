import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Bookmark, BookOpen, CheckCircle2 } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { SUBJECTS, searchExperiments } from '../services/catalog';
import type { SubjectId } from '../types/lab';
import { Badge, Button, Card, EmptyState, SearchBar } from '../components/ui';

export const AllExperimentsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { progress, toggleSaved, toggleComplete } = useProgress();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [subjectId, setSubjectId] = useState<SubjectId | 'all'>('all');
  const [category, setCategory] = useState('all');
  const [expNumber, setExpNumber] = useState('all');
  const [sortBy, setSortBy] = useState<'default' | 'number-asc' | 'number-desc' | 'title-asc'>('default');
  const [onlySaved, setOnlySaved] = useState(searchParams.get('saved') === '1');

  const completedSet = useMemo(() => new Set(progress.completed), [progress.completed]);
  const savedSet = useMemo(() => new Set(progress.saved), [progress.saved]);

  const categories = useMemo(() => {
    if (subjectId === 'all') {
      return SUBJECTS.flatMap((s) => s.categories);
    }
    return SUBJECTS.find((s) => s.id === subjectId)?.categories || [];
  }, [subjectId]);

  const results = useMemo(
    () =>
      searchExperiments(query, {
        subjectId,
        category,
        expNumber,
        sortBy,
        savedOnly: onlySaved ? progress.saved : undefined
      }),
    [query, subjectId, category, expNumber, sortBy, onlySaved, progress.saved]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1>All Experiments</h1>
        <p>Search, filter, and sort across all 60 Electronics &amp; Communication Engineering laboratory experiments.</p>
      </div>

      <Card>
        <div className="mq-filter-grid">
          <div className="mq-filter-search">
            <label style={{ display: 'block', fontSize: '0.76rem', color: 'var(--text-secondary)', marginBottom: '0.3rem' }}>
              Search Keyword
            </label>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder="Title, theory, IC 741, 8051, ESP8266, Verilog..."
            />
          </div>

          <label style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Subject
            <select
              className="mq-select"
              style={{ marginTop: '0.3rem' }}
              value={subjectId}
              onChange={(e) => {
                setSubjectId(e.target.value as any);
                setCategory('all');
              }}
            >
              <option value="all">All Subjects (60)</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.shortName} ({s.experimentCount})</option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Category
            <select
              className="mq-select"
              style={{ marginTop: '0.3rem' }}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Experiment #
            <select
              className="mq-select"
              style={{ marginTop: '0.3rem' }}
              value={expNumber}
              onChange={(e) => setExpNumber(e.target.value)}
            >
              <option value="all">Any Number</option>
              {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => (
                <option key={n} value={String(n)}>Exp {String(n).padStart(2, '0')}</option>
              ))}
            </select>
          </label>

          <label style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
            Sort Order
            <select
              className="mq-select"
              style={{ marginTop: '0.3rem' }}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="default">Subject &amp; Syllabus Order</option>
              <option value="number-asc">Experiment Number (1 → 16)</option>
              <option value="number-desc">Experiment Number (16 → 1)</option>
              <option value="title-asc">Title (A → Z)</option>
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.85rem', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.84rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={onlySaved} onChange={(e) => setOnlySaved(e.target.checked)} />
              Saved experiments only ({progress.saved.length})
            </label>
          </div>
          <span className="mono" style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
            Showing {results.length} experiment{results.length === 1 ? '' : 's'}
          </span>
        </div>
      </Card>

      {results.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={32} />}
          title="No matching experiments"
          description="Try clearing a filter or searching by component name, experiment number, or lab subject."
          action={
            <Button
              onClick={() => {
                setQuery('');
                setSubjectId('all');
                setCategory('all');
                setExpNumber('all');
                setOnlySaved(false);
              }}
            >
              Reset All Filters
            </Button>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {results.map((exp) => {
            const done = completedSet.has(exp.uid);
            const saved = savedSet.has(exp.uid);
            return (
              <Card key={exp.uid} interactive>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ flex: '1 1 340px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                      <Badge tone="accent">Exp {String(exp.id).padStart(2, '0')}</Badge>
                      <Badge>{exp.subjectName}</Badge>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{exp.section}</span>
                      {done && <Badge tone="pass">Completed</Badge>}
                    </div>
                    <h3 style={{ fontSize: '0.98rem', marginBottom: '0.2rem' }}>{exp.shortTitle}</h3>
                    <p style={{ fontSize: '0.84rem', margin: 0 }}>{exp.aim}</p>
                  </div>

                  <div className="mq-btn-group">
                    <Button
                      size="sm"
                      onClick={() => toggleSaved(exp.uid)}
                      aria-label={saved ? 'Remove bookmark' : 'Save experiment'}
                      title={saved ? 'Saved' : 'Save experiment'}
                    >
                      <Bookmark size={14} style={{ color: saved ? 'var(--accent-primary)' : undefined }} />
                      {saved ? 'Saved' : 'Save'}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => toggleComplete(exp.uid)}
                      aria-label={done ? 'Mark incomplete' : 'Mark completed'}
                    >
                      <CheckCircle2 size={14} style={{ color: done ? 'var(--pass-text)' : undefined }} />
                      {done ? 'Done' : 'Complete'}
                    </Button>
                    <Link to={`/labs/${exp.subjectSlug}/exp/${exp.id}`} className="mq-btn mq-btn-sm mq-btn-primary">
                      Open Lab &rarr;
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
