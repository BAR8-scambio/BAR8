import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BadgeCheck, Shield } from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { formatMoney, formatRelativeDate } from '../../lib/geo';
import type { PlanTier, ReportStatus } from '../../types/bar8';

export const AdminView: React.FC = () => {
  const {
    isAdmin,
    config,
    usersPublic,
    listings,
    trades,
    jobs,
    reports,
    adminLogs,
    currency,
    adminSaveConfig,
    adminUpdateReport,
    adminVerifyUser,
    adminModerateListing,
    adminSeedSampleData,
  } = useBar8();

  const [tab, setTab] = useState<'stats' | 'utenti' | 'annunci' | 'segnalazioni' | 'config' | 'log'>('stats');
  const [commissionInput, setCommissionInput] = useState(String(config.commissionPercent));
  const [sponsorListingInput, setSponsorListingInput] = useState(String(config.sponsorListingPrice));
  const [sponsorJobInput, setSponsorJobInput] = useState(String(config.sponsorJobPrice));
  const [bannedInput, setBannedInput] = useState(config.bannedKeywords.join(', '));
  const [heroTitleInput, setHeroTitleInput] = useState(config.heroBannerTitle);

  const categoryChart = useMemo(
    () =>
      config.categories.map((c) => ({
        nome: c.name.split(' ')[0],
        annunci: listings.filter((l) => l.category === c.name).length,
      })),
    [config.categories, listings]
  );

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10">
          <Shield className="h-10 w-10 mx-auto text-zinc-400 mb-3" />
          <h1 className="font-display text-xl font-bold">Accesso riservato agli amministratori</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Accedi con l’account amministratore verificato per aprire la console di gestione BAR8.
          </p>
        </div>
      </div>
    );
  }

  const totalVolume = listings.reduce((s, l) => s + l.price, 0);
  const openReports = reports.filter((r) => r.status === 'aperta').length;

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminSaveConfig({
      ...config,
      commissionPercent: Number(commissionInput) || 4.5,
      sponsorListingPrice: Number(sponsorListingInput) || 9,
      sponsorJobPrice: Number(sponsorJobInput) || 29,
      heroBannerTitle: heroTitleInput.trim() || config.heroBannerTitle,
      bannedKeywords: bannedInput
        .split(',')
        .map((k) => k.trim())
        .filter(Boolean),
    });
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            AMMINISTRAZIONE · BAR8
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Pannello di controllo piattaforma
          </h1>
        </div>
        <button
          type="button"
          onClick={adminSeedSampleData}
          className="rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold hover:border-[#FF7A00] cursor-pointer"
        >
          Sincronizza config su Firestore
        </button>
      </div>

      <div className="flex gap-1 overflow-x-auto no-scrollbar rounded-lg bg-zinc-200/70 dark:bg-zinc-900 p-1 w-fit max-w-full">
        {([
          { id: 'stats', label: 'Statistiche' },
          { id: 'utenti', label: `Utenti (${usersPublic.length})` },
          { id: 'annunci', label: `Annunci (${listings.length})` },
          { id: 'segnalazioni', label: `Segnalazioni (${openReports})` },
          { id: 'config', label: 'Piani & Regole' },
          { id: 'log', label: `Log (${adminLogs.length})` },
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

      {tab === 'stats' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Utenti registrati', val: usersPublic.length },
              { label: 'Annunci attivi', val: listings.length },
              { label: 'Scambi & Lavoro', val: `${trades.length} / ${jobs.length}` },
              { label: 'Volume catalogo', val: formatMoney(totalVolume, currency) },
            ].map((k) => (
              <div key={k.label} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
                <div className="text-xs text-zinc-500">{k.label}</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums">{k.val}</div>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6">
            <h2 className="font-bold text-base mb-4">Annunci per categoria</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChart}>
                  <XAxis dataKey="nome" stroke="#71717A" fontSize={12} axisLine={false} tickLine={false} />
                  <YAxis stroke="#71717A" fontSize={12} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0A0A0B', borderColor: '#27272A', borderRadius: '8px', color: '#fff' }} />
                  <Bar dataKey="annunci" fill="#FF7A00" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab === 'utenti' && (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900">
              <tr>
                <th className="px-4 py-3">Nome / Azienda</th>
                <th className="px-4 py-3">Tipo</th>
                <th className="px-4 py-3">Città</th>
                <th className="px-4 py-3">Piano</th>
                <th className="px-4 py-3">Verifica</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {usersPublic.map((u) => (
                <tr key={u.uid}>
                  <td className="px-4 py-3 font-semibold flex items-center gap-1">
                    {u.displayName} {u.verified && <BadgeCheck className="h-3.5 w-3.5 text-[#FF7A00]" />}
                  </td>
                  <td className="px-4 py-3">{u.accountType}</td>
                  <td className="px-4 py-3">{u.city}</td>
                  <td className="px-4 py-3">
                    {!u.isDemo ? (
                      <select
                        value={u.plan}
                        onChange={(e) => adminVerifyUser(u.uid, u.verified, e.target.value as PlanTier)}
                        className="rounded border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1 text-xs"
                      >
                        <option value="free">free</option>
                        <option value="base">base</option>
                        <option value="pro">pro</option>
                        <option value="business">business</option>
                      </select>
                    ) : (
                      <span className="font-mono uppercase">{u.plan}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {!u.isDemo ? (
                      <button
                        type="button"
                        onClick={() => adminVerifyUser(u.uid, !u.verified)}
                        className="rounded border border-zinc-300 dark:border-zinc-700 px-2.5 py-1 text-xs hover:border-[#FF7A00] cursor-pointer"
                      >
                        {u.verified ? 'Revoca' : 'Verifica'}
                      </button>
                    ) : (
                      <span className="text-zinc-400">Demo</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'annunci' && (
        <div className="space-y-3">
          {listings.map((l) => (
            <div key={l.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs text-zinc-500">{l.ownerName} · {l.category} · {l.status}</div>
                <div className="font-bold text-sm">{l.title}</div>
              </div>
              {!l.isDemo && (
                <button
                  type="button"
                  onClick={() => adminModerateListing(l.id, l.status === 'active' ? 'paused' : 'active')}
                  className="rounded-lg border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-semibold cursor-pointer"
                >
                  {l.status === 'active' ? 'Sospendi' : 'Riattiva'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {tab === 'segnalazioni' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10 text-center text-sm text-zinc-500">
              Nessuna segnalazione aperta al momento.
            </div>
          ) : (
            reports.map((r) => (
              <div key={r.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs text-zinc-500">{r.targetType} · {r.status} · {formatRelativeDate(r.createdAt)}</div>
                  <div className="font-bold text-sm">{r.reason}</div>
                  {r.details && <div className="text-xs text-zinc-500 mt-1">{r.details}</div>}
                </div>
                <select
                  value={r.status}
                  onChange={(e) => adminUpdateReport(r.id, e.target.value as ReportStatus)}
                  className="rounded-lg border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-1.5 text-xs"
                >
                  <option value="aperta">Aperta</option>
                  <option value="in_revisione">In revisione</option>
                  <option value="risolta">Risolta</option>
                  <option value="respinta">Respinta</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'config' && (
        <form onSubmit={handleSaveConfig} className="max-w-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4">
          <h2 className="font-bold text-lg">Commissioni, prezzi promozione e moderation filter</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Commissione (%)</label>
              <input type="number" step="0.1" value={commissionInput} onChange={(e) => setCommissionInput(e.target.value)} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Promo annuncio (€)</label>
              <input type="number" value={sponsorListingInput} onChange={(e) => setSponsorListingInput(e.target.value)} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs text-zinc-500 mb-1">Lavoro sponsor (€)</label>
              <input type="number" value={sponsorJobInput} onChange={(e) => setSponsorJobInput(e.target.value)} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
            </div>
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Titolo banner Homepage</label>
            <input value={heroTitleInput} onChange={(e) => setHeroTitleInput(e.target.value)} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs text-zinc-500 mb-1">Parole vietate (separate da virgola)</label>
            <textarea rows={3} value={bannedInput} onChange={(e) => setBannedInput(e.target.value)} className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="rounded-xl bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#0A0A0B] cursor-pointer">
            Salva configurazione globale
          </button>
        </form>
      )}

      {tab === 'log' && (
        <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5 space-y-2 text-xs">
          {adminLogs.length === 0 ? (
            <p className="text-zinc-500">Nessuna attività amministrativa registrata.</p>
          ) : (
            adminLogs.map((l) => (
              <div key={l.id} className="flex justify-between border-b border-zinc-100 dark:border-zinc-800 pb-2 last:border-0">
                <span><strong>{l.action}</strong> · {l.target}</span>
                <span className="text-zinc-400 font-mono">{formatRelativeDate(l.createdAt)}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
