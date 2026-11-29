import React from 'react';
import { SystemProvider } from './context/SystemContext';
import { useSystem } from './context/systemStore';
import { AppShell } from './components/Navigation';
import { ToastContainer } from './components/ToastContainer';
import { LandingPage } from './pages/LandingPage';
import { MonitoringDashboard } from './pages/MonitoringDashboard';
import { LiveTouristMap } from './pages/LiveTouristMap';
import { SafetyAlertsPage } from './pages/SafetyAlertsPage';
import { TouristProfilesPage } from './pages/TouristProfilesPage';
import { EmergencyResponsePage } from './pages/EmergencyResponsePage';
import { AnalyticsReportsPage } from './pages/AnalyticsReportsPage';
import { AboutProjectPage } from './pages/AboutProjectPage';

function PageRouter() {
  const { activePage } = useSystem();

  switch (activePage) {
    case 'landing':
      return <LandingPage />;
    case 'dashboard':
      return <MonitoringDashboard />;
    case 'map':
      return <LiveTouristMap />;
    case 'alerts':
      return <SafetyAlertsPage />;
    case 'profiles':
      return <TouristProfilesPage />;
    case 'emergency':
      return <EmergencyResponsePage />;
    case 'analytics':
      return <AnalyticsReportsPage />;
    case 'about':
      return <AboutProjectPage />;
    default:
      return <LandingPage />;
  }
}

export default function App() {
  return (
    <SystemProvider>
      <AppShell>
        <PageRouter />
      </AppShell>
      <ToastContainer />
    </SystemProvider>
  );
}
