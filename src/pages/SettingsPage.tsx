import React, { useState } from 'react';
import { Download, Moon, Sun, Trash2, Wifi, WifiOff } from 'lucide-react';
import { exportTextFile } from '../services/nativeExport';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useProgress } from '../hooks/useProgress';
import { useTheme } from '../hooks/useTheme';
import { Alert, Badge, Button, Card } from '../components/ui';
import { AccountModal } from '../components/auth/AccountModal';

export const SettingsPage: React.FC = () => {
  const { theme, setTheme, sidebarCollapsed, setSidebarCollapsed } = useTheme();
  const { progress, syncStatus, resetLocalProgress } = useProgress();
  const { user, authConfig } = useAuth();
  const isOnline = useOnlineStatus();
  const [accountOpen, setAccountOpen] = useState(false);
  const [confirmCleared, setConfirmCleared] = useState(false);

  const exportProgressJson = () => {
    void exportTextFile('mr-quant-progress.json', JSON.stringify(progress, null, 2), 'application/json');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', maxWidth: 880 }}>
      <div>
        <h1>Settings</h1>
        <p>Configure appearance, local IndexedDB storage, offline capabilities, and optional cloud synchronization.</p>
      </div>

      <Card>
        <div className="mq-card-header">
          <h2>Appearance &amp; Workspace</h2>
          <Badge tone="accent">{theme === 'dark' ? 'Midnight Blue (Dark)' : 'Clean Light'}</Badge>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: '0.92rem' }}>Interface Theme</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Midnight Blue dark mode is the default engineering theme.
              </div>
            </div>
            <div className="mq-btn-group">
              <Button size="sm" variant={theme === 'dark' ? 'primary' : 'default'} onClick={() => setTheme('dark')}>
                <Moon size={14} /> Dark (Midnight Blue)
              </Button>
              <Button size="sm" variant={theme === 'light' ? 'primary' : 'default'} onClick={() => setTheme('light')}>
                <Sun size={14} /> Light
              </Button>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: '0.92rem' }}>Compact Sidebar</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                Collapse left sidebar on desktop to maximize simulator space.
              </div>
            </div>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={sidebarCollapsed}
                onChange={(e) => setSidebarCollapsed(e.target.checked)}
              />
              Collapsed
            </label>
          </div>
        </div>
      </Card>

      <Card>
        <div className="mq-card-header">
          <h2>Offline &amp; Storage</h2>
          <Badge tone={isOnline ? 'pass' : 'warn'}>
            {isOnline ? <><Wifi size={12} /> Online</> : <><WifiOff size={12} /> Offline</>}
          </Badge>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <p style={{ fontSize: '0.88rem' }}>
            Progress, bookmarks, recently accessed experiments, and observation drafts are stored locally in IndexedDB (<code>mr_quant_db</code>). All 60 experiments and 4 simulation engines run 100% locally in your browser without internet access.
          </p>
          <div className="mq-btn-group">
            <Button size="sm" onClick={exportProgressJson}>
              <Download size={14} /> Export Progress JSON
            </Button>
            <Button
              size="sm"
              onClick={async () => {
                await resetLocalProgress();
                setConfirmCleared(true);
              }}
            >
              <Trash2 size={14} /> Reset Local Progress
            </Button>
          </div>
          {confirmCleared && (
            <Alert tone="pass">Local progress and saved observation drafts have been cleared.</Alert>
          )}
        </div>
      </Card>

      <Card>
        <div className="mq-card-header">
          <h2>Optional Account &amp; Cloud Sync</h2>
          <Badge>{user.mode === 'authenticated' ? 'Authenticated' : 'Guest Mode'}</Badge>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            Provider status: <strong style={{ color: 'var(--text-primary)' }}>{authConfig.providerName}</strong> &bull; Sync state: <strong style={{ color: 'var(--text-primary)' }}>{syncStatus}</strong>
          </div>
          {!authConfig.configured && (
            <Alert tone="info" title="Guest Mode Enabled">
              No backend credentials are configured in this build. Guest Mode works without registration. To enable cross-device sync, configure <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> as documented in <code>DOCUMENTATION.md</code>.
            </Alert>
          )}
          <div>
            <Button size="sm" variant="primary" onClick={() => setAccountOpen(true)}>
              Open Profile &amp; Sync Settings
            </Button>
          </div>
        </div>
      </Card>

      <AccountModal open={accountOpen} onClose={() => setAccountOpen(false)} />
    </div>
  );
};
