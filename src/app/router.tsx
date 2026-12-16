import React, { Suspense, lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '../layouts/AppShell';

const DashboardPage = lazy(() => import('../pages/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const AllExperimentsPage = lazy(() => import('../pages/AllExperimentsPage').then((m) => ({ default: m.AllExperimentsPage })));
const RecentPage = lazy(() => import('../pages/RecentPage').then((m) => ({ default: m.RecentPage })));
const SubjectPage = lazy(() => import('../pages/SubjectPage').then((m) => ({ default: m.SubjectPage })));
const ExperimentPage = lazy(() => import('../pages/ExperimentPage').then((m) => ({ default: m.ExperimentPage })));
const SimulatorsHubPage = lazy(() => import('../pages/SimulatorsHubPage').then((m) => ({ default: m.SimulatorsHubPage })));
const WorkstationPage = lazy(() => import('../pages/WorkstationPage').then((m) => ({ default: m.WorkstationPage })));
const SelfTestPage = lazy(() => import('../pages/SelfTestPage').then((m) => ({ default: m.SelfTestPage })));
const AboutPage = lazy(() => import('../pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const SettingsPage = lazy(() => import('../pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })));

const PageLoader: React.FC = () => (
  <div className="mq-card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
    <div className="mono" style={{ fontSize: '0.84rem', color: 'var(--accent-secondary)' }}>
      MR. QUANT &bull; LOADING MODULE...
    </div>
  </div>
);

const withSuspense = (node: React.ReactNode) => <Suspense fallback={<PageLoader />}>{node}</Suspense>;

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: withSuspense(<DashboardPage />) },
      { path: 'experiments', element: withSuspense(<AllExperimentsPage />) },
      { path: 'recent', element: withSuspense(<RecentPage />) },
      { path: 'labs/:subjectSlug', element: withSuspense(<SubjectPage />) },
      { path: 'labs/:subjectSlug/exp/:expId', element: withSuspense(<ExperimentPage />) },
      { path: 'simulators', element: withSuspense(<SimulatorsHubPage />) },
      { path: 'workstation/:tool', element: withSuspense(<WorkstationPage />) },
      { path: 'self-test', element: withSuspense(<SelfTestPage />) },
      { path: 'about', element: withSuspense(<AboutPage />) },
      { path: 'settings', element: withSuspense(<SettingsPage />) },
      { path: '*', element: withSuspense(<NotFoundPage />) }
    ]
  }
]);
