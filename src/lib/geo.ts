import type { CurrencyCode } from '../types/bar8';

export interface CityCoord {
  name: string;
  region: string;
  lat: number;
  lon: number;
}

export const ITALIAN_CITIES: CityCoord[] = [
  { name: 'Milano', region: 'Lombardia', lat: 45.4642, lon: 9.19 },
  { name: 'Roma', region: 'Lazio', lat: 41.9028, lon: 12.4964 },
  { name: 'Torino', region: 'Piemonte', lat: 45.0703, lon: 7.6869 },
  { name: 'Bologna', region: 'Emilia-Romagna', lat: 44.4949, lon: 11.3426 },
  { name: 'Firenze', region: 'Toscana', lat: 43.7696, lon: 11.2558 },
  { name: 'Napoli', region: 'Campania', lat: 40.8518, lon: 14.2681 },
  { name: 'Verona', region: 'Veneto', lat: 45.4384, lon: 10.9916 },
  { name: 'Padova', region: 'Veneto', lat: 45.4064, lon: 11.8768 },
  { name: 'Brescia', region: 'Lombardia', lat: 45.5416, lon: 10.2118 },
  { name: 'Bergamo', region: 'Lombardia', lat: 45.6983, lon: 9.6773 },
  { name: 'Genova', region: 'Liguria', lat: 44.4056, lon: 8.9463 },
  { name: 'Palermo', region: 'Sicilia', lat: 38.1157, lon: 13.3615 },
  { name: 'Bari', region: 'Puglia', lat: 41.1171, lon: 16.8719 },
  { name: 'Modena', region: 'Emilia-Romagna', lat: 44.6471, lon: 10.9252 },
  { name: 'Trento', region: 'Trentino-Alto Adige', lat: 46.0748, lon: 11.1217 },
  { name: 'Cagliari', region: 'Sardegna', lat: 39.2238, lon: 9.1217 },
  { name: 'Lugano', region: 'Ticino (CH)', lat: 46.0037, lon: 8.9511 },
];

export function findCityCoord(cityName: string): CityCoord | undefined {
  const normalized = cityName.trim().toLowerCase();
  if (!normalized) return undefined;
  return ITALIAN_CITIES.find(
    (c) => c.name.toLowerCase() === normalized || c.name.toLowerCase().includes(normalized)
  );
}

export function distanceKm(cityA: string, cityB: string): number | null {
  const a = findCityCoord(cityA);
  const b = findCityCoord(cityB);
  if (!a || !b) return null;
  if (a.name === b.name) return 0;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const sinLat = Math.sin(dLat / 2);
  const sinLon = Math.sin(dLon / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLon * sinLon;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

const CURRENCY_RATES: Record<CurrencyCode, number> = {
  EUR: 1,
  CHF: 0.96,
  USD: 1.08,
};

export function formatMoney(amount: number, currency: CurrencyCode = 'EUR', baseCurrency: CurrencyCode = 'EUR'): string {
  const converted =
    baseCurrency === currency
      ? amount
      : (amount / CURRENCY_RATES[baseCurrency]) * CURRENCY_RATES[currency];
  return new Intl.NumberFormat('it-IT', {
    style: 'currency',
    currency,
    maximumFractionDigits: converted % 1 === 0 ? 0 : 2,
  }).format(converted);
}

export function formatRelativeDate(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return 'Recente';
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'Ora';
  if (diffMin < 60) return `${diffMin} min fa`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH} ore fa`;
  const diffD = Math.floor(diffH / 24);
  if (diffD === 1) return 'Ieri';
  if (diffD < 30) return `${diffD} giorni fa`;
  return new Intl.DateTimeFormat('it-IT', { day: '2-digit', month: 'short' }).format(ts);
}
