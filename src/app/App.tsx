import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from '../hooks/useTheme';
import { AuthProvider } from '../hooks/useAuth';
import { ProgressProvider } from '../hooks/useProgress';
import { router } from './router';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '1.5rem' }}>
          <div className="mq-card" style={{ maxWidth: 520 }}>
            <h2 style={{ marginBottom: '0.5rem' }}>Mr. Quant — Unexpected Error</h2>
            <p style={{ fontSize: '0.9rem' }}>{this.state.error.message}</p>
            <button
              type="button"
              className="mq-btn mq-btn-primary"
              onClick={() => window.location.assign('/')}
            >
              Reload Mr. Quant
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export const App: React.FC = () => (
  <ErrorBoundary>
    <ThemeProvider>
      <AuthProvider>
        <ProgressProvider>
          <RouterProvider router={router} />
        </ProgressProvider>
      </AuthProvider>
    </ThemeProvider>
  </ErrorBoundary>
);

export default App;
