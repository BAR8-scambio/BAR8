import React, { useState } from 'react';
import { Building2, ShieldCheck, User, Briefcase, X } from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { ITALIAN_CITIES } from '../../lib/geo';
import { BrandLogo } from '../../components/ui/BrandLogo';
import type { AccountType } from '../../types/bar8';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    setAuthModalOpen,
    user,
    needsOnboarding,
    loginWithGoogle,
    completeOnboarding,
    config,
  } = useBar8();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [accountType, setAccountType] = useState<AccountType>('privato');
  const [city, setCity] = useState('Milano');
  const [phone, setPhone] = useState('');
  const [favoriteCategories, setFavoriteCategories] = useState<string[]>([
    config.categories[0]?.name || 'Elettronica & Tech',
  ]);
  const [consentsAccepted, setConsentsAccepted] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen && !needsOnboarding) return null;

  const toggleCat = (name: string) => {
    setFavoriteCategories((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await completeOnboarding({
        displayName: displayName.trim() || user?.displayName || 'Utente BAR8',
        accountType,
        city,
        phone,
        favoriteCategories,
        consentsAccepted,
        marketingOptIn,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="relative w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 sm:p-8 shadow-2xl">
        {!needsOnboarding && (
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            aria-label="Chiudi finestra accesso"
            className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        <div className="mb-6">
          <BrandLogo compact />
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            {needsOnboarding ? 'Completa il tuo profilo BAR8' : 'Accedi o registrati su BAR8'}
          </h2>
          <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            {needsOnboarding
              ? 'Imposta il tipo di account, la località e le categorie di interesse per personalizzare la piattaforma.'
              : 'Un solo account per comprare, vendere, scambiare, creare la tua vetrina e candidarti alle offerte di lavoro.'}
          </p>
        </div>

        {!user ? (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {([
                { id: 'privato', label: 'Privato', Icon: User },
                { id: 'professionista', label: 'Professionista', Icon: Briefcase },
                { id: 'azienda', label: 'Azienda', Icon: Building2 },
              ] as const).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAccountType(item.id)}
                  className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-colors cursor-pointer ${
                    accountType === item.id
                      ? 'border-[#FF7A00] bg-[#FF7A00]/10 text-[#0A0A0B] dark:text-white'
                      : 'border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300'
                  }`}
                >
                  <item.Icon className="h-4 w-4 text-[#FF7A00]" />
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={loginWithGoogle}
              className="w-full rounded-xl bg-[#FF7A00] px-5 py-3 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors cursor-pointer"
            >
              Continua con Google (Accesso sicuro)
            </button>

            <div className="flex items-start gap-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-900/70 p-3.5 text-xs text-zinc-600 dark:text-zinc-400">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#FF7A00] mt-0.5" />
              <span>
                L’autenticazione è gestita tramite Firebase Google Login con email verificata. Email e numero di telefono non vengono mai mostrati pubblicamente.
              </span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Tipo di account
              </label>
              <div className="grid grid-cols-3 gap-2">
                {([
                  { id: 'privato', label: 'Privato' },
                  { id: 'professionista', label: 'Professionista' },
                  { id: 'azienda', label: 'Azienda' },
                ] as const).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setAccountType(t.id)}
                    className={`rounded-lg border py-2 text-xs font-semibold cursor-pointer ${
                      accountType === t.id
                        ? 'border-[#FF7A00] bg-[#FF7A00]/15 text-[#0A0A0B] dark:text-white'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Nome o ragione sociale
                </label>
                <input
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Es. Marco Rossi o Studio Alfa"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                  Località
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
                >
                  {ITALIAN_CITIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.region})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                Numero di telefono (privato, opzionale)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+39 333 000 0000"
                className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                Categorie di interesse
              </label>
              <div className="flex flex-wrap gap-1.5">
                {config.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => toggleCat(cat.name)}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                      favoriteCategories.includes(cat.name)
                        ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0A0A0B] font-semibold'
                        : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1 text-xs text-zinc-600 dark:text-zinc-400">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentsAccepted}
                  onChange={(e) => setConsentsAccepted(e.target.checked)}
                  className="mt-0.5 accent-[#FF7A00]"
                  required
                />
                <span>Accetto i Termini di servizio e l’informativa sul trattamento dei dati personali (GDPR).</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="mt-0.5 accent-[#FF7A00]"
                />
                <span>Desidero ricevere avvisi su ricerche salvate e aggiornamenti della piattaforma.</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting || !consentsAccepted}
              className="w-full rounded-xl bg-[#FF7A00] py-3 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] disabled:opacity-50 transition-colors cursor-pointer"
            >
              {submitting ? 'Attivazione in corso...' : 'Attiva profilo BAR8'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
