import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Heart,
  Receipt,
  ShieldCheck,
  Star,
  Trash2,
} from 'lucide-react';
import { useBar8 } from '../context/Bar8Context';
import { SELLER_WEEKLY_SERIES } from '../lib/demoData';
import { ITALIAN_CITIES, formatMoney, formatRelativeDate } from '../lib/geo';
import {
  ACCOUNT_TYPE_LABELS,
  ORDER_STATUS_LABELS,
  type AccountType,
} from '../types/bar8';
import { ListingVisual } from './ui/ListingVisual';

interface DashboardViewProps {
  initialTab?: 'panoramica' | 'annunci' | 'ordini' | 'preferiti' | 'pagamenti' | 'profilo' | 'azienda';
}

export const DashboardView: React.FC<DashboardViewProps> = ({ initialTab = 'panoramica' }) => {
  const {
    user,
    publicProfile,
    privateProfile,
    setAuthModalOpen,
    myListings,
    listings,
    savedIds,
    orders,
    payments,
    reviews,
    currency,
    updatePublicProfile,
    updatePrivateProfile,
    updateOrderStatus,
    updateListing,
    deleteListing,
    openListing,
    toggleSaveItem,
    submitReview,
    deleteAccount,
    setSection,
  } = useBar8();

  const [tab, setTab] = useState(initialTab);
  const [nameInput, setNameInput] = useState(publicProfile?.displayName || '');
  const [cityInput, setCityInput] = useState(publicProfile?.city || 'Milano');
  const [bioInput, setBioInput] = useState(publicProfile?.bio || '');
  const [hoursInput, setHoursInput] = useState(publicProfile?.openingHours || '');
  const [phoneInput, setPhoneInput] = useState(privateProfile?.phone || '');
  const [accountTypeInput, setAccountTypeInput] = useState<AccountType>(publicProfile?.accountType || 'privato');
  const [twoFA, setTwoFA] = useState(Boolean(privateProfile?.twoFactorEnabled));
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Post-order review modal
  const [revOrder, setRevOrder] = useState<{ targetUid: string; targetName: string; id: string } | null>(null);
  const [revComment, setRevComment] = useState('');
  const [revScore, setRevScore] = useState(5);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10">
          <h1 className="font-display text-2xl font-bold">Area personale e Dashboard</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Accedi per gestire annunci, bozze, preferiti, ordini protetti, pagamenti, fatture e impostazioni di sicurezza.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="mt-6 rounded-xl bg-[#FF7A00] px-6 py-3 text-sm font-bold text-[#0A0A0B] cursor-pointer"
          >
            Accedi o Registrati
          </button>
        </div>
      </div>
    );
  }

  const savedListings = listings.filter((l) => savedIds.includes(l.id));
  const myReviews = reviews.filter((r) => r.targetUserId === user.uid);
  const myDrafts = myListings.filter((l) => l.status === 'draft');
  const myActive = myListings.filter((l) => l.status === 'active');

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePublicProfile({
      displayName: nameInput || publicProfile?.displayName,
      city: cityInput,
      bio: bioInput,
      openingHours: hoursInput,
      accountType: accountTypeInput,
    });
    await updatePrivateProfile({
      phone: phoneInput,
      twoFactorEnabled: twoFA,
    });
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            {publicProfile?.displayName?.toUpperCase() || 'ACCOUNT'} · {ACCOUNT_TYPE_LABELS[publicProfile?.accountType || 'privato'].toUpperCase()}
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            {tab === 'azienda' ? 'Area aziendale' : tab === 'preferiti' ? 'Preferiti salvati' : tab === 'profilo' ? 'Profilo e sicurezza' : 'Dashboard venditore'}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setSection('vendi')}
          className="rounded-xl bg-[#FF7A00] px-5 py-2.5 text-xs font-bold text-[#0A0A0B] cursor-pointer"
        >
          Nuovo annuncio
        </button>
      </div>

      {/* Scrollable tab bar */}
      <div className="flex gap-1 overflow-x-auto no-scrollbar rounded-lg bg-zinc-200/70 dark:bg-zinc-900 p-1 w-fit max-w-full">
        {([
          { id: 'panoramica', label: 'Panoramica' },
          { id: 'annunci', label: `Annunci (${myListings.length})` },
          { id: 'ordini', label: `Ordini (${orders.length})` },
          { id: 'preferiti', label: `Preferiti (${savedListings.length})` },
          { id: 'pagamenti', label: `Pagamenti (${payments.length})` },
          { id: 'profilo', label: 'Profilo & Sicurezza' },
          { id: 'azienda', label: 'Area aziendale' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer ${
              tab === t.id ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'panoramica' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Annunci attivi', val: myActive.length },
              { label: 'Bozze salvate', val: myDrafts.length },
              { label: 'Ordini tracciati', val: orders.length },
              { label: 'Recensioni ricevute', val: myReviews.length },
            ].map((k) => (
              <div key={k.label} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
                <div className="text-xs text-zinc-500">{k.label}</div>
                <div className="mt-1 font-mono text-3xl font-bold tabular-nums">{k.val}</div>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6">
            <h2 className="font-display text-lg font-bold mb-4">Visite e contatti settimanali (andamento vetrina)</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SELLER_WEEKLY_SERIES}>
                  <XAxis dataKey="giorno" stroke="#71717A" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis stroke="#71717A" fontSize={12} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0A0A0B', borderColor: '#27272A', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="visite" name="Visite" fill="#FF7A00" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="contatti" name="Contatti" fill="#27272A" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Saved searches */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
            <h3 className="font-bold text-sm mb-2">Ricerche salvate</h3>
            {(privateProfile?.savedSearches ?? []).length === 0 ? (
              <p className="text-xs text-zinc-500">Salva una ricerca da Compra o Cerca lavoro per ricevere avvisi mirati.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {privateProfile?.savedSearches?.map((s) => (
                  <span key={s} className="rounded-md bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 text-xs">{s}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'annunci' && (
        <div className="space-y-3">
          {myListings.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10 text-center text-sm text-zinc-500">
              Non hai ancora pubblicato annunci su Firestore. Usa il pulsante “Nuovo annuncio”.
            </div>
          ) : (
            myListings.map((item) => (
              <div key={item.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-zinc-500">
                    {item.status.toUpperCase()} {item.sponsored ? '· SPONSORIZZATO' : ''} · {formatRelativeDate(item.createdAt)}
                  </div>
                  <div className="font-bold text-sm">{item.title}</div>
                  <div className="font-mono text-sm font-bold text-[#C2410C] dark:text-[#FF7A00] tabular-nums">
                    {formatMoney(item.price, currency, item.currency)}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.status === 'draft' && (
                    <button
                      type="button"
                      onClick={() => updateListing(item.id, { status: 'active' })}
                      className="rounded-lg bg-[#FF7A00] px-3 py-1.5 text-xs font-bold text-[#0A0A0B] cursor-pointer"
                    >
                      Pubblica
                    </button>
                  )}
                  {item.status === 'active' && (
                    <button
                      type="button"
                      onClick={() => updateListing(item.id, { status: 'sold' })}
                      className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Segna venduto
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => deleteListing(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-300 dark:border-red-900 px-3 py-1.5 text-xs font-semibold text-red-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Elimina
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'ordini' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10 text-center text-sm text-zinc-500">
              Nessun ordine registrato. Gli acquisti diretti protetti appariranno qui.
            </div>
          ) : (
            orders.map((ord) => {
              const isSeller = ord.sellerId === user.uid;
              return (
                <div key={ord.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-xs text-zinc-500">
                      {isSeller ? 'Vendita' : 'Acquisto'} · {ORDER_STATUS_LABELS[ord.status]} · {formatRelativeDate(ord.createdAt)}
                    </div>
                    <div className="font-bold text-sm">{ord.listingTitle}</div>
                    <div className="font-mono text-sm font-bold tabular-nums">{formatMoney(ord.amount, ord.currency)}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {isSeller && ord.status === 'escrow_held' && (
                      <button type="button" onClick={() => updateOrderStatus(ord.id, 'shipped')} className="rounded-lg bg-[#FF7A00] px-3 py-1.5 text-xs font-bold text-[#0A0A0B] cursor-pointer">
                        Segna spedito
                      </button>
                    )}
                    {!isSeller && ord.status === 'shipped' && (
                      <button type="button" onClick={() => updateOrderStatus(ord.id, 'completed')} className="rounded-lg bg-[#FF7A00] px-3 py-1.5 text-xs font-bold text-[#0A0A0B] cursor-pointer">
                        Conferma consegna
                      </button>
                    )}
                    {ord.status === 'completed' && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevOrder({
                            targetUid: isSeller ? ord.buyerId : ord.sellerId,
                            targetName: (isSeller ? ord.buyerName : ord.sellerName) || 'Utente',
                            id: ord.id,
                          })
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#FF7A00] text-[#C2410C] dark:text-[#FF7A00] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        <Star className="h-3.5 w-3.5" /> Recensisci
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'preferiti' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedListings.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10 text-center text-sm text-zinc-500">
              <Heart className="h-8 w-8 mx-auto text-zinc-400 mb-2" />
              Non hai ancora salvato annunci nei preferiti.
            </div>
          ) : (
            savedListings.map((item) => (
              <div key={item.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] overflow-hidden">
                <div onClick={() => openListing(item.id)} className="cursor-pointer">
                  <ListingVisual visualKey={item.visualKey} mediaUrl={item.mediaUrls?.[0]} title={item.title} />
                </div>
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{item.title}</div>
                    <div className="font-mono text-sm font-bold text-[#C2410C] dark:text-[#FF7A00] tabular-nums">{formatMoney(item.price, currency)}</div>
                  </div>
                  <button type="button" onClick={() => toggleSaveItem(item.id)} className="text-[#FF7A00] cursor-pointer" aria-label="Rimuovi">
                    <Heart className="h-5 w-5 fill-[#FF7A00]" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'pagamenti' && (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] overflow-hidden">
          {payments.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              <Receipt className="h-8 w-8 mx-auto text-zinc-400 mb-2" />
              Nessuna fattura o ricevuta registrata.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Ricevuta</th>
                    <th className="px-4 py-3 font-semibold">Descrizione</th>
                    <th className="px-4 py-3 font-semibold">Tipo</th>
                    <th className="px-4 py-3 font-semibold text-right">Importo</th>
                    <th className="px-4 py-3 font-semibold">Stato</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {payments.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-mono">{p.invoiceCode}</td>
                      <td className="px-4 py-3">{p.description}</td>
                      <td className="px-4 py-3 text-zinc-500">{p.type}</td>
                      <td className="px-4 py-3 font-mono font-bold text-right tabular-nums">{formatMoney(p.amount, p.currency)}</td>
                      <td className="px-4 py-3 font-semibold text-[#C2410C] dark:text-[#FF7A00]">{p.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {(tab === 'profilo' || tab === 'azienda') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form onSubmit={handleSaveProfile} className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold">
              {tab === 'azienda' ? 'Configurazione vetrina e azienda' : 'Dati account e sicurezza'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Nome o ragione sociale" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
              <select value={accountTypeInput} onChange={(e) => setAccountTypeInput(e.target.value as AccountType)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
                <option value="privato">Privato</option>
                <option value="professionista">Professionista</option>
                <option value="azienda">Azienda</option>
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select value={cityInput} onChange={(e) => setCityInput(e.target.value)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
                {ITALIAN_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
              </select>
              <input value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} placeholder="Telefono privato" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            </div>
            <textarea rows={3} value={bioInput} onChange={(e) => setBioInput(e.target.value)} placeholder="Descrizione pubblica / bio vetrina..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input value={hoursInput} onChange={(e) => setHoursInput(e.target.value)} placeholder="Orari di apertura (es. Lun–Ven 09:00–18:00)" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input type="checkbox" checked={twoFA} onChange={(e) => setTwoFA(e.target.checked)} className="accent-[#FF7A00]" />
              Attiva preferenza autenticazione a due fattori (2FA)
            </label>
            <button type="submit" className="rounded-xl bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#0A0A0B] cursor-pointer">
              Salva impostazioni
            </button>
          </form>

          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5 space-y-2 text-xs">
              <div className="flex items-center gap-2 font-bold text-sm">
                <ShieldCheck className="h-4 w-4 text-[#FF7A00]" /> Stato verifiche e piano
              </div>
              <div className="flex justify-between pt-2">
                <span className="text-zinc-500">Email verificata</span>
                <span className="font-semibold">{user.emailVerified ? 'Sì' : 'No'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Piano vetrina</span>
                <span className="font-mono font-bold uppercase text-[#C2410C] dark:text-[#FF7A00]">{publicProfile?.plan || 'free'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-500">Sessione attiva</span>
                <span className="font-semibold">Browser corrente</span>
              </div>
              <button
                type="button"
                onClick={() => setSection('vetrine')}
                className="mt-3 w-full rounded-lg border border-zinc-200 dark:border-zinc-700 py-2 font-semibold hover:border-[#FF7A00] cursor-pointer"
              >
                Gestisci piani abbonamento
              </button>
            </div>

            <div className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-white dark:bg-[#141416] p-5 space-y-3">
              <h3 className="font-bold text-sm text-red-600">Eliminazione account</h3>
              <p className="text-xs text-zinc-500">Questa azione rimuove definitivamente il tuo profilo BAR8 e i dati associati.</p>
              {!confirmDelete ? (
                <button type="button" onClick={() => setConfirmDelete(true)} className="rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold text-red-600 cursor-pointer">
                  Richiedi eliminazione
                </button>
              ) : (
                <div className="flex gap-2">
                  <button type="button" onClick={deleteAccount} className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white cursor-pointer">
                    Conferma eliminazione
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="px-3 py-2 text-xs text-zinc-500 cursor-pointer">
                    Annulla
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {revOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await submitReview({
                targetUserId: revOrder.targetUid,
                interactionType: 'acquisto',
                interactionId: revOrder.id,
                rating: revScore,
                reliability: revScore,
                communication: revScore,
                accuracy: revScore,
                agreements: revScore,
                comment: revComment,
              });
              setRevOrder(null);
              setRevComment('');
            }}
            className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold">Valuta {revOrder.targetName}</h3>
            <select value={revScore} onChange={(e) => setRevScore(Number(e.target.value))} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stelle</option>)}
            </select>
            <textarea required rows={3} value={revComment} onChange={(e) => setRevComment(e.target.value)} placeholder="Scrivi la tua recensione verificata..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRevOrder(null)} className="px-4 py-2 text-xs text-zinc-500 cursor-pointer">Annulla</button>
              <button type="submit" className="rounded-lg bg-[#FF7A00] px-4 py-2 text-xs font-bold text-[#0A0A0B] cursor-pointer">Pubblica</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
