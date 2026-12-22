import React, { useState } from 'react';
import {
  Archive,
  Ban,
  Flag,
  MessageSquare,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { formatRelativeDate } from '../../lib/geo';
import { detectSuspiciousMessage } from '../../lib/safety';

const QUICK_REPLIES = [
  'Ciao, sì è ancora disponibile.',
  'Possiamo concordare il ritiro a mano in zona.',
  'Preferisco procedere con il pagamento protetto BAR8.',
  'Grazie, ti aggiorno a breve.',
];

export const MessaggiView: React.FC = () => {
  const {
    user,
    setAuthModalOpen,
    conversations,
    activeConvId,
    setActiveConvId,
    activeMessages,
    sendMessage,
    toggleArchiveConversation,
    blockUser,
    submitReport,
  } = useBar8();

  const [text, setText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10">
          <MessageSquare className="h-10 w-10 mx-auto text-[#FF7A00] mb-4" />
          <h1 className="font-display text-2xl font-bold">Messaggistica interna sicura</h1>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            Accedi per gestire conversazioni protette con venditori, acquirenti e aziende senza esporre email o numero di telefono.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="mt-6 rounded-xl bg-[#FF7A00] px-6 py-3 text-sm font-bold text-[#0A0A0B] cursor-pointer"
          >
            Accedi a BAR8
          </button>
        </div>
      </div>
    );
  }

  const visibleConvs = conversations.filter((c) => {
    const isArch = c.archivedBy?.includes(user.uid);
    return showArchived ? isArch : !isArch;
  });

  const activeConv = conversations.find((c) => c.id === activeConvId) ?? visibleConvs[0];
  const otherUid = activeConv?.participantIds.find((id) => id !== user.uid) || '';
  const otherName = (activeConv?.participantNames && otherUid && activeConv.participantNames[otherUid]) || 'Utente BAR8';
  const liveWarning = detectSuspiciousMessage(text);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !text.trim()) return;
    await sendMessage(activeConv.id, text, imageUrl);
    setText('');
    setImageUrl('');
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8">
      <div className="flex items-end justify-between mb-6">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            MESSAGGI · CHAT PROTETTA
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Conversazioni
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowArchived((s) => !s)}
          className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-semibold cursor-pointer"
        >
          {showArchived ? 'Mostra attive' : 'Mostra archiviate'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] overflow-hidden min-h-[540px]">
        {/* Sidebar threads */}
        <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800">
          {visibleConvs.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              Nessuna conversazione {showArchived ? 'archiviata' : 'attiva'}. Contatta un venditore da un annuncio per iniziare.
            </div>
          ) : (
            visibleConvs.map((c) => {
              const peer = c.participantIds.find((p) => p !== user.uid) || '';
              const peerName = c.participantNames?.[peer] || 'Utente BAR8';
              const unread = c.unreadBy?.includes(user.uid);
              const selected = activeConv?.id === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveConvId(c.id)}
                  className={`w-full text-left p-4 transition-colors cursor-pointer ${
                    selected ? 'bg-[#FF7A00]/10' : 'hover:bg-zinc-50 dark:hover:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`truncate ${unread ? 'font-bold text-zinc-900 dark:text-white' : 'font-semibold text-zinc-700 dark:text-zinc-300'}`}>
                      {peerName}
                    </span>
                    <span className="text-[11px] text-zinc-400 shrink-0">{formatRelativeDate(c.updatedAt)}</span>
                  </div>
                  <div className="mt-0.5 text-[11px] text-[#C2410C] dark:text-[#FF7A00] truncate">
                    {c.subjectTitle}
                  </div>
                  <div className="mt-1 text-xs text-zinc-500 truncate">{c.lastMessage}</div>
                </button>
              );
            })
          )}
        </div>

        {/* Thread view */}
        <div className="lg:col-span-8 flex flex-col">
          {!activeConv ? (
            <div className="flex-1 flex items-center justify-center p-10 text-sm text-zinc-500">
              Seleziona una conversazione per leggere e rispondere ai messaggi.
            </div>
          ) : (
            <>
              <div className="border-b border-zinc-200 dark:border-zinc-800 px-5 py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-bold text-sm truncate">{otherName}</div>
                  <div className="text-xs text-zinc-500 truncate">{activeConv.subjectType} · {activeConv.subjectTitle}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleArchiveConversation(activeConv.id)}
                    title="Archivia conversazione"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-[#FF7A00] cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => otherUid && blockUser(otherUid)}
                    title="Blocca utente"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-red-500 cursor-pointer"
                  >
                    <Ban className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => submitReport('conversation', activeConv.id, 'Messaggio sospetto', activeConv.subjectTitle)}
                    title="Segnala conversazione"
                    className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-red-500 cursor-pointer"
                  >
                    <Flag className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-5 space-y-3 max-h-[380px]">
                {activeMessages.map((m) => {
                  const mine = m.senderId === user.uid;
                  return (
                    <div key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm ${
                          mine
                            ? 'bg-[#FF7A00] text-[#0A0A0B] font-medium'
                            : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100'
                        }`}
                      >
                        <p className="whitespace-pre-wrap break-words">{m.text}</p>
                        {m.imageUrl && (
                          <img
                            src={m.imageUrl}
                            alt="Allegato chat"
                            referrerPolicy="no-referrer"
                            className="mt-2 max-h-40 rounded-lg object-cover"
                          />
                        )}
                      </div>
                      {m.flaggedSafety && (
                        <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-amber-600 dark:text-amber-400">
                          <ShieldAlert className="h-3 w-3" /> Rilevati riferimenti a pagamenti esterni
                        </span>
                      )}
                      <span className="mt-0.5 text-[10px] text-zinc-400">{formatRelativeDate(m.createdAt)}</span>
                    </div>
                  );
                })}
              </div>

              {/* Quick replies + Composer */}
              <div className="border-t border-zinc-200 dark:border-zinc-800 p-4 space-y-2.5">
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => setText(qr)}
                      className="shrink-0 rounded-md border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 text-[11px] text-zinc-600 dark:text-zinc-400 hover:border-[#FF7A00] cursor-pointer"
                    >
                      {qr}
                    </button>
                  ))}
                </div>
                {liveWarning && (
                  <div className="flex items-start gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-300">
                    <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{liveWarning}</span>
                  </div>
                )}
                <form onSubmit={handleSend} className="flex gap-2">
                  <input
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Scrivi un messaggio sicuro..."
                    className="flex-1 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2.5 text-sm"
                  />
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="URL foto (opz.)"
                    className="hidden sm:block w-40 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF7A00] px-4 py-2.5 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
