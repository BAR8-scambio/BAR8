import type { CategoryDef, ItemCondition } from '../types/bar8';

export const DEFAULT_BANNED_KEYWORDS = [
  'armi',
  'munizioni',
  'documenti falsi',
  'stupefacenti',
  'droga',
  'contrabbando',
  'contraffatto',
  'carte clonate',
  'esplosivo',
];

const SUSPICIOUS_PAYMENT_PATTERNS = [
  /western\s*union/i,
  /moneygram/i,
  /ricarica\s*postepay/i,
  /cripto\s*anticipat/i,
  /paga\s*fuori\s*piattaforma/i,
  /whatsapp\s*\+?\d{6,}/i,
  /telegram\s*@/i,
  /iban\s*it\d{2}/i,
  /gift\s*card/i,
];

export function checkProhibitedContent(
  text: string,
  bannedKeywords: string[] = DEFAULT_BANNED_KEYWORDS
): string[] {
  const lower = text.toLowerCase();
  return bannedKeywords.filter((kw) => kw.trim().length > 0 && lower.includes(kw.toLowerCase()));
}

export function detectSuspiciousMessage(text: string): string | null {
  for (const rx of SUSPICIOUS_PAYMENT_PATTERNS) {
    if (rx.test(text)) {
      return 'Attenzione sicurezza: evita pagamenti anticipati o contatti fuori dalla piattaforma BAR8 (bonifici non protetti, ricariche o link esterni).';
    }
  }
  return null;
}

export function estimateMarketPrice(
  categoryName: string,
  condition: ItemCondition,
  categories: CategoryDef[]
): { min: number; mid: number; max: number } {
  const cat = categories.find((c) => c.name === categoryName || c.id === categoryName);
  const base = cat?.avgPrice ?? 280;
  const mult: Record<ItemCondition, number> = {
    nuovo: 1.15,
    come_nuovo: 0.92,
    buono: 0.72,
    usato: 0.55,
    da_riparare: 0.28,
  };
  const mid = Math.max(15, Math.round(base * mult[condition]));
  return {
    min: Math.max(10, Math.round(mid * 0.8)),
    mid,
    max: Math.round(mid * 1.25),
  };
}

export function detectSuspiciousPrice(
  price: number,
  categoryName: string,
  condition: ItemCondition,
  categories: CategoryDef[]
): boolean {
  if (price <= 0) return false;
  const est = estimateMarketPrice(categoryName, condition, categories);
  return price < est.min * 0.22;
}

export function getListingSuggestions(
  title: string,
  description: string,
  tags: string[],
  mediaCount: number
): string[] {
  const tips: string[] = [];
  if (title.trim().length < 18) {
    tips.push('Aggiungi marca, modello e condizione nel titolo per aumentare le visualizzazioni.');
  }
  if (description.trim().length < 80) {
    tips.push('Una descrizione oltre 80 caratteri con misure, accessori e motivo vendita raddoppia i contatti.');
  }
  if (tags.length < 3) {
    tips.push('Inserisci almeno 3 tag o parole chiave specifiche per migliorare la ricerca.');
  }
  if (mediaCount === 0) {
    tips.push('Aggiungi una foto URL nitida o seleziona una grafica dedicata per far risaltare l’annuncio.');
  }
  return tips;
}

export function isValidSafeUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
