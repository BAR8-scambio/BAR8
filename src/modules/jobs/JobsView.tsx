import React, { useMemo, useState } from 'react';
import { Bell, Briefcase, Building2, CheckCircle2, Search, Send } from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { ITALIAN_CITIES, formatMoney, formatRelativeDate } from '../../lib/geo';
import {
  APPLICATION_STATUS_LABELS,
  CONTRACT_LABELS,
  WORK_MODE_LABELS,
  type ApplicationStatus,
  type ContractType,
  type ExperienceLevel,
  type JobOffer,
  type WorkMode,
} from '../../types/bar8';

export const CercaLavoroView: React.FC = () => {
  const {
    jobs,
    jobApplications,
    user,
    publicProfile,
    currency,
    setSection,
    applyToJob,
    saveJobProfile,
    recordSearch,
  } = useBar8();

  const [tab, setTab] = useState<'offerte' | 'candidature' | 'profilo_pro'>('offerte');
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [workMode, setWorkMode] = useState('tutte');
  const [contract, setContract] = useState('tutti');
  const [applyingJob, setApplyingJob] = useState<JobOffer | null>(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');

  // Professional profile form
  const [headline, setHeadline] = useState(publicProfile?.jobProfile?.headline || '');
  const [bio, setBio] = useState(publicProfile?.jobProfile?.bio || '');
  const [skillsRaw, setSkillsRaw] = useState((publicProfile?.jobProfile?.skills || []).join(', '));
  const [experience, setExperience] = useState(publicProfile?.jobProfile?.experience || '');
  const [education, setEducation] = useState(publicProfile?.jobProfile?.education || '');
  const [certifications, setCertifications] = useState(publicProfile?.jobProfile?.certifications || '');
  const [languages, setLanguages] = useState(publicProfile?.jobProfile?.languages || 'Italiano');
  const [availability, setAvailability] = useState(publicProfile?.jobProfile?.availability || 'Immediata');
  const [workPreference, setWorkPreference] = useState<WorkMode>(publicProfile?.jobProfile?.workPreference || 'ibrido');
  const [portfolioUrl, setPortfolioUrl] = useState(publicProfile?.jobProfile?.portfolioUrl || '');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((j) => {
      if (q) {
        const hay = `${j.title} ${j.companyName} ${j.sector} ${(j.skills || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (city && j.city !== city) return false;
      if (workMode !== 'tutte' && j.workMode !== workMode) return false;
      if (contract !== 'tutti' && j.contractType !== contract) return false;
      return true;
    });
  }, [jobs, query, city, workMode, contract]);

  const myApps = jobApplications.filter((a) => a.applicantId === user?.uid);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyingJob) return;
    await applyToJob(applyingJob, coverLetter, resumeUrl);
    setApplyingJob(null);
    setCoverLetter('');
    setResumeUrl('');
    setTab('candidature');
  };

  const handleSavePro = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveJobProfile({
      headline,
      bio,
      skills: skillsRaw.split(',').map((s) => s.trim()).filter(Boolean),
      experience,
      education,
      certifications,
      languages,
      availability,
      workPreference,
      portfolioUrl,
    });
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            LAVORO · {filtered.length} POSIZIONI APERTE
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Cerca lavoro e opportunità
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setSection('offro_lavoro')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#0A0A0B] dark:bg-zinc-800 px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#FF7A00] hover:text-[#0A0A0B] transition-colors cursor-pointer"
        >
          <Building2 className="h-4 w-4" />
          Passa a Offro lavoro
        </button>
      </div>

      <div className="inline-flex rounded-lg bg-zinc-200/70 dark:bg-zinc-900 p-1">
        {([
          { id: 'offerte', label: `Offerte (${filtered.length})` },
          { id: 'candidature', label: `Le mie candidature (${myApps.length})` },
          { id: 'profilo_pro', label: 'Profilo professionale' },
        ] as const).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-md px-3.5 py-2 text-xs font-semibold cursor-pointer whitespace-nowrap ${
              tab === t.id ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-sm' : 'text-zinc-600 dark:text-zinc-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'offerte' && (
        <>
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="lg:col-span-2 flex items-center gap-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2">
              <Search className="h-4 w-4 text-zinc-400" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ruolo, competenza o azienda..." className="w-full bg-transparent text-sm focus:outline-none" />
            </div>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              <option value="">Tutte località</option>
              {ITALIAN_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
            <select value={workMode} onChange={(e) => setWorkMode(e.target.value)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              <option value="tutte">Qualsiasi modalità</option>
              {Object.entries(WORK_MODE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select value={contract} onChange={(e) => setContract(e.target.value)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              <option value="tutti">Tutti contratti</option>
              {Object.entries(CONTRACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <button
              type="button"
              onClick={() => recordSearch(`Lavoro: ${query || city || 'Tutte'}`, true)}
              className="sm:col-span-2 lg:col-span-5 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#C2410C] dark:text-[#FF7A00] hover:underline cursor-pointer"
            >
              <Bell className="h-3.5 w-3.5" /> Attiva avviso per nuove offerte con questi filtri
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filtered.map((job) => (
              <article key={job.id} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span>{job.companyName} · {job.city} · {WORK_MODE_LABELS[job.workMode]}</span>
                    {job.sponsored && <span className="font-mono text-[#C2410C] dark:text-[#FF7A00] font-semibold">SPONSORIZZATA</span>}
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-zinc-900 dark:text-white">{job.title}</h3>
                  <div className="mt-1 text-xs text-zinc-500">
                    {CONTRACT_LABELS[job.contractType]} · {job.sector} · {formatRelativeDate(job.createdAt)}
                  </div>
                  <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3">{job.description}</p>
                  {job.skills && job.skills.length > 0 && (
                    <div className="mt-3 text-xs text-zinc-500">
                      Competenze: {job.skills.join(' · ')}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                  <div className="font-mono text-sm font-bold tabular-nums text-[#C2410C] dark:text-[#FF7A00]">
                    {job.salaryMin && job.salaryMax
                      ? `${formatMoney(job.salaryMin, currency)} – ${formatMoney(job.salaryMax, currency)}`
                      : 'Retribuzione commisurata'}
                  </div>
                  <button
                    type="button"
                    onClick={() => setApplyingJob(job)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF7A00] px-4 py-2 text-xs font-bold text-[#0A0A0B] hover:bg-[#E56A00] cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" /> Candidati
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {tab === 'candidature' && (
        <div className="space-y-3">
          {myApps.length === 0 ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-10 text-center text-sm text-zinc-500">
              Non hai ancora inviato candidature.
            </div>
          ) : (
            myApps.map((app) => (
              <div key={app.id} className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-4 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm">{app.jobTitle}</div>
                  <div className="text-xs text-zinc-500">{app.companyName} · {formatRelativeDate(app.createdAt)}</div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#C2410C] dark:text-[#FF7A00]">
                  {APPLICATION_STATUS_LABELS[app.status]}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'profilo_pro' && (
        <form onSubmit={handleSavePro} className="max-w-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Il tuo profilo professionale</h2>
          <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="Titolo professionale (es. Tecnico CAD / Full-Stack Developer)" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Biografia e obiettivi professionali..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <input value={skillsRaw} onChange={(e) => setSkillsRaw(e.target.value)} placeholder="Competenze (separate da virgola)" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <textarea rows={2} value={experience} onChange={(e) => setExperience(e.target.value)} placeholder="Esperienze lavorative principali..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input value={education} onChange={(e) => setEducation(e.target.value)} placeholder="Formazione" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input value={certifications} onChange={(e) => setCertifications(e.target.value)} placeholder="Certificazioni" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="Lingue parlate" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input value={availability} onChange={(e) => setAvailability(e.target.value)} placeholder="Disponibilità" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select value={workPreference} onChange={(e) => setWorkPreference(e.target.value as WorkMode)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              {Object.entries(WORK_MODE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <input type="url" value={portfolioUrl} onChange={(e) => setPortfolioUrl(e.target.value)} placeholder="Link portfolio o LinkedIn" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A00] px-5 py-2.5 text-sm font-bold text-[#0A0A0B] cursor-pointer">
            <CheckCircle2 className="h-4 w-4" /> Salva profilo professionale
          </button>
        </form>
      )}

      {/* Apply modal */}
      {applyingJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <form onSubmit={handleApply} className="w-full max-w-md rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4">
            <h3 className="text-lg font-bold">Candidati per {applyingJob.title}</h3>
            <p className="text-xs text-zinc-500">{applyingJob.companyName} · {applyingJob.city}</p>
            <textarea required rows={4} value={coverLetter} onChange={(e) => setCoverLetter(e.target.value)} placeholder="Scrivi una breve lettera di presentazione..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input type="url" value={resumeUrl} onChange={(e) => setResumeUrl(e.target.value)} placeholder="Link al tuo Curriculum PDF (opzionale)" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setApplyingJob(null)} className="px-4 py-2 text-xs font-semibold text-zinc-500 cursor-pointer">Annulla</button>
              <button type="submit" className="rounded-lg bg-[#FF7A00] px-5 py-2 text-xs font-bold text-[#0A0A0B] cursor-pointer">Invia candidatura</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const OffroLavoroView: React.FC = () => {
  const {
    user,
    publicProfile,
    config,
    jobs,
    jobApplications,
    currency,
    createJob,
    updateJobStatus,
    updateApplicationStatus,
    processPayment,
    setSection,
  } = useBar8();

  const [companyName, setCompanyName] = useState(publicProfile?.displayName || '');
  const [title, setTitle] = useState('');
  const [sector, setSector] = useState('Industria & Artigianato');
  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [requirements, setRequirements] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('');
  const [contractType, setContractType] = useState<ContractType>('tempo_pieno');
  const [workMode, setWorkMode] = useState<WorkMode>('presenza');
  const [experienceLevel, setExperienceLevel] = useState<ExperienceLevel>('mid');
  const [salaryMin, setSalaryMin] = useState('26000');
  const [salaryMax, setSalaryMax] = useState('35000');
  const [city, setCity] = useState(publicProfile?.city || 'Milano');
  const [benefits, setBenefits] = useState('');
  const [positions, setPositions] = useState('1');
  const [sponsored, setSponsored] = useState(false);

  const myJobs = jobs.filter((j) => j.ownerId === user?.uid);
  const receivedApps = jobApplications.filter((a) => a.employerId === user?.uid);

  const handlePublishJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = await createJob({
      companyName: companyName || publicProfile?.displayName || 'Azienda BAR8',
      title,
      sector,
      description,
      responsibilities,
      requirements,
      skills: skillsRaw.split(',').map((s) => s.trim()).filter(Boolean),
      contractType,
      workMode,
      experienceLevel,
      salaryMin: Number(salaryMin) || undefined,
      salaryMax: Number(salaryMax) || undefined,
      city,
      benefits,
      positions: Math.max(1, Number(positions) || 1),
      sponsored,
      status: 'active',
    });
    if (id && sponsored) {
      await processPayment({
        type: 'lavoro_premium',
        description: `Offerta lavoro sponsorizzata: ${title}`,
        amount: config.sponsorJobPrice,
        method: 'Carta BAR8',
        sponsorJobId: id,
      });
    }
    if (id) {
      setTitle('');
      setDescription('');
      setResponsibilities('');
      setRequirements('');
      setSkillsRaw('');
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            OFFRO LAVORO · RECRUITING
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Pubblica un’offerta e gestisci i candidati
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setSection('cerca_lavoro')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          <Briefcase className="h-4 w-4" /> Vai a Cerca lavoro
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <form onSubmit={handlePublishJob} className="lg:col-span-7 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">Nuova posizione</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titolo posizione" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input required value={companyName} onChange={(e) => setCompanyName(e.target.value)} placeholder="Nome azienda / datore" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={sector} onChange={(e) => setSector(e.target.value)} placeholder="Settore" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <select value={contractType} onChange={(e) => setContractType(e.target.value as ContractType)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              {Object.entries(CONTRACT_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select value={workMode} onChange={(e) => setWorkMode(e.target.value as WorkMode)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              {Object.entries(WORK_MODE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <select value={city} onChange={(e) => setCity(e.target.value)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              {ITALIAN_CITIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
            </select>
            <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value as ExperienceLevel)} className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
              <option value="entry">Entry</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
            </select>
            <input type="number" value={salaryMin} onChange={(e) => setSalaryMin(e.target.value)} placeholder="RAL min" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
            <input type="number" value={salaryMax} onChange={(e) => setSalaryMax(e.target.value)} placeholder="RAL max" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
          </div>
          <textarea required rows={3} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Descrizione ruolo..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <textarea rows={2} value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} placeholder="Responsabilità principali..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <textarea rows={2} value={requirements} onChange={(e) => setRequirements(e.target.value)} placeholder="Requisiti..." className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input value={skillsRaw} onChange={(e) => setSkillsRaw(e.target.value)} placeholder="Competenze (virgola)" className="sm:col-span-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
            <input type="number" min={1} value={positions} onChange={(e) => setPositions(e.target.value)} placeholder="N° posizioni" className="rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm font-mono" />
          </div>
          <input value={benefits} onChange={(e) => setBenefits(e.target.value)} placeholder="Benefit offerti (es. buoni pasto, premi, smart working)" className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-xs font-medium cursor-pointer">
            <input type="checkbox" checked={sponsored} onChange={(e) => setSponsored(e.target.checked)} className="accent-[#FF7A00]" />
            Sponsorizza offerta in evidenza (+{formatMoney(config.sponsorJobPrice, currency)})
          </label>
          <button type="submit" className="w-full rounded-xl bg-[#FF7A00] py-3 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] cursor-pointer">
            Pubblica offerta di lavoro
          </button>
        </form>

        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
            <h3 className="font-bold text-base mb-3">Le tue offerte attive ({myJobs.length})</h3>
            {myJobs.length === 0 ? (
              <p className="text-xs text-zinc-500">Nessuna offerta ancora pubblicata con il tuo account.</p>
            ) : (
              <div className="space-y-3">
                {myJobs.map((j) => (
                  <div key={j.id} className="border-b border-zinc-100 dark:border-zinc-800 pb-3 last:border-0 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-semibold text-sm">{j.title}</div>
                      <div className="text-xs text-zinc-500">{j.views || 0} visite · {j.applicationsCount || 0} cand.</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateJobStatus(j.id, j.status === 'active' ? 'closed' : 'active')}
                      className="rounded-lg border border-zinc-200 dark:border-zinc-700 px-2.5 py-1 text-xs cursor-pointer"
                    >
                      {j.status === 'active' ? 'Chiudi' : 'Riapri'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
            <h3 className="font-bold text-base mb-3">Candidature ricevute ({receivedApps.length})</h3>
            {receivedApps.length === 0 ? (
              <p className="text-xs text-zinc-500">Le candidature inviate alle tue offerte appariranno qui.</p>
            ) : (
              <div className="space-y-3">
                {receivedApps.map((app) => (
                  <div key={app.id} className="rounded-lg bg-zinc-50 dark:bg-zinc-900 p-3 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">{app.applicantName}</span>
                      <span className="text-zinc-500">{app.jobTitle}</span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">{app.coverLetter}</p>
                    <select
                      value={app.status}
                      onChange={(e) => updateApplicationStatus(app.id, e.target.value as ApplicationStatus)}
                      className="w-full rounded-md border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-2 py-1 text-xs"
                    >
                      {Object.entries(APPLICATION_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
