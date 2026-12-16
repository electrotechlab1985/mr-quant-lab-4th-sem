import React, { useState } from 'react';
import { Cloud, CloudOff, LogOut, RefreshCw, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useProgress } from '../../hooks/useProgress';
import { Alert, Badge, Button, Modal } from '../ui';

export const AccountModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const { user, authConfig, loading, error, signIn, signUp, signOut, clearError } = useAuth();
  const { progress, syncStatus, syncError, syncNow } = useProgress();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInfoMsg(null);
    clearError();
    if (mode === 'signin') {
      await signIn(email, password);
      onClose();
    } else {
      const signedInImmediately = await signUp(email, password, displayName);
      if (signedInImmediately) {
        onClose();
      } else {
        setInfoMsg('Account created. Please check your email to confirm your address before signing in.');
      }
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Researcher Profile & Cloud Sync">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.75rem',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <User size={20} style={{ color: 'var(--accent-secondary)' }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{user.displayName}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                {user.mode === 'authenticated' ? user.email : 'Offline-first Guest Mode'}
              </div>
            </div>
          </div>
          <Badge tone={user.mode === 'authenticated' ? 'pass' : 'accent'}>
            {user.mode === 'authenticated' ? 'Signed In' : 'Guest Mode'}
          </Badge>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', textAlign: 'center' }}>
          <div className="mq-card" style={{ padding: '0.6rem' }}>
            <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>
              {progress.completed.length}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Completed</div>
          </div>
          <div className="mq-card" style={{ padding: '0.6rem' }}>
            <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
              {progress.saved.length}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Saved</div>
          </div>
          <div className="mq-card" style={{ padding: '0.6rem' }}>
            <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 700 }}>
              {progress.recent.length}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Recent</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.82rem' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-secondary)' }}>
            {syncStatus === 'synced' ? <Cloud size={15} /> : <CloudOff size={15} />}
            Sync status: <strong style={{ color: 'var(--text-primary)' }}>{syncStatus}</strong>
          </span>
          {user.mode === 'authenticated' && authConfig.configured && (
            <Button size="sm" onClick={() => void syncNow()}>
              <RefreshCw size={13} /> Sync Now
            </Button>
          )}
        </div>

        {syncError && <Alert tone="err">{syncError}</Alert>}

        {user.mode === 'authenticated' ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button onClick={() => void signOut()} disabled={loading}>
              <LogOut size={14} /> Sign Out to Guest Mode
            </Button>
          </div>
        ) : !authConfig.configured ? (
          <Alert tone="info" title="Guest Mode Active">
            All 60 experiments, simulators, and IndexedDB progress tracking work completely offline in Guest Mode. Optional cross-device sync becomes available when <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> are configured.
          </Alert>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <div className="mq-tabs">
              <button
                type="button"
                className={`mq-tab ${mode === 'signin' ? 'active' : ''}`}
                onClick={() => setMode('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                className={`mq-tab ${mode === 'signup' ? 'active' : ''}`}
                onClick={() => setMode('signup')}
              >
                Create Account
              </button>
            </div>

            {mode === 'signup' && (
              <label style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <span>Display Name</span>
                <input
                  className="mq-input"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Student Name"
                />
              </label>
            )}
            <label style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span>Email</span>
              <input
                className="mq-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </label>
            <label style={{ fontSize: '0.82rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span>Password</span>
              <input
                className="mq-input"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
              />
            </label>

            {error && <Alert tone="err">{error}</Alert>}
            {infoMsg && <Alert tone="pass">{infoMsg}</Alert>}

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                <ShieldCheck size={14} /> Guest progress merges safely on login
              </span>
              <Button type="submit" variant="primary" disabled={loading}>
                {loading ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Register'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
};
