import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  Lightbulb,
  Save,
  Send,
  Sparkles,
} from 'lucide-react';
import { useBar8 } from '../../context/Bar8Context';
import { ITALIAN_CITIES, formatMoney } from '../../lib/geo';
import {
  checkProhibitedContent,
  detectSuspiciousPrice,
  estimateMarketPrice,
  getListingSuggestions,
  isValidSafeUrl,
} from '../../lib/safety';
import {
  CONDITION_LABELS,
  DELIVERY_LABELS,
  PAYMENT_LABELS,
  type DeliveryMode,
  type ItemCondition,
  type PaymentMethodType,
} from '../../types/bar8';
import { ListingVisual } from '../../components/ui/ListingVisual';

export const VendiView: React.FC = () => {
  const { config, createListing, publicProfile, currency, setSection, processPayment, notify } = useBar8();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(config.categories[0]?.name || 'Elettronica & Tech');
  const [subcategory, setSubcategory] = useState(config.categories[0]?.subcategories[0] || '');
  const [price, setPrice] = useState('');
  const [negotiable, setNegotiable] = useState(true);
  const [condition, setCondition] = useState<ItemCondition>('buono');
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [city, setCity] = useState(publicProfile?.city || 'Milano');
  const [deliveryMode, setDeliveryMode] = useState<DeliveryMode>('entrambi');
  const [shippingCost, setShippingCost] = useState('12');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>('entrambi');
  const [quantity, setQuantity] = useState('1');
  const [tagsRaw, setTagsRaw] = useState('');
  const [durationDays, setDurationDays] = useState(60);
  const [promote, setPromote] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedCat = useMemo(
    () => config.categories.find((c) => c.name === category) ?? config.categories[0],
    [config.categories, category]
  );

  const tags = useMemo(
    () =>
      tagsRaw
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 15),
    [tagsRaw]
  );

  const bannedHits = useMemo(
    () => checkProhibitedContent(`${title} ${description} ${tagsRaw}`, config.bannedKeywords),
    [title, description, tagsRaw, config.bannedKeywords]
  );

  const priceNum = Number(price) || 0;
  const marketEstimate = useMemo(
    () => estimateMarketPrice(category, condition, config.categories),
    [category, condition, config.categories]
  );
  const suspiciousPrice = useMemo(
    () => detectSuspiciousPrice(priceNum, category, condition, config.categories),
    [priceNum, category, condition, config.categories]
  );
  const suggestions = useMemo(
    () => getListingSuggestions(title, description, tags, mediaUrl.trim() ? 1 : 0),
    [title, description, tags, mediaUrl]
  );

  const handlePublish = async (status: 'active' | 'draft') => {
    if (bannedHits.length > 0 && status === 'active') {
      notify(`Rimuovi i termini non consentiti: ${bannedHits.join(', ')}`, 'error');
      return;
    }
    if (title.trim().length < 4 || description.trim().length < 10) {
      notify('Inserisci almeno un titolo (4+ caratteri) e una descrizione (10+ caratteri).', 'warning');
      return;
    }
    if (mediaUrl.trim() && !isValidSafeUrl(mediaUrl)) {
      notify('Inserisci un URL immagine valido (https://...).', 'warning');
      return;
    }
    setSaving(true);
    try {
      const cityObj = ITALIAN_CITIES.find((c) => c.name === city);
      const id = await createListing({
        title: title.trim(),
        description: description.trim(),
        category,
        subcategory: subcategory || selectedCat?.subcategories[0],
        price: priceNum,
        currency,
        negotiable,
        condition,
        city,
        region: cityObj?.region,
        deliveryMode,
        shippingCost: deliveryMode === 'ritiro' ? 0 : Number(shippingCost) || 0,
        paymentMethod,
        quantity: Math.max(1, Number(quantity) || 1),
        tags,
        mediaUrls: mediaUrl.trim() ? [mediaUrl.trim()] : [],
        videoUrl: videoUrl.trim() || undefined,
        visualKey: selectedCat?.visualKey || 'officina',
        durationDays,
        sponsored: promote && status === 'active',
        featured: promote && status === 'active',
        status,
        views: 1,
      });
      if (id && promote && status === 'active') {
        await processPayment({
          type: 'sponsorizzazione',
          description: `Sponsorizzazione annuncio: ${title.trim().slice(0, 80)}`,
          amount: config.sponsorListingPrice,
          method: 'Carta BAR8',
          sponsorListingId: id,
        });
      }
      if (id) {
        setSection(status === 'draft' ? 'dashboard' : 'compra');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-mono font-semibold text-[#C2410C] dark:text-[#FF7A00]">
            VENDI · PUBBLICAZIONE GUIDATA
          </div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white mt-1">
            Pubblica un nuovo annuncio
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setPreviewMode((p) => !p)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#141416] px-4 py-2 text-xs font-semibold cursor-pointer"
        >
          <Eye className="h-4 w-4" />
          {previewMode ? 'Torna alla modifica' : 'Anteprima scheda'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8">
          {previewMode ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] overflow-hidden max-w-md">
              <ListingVisual
                visualKey={selectedCat?.visualKey}
                mediaUrl={mediaUrl.trim() || undefined}
                title={title || 'Anteprima titolo annuncio'}
                badgeText={promote ? 'IN EVIDENZA' : undefined}
              />
              <div className="p-5">
                <div className="text-xs text-zinc-500">
                  {category} · {CONDITION_LABELS[condition]}
                </div>
                <h3 className="mt-1 text-lg font-bold text-zinc-900 dark:text-white">
                  {title || 'Titolo del tuo annuncio'}
                </h3>
                <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-[#C2410C] dark:text-[#FF7A00]">
                  {formatMoney(priceNum, currency)} {negotiable && <span className="text-xs font-sans font-medium text-zinc-500">trattabile</span>}
                </div>
                <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
                  {description || 'La descrizione del prodotto o servizio apparirà qui.'}
                </p>
                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500">
                  {city} · {DELIVERY_LABELS[deliveryMode]} · {PAYMENT_LABELS[paymentMethod]}
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Titolo annuncio *
                </label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={120}
                  placeholder="Es. Compressore silenziato 100L 2.5HP come nuovo"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Categoria *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      const next = config.categories.find((c) => c.name === e.target.value);
                      setSubcategory(next?.subcategories[0] || '');
                    }}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  >
                    {config.categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Sottocategoria
                  </label>
                  <select
                    value={subcategory}
                    onChange={(e) => setSubcategory(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  >
                    {(selectedCat?.subcategories ?? []).map((sub) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Prezzo ({currency}) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Condizione *
                  </label>
                  <select
                    value={condition}
                    onChange={(e) => setCondition(e.target.value as ItemCondition)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  >
                    {Object.entries(CONDITION_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Quantità
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm font-mono"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-medium text-zinc-700 dark:text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={negotiable}
                  onChange={(e) => setNegotiable(e.target.checked)}
                  className="accent-[#FF7A00]"
                />
                Prezzo trattabile
              </label>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Descrizione completa *
                </label>
                <textarea
                  rows={5}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={3000}
                  placeholder="Descrivi stato d'uso, misure, accessori inclusi, eventuale garanzia e motivo vendita..."
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    URL Foto principale (opzionale)
                  </label>
                  <input
                    type="url"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    URL Video dimostrativo (opzionale)
                  </label>
                  <input
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Località
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  >
                    {ITALIAN_CITIES.map((c) => (
                      <option key={c.name} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Modalità consegna
                  </label>
                  <select
                    value={deliveryMode}
                    onChange={(e) => setDeliveryMode(e.target.value as DeliveryMode)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  >
                    {Object.entries(DELIVERY_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Costo spedizione ({currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    disabled={deliveryMode === 'ritiro'}
                    value={shippingCost}
                    onChange={(e) => setShippingCost(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm font-mono disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Metodo pagamento
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethodType)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  >
                    {Object.entries(PAYMENT_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                    Durata annuncio
                  </label>
                  <select
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3 py-2.5 text-sm"
                  >
                    <option value={30}>30 giorni</option>
                    <option value={60}>60 giorni</option>
                    <option value={90}>90 giorni</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1.5">
                  Tag e parole chiave (separati da virgola)
                </label>
                <input
                  value={tagsRaw}
                  onChange={(e) => setTagsRaw(e.target.value)}
                  placeholder="es. officina, professionale, acciaio, garanzia"
                  className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2.5 text-sm"
                />
              </div>

              {/* Free vs Sponsored toggle */}
              <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 p-4 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-[#FF7A00] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-zinc-900 dark:text-white">
                      Metti in evidenza (+{formatMoney(config.sponsorListingPrice, currency)})
                    </div>
                    <div className="text-xs text-zinc-500">
                      L’annuncio appare in cima ai risultati e nella sezione Sponsorizzati in Homepage.
                    </div>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={promote}
                  onChange={(e) => setPromote(e.target.checked)}
                  className="h-5 w-5 accent-[#FF7A00] cursor-pointer"
                />
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handlePublish('draft')}
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                >
                  <Save className="h-4 w-4" />
                  Salva bozza
                </button>
                <button
                  type="button"
                  disabled={saving || bannedHits.length > 0}
                  onClick={() => handlePublish('active')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#FF7A00] px-6 py-3 text-sm font-bold text-[#0A0A0B] hover:bg-[#E56A00] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  {promote
                    ? `Pubblica e promuovi (${formatMoney(config.sponsorListingPrice, currency)})`
                    : 'Pubblica gratis'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right column: smart checks & market price estimator */}
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5">
            <div className="text-xs font-mono text-zinc-500">Stima indicativa di mercato</div>
            <div className="mt-2 font-mono text-2xl font-bold tabular-nums text-zinc-900 dark:text-white">
              {formatMoney(marketEstimate.mid, currency)}
            </div>
            <div className="mt-1 text-xs text-zinc-500 font-mono tabular-nums">
              Forchetta: {formatMoney(marketEstimate.min, currency)} – {formatMoney(marketEstimate.max, currency)}
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
              <div className="h-full bg-[#FF7A00]" style={{ width: '62%' }} />
            </div>
            <div className="mt-2 text-[11px] text-zinc-500">
              Calcolato su categoria "{category}" e condizione "{CONDITION_LABELS[condition]}".
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              {bannedHits.length > 0 ? (
                <AlertTriangle className="h-4 w-4 text-red-500" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-[#FF7A00]" />
              )}
              Controllo contenuti automatico
            </div>
            {bannedHits.length > 0 ? (
              <p className="text-xs text-red-600 dark:text-red-400">
                Termini non consentiti rilevati: <strong>{bannedHits.join(', ')}</strong>. Rimuovili per poter pubblicare.
              </p>
            ) : (
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Nessun contenuto vietato rilevato. L’annuncio rispetta le linee guida BAR8.
              </p>
            )}
            {suspiciousPrice && (
              <div className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                Il prezzo inserito è molto inferiore alla media di mercato. Verifica di non aver omesso cifre.
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-900 dark:text-white">
              <Lightbulb className="h-4 w-4 text-[#FF7A00]" />
              Suggerimenti qualità
            </div>
            {suggestions.length === 0 ? (
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                Ottimo lavoro! Titolo, descrizione e tag sono ben strutturati per massimizzare i contatti.
              </p>
            ) : (
              <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
                {suggestions.map((tip, i) => (
                  <li key={i} className="leading-relaxed">• {tip}</li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
