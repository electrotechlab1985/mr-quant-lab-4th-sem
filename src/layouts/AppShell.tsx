import React, { useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BookOpen,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cpu,
  FlaskConical,
  Home,
  Info,
  Layers,
  Menu,
  Moon,
  Radio,
  Settings,
  Sliders,
  Sun,
  User,
  WifiOff,
  X
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { useTheme } from '../hooks/useTheme';
import { searchExperiments } from '../services/catalog';
import { Badge, Button, SearchBar } from '../components/ui';
import { AccountModal } from '../components/auth/AccountModal';
import { CapacitorBridge } from '../components/native/CapacitorBridge';

export const AppShell: React.FC = () => {
  const { theme, toggleTheme, sidebarCollapsed, setSidebarCollapsed } = useTheme();
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const isWorkstationRoute =
    location.pathname.startsWith('/workstation/') ||
    location.pathname.includes('/exp/');

  const quickResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchExperiments(searchQuery).slice(0, 6);
  }, [searchQuery]);

  const closeMobile = () => setMobileOpen(false);

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    `mq-nav-link ${isActive ? 'active' : ''}`;

  return (
    <div className={`mq-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <CapacitorBridge
        mobileOpen={mobileOpen}
        closeMobile={closeMobile}
        accountOpen={accountOpen}
        closeAccount={() => setAccountOpen(false)}
      />
      <div
        className={`mq-mobile-backdrop ${mobileOpen ? 'open' : ''}`}
        onClick={closeMobile}
        aria-hidden="true"
      />

      <aside
        className={`mq-sidebar ${sidebarCollapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label="Primary Sidebar Navigation"
      >
        <div className="mq-sidebar-header">
          <Link to="/" className="mq-brand" onClick={closeMobile}>
            <img src="/icons/mr-quant.svg" alt="Mr. Quant logo" className="mq-brand-mark" />
            <div className="mq-brand-text">
              <span className="mq-brand-name">MR. QUANT</span>
              <span className="mq-brand-tag">THE LAB ASSISTANT</span>
            </div>
          </Link>

          <Button
            size="icon"
            variant="ghost"
            className="mq-desktop-collapse-btn"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </Button>

          {mobileOpen && (
            <Button
              size="icon"
              variant="ghost"
              className="mq-mobile-menu-btn"
              onClick={closeMobile}
              aria-label="Close navigation drawer"
            >
              <X size={18} />
            </Button>
          )}
        </div>

        <nav className="mq-sidebar-nav">
          <div>
            <div className="mq-nav-group-title">Workspace</div>
            <div className="mq-nav-list">
              <NavLink to="/" end className={navLinkCls} onClick={closeMobile} title="Dashboard">
                <Home size={17} />
                <span className="mq-nav-label">Dashboard</span>
              </NavLink>
              <NavLink to="/experiments" className={navLinkCls} onClick={closeMobile} title="All Experiments">
                <BookOpen size={17} />
                <span className="mq-nav-label">All Experiments</span>
                <span className="mq-nav-badge">60</span>
              </NavLink>
              <NavLink to="/recent" className={navLinkCls} onClick={closeMobile} title="Recently Accessed">
                <Clock size={17} />
                <span className="mq-nav-label">Recently Accessed</span>
              </NavLink>
            </div>
          </div>

          <div>
            <div className="mq-nav-group-title">Laboratories</div>
            <div className="mq-nav-list">
              <NavLink
                to="/labs/electronic-circuits-lab"
                className={navLinkCls}
                onClick={closeMobile}
                title="Electronic Circuits"
              >
                <Activity size={17} />
                <span className="mq-nav-label">Electronic Circuits</span>
                <span className="mq-nav-badge">16</span>
              </NavLink>
              <NavLink
                to="/labs/microcontroller-interfacing-lab"
                className={navLinkCls}
                onClick={closeMobile}
                title="8051 Microcontroller"
              >
                <Cpu size={17} />
                <span className="mq-nav-label">8051 Microcontroller</span>
                <span className="mq-nav-badge">16</span>
              </NavLink>
              <NavLink
                to="/labs/iot-sensors-lab"
                className={navLinkCls}
                onClick={closeMobile}
                title="IoT & Sensors"
              >
                <Radio size={17} />
                <span className="mq-nav-label">IoT &amp; Sensors</span>
                <span className="mq-nav-badge">13</span>
              </NavLink>
              <NavLink
                to="/labs/verilog-hdl-lab"
                className={navLinkCls}
                onClick={closeMobile}
                title="Verilog HDL"
              >
                <Layers size={17} />
                <span className="mq-nav-label">Verilog HDL</span>
                <span className="mq-nav-badge">15</span>
              </NavLink>
            </div>
          </div>

          <div>
            <div className="mq-nav-group-title">Tools</div>
            <div className="mq-nav-list">
              <NavLink to="/simulators" className={navLinkCls} onClick={closeMobile} title="Simulators">
                <FlaskConical size={17} />
                <span className="mq-nav-label">Simulators</span>
                <span className="mq-nav-badge">5</span>
              </NavLink>
              <NavLink to="/self-test" className={navLinkCls} onClick={closeMobile} title="Self-Test">
                <CheckSquare size={17} />
                <span className="mq-nav-label">Self-Test</span>
              </NavLink>
            </div>
          </div>

          <div>
            <div className="mq-nav-group-title">Information</div>
            <div className="mq-nav-list">
              <NavLink to="/about" className={navLinkCls} onClick={closeMobile} title="About Mr. Quant">
                <Info size={17} />
                <span className="mq-nav-label">About Mr. Quant</span>
              </NavLink>
              <NavLink to="/settings" className={navLinkCls} onClick={closeMobile} title="Settings">
                <Settings size={17} />
                <span className="mq-nav-label">Settings</span>
              </NavLink>
            </div>
          </div>
        </nav>

        <div className="mq-sidebar-footer">
          <div className="mq-sidebar-footer-text">
            <div className="mq-creator-kicker">CREATED BY</div>
            <div className="mq-creator-name">KHIZAR SHAIK</div>
            <div className="mq-creator-role">Diploma ECE Student</div>
          </div>
        </div>
      </aside>

      <div className="mq-main-wrap">
        <header className="mq-topbar">
          <div className="mq-topbar-left">
            <Button
              size="icon"
              variant="ghost"
              className="mq-mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </Button>

            {!isOnline && (
              <Badge tone="warn">
                <WifiOff size={12} /> Offline Mode
              </Badge>
            )}
          </div>

          <div
            className="mq-topbar-center"
            style={{ position: 'relative' }}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
          >
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search 60 experiments, ICs, sensors, Verilog..."
              ariaLabel="Global experiment search"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  setSearchFocused(false);
                  navigate(`/experiments?q=${encodeURIComponent(searchQuery.trim())}`);
                }
              }}
            />

            {searchFocused && quickResults.length > 0 && (
              <div
                className="mq-card"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  padding: '0.4rem',
                  zIndex: 50,
                  boxShadow: 'var(--shadow-md)'
                }}
              >
                {quickResults.map((item) => (
                  <button
                    key={item.uid}
                    type="button"
                    onMouseDown={() => {
                      setSearchFocused(false);
                      setSearchQuery('');
                      navigate(`/labs/${item.subjectSlug}/exp/${item.id}`);
                    }}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      padding: '0.5rem 0.65rem',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-primary)' }}>
                      <strong className="mono" style={{ color: 'var(--accent-secondary)', marginRight: '0.4rem' }}>
                        Exp {String(item.id).padStart(2, '0')}
                      </strong>
                      {item.shortTitle}
                    </span>
                    <Badge>{item.subjectName}</Badge>
                  </button>
                ))}
                <button
                  type="button"
                  onMouseDown={() => {
                    setSearchFocused(false);
                    navigate(`/experiments?q=${encodeURIComponent(searchQuery.trim())}`);
                  }}
                  style={{
                    width: '100%',
                    textAlign: 'center',
                    background: 'var(--bg-secondary)',
                    border: 'none',
                    padding: '0.42rem',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--accent-secondary)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginTop: '0.25rem'
                  }}
                >
                  View all results for &ldquo;{searchQuery}&rdquo; &rarr;
                </button>
              </div>
            )}
          </div>

          <div className="mq-topbar-right">
            <Button
              size="icon"
              variant="ghost"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </Button>

            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAccountOpen(true)}
              aria-label="User profile and sync"
            >
              <User size={16} />
              <span className="mq-hide-sm">
                {user.mode === 'authenticated' ? user.displayName : 'Guest'}
              </span>
            </Button>

            <Button
              size="icon"
              variant="ghost"
              onClick={() => navigate('/settings')}
              aria-label="Settings"
              title="Settings"
            >
              <Sliders size={16} />
            </Button>
          </div>
        </header>

        <main className={`mq-page-content ${isWorkstationRoute ? 'full-bleed' : ''}`}>
          <Outlet />
        </main>

        <footer className="mq-footer no-print">
          <span>
            <strong>Mr. Quant</strong> — The Lab Assistant &bull; Interactive Engineering Laboratory Platform
          </span>
          <span>
            Created and developed by <strong>Khizar Shaik</strong> (Diploma Student, Electronics &amp; Communication Engineering)
          </span>
        </footer>
      </div>

      <AccountModal open={accountOpen} onClose={() => setAccountOpen(false)} />
    </div>
  );
};
