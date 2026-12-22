import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  Globe,
  MapPin,
  MessageSquare,
  Share2,
  Star,
} from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { formatMoney, formatRelativeDate } from '../../lib/geo';
import { ACCOUNT_TYPE_LABELS } from '../../types/bar8';
import { ListingVisual } from '../../components/ui/ListingVisual';

export const VetrineView: React.FC = () => {
  const { usersPublic, config, currency, openStorefront, processPayment, notify } = useBar8();
  const [filterPlan, setFilterPlan] = useState<'tutte' | 'verificate' | 'aziende'>('tutte');

  const filtered = usersPublic.filter((u) => {
    if (filterPlan === 'verificate') return u.verified;
    if (filterPlan === 'aziende') return u.accountType === 'azienda';
    return true;
  });

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            VETRINE · PRIVATI, PROFESSIONISTI & AZIENDE
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Esplora le vetrine BAR8
          </h1>
        </div>
        <div className="inline-flex rounded-lg bg-zinc-200/70 dark:bg-zinc-900 p-1">
          {([
            { id: 'tutte', label: 'Tutte' },
            { id: 'verificate', label: 'Verificate' },
            { id: 'aziende', label: 'Aziende' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilterPlan(t.id)}
              className={`rounded-md px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                filterPlan === t.id
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
                  : 'text-zinc-600 dark:text-zinc-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Storefront Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((store) => (
          <article
            key={store.uid}
            className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] overflow-hidden flex flex-col"
          >
            <div className="h-24 bg-[#0A0A0B] p-4 flex items-start justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#FF7A00]">
                {store.plan === 'free' ? 'Standard' : `Piano ${store.plan}`}
              </span>
              <span className="text-[11px] text-zinc-400">{ACCOUNT_TYPE_LABELS[store.accountType]}</span>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="font-bold text-lg text-zinc-900 dark:text-white truncate">{store.displayName}</h2>
                  {store.verified && <BadgeCheck className="h-4 w-4 text-[#FF7A00] shrink-0" />}
                </div>
                <div className="mt-1 text-xs text-zinc-500 flex items-center gap-2">
                  <span>{store.city}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 font-mono tabular-nums text-zinc-900 dark:text-zinc-200">
                    <Star className="h-3 w-3 fill-[#FF7A00] text-[#FF7A00]" />
                    {store.rating.toFixed(1)} ({store.reviewsCount})
                  </span>
                </div>
                <p className="mt-3 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                  {store.bio || 'Vetrina attiva sulla rete BAR8.'}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                <div className="text-[11px] font-mono text-zinc-500 tabular-nums">
                  {store.activeListingsCount || 0} annunci · {store.storefrontViews || 0} visite
                </div>
                <button
                  type="button"
                  onClick={() => openStorefront(store.uid)}
                  className="rounded-lg bg-[#0A0A0B] dark:bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#FF7A00] hover:text-[#0A0A0B] transition-colors cursor-pointer"
                >
                  Apri vetrina
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Pricing Plans configured by Admin */}
      <section className="pt-8 border-t border-zinc-200 dark:border-zinc-800">
        <div className="mb-6">
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            PIANI VETRINA PROFESSIONALE
          </div>
          <h2 className="font-display text-2xl font-bold text-zinc-900 dark:text-white mt-1">
            Scala la visibilità della tua attività
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Prezzi configurabili dal pannello amministratore in base a mercato e valuta.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {config.plans.map((plan) => (
            <div
              key={plan.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between ${
                plan.id === 'pro'
                  ? 'border-[#FF7A00] bg-white dark:bg-[#141416]'
                  : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-base text-zinc-900 dark:text-white">{plan.name}</span>
                  {plan.id === 'pro' && (
                    <span className="font-mono text-[10px] font-bold text-[#C2410C] dark:text-[#FF7A00]">CONSIGLIATO</span>
                  )}
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">{plan.audience}</div>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-mono text-3xl font-bold tabular-nums text-zinc-900 dark:text-white">
                    {plan.monthlyPrice === 0 ? 'Gratis' : formatMoney(plan.monthlyPrice, currency)}
                  </span>
                  {plan.monthlyPrice > 0 && <span className="text-xs text-zinc-500">/mese</span>}
                </div>
                <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                  <div>In evidenza inclusi: <strong className="font-mono text-zinc-900 dark:text-white">{plan.maxFeatured}</strong></div>
                  <div>Gestori: <strong className="font-mono text-zinc-900 dark:text-white">{plan.maxManagers}</strong></div>
                  <div>Statistiche: <strong className="text-zinc-900 dark:text-white">{plan.analyticsLevel}</strong></div>
                </div>
                <ul className="mt-4 space-y-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                  {plan.benefits.map((b, i) => (
                    <li key={i}>• {b}</li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (plan.monthlyPrice === 0) {
                    notify('La vetrina Standard gratuita è già attiva per tutti gli account!', 'info');
                  } else {
                    processPayment({
                      type: 'abbonamento',
                      description: `Abbonamento Vetrina ${plan.name} (mensile)`,
                      amount: plan.monthlyPrice,
                      method: 'Carta / Rinnovo automatico',
                      newPlan: plan.id,
                    });
                  }
                }}
                className={`mt-6 w-full rounded-xl py-2.5 text-xs font-bold cursor-pointer transition-colors ${
                  plan.id === 'pro'
                    ? 'bg-[#FF7A00] text-[#0A0A0B] hover:bg-[#E56A00]'
                    : 'border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:border-[#FF7A00]'
                }`}
              >
                {plan.monthlyPrice === 0 ? 'Incluso per sempre' : `Attiva ${plan.name}`}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export const StorefrontDetailView: React.FC = () => {
  const {
    selectedStorefrontId,
    usersPublic,
    listings,
    reviews,
    setSection,
    openListing,
    currency,
    startConversation,
    notify,
  } = useBar8();

  const store = usersPublic.find((u) => u.uid === selectedStorefrontId) ?? usersPublic[0];
  if (!store) return null;

  const storeListings = listings.filter((l) => l.ownerId === store.uid);
  const storeReviews = reviews.filter((r) => r.targetUserId === store.uid);

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-8">
      <button
        type="button"
        onClick={() => setSection('vetrine')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#FF7A00] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Tutte le vetrine
      </button>

      {/* Storefront Header */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] overflow-hidden">
        <div className="h-36 sm:h-44 bg-[#0A0A0B] p-6 flex items-end justify-between">
          <div>
            <span className="font-mono text-xs uppercase tracking-widest text-[#FF7A00]">
              {ACCOUNT_TYPE_LABELS[store.accountType]} · Piano {store.plan}
            </span>
            <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold text-white flex items-center gap-2">
              {store.displayName}
              {store.verified && <BadgeCheck className="h-6 w-6 text-[#FF7A00]" />}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(`${window.location.origin}/?vetrina=${store.uid}`).catch(() => {});
              notify('Link vetrina copiato!', 'success');
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-2 text-xs font-semibold text-white hover:border-[#FF7A00] cursor-pointer"
          >
            <Share2 className="h-3.5 w-3.5" /> Condividi
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-3">
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">{store.bio}</p>
            <div className="flex flex-wrap gap-4 text-xs text-zinc-500">
              <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-[#FF7A00]" /> {store.city}</span>
              {store.openingHours && <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {store.openingHours}</span>}
              {store.socialLinks?.website && <span className="inline-flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> {store.socialLinks.website}</span>}
              <span>Iscritto {formatRelativeDate(store.createdAt)}</span>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l border-zinc-100 dark:border-zinc-800 pt-4 lg:pt-0 lg:pl-6">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div>
                <div className="font-mono text-xl font-bold tabular-nums">{store.rating.toFixed(1)}</div>
                <div className="text-[11px] text-zinc-500">Voto</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold tabular-nums">{store.storefrontViews || 0}</div>
                <div className="text-[11px] text-zinc-500">Visite</div>
              </div>
              <div>
                <div className="font-mono text-xl font-bold tabular-nums">{store.storefrontContacts || 0}</div>
                <div className="text-[11px] text-zinc-500">Contatti</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                startConversation({
                  targetUid: store.uid,
                  targetName: store.displayName,
                  subjectTitle: `Contatto vetrina ${store.displayName}`,
                  subjectType: 'storefront',
                  subjectId: store.uid,
                  initialMessage: `Salve ${store.displayName}, vorrei informazioni sul vostro catalogo.`,
                })
              }
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A00] py-2.5 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" />
              Contatto prioritario
            </button>
          </div>
        </div>
      </div>

      {/* Storefront Catalog */}
      <div>
        <h2 className="font-display text-2xl font-bold text-zinc-900 dark:text-white mb-4">
          Catalogo attivo ({storeListings.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {storeListings.map((item) => (
            <article
              key={item.id}
              onClick={() => openListing(item.id)}
              className="group cursor-pointer overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416]"
            >
              <ListingVisual visualKey={item.visualKey} mediaUrl={item.mediaUrls?.[0]} title={item.title} />
              <div className="p-4">
                <div className="font-semibold text-sm text-zinc-900 dark:text-white line-clamp-1">{item.title}</div>
                <div className="mt-1 font-mono text-lg font-bold tabular-nums text-[#C2410C] dark:text-[#FF7A00]">
                  {formatMoney(item.price, currency, item.currency)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Storefront Reviews */}
      <div>
        <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-white mb-4">
          Recensioni verificate ({storeReviews.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {storeReviews.map((rev) => (
            <div key={rev.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold">{rev.reviewerName}</span>
                <span className="font-mono text-[#FF7A00] inline-flex items-center gap-1 tabular-nums">
                  <Star className="h-3.5 w-3.5 fill-[#FF7A00]" /> {rev.rating.toFixed(1)}
                </span>
              </div>
              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{rev.comment}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
