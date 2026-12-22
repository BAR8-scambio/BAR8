import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BadgeCheck,
  Check,
  Flag,
  MessageSquare,
  Plus,
  Repeat,
  Star,
  X,
} from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { ITALIAN_CITIES, formatMoney, formatRelativeDate } from '../../lib/geo';
import { CONDITION_LABELS, type ItemCondition, type TradeDeliveryMode, type TradeListing } from '../../types/bar8';
import { ListingVisual } from '../../components/ui/ListingVisual';

export const ScambiaView: React.FC = () => {
  const {
    user,
    config,
    trades,
    tradeProposals,
    currency,
    createTrade,
    proposeTrade,
    updateTradeProposalStatus,
    startConversation,
    submitReview,
    submitReport,
    publicProfile,
  } = useBar8();

  const [tab, setTab] = useState<'bacheca' | 'proposte'>('bacheca');
  const [newTradeOpen, setNewTradeOpen] = useState(false);
  const [proposalTarget, setProposalTarget] = useState<TradeListing | null>(null);
  const [reviewTarget, setReviewTarget] = useState<{ uid: string; name: string; id: string } | null>(null);

  // New trade form
  const [title, setTitle] = useState('');
  const [offeredItem, setOfferedItem] = useState('');
  const [wantedItem, setWantedItem] = useState('');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [cashAllowed, setCashAllowed] = useState(true);
  const [condition, setCondition] = useState<ItemCondition>('buono');
  const [city, setCity] = useState(publicProfile?.city || 'Milano');
  const [deliveryMode, setDeliveryMode] = useState<TradeDeliveryMode>('entrambi');
  const [description, setDescription] = useState('');
  const [acceptedCats, setAcceptedCats] = useState<string[]>(['Elettronica & Tech']);

  // Proposal form
  const [propDesc, setPropDesc] = useState('');
  const [propCash, setPropCash] = useState('0');
  const [propMsg, setPropMsg] = useState('');

  // Review form
  const [revComment, setRevComment] = useState('');
  const [revScore, setRevScore] = useState(5);

  const handleCreateTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = await createTrade({
      title,
      offeredItem,
      wantedItem,
      estimatedValue: Number(estimatedValue) || 0,
      cashAdjustmentAllowed: cashAllowed,
      acceptedCategories: acceptedCats,
      condition,
      description,
      city,
      deliveryMode,
      visualKey: 'scambio',
      status: 'active',
    });
    if (id) {
      setNewTradeOpen(false);
      setTitle('');
      setOfferedItem('');
      setWantedItem('');
      setEstimatedValue('');
      setDescription('');
    }
  };

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposalTarget) return;
    await proposeTrade(proposalTarget, propDesc, Number(propCash) || 0, propMsg);
    setProposalTarget(null);
    setPropDesc('');
    setPropCash('0');
    setPropMsg('');
    setTab('proposte');
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget) return;
    await submitReview({
      targetUserId: reviewTarget.uid,
      interactionType: 'scambio',
      interactionId: reviewTarget.id,
      rating: revScore,
      reliability: revScore,
      communication: revScore,
      accuracy: revScore,
      agreements: revScore,
      comment: revComment,
    });
    setReviewTarget(null);
    setRevComment('');
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            SCAMBIA · ECONOMIA CIRCOLARE & BARATTO
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Scambio beni e servizi
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setNewTradeOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] cursor-pointer whitespace-nowrap"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Pubblica scambio
        </button>
      </div>

      {/* Tabs */}
      <div className="mb-6 inline-flex rounded-lg bg-zinc-200/70 dark:bg-zinc-900 p-1">
        <button
          type="button"
          onClick={() => setTab('bacheca')}
          className={`rounded-md px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'bacheca'
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400'
          }`}
        >
          Annunci di scambio ({trades.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('proposte')}
          className={`rounded-md px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'proposte'
              ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm'
              : 'text-zinc-600 dark:text-zinc-400'
          }`}
        >
          Le mie proposte e storico ({tradeProposals.length})
        </button>
      </div>

      {tab === 'bacheca' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {trades.map((tr) => (
            <article
              key={tr.id}
              className="group overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] flex flex-col sm:flex-row"
            >
              <div className="sm:w-44 shrink-0">
                <ListingVisual
                  visualKey={tr.visualKey || 'scambio'}
                  mediaUrl={tr.mediaUrls?.[0]}
                  title={tr.title}
                  badgeText="SCAMBIO"
                  aspect="square"
                  className="h-full"
                />
              </div>
              <div className="flex-1 p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>{tr.city} · {CONDITION_LABELS[tr.condition]}</span>
                    <span className="font-mono font-bold text-[#C2410C] dark:text-[#FF7A00] tabular-nums">
                      ~{formatMoney(tr.estimatedValue, currency)}
                    </span>
                  </div>
                  <h3 className="mt-1 font-bold text-base text-zinc-900 dark:text-white">
                    {tr.title}
                  </h3>
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="rounded-lg bg-zinc-50 dark:bg-zinc-900 p-2.5">
                      <span className="font-semibold text-zinc-500 block">Offro:</span>
                      <span className="text-zinc-800 dark:text-zinc-200">{tr.offeredItem}</span>
                    </div>
                    <div className="rounded-lg bg-[#FF7A00]/10 p-2.5">
                      <span className="font-semibold text-[#C2410C] dark:text-[#FF7A00] block">Cerco:</span>
                      <span className="text-zinc-900 dark:text-zinc-100">{tr.wantedItem}</span>
                    </div>
                  </div>
                  <div className="mt-2.5 text-[11px] text-zinc-500">
                    {tr.cashAdjustmentAllowed ? 'Differenza in denaro ammessa' : 'Solo scambio alla pari'} · {tr.deliveryMode}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                    {tr.ownerName}
                    {tr.ownerVerified && <BadgeCheck className="h-3.5 w-3.5 text-[#FF7A00]" />}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => submitReport('trade', tr.id, 'Comportamento o scambio sospetto', '')}
                      aria-label="Segnala scambio"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-red-500 cursor-pointer"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startConversation({
                          targetUid: tr.ownerId,
                          targetName: tr.ownerName,
                          subjectTitle: tr.title,
                          subjectType: 'trade',
                          subjectId: tr.id,
                          initialMessage: `Ciao! Vorrei discutere lo scambio per "${tr.title}".`,
                        })
                      }
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-[#FF7A00] cursor-pointer"
                      aria-label="Apri chat scambio"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setProposalTarget(tr)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF7A00] px-3.5 py-2 text-xs font-bold text-[#0A0A0B] hover:bg-[#E56A00] cursor-pointer"
                    >
                      <ArrowLeftRight className="h-3.5 w-3.5" />
                      Proponi scambio
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : tradeProposals.length === 0 ? (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-12 text-center">
          <Repeat className="h-8 w-8 mx-auto text-[#FF7A00] mb-3" />
          <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Nessuna proposta di scambio</h3>
          <p className="mt-1 text-sm text-zinc-500">
            Esplora la bacheca e invia la tua prima proposta di baratto con o senza conguaglio.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tradeProposals.map((p) => {
            const isReceiver = user?.uid === p.receiverId;
            return (
              <div
                key={p.id}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-xs text-zinc-500">
                    {formatRelativeDate(p.createdAt)} · Stato: <strong className="text-[#C2410C] dark:text-[#FF7A00]">{p.status}</strong>
                  </div>
                  <div className="mt-1 font-bold text-zinc-900 dark:text-white">{p.tradeTitle || 'Proposta di scambio'}</div>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    Offerta da {p.proposerName || 'Utente'}: {p.offeredDescription}
                    {p.cashDifference !== 0 ? ` (conguaglio ${formatMoney(p.cashDifference, currency)})` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {isReceiver && p.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateTradeProposalStatus(p.id, 'accepted')}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#FF7A00] px-3 py-2 text-xs font-bold text-[#0A0A0B] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" /> Accetta
                      </button>
                      <button
                        type="button"
                        onClick={() => updateTradeProposalStatus(p.id, 'rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-semibold cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" /> Rifiuta
                      </button>
                    </>
                  )}
                  {p.status === 'accepted' && !isReceiver && (
                    <button
                      type="button"
                      onClick={() => updateTradeProposalStatus(p.id, 'completed')}
                      className="rounded-lg bg-[#0A0A0B] dark:bg-zinc-800 text-white px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Segna completato
                    </button>
                  )}
                  {p.status === 'completed' && (
                    <button
                      type="button"
                      onClick={() =>
                        setReviewTarget({
                          uid: isReceiver ? p.proposerId : p.receiverId,
                          name: (isReceiver ? p.proposerName : p.receiverName) || 'Utente',
                          id: p.id,
                        })
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-[#FF7A00] text-[#C2410C] dark:text-[#FF7A00] px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5" /> Lascia recensione
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Trade Modal */}
      {newTradeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form
            onSubmit={handleCreateTrade}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Nuovo annuncio di scambio</h3>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titolo breve" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input required value={offeredItem} onChange={(e) => setOfferedItem(e.target.value)} placeholder="Cosa offri?" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input required value={wantedItem} onChange={(e) => setWantedItem(e.target.value)} placeholder="Cosa desideri ricevere?" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input required type="number" min={0} value={estimatedValue} onChange={(e) => setEstimatedValue(e.target.value)} placeholder="Valore indicativo (€)" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
              <select value={condition} onChange={(e) => setCondition(e.target.value as ItemCondition)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
                {Object.entries(CONDITION_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select value={city} onChange={(e) => setCity(e.target.value)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
                {ITALIAN_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
              <select value={deliveryMode} onChange={(e) => setDeliveryMode(e.target.value as TradeDeliveryMode)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
                <option value="locale">Scambio locale</option>
                <option value="spedizione">Spedizione</option>
                <option value="entrambi">Locale o spedizione</option>
              </select>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {config.categories.slice(0, 6).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setAcceptedCats((prev) => prev.includes(c.name) ? prev.filter((x) => x !== c.name) : [...prev, c.name])}
                  className={`rounded-md border px-2 py-1 text-xs cursor-pointer ${
                    acceptedCats.includes(c.name) ? 'border-[#FF7A00] bg-[#FF7A00] text-[#0A0A0B] font-semibold' : 'border-zinc-200 dark:border-zinc-700 text-zinc-500'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
              <input type="checkbox" checked={cashAllowed} onChange={(e) => setCashAllowed(e.target.checked)} className="accent-[#FF7A00]" />
              Disponibile ad aggiungere / accettare conguaglio in denaro
            </label>
            <textarea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Dettagli e preferenze di scambio..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setNewTradeOpen(false)} className="px-4 py-2 text-xs font-semibold text-zinc-500 cursor-pointer">Annulla</button>
              <button type="submit" className="rounded-lg bg-[#FF7A00] px-5 py-2 text-xs font-bold text-[#0A0A0B] cursor-pointer">Pubblica</button>
            </div>
          </form>
        </div>
      )}

      {/* Proposal Modal */}
      {proposalTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form
            onSubmit={handleSubmitProposal}
            className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white">Proponi scambio</h3>
            <p className="text-xs text-zinc-500">Per: <strong>{proposalTarget.title}</strong></p>
            <textarea required rows={3} value={propDesc} onChange={(e) => setPropDesc(e.target.value)} placeholder="Descrivi cosa offri in cambio..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Conguaglio in denaro (€, positivo = offri tu)</label>
              <input type="number" value={propCash} onChange={(e) => setPropCash(e.target.value)} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
            </div>
            <textarea rows={2} value={propMsg} onChange={(e) => setPropMsg(e.target.value)} placeholder="Messaggio aggiuntivo..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setProposalTarget(null)} className="px-4 py-2 text-xs font-semibold text-zinc-500 cursor-pointer">Annulla</button>
              <button type="submit" className="rounded-lg bg-[#FF7A00] px-5 py-2 text-xs font-bold text-[#0A0A0B] cursor-pointer">Invia proposta</button>
            </div>
          </form>
        </div>
      )}

      {/* Post-trade Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form onSubmit={handleSubmitReview} className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4">
            <h3 className="text-lg font-bold">Recensisci {reviewTarget.name}</h3>
            <select value={revScore} onChange={(e) => setRevScore(Number(e.target.value))} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              <option value={5}>5 stelle — Eccellente</option>
              <option value={4}>4 stelle — Molto buono</option>
              <option value={3}>3 stelle — Buono</option>
              <option value={2}>2 stelle — Da migliorare</option>
              <option value={1}>1 stella — Scarso</option>
            </select>
            <textarea required rows={3} value={revComment} onChange={(e) => setRevComment(e.target.value)} placeholder="Commento sull'affidabilità, precisione e rispetto accordi..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReviewTarget(null)} className="px-4 py-2 text-xs font-semibold text-zinc-500 cursor-pointer">Annulla</button>
              <button type="submit" className="rounded-lg bg-[#FF7A00] px-4 py-2 text-xs font-bold text-[#0A0A0B] cursor-pointer">Pubblica</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
