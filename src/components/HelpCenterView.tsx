import React, { useState } from 'react';
import { HelpCircle, Search, ShieldCheck } from 'lucide-react';
import { useBar8 } from '../context/Bar8Context';

const FAQS = [
  {
    q: 'Come funziona il pagamento protetto su BAR8?',
    a: 'Quando acquisti un annuncio abilitato al pagamento protetto, l’importo rimane trattenuto finché non confermi di aver ricevuto correttamente il prodotto nella tua Dashboard.',
  },
  {
    q: 'Come proporre uno scambio o baratto sicuro?',
    a: 'Apri la sezione Scambia, clicca su Proponi scambio e indica bene o servizio offerto e l’eventuale conguaglio. Concorda i dettagli nella chat interna prima di procedere.',
  },
  {
    q: 'Chi può lasciare una recensione?',
    a: 'Solo utenti che hanno completato un acquisto, una vendita, uno scambio o una collaborazione verificabile sulla piattaforma. Le autorecensioni sono bloccate automaticamente.',
  },
  {
    q: 'La mia email e il numero di telefono sono visibili?',
    a: 'No. I tuoi dati di contatto privati sono isolati dal profilo pubblico e accessibili esclusivamente a te e al sistema di moderazione in caso di necessità.',
  },
  {
    q: 'Come ottenere il badge di Venditore o Attività Verificata?',
    a: 'Compila il profilo nella tua Area Aziendale o Profilo con i dati completi. Il team amministrativo verifica i requisiti e attiva il badge direttamente sulla vetrina.',
  },
];

export const HelpCenterView: React.FC = () => {
  const { submitReport } = useBar8();
  const [search, setSearch] = useState('');
  const [reason, setReason] = useState('Supporto account e sicurezza');
  const [details, setDetails] = useState('');

  const filtered = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(search.toLowerCase()) ||
      f.a.toLowerCase().includes(search.toLowerCase())
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) return;
    await submitReport('user', 'support_ticket', reason, details);
    setDetails('');
  };

  return (
    <div className="mx-auto max-w-[1100px] px-4 sm:px-6 py-8 space-y-8">
      <div>
        <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
          CENTRO ASSISTENZA & SICUREZZA
        </div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
          Come possiamo aiutarti?
        </h1>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] px-4 py-3">
        <Search className="h-4 w-4 text-zinc-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cerca nelle domande frequenti..."
          className="w-full bg-transparent text-sm focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { title: 'Acquista in sicurezza', desc: 'Controlla sempre il rating del venditore, usa la chat interna e diffida di richieste di ricarica o bonifico anticipato esterno.' },
          { title: 'Vendi senza rischi', desc: 'Usa descrizioni trasparenti, documenta la spedizione e conferma lo stato solo dopo aver verificato l’ordine nella Dashboard.' },
          { title: 'Baratta alla pari', desc: 'Concorda valore indicativo, eventuale conguaglio e consegna in luoghi pubblici o tramite spedizione tracciabile.' },
        ].map((card) => (
          <div key={card.title} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
            <ShieldCheck className="h-5 w-5 text-[#FF7A00] mb-2" />
            <h2 className="font-bold text-sm">{card.title}</h2>
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{card.desc}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-xl font-bold flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#FF7A00]" /> Domande frequenti
        </h2>
        {filtered.map((f) => (
          <div key={f.q} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
            <h3 className="font-bold text-sm text-zinc-900 dark:text-white">{f.q}</h3>
            <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4">
        <h2 className="font-bold text-lg">Apri una richiesta di supporto o segnalazione</h2>
        <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
          <option>Supporto account e sicurezza</option>
          <option>Segnalazione truffa o abuso</option>
          <option>Problema con ordine o spedizione</option>
          <option>Verifica vetrina aziendale</option>
        </select>
        <textarea required rows={3} value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Descrivi brevemente il problema..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
        <button type="submit" className="rounded-xl bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#0A0A0B] cursor-pointer">
          Invia richiesta
        </button>
      </form>
    </div>
  );
};
