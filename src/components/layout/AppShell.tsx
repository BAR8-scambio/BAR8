import React, { useState } from 'react';
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Heart,
  HelpCircle,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Plus,
  Repeat,
  Shield,
  ShoppingBag,
  Store,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { BrandLogo } from '../ui/BrandLogo';
import type { AppSection, CurrencyCode } from '../../types/bar8';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    section,
    setSection,
    darkMode,
    toggleDarkMode,
    currency,
    setCurrency,
    user,
    publicProfile,
    isAdmin,
    setAuthModalOpen,
    logout,
    conversations,
    toasts,
    dismissToast,
    savedIds,
  } = useBar8();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const unreadCount = user
    ? conversations.filter((c) => c.unreadBy?.includes(user.uid)).length
    : 0;

  const navigate = (next: AppSection) => {
    setSection(next);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryLinks: { id: AppSection; label: string }[] = [
    { id: 'compra', label: 'Compra' },
    { id: 'scambia', label: 'Scambia' },
    { id: 'vetrine', label: 'Vetrine' },
    { id: 'cerca_lavoro', label: 'Lavoro' },
    { id: 'messaggi', label: unreadCount > 0 ? `Messaggi (${unreadCount})` : 'Messaggi' },
  ];

  const allDrawerLinks: { id: AppSection; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'compra', label: 'Compra', icon: ShoppingBag },
    { id: 'vendi', label: 'Vendi', icon: Plus },
    { id: 'scambia', label: 'Scambia', icon: Repeat },
    { id: 'vetrine', label: 'Vetrine', icon: Store },
    { id: 'cerca_lavoro', label: 'Cerca lavoro', icon: Briefcase },
    { id: 'offro_lavoro', label: 'Offro lavoro', icon: Building2 },
    { id: 'messaggi', label: 'Messaggi', icon: MessageSquare },
    { id: 'preferiti', label: `Preferiti (${savedIds.length})`, icon: Heart },
    { id: 'profilo', label: 'Profilo', icon: User },
    { id: 'dashboard', label: 'Dashboard venditore', icon: LayoutDashboard },
    { id: 'azienda', label: 'Area aziendale', icon: Building2 },
    { id: 'assistenza', label: 'Centro assistenza', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F3] text-[#0A0A0B] dark:bg-[#0A0A0B] dark:text-[#F4F4F5] transition-colors">
      {/* Top Bar — 3 clean zones on desktop */}
      <header className="sticky top-0 z-40 border-b border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#0A0A0B]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-6 px-4 sm:px-6">
          {/* Zone 1: Brand Mark */}
          <BrandLogo onClick={() => navigate('home')} />

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navigazione principale"
            className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium"
          >
            {primaryLinks.map((link) => {
              const active =
                section === link.id ||
                (link.id === 'cerca_lavoro' && section === 'offro_lavoro') ||
                (link.id === 'compra' && section === 'listing_detail') ||
                (link.id === 'vetrine' && section === 'storefront_detail');
              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => navigate(link.id)}
                  className={`relative py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'text-[#0A0A0B] dark:text-white font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-[#0A0A0B] dark:hover:text-white'
                  }`}
                >
                  {link.label}
                  {active && (
                    <span className="absolute right-0 -bottom-[21px] left-0 h-[2px] bg-[#FF7A00]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA + Menu Drawer trigger */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('vendi')}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#FF7A00] px-4 py-2 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[2.5]" />
              Pubblica
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Apri menu completo"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Slide-over full navigation drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-full max-w-xs flex-col bg-white dark:bg-[#141416] border-l border-zinc-200 dark:border-zinc-800 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-5 py-4">
              <BrandLogo compact onClick={() => navigate('home')} />
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Chiudi menu"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Account strip */}
            <div className="border-b border-zinc-200 dark:border-zinc-800 px-5 py-4">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {publicProfile?.displayName || user.displayName || 'Account BAR8'}
                    </div>
                    <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">
                      {user.email}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:text-red-600 cursor-pointer"
                    title="Esci"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setAuthModalOpen(true);
                  }}
                  className="w-full rounded-lg bg-[#FF7A00] py-2.5 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors cursor-pointer"
                >
                  Accedi o Registrati
                </button>
              )}
            </div>

            {/* All 13+ sections */}
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
              {allDrawerLinks.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FF7A00]/15 text-[#C2410C] dark:text-[#FF7A00] font-semibold'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800/80'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => navigate('admin')}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer mt-2 border-t border-zinc-200 dark:border-zinc-800 pt-3 ${
                    section === 'admin'
                      ? 'bg-[#FF7A00]/15 text-[#C2410C] dark:text-[#FF7A00] font-semibold'
                      : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Shield className="h-4 w-4 shrink-0" />
                  <span>Pannello Admin</span>
                </button>
              )}
            </nav>

            {/* Preferences */}
            <div className="border-t border-zinc-200 dark:border-zinc-800 px-5 py-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={toggleDarkMode}
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                {darkMode ? 'Tema chiaro' : 'Tema scuro'}
              </button>
              <select
                aria-label="Seleziona valuta"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent px-2.5 py-2 text-xs font-mono font-medium text-zinc-800 dark:text-zinc-100"
              >
                <option value="EUR" className="dark:bg-zinc-900">EUR (€)</option>
                <option value="CHF" className="dark:bg-zinc-900">CHF</option>
                <option value="USD" className="dark:bg-zinc-900">USD ($)</option>
              </select>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">{children}</main>

      {/* Quiet Footer */}
      <footer className="hidden md:block border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0E0E10]">
        <div className="mx-auto max-w-[1320px] px-6 py-10 grid grid-cols-4 gap-8 text-sm">
          <div>
            <BrandLogo compact onClick={() => navigate('home')} />
            <p className="mt-3 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-xs">
              Piattaforma circolare indipendente per baratto, scambio, compravendita, vetrine professionali e offerte di lavoro in Italia e Svizzera.
            </p>
          </div>
          <div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3">Marketplace</div>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><button type="button" onClick={() => navigate('compra')} className="hover:text-[#FF7A00] cursor-pointer">Compra prodotti e servizi</button></li>
              <li><button type="button" onClick={() => navigate('vendi')} className="hover:text-[#FF7A00] cursor-pointer">Pubblica un annuncio</button></li>
              <li><button type="button" onClick={() => navigate('scambia')} className="hover:text-[#FF7A00] cursor-pointer">Scambia e baratta</button></li>
              <li><button type="button" onClick={() => navigate('vetrine')} className="hover:text-[#FF7A00] cursor-pointer">Vetrine professionali</button></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3">Lavoro e Aziende</div>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><button type="button" onClick={() => navigate('cerca_lavoro')} className="hover:text-[#FF7A00] cursor-pointer">Cerca lavoro</button></li>
              <li><button type="button" onClick={() => navigate('offro_lavoro')} className="hover:text-[#FF7A00] cursor-pointer">Offro lavoro</button></li>
              <li><button type="button" onClick={() => navigate('azienda')} className="hover:text-[#FF7A00] cursor-pointer">Area aziendale</button></li>
              <li><button type="button" onClick={() => navigate('dashboard')} className="hover:text-[#FF7A00] cursor-pointer">Dashboard venditore</button></li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-zinc-900 dark:text-zinc-100 mb-3">Sicurezza e Supporto</div>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><button type="button" onClick={() => navigate('assistenza')} className="hover:text-[#FF7A00] cursor-pointer">Centro assistenza</button></li>
              <li><button type="button" onClick={() => navigate('assistenza')} className="hover:text-[#FF7A00] cursor-pointer">Guida pagamenti protetti</button></li>
              <li><button type="button" onClick={() => navigate('profilo')} className="hover:text-[#FF7A00] cursor-pointer">Privacy e sicurezza</button></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-zinc-200 dark:border-zinc-800">
          <div className="mx-auto max-w-[1320px] px-6 py-4 flex items-center justify-between text-xs text-zinc-500">
            <span>© 2026 BAR8 — Baratto / Scambio / Compra / Vendita</span>
            <span className="font-mono">IT · EUR / CHF / USD</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Navigazione mobile"
        className="md:hidden fixed right-0 bottom-0 left-0 z-40 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-[#0A0A0B]/95 backdrop-blur-md"
      >
        <div className="grid grid-cols-5 h-16 items-center px-1">
          <button
            type="button"
            onClick={() => navigate('home')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
              section === 'home' ? 'text-[#C2410C] dark:text-[#FF7A00]' : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            <Home className="h-5 w-5" />
            <span>Home</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('compra')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
              section === 'compra' || section === 'listing_detail'
                ? 'text-[#C2410C] dark:text-[#FF7A00]'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            <ShoppingBag className="h-5 w-5" />
            <span>Compra</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('vendi')}
            aria-label="Pubblica annuncio"
            className="flex flex-col items-center justify-center -mt-4 cursor-pointer"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FF7A00] text-[#0A0A0B] shadow-lg ring-4 ring-white dark:ring-[#0A0A0B]">
              <Plus className="h-6 w-6 stroke-[2.5]" />
            </span>
            <span className="mt-0.5 text-[10px] font-semibold text-zinc-900 dark:text-zinc-100">Vendi</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('scambia')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
              section === 'scambia' ? 'text-[#C2410C] dark:text-[#FF7A00]' : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            <Repeat className="h-5 w-5" />
            <span>Scambia</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('profilo')}
            className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium cursor-pointer ${
              section === 'profilo' || section === 'dashboard'
                ? 'text-[#C2410C] dark:text-[#FF7A00]'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            <User className="h-5 w-5" />
            <span>Profilo</span>
          </button>
        </div>
      </nav>

      {/* Toasts */}
      <div className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] sm:w-auto pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-center gap-3 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-[#0A0A0B] text-white dark:bg-zinc-900 px-4 py-3 text-xs font-medium shadow-xl"
          >
            <CheckCircle2
              className={`h-4 w-4 shrink-0 ${
                toast.tone === 'error'
                  ? 'text-red-400'
                  : toast.tone === 'warning'
                  ? 'text-amber-400'
                  : 'text-[#FF7A00]'
              }`}
            />
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-zinc-400 hover:text-white cursor-pointer"
              aria-label="Chiudi notifica"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
