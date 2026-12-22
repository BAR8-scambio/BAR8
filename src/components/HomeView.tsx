import React from 'react';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Building2,
  Heart,
  MapPin,
  Plus,
  Repeat,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useBar8 } from '../context/Bar8Context';
import { ITALIAN_CITIES, formatMoney, formatRelativeDate } from '../lib/geo';
import { MONTHLY_MARKET_SERIES } from '../lib/demoData';
import { CONDITION_LABELS } from '../types/bar8';
import { ListingVisual } from './ui/ListingVisual';

export const HomeView: React.FC = () => {
  const {
    config,
    listings,
    trades,
    jobs,
    usersPublic,
    globalSearch,
    setGlobalSearch,
    setSection,
    openListing,
    openStorefront,
    toggleSaveItem,
    savedIds,
    currency,
    user,
    publicProfile,
    privateProfile,
    setAuthModalOpen,
    recordSearch,
  } = useBar8();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (globalSearch.query.trim()) recordSearch(globalSearch.query.trim());
    setSection('compra');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const sponsoredListings = listings.filter((l) => l.sponsored).slice(0, 3);
  const favCats = privateProfile?.favoriteCategories ?? [];
  const recommendedListings = (
    favCats.length > 0
      ? listings.filter((l) => favCats.includes(l.category))
      : listings.filter((l) => l.featured)
  ).slice(0, 3);
  const recentListings = [...listings]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6);
  const featuredStores = usersPublic.filter((u) => u.verified).slice(0, 4);
  const recentJobs = jobs.slice(0, 3);

  const totalVolume = listings.reduce((acc, l) => acc + l.price, 0);

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Hero Section — Graphic split with live Recharts market curve */}
      <section className="bg-[#0A0A0B] text-white border-b border-zinc-800">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="text-xs font-mono font-semibold tracking-widest text-[#FF7A00] mb-3">
                BARATTO · SCAMBIO · COMPRA · VENDITA
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-balance max-w-2xl">
                {config.heroBannerTitle}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-zinc-300 max-w-xl leading-relaxed">
                {config.heroBannerSubtitle}
              </p>

              {/* Unified Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="mt-7 grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-xl bg-zinc-900 border border-zinc-800 p-2"
              >
                <div className="sm:col-span-5 flex items-center gap-2 rounded-lg bg-[#0A0A0B] px-3 py-2.5 border border-zinc-800">
                  <Search className="h-4 w-4 text-zinc-400 shrink-0" />
                  <input
                    value={globalSearch.query}
                    onChange={(e) => setGlobalSearch((s) => ({ ...s, query: e.target.value }))}
                    placeholder="Cerca prodotti, macchinari, servizi..."
                    className="w-full bg-transparent text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-3 flex items-center gap-2 rounded-lg bg-[#0A0A0B] px-3 py-2.5 border border-zinc-800">
                  <MapPin className="h-4 w-4 text-[#FF7A00] shrink-0" />
                  <select
                    aria-label="Località"
                    value={globalSearch.city}
                    onChange={(e) => setGlobalSearch((s) => ({ ...s, city: e.target.value }))}
                    className="w-full bg-transparent text-sm text-white focus:outline-none"
                  >
                    <option value="" className="bg-zinc-900">Tutta Italia</option>
                    {ITALIAN_CITIES.map((c) => (
                      <option key={c.name} value={c.name} className="bg-zinc-900">{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <select
                    aria-label="Categoria"
                    value={globalSearch.category}
                    onChange={(e) => setGlobalSearch((s) => ({ ...s, category: e.target.value }))}
                    className="w-full h-full rounded-lg bg-[#0A0A0B] px-2.5 py-2.5 text-sm text-white border border-zinc-800 focus:outline-none"
                  >
                    <option value="Tutte" className="bg-zinc-900">Categorie</option>
                    {config.categories.map((c) => (
                      <option key={c.id} value={c.name} className="bg-zinc-900">{c.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="sm:col-span-2 rounded-lg bg-[#FF7A00] px-4 py-2.5 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Cerca
                </button>
              </form>

              {/* 5 Quick Actions requested */}
              <div className="mt-5 flex flex-wrap gap-2">
                {([
                  { id: 'compra', label: 'Compra', Icon: ShoppingBag },
                  { id: 'vendi', label: 'Vendi', Icon: Plus },
                  { id: 'scambia', label: 'Scambia', Icon: Repeat },
                  { id: 'cerca_lavoro', label: 'Cerca lavoro', Icon: Briefcase },
                  { id: 'offro_lavoro', label: 'Offro lavoro', Icon: Building2 },
                ] as const).map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setSection(act.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900/70 px-3.5 py-2 text-xs font-semibold text-white hover:border-[#FF7A00] hover:text-[#FF7A00] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <act.Icon className="h-3.5 w-3.5" />
                    {act.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Graphic Data Card */}
            <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-zinc-800 bg-[#141416] p-5 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-zinc-400">Volume scambiato · ultimi 6 mesi</div>
                  <div className="mt-1 font-mono text-3xl font-bold tabular-nums text-white">
                    {formatMoney(124800 + totalVolume, currency)}
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#FF7A00] tabular-nums">
                  +28,4%
                </span>
              </div>

              <div className="h-44 mt-4 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MONTHLY_MARKET_SERIES}>
                    <defs>
                      <linearGradient id="bar8OrangeGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FF7A00" stopOpacity={0.42} />
                        <stop offset="95%" stopColor="#FF7A00" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="mese" stroke="#71717A" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis hide />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A0A0B',
                        borderColor: '#27272A',
                        borderRadius: '8px',
                        fontSize: '12px',
                        color: '#fff',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="volume"
                      name="Indice volume (k€)"
                      stroke="#FF7A00"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#bar8OrangeGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-3 border-t border-zinc-800 pt-4 text-xs">
                <div>
                  <div className="text-zinc-500">Vendite Dic</div>
                  <div className="font-mono text-base font-bold text-white tabular-nums">108</div>
                </div>
                <div>
                  <div className="text-zinc-500">Baratti Dic</div>
                  <div className="font-mono text-base font-bold text-[#FF7A00] tabular-nums">58</div>
                </div>
                <div>
                  <div className="text-zinc-500">Soddisfazione</div>
                  <div className="font-mono text-base font-bold text-white tabular-nums">4,8/5</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width 4-column Live KPI Strip */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 -mt-8 sm:-mt-10 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: 'Annunci attivi', value: listings.length, note: 'Catalogo aggiornato' },
            { label: 'Proposte di scambio', value: trades.length, note: 'Con o senza conguaglio' },
            { label: 'Vetrine verificate', value: usersPublic.filter((u) => u.verified).length, note: 'Professionisti e aziende' },
            { label: 'Offerte di lavoro', value: jobs.length, note: 'Presenza, ibrido, remoto' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 sm:p-5"
            >
              <div className="text-xs text-zinc-500 dark:text-zinc-400">{kpi.label}</div>
              <div className="mt-1 font-mono text-2xl sm:text-3xl font-bold tabular-nums text-zinc-900 dark:text-white">
                {kpi.value}
              </div>
              <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-500">{kpi.note}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Personalization strip (recent searches / preferred categories) */}
      {(privateProfile?.recentSearches?.length || favCats.length > 0) && (
        <section className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div className="text-xs text-zinc-600 dark:text-zinc-400">
              Personalizzato per te · Località:{' '}
              <span className="font-semibold text-zinc-900 dark:text-white">
                {publicProfile?.city || 'Italia'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {privateProfile?.recentSearches?.slice(0, 4).map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => {
                    setGlobalSearch((s) => ({ ...s, query: term }));
                    setSection('compra');
                  }}
                  className="text-xs font-medium text-[#C2410C] dark:text-[#FF7A00] hover:underline cursor-pointer"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sponsored Listings */}
      {sponsoredListings.length > 0 && (
        <section className="mx-auto max-w-[1320px] px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Annunci sponsorizzati
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Inserzioni in evidenza promosse da aziende e professionisti verificati.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSection('compra')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#C2410C] dark:text-[#FF7A00] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Vedi tutti <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sponsoredListings.map((item) => (
              <article
                key={item.id}
                onClick={() => openListing(item.id)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <ListingVisual
                  visualKey={item.visualKey}
                  mediaUrl={item.mediaUrls?.[0]}
                  title={item.title}
                  badgeText="IN EVIDENZA"
                />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="truncate">{item.category} · {CONDITION_LABELS[item.condition]}</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveItem(item.id);
                      }}
                      aria-label="Salva annuncio"
                      className="text-zinc-400 hover:text-[#FF7A00] cursor-pointer"
                    >
                      <Heart className={`h-4 w-4 ${savedIds.includes(item.id) ? 'fill-[#FF7A00] text-[#FF7A00]' : ''}`} />
                    </button>
                  </div>
                  <h3 className="mt-1.5 font-semibold text-base text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="font-mono text-lg font-bold tabular-nums text-zinc-900 dark:text-white">
                      {formatMoney(item.price, currency, item.currency)}
                    </span>
                    <span className="text-xs text-zinc-500">{item.city}</span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                    <span className="inline-flex items-center gap-1 truncate">
                      {item.ownerName}
                      {item.ownerVerified && <BadgeCheck className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">{item.views || 0} visite</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Popular Categories with Graphic Counts */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6">
        <div className="mb-5">
          <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
            Categorie popolari
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Esplora il mercato per settore e prezzo medio indicativo.
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {config.categories.map((cat) => {
            const count = listings.filter((l) => l.category === cat.name).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setGlobalSearch((s) => ({ ...s, category: cat.name }));
                  setSection('compra');
                }}
                className="group text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 hover:border-[#FF7A00] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#C2410C] dark:text-[#FF7A00] tabular-nums">
                    {count} annunci
                  </span>
                  <span className="font-mono text-xs text-zinc-400 tabular-nums">
                    ~{formatMoney(cat.avgPrice, currency)}
                  </span>
                </div>
                <div className="mt-2 text-sm font-bold text-zinc-900 dark:text-white group-hover:text-[#C2410C] dark:group-hover:text-[#FF7A00]">
                  {cat.name}
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-[#FF7A00]"
                    style={{ width: `${Math.min(100, Math.max(18, count * 35))}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommended & Recent Listings */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 space-y-12">
        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Annunci consigliati
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Selezionati in base alle categorie preferite e alla qualità della scheda.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recommendedListings.map((item) => (
              <article
                key={`rec_${item.id}`}
                onClick={() => openListing(item.id)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 flex gap-4 hover:border-[#FF7A00] transition-colors"
              >
                <div className="w-24 shrink-0 overflow-hidden rounded-lg">
                  <ListingVisual visualKey={item.visualKey} mediaUrl={item.mediaUrls?.[0]} title={item.title} aspect="square" />
                </div>
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-zinc-500 truncate">{item.city} · {CONDITION_LABELS[item.condition]}</div>
                    <h3 className="mt-1 text-sm font-bold text-zinc-900 dark:text-white line-clamp-2">{item.title}</h3>
                  </div>
                  <div className="mt-2 font-mono text-base font-bold tabular-nums text-[#C2410C] dark:text-[#FF7A00]">
                    {formatMoney(item.price, currency, item.currency)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
                Annunci recenti
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setSection('compra')}
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#C2410C] dark:text-[#FF7A00] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Esplora tutto <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {recentListings.map((item) => (
              <article
                key={item.id}
                onClick={() => openListing(item.id)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] transition-transform duration-200 hover:-translate-y-0.5"
              >
                <ListingVisual visualKey={item.visualKey} mediaUrl={item.mediaUrls?.[0]} title={item.title} />
                <div className="p-4">
                  <div className="text-xs text-zinc-500 dark:text-zinc-400">
                    {item.category} · {formatRelativeDate(item.createdAt)}
                  </div>
                  <h3 className="mt-1 font-semibold text-sm text-zinc-900 dark:text-zinc-100 line-clamp-1">
                    {item.title}
                  </h3>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="font-mono text-base font-bold tabular-nums text-zinc-900 dark:text-white">
                      {formatMoney(item.price, currency, item.currency)}
                    </span>
                    <span className="text-xs text-zinc-500">{item.city}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Storefronts + Recent Jobs */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7">
          <div className="flex items-end justify-between mb-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Vetrine e aziende in evidenza
            </h2>
            <button
              type="button"
              onClick={() => setSection('vetrine')}
              className="text-sm font-semibold text-[#C2410C] dark:text-[#FF7A00] hover:underline whitespace-nowrap cursor-pointer"
            >
              Tutte
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {featuredStores.map((store) => (
              <button
                key={store.uid}
                type="button"
                onClick={() => openStorefront(store.uid)}
                className="text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 hover:border-[#FF7A00] transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-zinc-900 dark:text-white truncate flex items-center gap-1.5">
                    {store.displayName}
                    <BadgeCheck className="h-4 w-4 text-[#FF7A00] shrink-0" />
                  </span>
                  <span className="font-mono text-xs uppercase text-zinc-500">{store.plan}</span>
                </div>
                <div className="mt-1 text-xs text-zinc-500">
                  {store.city} · {store.accountType}
                </div>
                <p className="mt-2.5 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                  {store.bio}
                </p>
                <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums text-zinc-900 dark:text-zinc-200">
                    <Star className="h-3.5 w-3.5 fill-[#FF7A00] text-[#FF7A00]" />
                    {store.rating.toFixed(1)} ({store.reviewsCount})
                  </span>
                  <span className="font-mono tabular-nums">{store.activeListingsCount || 0} annunci</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="flex items-end justify-between mb-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">
              Offerte di lavoro recenti
            </h2>
            <button
              type="button"
              onClick={() => setSection('cerca_lavoro')}
              className="text-sm font-semibold text-[#C2410C] dark:text-[#FF7A00] hover:underline whitespace-nowrap cursor-pointer"
            >
              Vedi tutte
            </button>
          </div>
          <div className="space-y-3">
            {recentJobs.map((job) => (
              <button
                key={job.id}
                type="button"
                onClick={() => setSection('cerca_lavoro')}
                className="w-full text-left rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 hover:border-[#FF7A00] transition-colors cursor-pointer"
              >
                <div className="text-xs text-zinc-500">
                  {job.companyName} · {job.city} · {job.workMode}
                </div>
                <div className="mt-1 font-bold text-sm text-zinc-900 dark:text-white line-clamp-1">
                  {job.title}
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-mono tabular-nums font-semibold text-[#C2410C] dark:text-[#FF7A00]">
                    {job.salaryMin && job.salaryMax
                      ? `${formatMoney(job.salaryMin, currency)} – ${formatMoney(job.salaryMax, currency)}`
                      : 'Retribuzione da definire'}
                  </span>
                  <span className="font-mono text-zinc-400 tabular-nums">
                    {job.applicationsCount || 0} cand.
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Safe Payments Banner + Registration CTA */}
      <section className="mx-auto max-w-[1320px] px-4 sm:px-6 pb-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 sm:p-8 items-center">
          <div className="lg:col-span-8 flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7A00]/15 text-[#FF7A00]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-zinc-900 dark:text-white">
                Pagamenti protetti e scambi tracciabili
              </h2>
              <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
                Su BAR8 i pagamenti diretti restano protetti fino alla conferma di ricezione, le chat filtrano automaticamente richieste sospette e le recensioni sono ammesse solo dopo un’interazione verificabile.
              </p>
            </div>
          </div>
          <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
            {!user ? (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="rounded-xl bg-[#FF7A00] px-6 py-3 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors cursor-pointer whitespace-nowrap"
              >
                Registrati gratis
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSection('vendi')}
                className="rounded-xl bg-[#FF7A00] px-6 py-3 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors cursor-pointer whitespace-nowrap"
              >
                Pubblica il tuo annuncio
              </button>
            )}
            <button
              type="button"
              onClick={() => setSection('assistenza')}
              className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Scopri come funziona
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
