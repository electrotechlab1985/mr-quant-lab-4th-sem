import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Clock } from 'lucide-react';
import { useProgress } from '../hooks/useProgress';
import { getExperimentSummaryByUid } from '../services/catalog';
import { Badge, Card, EmptyState } from '../components/ui';

export const RecentPage: React.FC = () => {
  const { progress } = useProgress();

  const recentList = useMemo(
    () =>
      progress.recent
        .map((r) => ({
          accessedAt: r.accessedAt,
          exp: getExperimentSummaryByUid(r.uid)
        }))
        .filter((x): x is { accessedAt: number; exp: NonNullable<typeof x.exp> } => Boolean(x.exp)),
    [progress.recent]
  );

  const savedList = useMemo(
    () =>
      progress.saved
        .map((uid) => getExperimentSummaryByUid(uid))
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [progress.saved]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      <div>
        <h1>Recently Accessed &amp; Saved</h1>
        <p>Resume recent laboratory work or access your bookmarked syllabus experiments.</p>
      </div>

      <div className="mq-grid-2">
        <Card>
          <div className="mq-card-header">
            <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Clock size={18} style={{ color: 'var(--accent-secondary)' }} /> Recent Activity
            </h2>
            <Badge>{recentList.length}</Badge>
          </div>
          {recentList.length === 0 ? (
            <EmptyState
              title="No recent experiments"
              description="Any experiment you open is automatically recorded here in local IndexedDB."
              action={<Link to="/experiments" className="mq-btn mq-btn-primary mq-btn-sm">Explore Experiments</Link>}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {recentList.map(({ accessedAt, exp }) => (
                <Link
                  key={exp.uid}
                  to={`/labs/${exp.subjectSlug}/exp/${exp.id}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.65rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    textDecoration: 'none',
                    color: 'var(--text-primary)'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                      <span className="mono" style={{ color: 'var(--accent-secondary)', marginRight: '0.4rem' }}>
                        Exp {String(exp.id).padStart(2, '0')}
                      </span>
                      {exp.shortTitle}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {exp.subjectName} &bull; {new Date(accessedAt).toLocaleString()}
                    </div>
                  </div>
                  <Badge>Resume &rarr;</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card>
          <div className="mq-card-header">
            <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <Bookmark size={18} style={{ color: 'var(--accent-primary)' }} /> Saved Experiments
            </h2>
            <Badge>{savedList.length}</Badge>
          </div>
          {savedList.length === 0 ? (
            <EmptyState
              title="No saved experiments"
              description="Click Save on any experiment page to pin it to your personal quick-access list."
              action={<Link to="/experiments" className="mq-btn mq-btn-primary mq-btn-sm">Browse Catalog</Link>}
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {savedList.map((exp) => (
                <Link
                  key={exp.uid}
                  to={`/labs/${exp.subjectSlug}/exp/${exp.id}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.6rem',
                    padding: '0.65rem 0.75rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border-color)',
                    textDecoration: 'none',
                    color: 'var(--text-primary)'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 500 }}>
                      <span className="mono" style={{ color: 'var(--accent-secondary)', marginRight: '0.4rem' }}>
                        Exp {String(exp.id).padStart(2, '0')}
                      </span>
                      {exp.shortTitle}
                    </div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>{exp.subjectName}</div>
                  </div>
                  <Badge>Open &rarr;</Badge>
                </Link>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
