import React from 'react';
import { AlertCircle, CheckCircle2, Info, Search, X, AlertTriangle } from 'lucide-react';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: 'default' | 'primary' | 'ghost';
    size?: 'sm' | 'md' | 'icon';
  }
> = ({ variant = 'default', size = 'md', className = '', children, ...rest }) => {
  const cls = [
    'mq-btn',
    variant === 'primary' ? 'mq-btn-primary' : '',
    variant === 'ghost' ? 'mq-btn-ghost' : '',
    size === 'sm' ? 'mq-btn-sm' : '',
    size === 'icon' ? 'mq-btn-icon' : '',
    className
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button type="button" className={cls} {...rest}>
      {children}
    </button>
  );
};

export const Card: React.FC<{
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}> = ({ children, className = '', interactive = false }) => (
  <section className={`mq-card ${interactive ? 'interactive' : ''} ${className}`.trim()}>
    {children}
  </section>
);

export const Badge: React.FC<{
  tone?: 'neutral' | 'pass' | 'warn' | 'err' | 'accent';
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'neutral', children, className = '' }) => {
  const toneCls = tone === 'neutral' ? '' : `mq-badge-${tone}`;
  return <span className={`mq-badge ${toneCls} ${className}`.trim()}>{children}</span>;
};

export const Alert: React.FC<{
  tone?: 'info' | 'warn' | 'err' | 'pass';
  title?: string;
  children: React.ReactNode;
  className?: string;
}> = ({ tone = 'info', title, children, className = '' }) => {
  const Icon =
    tone === 'pass'
      ? CheckCircle2
      : tone === 'warn'
        ? AlertTriangle
        : tone === 'err'
          ? AlertCircle
          : Info;
  return (
    <div className={`mq-alert mq-alert-${tone} ${className}`.trim()} role="status">
      <Icon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
      <div>
        {title && <strong>{title}: </strong>}
        {children}
      </div>
    </div>
  );
};

export const ProgressBar: React.FC<{ value: number; max: number; label?: string }> = ({
  value,
  max,
  label
}) => {
  const pct = max > 0 ? Math.min(100, Math.max(0, Math.round((value / max) * 100))) : 0;
  return (
    <div aria-label={label || `${pct}% complete`}>
      <div className="mq-progress-track">
        <div className="mq-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};

export const SearchBar: React.FC<{
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement>;
}> = ({ value, onChange, placeholder = 'Search experiments...', ariaLabel = 'Search', onKeyDown }) => (
  <div className="mq-search-box">
    <Search size={15} className="mq-search-icon" />
    <input
      type="search"
      className="mq-input mq-search-input"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      placeholder={placeholder}
      aria-label={ariaLabel}
    />
    {value && (
      <button
        type="button"
        className="mq-search-clear"
        onClick={() => onChange('')}
        aria-label="Clear search"
      >
        <X size={14} />
      </button>
    )}
  </div>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="mq-card" style={{ textAlign: 'center', padding: '2.25rem 1.25rem' }}>
    {icon && <div style={{ marginBottom: '0.65rem', color: 'var(--accent-secondary)' }}>{icon}</div>}
    <h3 style={{ marginBottom: '0.35rem' }}>{title}</h3>
    <p style={{ maxWidth: 460, margin: '0 auto 1rem', fontSize: '0.9rem' }}>{description}</p>
    {action}
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div
      className="mq-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div className="mq-modal" onClick={(e) => e.stopPropagation()}>
        <div className="mq-card-header" style={{ marginBottom: '0.75rem' }}>
          <h3>{title}</h3>
          <Button size="icon" variant="ghost" onClick={onClose} aria-label="Close modal">
            <X size={16} />
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
};
