import React, { useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Repeat,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
} from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { formatMoney, formatRelativeDate } from '../../lib/geo';
import { CONDITION_LABELS, DELIVERY_LABELS, PAYMENT_LABELS } from '../../types/bar8';
import { ListingVisual } from '../../components/ui/ListingVisual';

export const ListingDetailView: React.FC = () => {
  const {
    selectedListingId,
    listings,
    usersPublic,
    reviews,
    setSection,
    openListing,
    openStorefront,
    toggleSaveItem,
    savedIds,
    currency,
    startConversation,
    createOrder,
    submitReport,
    notify,
    config,
  } = useBar8();

  const listing = listings.find((l) => l.id === selectedListingId) ?? listings[0];
  const [activeMediaIdx, setActiveMediaIdx] = useState(0);
  const [offerModal, setOfferModal] = useState(false);
  const [offerAmount, setOfferAmount] = useState(listing ? String(Math.round(listing.price * 0.9)) : '');
  const [buyModal, setBuyModal] = useState(false);
  const [shippingNote, setShippingNote] = useState('');
  const [reportModal, setReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('Prezzo o contenuto sospetto');
  const [reportDetails, setReportDetails] = useState('');

  if (!listing) return null;

  const seller = usersPublic.find((u) => u.uid === listing.ownerId);
  const sellerReviews = reviews.filter((r) => r.targetUserId === listing.ownerId);
  const similar = listings.filter((l) => l.id !== listing.id && l.category === listing.category).slice(0, 3);
  const mediaList = listing.mediaUrls && listing.mediaUrls.length > 0 ? listing.mediaUrls : [undefined];
  const commission = Math.round(listing.price * (config.commissionPercent / 100) * 100) / 100;

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    await startConversation({
      targetUid: listing.ownerId,
      targetName: listing.ownerName,
      subjectTitle: listing.title,
      subjectType: 'listing',
      subjectId: listing.id,
      initialMessage: `Proposta d'offerta di ${formatMoney(Number(offerAmount) || listing.price, currency)} per "${listing.title}". Fammi sapere se ti può interessare.`,
    });
    setOfferModal(false);
  };

  const handleBuy = async (e: React.FormEvent) => {
    e.preventDefault();
    await createOrder(listing, shippingNote || 'Ritiro concordato in chat');
    setBuyModal(false);
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitReport('listing', listing.id, reportReason, reportDetails);
    setReportModal(false);
    setReportDetails('');
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8">
      <button
        type="button"
        onClick={() => setSection('compra')}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#FF7A00] cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Torna a Compra
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left column: gallery + description + reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416]">
            <ListingVisual
              visualKey={listing.visualKey}
              mediaUrl={mediaList[activeMediaIdx]}
              title={listing.title}
              aspect="hero"
              badgeText={listing.sponsored ? 'IN EVIDENZA' : undefined}
            />
            {mediaList.length > 1 && (
              <div className="flex gap-2 p-3 border-t border-zinc-200 dark:border-zinc-800 overflow-x-auto">
                {mediaList.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveMediaIdx(idx)}
                    className={`w-20 shrink-0 rounded-lg overflow-hidden border-2 cursor-pointer ${
                      activeMediaIdx === idx ? 'border-[#FF7A00]' : 'border-transparent'
                    }`}
                  >
                    <ListingVisual visualKey={listing.visualKey} mediaUrl={url} title={listing.title} aspect="square" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6">
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white mb-3">
              Descrizione e dettagli
            </h2>
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-line">
              {listing.description}
            </p>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-zinc-100 dark:border-zinc-800 pt-5 text-xs">
              <div>
                <div className="text-zinc-500">Categoria</div>
                <div className="mt-0.5 font-semibold text-zinc-900 dark:text-white">{listing.category}</div>
              </div>
              <div>
                <div className="text-zinc-500">Condizione</div>
                <div className="mt-0.5 font-semibold text-zinc-900 dark:text-white">{CONDITION_LABELS[listing.condition]}</div>
              </div>
              <div>
                <div className="text-zinc-500">Consegna</div>
                <div className="mt-0.5 font-semibold text-zinc-900 dark:text-white">{DELIVERY_LABELS[listing.deliveryMode]}</div>
              </div>
              <div>
                <div className="text-zinc-500">Disponibilità</div>
                <div className="mt-0.5 font-mono font-semibold text-zinc-900 dark:text-white tabular-nums">{listing.quantity || 1} pz</div>
              </div>
            </div>
            {listing.videoUrl && (
              <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-400">
                Video dimostrativo allegato dall’inserzionista:{' '}
                <span className="font-mono text-[#C2410C] dark:text-[#FF7A00] break-all">{listing.videoUrl}</span>
              </div>
            )}
          </div>

          {/* Seller Reviews */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6">
            <h2 className="font-display text-lg font-bold text-zinc-900 dark:text-white mb-4">
              Recensioni sul venditore ({sellerReviews.length})
            </h2>
            {sellerReviews.length === 0 ? (
              <p className="text-sm text-zinc-500">Ancora nessuna recensione registrata per questo venditore.</p>
            ) : (
              <div className="space-y-4">
                {sellerReviews.map((rev) => (
                  <div key={rev.id} className="border-b border-zinc-100 dark:border-zinc-800 pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-900 dark:text-white">{rev.reviewerName || 'Utente BAR8'}</span>
                      <span className="font-mono inline-flex items-center gap-1 text-[#FF7A00] tabular-nums">
                        <Star className="h-3.5 w-3.5 fill-[#FF7A00]" />
                        {rev.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">{rev.comment}</p>
                    <div className="mt-1 text-[11px] text-zinc-400">
                      Interazione verificata: {rev.interactionType} · {formatRelativeDate(rev.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right column: contiguous purchase module */}
        <div className="lg:col-span-5 space-y-5">
          <div className="sticky top-20 space-y-5">
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6">
              <div className="flex items-center justify-between text-xs text-zinc-500">
                <span>{listing.category}{listing.subcategory ? ` / ${listing.subcategory}` : ''}</span>
                <span>{formatRelativeDate(listing.createdAt)}</span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                {listing.title}
              </h1>
              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-3xl font-bold tabular-nums text-zinc-900 dark:text-white">
                  {formatMoney(listing.price, currency, listing.currency)}
                </span>
                {listing.negotiable && (
                  <span className="text-xs font-semibold text-[#C2410C] dark:text-[#FF7A00]">
                    Prezzo trattabile
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-[#FF7A00]" />
                  <span>Zona approssimativa: {listing.city}{listing.region ? `, ${listing.region}` : ''}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Truck className="h-4 w-4 text-zinc-400" />
                  <span>
                    {DELIVERY_LABELS[listing.deliveryMode]}
                    {listing.shippingCost ? ` · spedizione ${formatMoney(listing.shippingCost, currency)}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#FF7A00]" />
                  <span>{PAYMENT_LABELS[listing.paymentMethod]}</span>
                </div>
              </div>

              <div className="mt-6 space-y-2.5">
                {listing.paymentMethod !== 'trattativa_privata' && (
                  <button
                    type="button"
                    onClick={() => setBuyModal(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#FF7A00] py-3 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Acquista con pagamento protetto
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setOfferModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0A0A0B] dark:bg-zinc-800 py-3 text-sm font-semibold text-white hover:bg-zinc-800 dark:hover:bg-zinc-700 cursor-pointer"
                >
                  <MessageSquare className="h-4 w-4" />
                  Invia un’offerta o contatta
                </button>
                <button
                  type="button"
                  onClick={() => setSection('scambia')}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-700 py-2.5 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:border-[#FF7A00] cursor-pointer"
                >
                  <Repeat className="h-4 w-4" />
                  Proponi uno scambio
                </button>
              </div>

              <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => toggleSaveItem(listing.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#FF7A00] cursor-pointer"
                >
                  <Heart className={`h-4 w-4 ${savedIds.includes(listing.id) ? 'fill-[#FF7A00] text-[#FF7A00]' : ''}`} />
                  {savedIds.includes(listing.id) ? 'Salvato' : 'Salva'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                    notify('Link annuncio copiato.', 'success');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-[#FF7A00] cursor-pointer"
                >
                  <Share2 className="h-4 w-4" />
                  Condividi
                </button>
                <button
                  type="button"
                  onClick={() => setReportModal(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-red-500 cursor-pointer"
                >
                  <Flag className="h-4 w-4" />
                  Segnala
                </button>
              </div>
            </div>

            {/* Seller Info */}
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-1.5 font-bold text-sm text-zinc-900 dark:text-white">
                    {listing.ownerName}
                    {listing.ownerVerified && <BadgeCheck className="h-4 w-4 text-[#FF7A00]" />}
                  </div>
                  <div className="text-xs text-zinc-500">
                    {listing.ownerType || 'privato'} · {seller?.activeListingsCount || 1} annunci attivi
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openStorefront(listing.ownerId)}
                  className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-semibold hover:border-[#FF7A00] cursor-pointer"
                >
                  Vedi vetrina
                </button>
              </div>
            </div>

            {/* Safety Warning */}
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-xs text-zinc-800 dark:text-zinc-200">
              <ShieldAlert className="h-4 w-4 text-[#C2410C] dark:text-[#FF7A00] shrink-0 mt-0.5" />
              <span>
                Avviso di sicurezza: diffida di richieste di pagamento o comunicazioni fuori da BAR8. Non mostrare mai indirizzi esatti o dati bancari in chat pubblica.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Similar listings */}
      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="font-display text-2xl font-bold text-zinc-900 dark:text-white mb-5">
            Annunci simili
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {similar.map((item) => (
              <article
                key={item.id}
                onClick={() => openListing(item.id)}
                className="group cursor-pointer overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416]"
              >
                <ListingVisual visualKey={item.visualKey} mediaUrl={item.mediaUrls?.[0]} title={item.title} />
                <div className="p-4">
                  <div className="font-semibold text-sm text-zinc-900 dark:text-white line-clamp-1">{item.title}</div>
                  <div className="mt-1 font-mono text-base font-bold tabular-nums text-[#C2410C] dark:text-[#FF7A00]">
                    {formatMoney(item.price, currency, item.currency)}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Offer modal */}
      {offerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form
            onSubmit={handleSendOffer}
            className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Invia una proposta</h3>
            <p className="text-xs text-zinc-500">La tua offerta aprirà una conversazione protetta con {listing.ownerName}.</p>
            <input
              type="number"
              min={1}
              required
              value={offerAmount}
              onChange={(e) => setOfferAmount(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm font-mono"
              placeholder="Importo offerto"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setOfferModal(false)} className="px-4 py-2 text-xs font-semibold text-zinc-500 cursor-pointer">
                Annulla
              </button>
              <button type="submit" className="rounded-lg bg-[#FF7A00] px-4 py-2 text-xs font-bold text-[#0A0A0B] cursor-pointer">
                Invia offerta
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Direct Buy modal */}
      {buyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form
            onSubmit={handleBuy}
            className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Conferma acquisto protetto</h3>
            <div className="rounded-xl bg-zinc-50 dark:bg-zinc-900 p-4 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-zinc-500">Prodotto</span>
                <span className="font-semibold text-right max-w-[60%] truncate">{listing.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Prezzo</span>
                <span className="font-mono font-bold tabular-nums">{formatMoney(listing.price, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Protezione acquisto ({config.commissionPercent}%)</span>
                <span className="font-mono tabular-nums">{formatMoney(commission, currency)}</span>
              </div>
            </div>
            <p className="text-[11px] text-zinc-500">
              L’importo viene trattenuto in modo sicuro fino alla conferma di consegna. Modalità dimostrativa senza addebito reale su carta.
            </p>
            <textarea
              rows={2}
              value={shippingNote}
              onChange={(e) => setShippingNote(e.target.value)}
              placeholder="Note di spedizione o preferenza ritiro..."
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setBuyModal(false)} className="px-4 py-2 text-xs font-semibold text-zinc-500 cursor-pointer">
                Annulla
              </button>
              <button type="submit" className="rounded-lg bg-[#FF7A00] px-5 py-2.5 text-xs font-bold text-[#0A0A0B] cursor-pointer">
                Conferma ordine
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Report modal */}
      {reportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form
            onSubmit={handleReport}
            className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Segnala annuncio</h3>
            <select
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm"
            >
              <option>Prezzo o contenuto sospetto</option>
              <option>Prodotto vietato</option>
              <option>Truffa o pagamento esterno richiesto</option>
              <option>Annuncio duplicato o spam</option>
            </select>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Aggiungi dettagli utili alla moderazione..."
              className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReportModal(false)} className="px-4 py-2 text-xs font-semibold text-zinc-500 cursor-pointer">
                Annulla
              </button>
              <button type="submit" className="rounded-lg bg-red-600 px-4 py-2 text-xs font-bold text-white cursor-pointer">
                Invia segnalazione
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
