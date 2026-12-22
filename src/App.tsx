import React from 'react';
import { Bar8Provider, useBar8 } from './context/Bar8Context';
import { AppShell } from './components/layout/AppShell';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { AuthModal } from './modules/auth/AuthModal';
import { HomeView } from './components/HomeView';
import { CompraView } from './modules/listings/CompraView';
import { ListingDetailView } from './modules/listings/ListingDetailView';
import { VendiView } from './modules/sales/VendiView';
import { ScambiaView } from './modules/trades/ScambiaView';
import { StorefrontDetailView, VetrineView } from './modules/storefronts/VetrineView';
import { CercaLavoroView, OffroLavoroView } from './modules/jobs/JobsView';
import { MessaggiView } from './modules/messaging/MessaggiView';
import { DashboardView } from './components/DashboardView';
import { AdminView } from './modules/admin/AdminView';
import { HelpCenterView } from './components/HelpCenterView';

const Bar8Router: React.FC = () => {
  const { section } = useBar8();

  switch (section) {
    case 'home':
      return <HomeView />;
    case 'compra':
      return <CompraView />;
    case 'listing_detail':
      return <ListingDetailView />;
    case 'vendi':
      return <VendiView />;
    case 'scambia':
      return <ScambiaView />;
    case 'vetrine':
      return <VetrineView />;
    case 'storefront_detail':
      return <StorefrontDetailView />;
    case 'cerca_lavoro':
      return <CercaLavoroView />;
    case 'offro_lavoro':
      return <OffroLavoroView />;
    case 'messaggi':
      return <MessaggiView />;
    case 'preferiti':
      return <DashboardView key="preferiti" initialTab="preferiti" />;
    case 'profilo':
      return <DashboardView key="profilo" initialTab="profilo" />;
    case 'dashboard':
      return <DashboardView key="dashboard" initialTab="panoramica" />;
    case 'azienda':
      return <DashboardView key="azienda" initialTab="azienda" />;
    case 'assistenza':
      return <HelpCenterView />;
    case 'admin':
      return <AdminView />;
    default:
      return <HomeView />;
  }
};

export default function App() {
  return (
    <ErrorBoundary>
      <Bar8Provider>
        <AppShell>
          <Bar8Router />
        </AppShell>
        <AuthModal />
      </Bar8Provider>
    </ErrorBoundary>
  );
}
