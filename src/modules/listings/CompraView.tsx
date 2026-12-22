import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  Bell,
  Heart,
  MessageSquare,
  RotateCcw,
  Search,
  Share2,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { ITALIAN_CITIES, distanceKm, formatMoney, formatRelativeDate } from '../../lib/geo';
import { CONDITION_LABELS, DELIVERY_LABELS, PAYMENT_LABELS } from '../../types/bar8';
import { ListingVisual } from '../../components/ui/ListingVisual';

export const CompraView: React.FC = () => {
  const {
    config,
    listings,
    globalSearch,
    setGlobalSearch,
    openListing,
    toggleSaveItem,
    savedIds,
    currency,
    recordSearch,
    startConversation,
    notify,
  } = useBar8();

  const [showFilters, setShowFilters] = useState(true);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [condition, setCondition] = useState('tutte');
  const [recencyDays, setRecencyDays] = useState('tutti');
  const [sellerType, setSellerType] = useState('tutti');
  const [delivery, setDelivery] = useState('tutti');
  const [payment, setPayment] = useState('tutti');
  const [sortBy, setSortBy] = useState<'rilevanza' | 'prezzo_asc' | 'prezzo_desc' | 'distanza' | 'data'>('rilevanza');

  const filtered = useMemo(() => {
    const q = globalSearch.query.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : 0;
    const maxP = maxPrice ? Number(maxPrice) : Number.POSITIVE_INFINITY;
    const maxD = globalSearch.city ? globalSearch.maxDistance : Number.POSITIVE_INFINITY;

    const result = listings
      .map((item) => {
        const dist = globalSearch.city ? distanceKm(globalSearch.city, item.city) : null;
        return { item, dist };
      })
      .filter(({ item, dist }) => {
        if (q) {
          const hay = `${item.title} ${item.description} ${item.category} ${(item.tags ?? []).join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (globalSearch.category !== 'Tutte' && item.category !== globalSearch.category) return false;
        if (item.price < minP || item.price > maxP) return false;
        if (condition !== 'tutte' && item.condition !== condition) return false;
        if (sellerType !== 'tutti' && item.ownerType !== sellerType) return false;
        if (delivery !== 'tutti' && item.deliveryMode !== delivery && item.deliveryMode !== 'entrambi') return false;
        if (payment !== 'tutti' && item.paymentMethod !== payment && item.paymentMethod !== 'entrambi') return false;
        if (recencyDays !== 'tutti') {
          const ageD = (Date.now() - new Date(item.createdAt).getTime()) / 86400000;
          if (ageD > Number(recencyDays)) return false;
        }
        if (globalSearch.city && dist !== null && dist > maxD) return false;
        return true;
      });

    result.sort((a, b) => {
      if (sortBy === 'prezzo_asc') return a.item.price - b.item.price;
      if (sortBy === 'prezzo_desc') return b.item.price - a.item.price;
      if (sortBy === 'distanza') return (a.dist ?? 9999) - (b.dist ?? 9999);
      if (sortBy === 'data') return new Date(b.item.createdAt).getTime() - new Date(a.item.createdAt).getTime();
      return (b.item.sponsored ? 1 : 0) - (a.item.sponsored ? 1 : 0) || (b.item.views || 0) - (a.item.views || 0);
    });

    return result;
  }, [listings, globalSearch, minPrice, maxPrice, condition, recencyDays, sellerType, delivery, payment, sortBy]);

  const resetFilters = () => {
    setGlobalSearch({ query: '', city: '', category: 'Tutte', maxDistance: 500 });
    setMinPrice('');
    setMaxPrice('');
    setCondition('tutte');
    setRecencyDays('tutti');
    setSellerType('tutti');
    setDelivery('tutti');
    setPayment('tutti');
    setSortBy('rilevanza');
  };

  const handleShare = (title: string) => {
    navigator.clipboard?.writeText(`${window.location.origin}/?annuncio=${encodeURIComponent(title)}`).catch(() => {});
    notify('Link annuncio copiato negli appunti.', 'success');
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-mono text-[#C2410C] dark:text-[#FF7A00] font-semibold">
            COMPRA · {filtered.length} RISULTATI
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Prodotti e servizi in vendita
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => recordSearch(globalSearch.query || globalSearch.category, true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141416] px-3.5 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#FF7A00] cursor-pointer"
          >
            <Bell className="h-3.5 w-3.5 text-[#FF7A00]" />
            Salva ricerca
          </button>
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141416] px-3.5 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {showFilters ? 'Nascondi filtri' : 'Mostra filtri'}
          </button>
          <select
            aria-label="Ordina risultati"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141416] px-3 py-2 text-xs font-semibold text-zinc-800 dark:text-zinc-200"
          >
            <option value="rilevanza">Ordina: Rilevanza</option>
            <option value="data">Ordina: Più recenti</option>
            <option value="prezzo_asc">Prezzo: Crescente</option>
            <option value="prezzo_desc">Prezzo: Decrescente</option>
            <option value="distanza">Ordina: Distanza</option>
          </select>
        </div>
      </div>

      {/* Filters Toolbar */}
      {showFilters && (
        <div className="mb-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2">
              <Search className="h-4 w-4 text-zinc-400" />
              <input
                value={globalSearch.query}
                onChange={(e) => setGlobalSearch((s) => ({ ...s, query: e.target.value }))}
                placeholder="Parola chiave..."
                className="w-full bg-transparent text-sm focus:outline-none"
              />
            </div>

            <select
              value={globalSearch.category}
              onChange={(e) => setGlobalSearch((s) => ({ ...s, category: e.target.value }))}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm"
            >
              <option value="Tutte">Tutte le categorie</option>
              {config.categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>

            <select
              value={globalSearch.city}
              onChange={(e) => setGlobalSearch((s) => ({ ...s, city: e.target.value }))}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm"
            >
              <option value="">Tutta Italia / Svizzera</option>
              {ITALIAN_CITIES.map((c) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 whitespace-nowrap font-mono tabular-nums">
                Raggio {globalSearch.maxDistance} km
              </span>
              <input
                type="range"
                min={20}
                max={800}
                step={20}
                value={globalSearch.maxDistance}
                onChange={(e) => setGlobalSearch((s) => ({ ...s, maxDistance: Number(e.target.value) }))}
                className="flex-1 accent-[#FF7A00]"
                disabled={!globalSearch.city}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <input
              type="number"
              min={0}
              placeholder="Prezzo min (€)"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs"
            />
            <input
              type="number"
              min={0}
              placeholder="Prezzo max (€)"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-xs"
            />
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-2 text-xs"
            >
              <option value="tutte">Tutte condizioni</option>
              {Object.entries(CONDITION_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              value={sellerType}
              onChange={(e) => setSellerType(e.target.value)}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-2 text-xs"
            >
              <option value="tutti">Tutti venditori</option>
              <option value="privato">Privato</option>
              <option value="professionista">Professionista</option>
              <option value="azienda">Azienda</option>
            </select>
            <select
              value={delivery}
              onChange={(e) => setDelivery(e.target.value)}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-2 text-xs"
            >
              <option value="tutti">Consegna: Tutte</option>
              {Object.entries(DELIVERY_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
            <select
              value={payment}
              onChange={(e) => setPayment(e.target.value)}
              className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-2.5 py-2 text-xs"
            >
              <option value="tutti">Pagamento: Tutti</option>
              {Object.entries(PAYMENT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-zinc-500">Data:</span>
              {[
                { id: 'tutti', label: 'Sempre' },
                { id: '1', label: '24 ore' },
                { id: '7', label: '7 giorni' },
                { id: '30', label: '30 giorni' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setRecencyDays(opt.id)}
                  className={`rounded-md px-2.5 py-1 font-medium cursor-pointer ${
                    recencyDays === opt.id
                      ? 'bg-[#FF7A00] text-[#0A0A0B] font-semibold'
                      : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#FF7A00] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Azzera filtri
            </button>
          </div>
        </div>
      )}

      {/* Listings Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-12 text-center">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Nessun annuncio trovato</h3>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Prova ad ampliare il raggio chilometrico o azzerare i filtri attivi.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-lg bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#0A0A0B] cursor-pointer"
          >
            Mostra tutto il catalogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(({ item, dist }) => (
            <article
              key={item.id}
              className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div onClick={() => openListing(item.id)} className="cursor-pointer">
                <ListingVisual
                  visualKey={item.visualKey}
                  mediaUrl={item.mediaUrls?.[0]}
                  title={item.title}
                  badgeText={item.sponsored ? 'SPONSORIZZATO' : undefined}
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="truncate">
                    {CONDITION_LABELS[item.condition]} · {formatRelativeDate(item.createdAt)}
                  </span>
                  {dist !== null && (
                    <span className="font-mono tabular-nums shrink-0">{dist} km</span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openListing(item.id)}
                  className="mt-1.5 text-left font-bold text-base text-zinc-900 dark:text-white hover:text-[#C2410C] dark:hover:text-[#FF7A00] line-clamp-1 cursor-pointer"
                >
                  {item.title}
                </button>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="font-mono text-xl font-bold tabular-nums text-zinc-900 dark:text-white">
                    {formatMoney(item.price, currency, item.currency)}
                  </span>
                  <span className="text-xs text-zinc-500">{item.city}</span>
                </div>

                <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1 truncate">
                    {item.ownerName}
                    {item.ownerVerified && <BadgeCheck className="h-3.5 w-3.5 text-[#FF7A00] shrink-0" />}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums shrink-0">
                    <Star className="h-3.5 w-3.5 fill-[#FF7A00] text-[#FF7A00]" />
                    {(item.ownerRating ?? 4.8).toFixed(1)}
                  </span>
                </div>

                {/* Card actions: Contatta / Salva / Condividi / Acquista */}
                <div className="mt-4 grid grid-cols-4 gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      startConversation({
                        targetUid: item.ownerId,
                        targetName: item.ownerName,
                        subjectTitle: item.title,
                        subjectType: 'listing',
                        subjectId: item.id,
                        initialMessage: `Ciao, sono interessato a "${item.title}". È ancora disponibile?`,
                      })
                    }
                    className="col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-[#0A0A0B] dark:bg-zinc-800 px-2.5 py-2 text-xs font-semibold text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 cursor-pointer"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Contatta
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaveItem(item.id)}
                    aria-label="Salva"
                    className="inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 py-2 text-zinc-600 dark:text-zinc-300 hover:border-[#FF7A00] cursor-pointer"
                  >
                    <Heart className={`h-4 w-4 ${savedIds.includes(item.id) ? 'fill-[#FF7A00] text-[#FF7A00]' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare(item.title)}
                    aria-label="Condividi"
                    className="inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 py-2 text-zinc-600 dark:text-zinc-300 hover:border-[#FF7A00] cursor-pointer"
                  >
                    <Share2 className="h-4 w-4" />
                  </button>
                </div>
                {item.paymentMethod !== 'trattativa_privata' && (
                  <button
                    type="button"
                    onClick={() => openListing(item.id)}
                    className="mt-2 w-full rounded-lg bg-[#FF7A00] py-2 text-xs font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors cursor-pointer"
                  >
                    Acquista protetto
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
