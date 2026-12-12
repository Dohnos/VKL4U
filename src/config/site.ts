/**
 * Základní údaje o firmě.
 * ⚠️ DEMO HODNOTY – před spuštěním webu je přepište reálnými údaji.
 * Dokud není PUBLIC_SITE_LAUNCHED=true, web má meta robots "noindex".
 */
export const site = {
  brand: 'Vyklizeni4U',
  domain: 'vyklizeni4u.cz',
  url: 'https://vyklizeni4u.cz',
  claim: 'Vyklidíme. Odvezeme. Dáme věcem druhý život.',
  description:
    'Vyklízení bytů, domů a pozůstalostí s odvozem starožitností, knih, retro věcí a starých krámů. Olomoucký, Zlínský, Jihomoravský a Moravskoslezský kraj.',

  // --- Kontakty (DEMO) ---
  company: 'Vyklizeni4U s.r.o.', // DEMO
  ico: '12345678', // DEMO
  dic: 'CZ12345678', // DEMO
  phone: '+420 777 123 456', // DEMO
  phoneHref: 'tel:+420777123456', // DEMO
  whatsapp: 'https://wa.me/420777123456', // DEMO
  email: 'poptavky@vyklizeni4u.cz', // DEMO
  address: {
    street: 'Hodolanská 1234/5', // DEMO
    city: 'Olomouc',
    zip: '779 00', // DEMO
    region: 'Olomoucký kraj',
    country: 'CZ',
  },
  geo: { lat: 49.5938, lng: 17.2509 }, // Olomouc
  openingHours: 'Po–So 7:00–19:00',
  openingHoursSchema: ['Mo-Sa 07:00-19:00'],
  social: {
    facebook: '', // doplňte
    instagram: '', // doplňte
  },
  foundedYear: 2019, // DEMO
  stats: {
    jobs: '1 200+', // DEMO
    rescuedItems: '38 000+', // DEMO – věcí, které dostaly druhý život
    rating: '4,9', // DEMO
  },
} as const;

export const launched = import.meta.env.PUBLIC_SITE_LAUNCHED === 'true';

export const nav = [
  { href: '/vyklizeni-bytu/', label: 'Vyklizení bytu' },
  { href: '/vyklizeni-pozustalosti/', label: 'Pozůstalosti' },
  { href: '/odvoz-starozitnosti-a-retro/', label: 'Starožitnosti & retro' },
  { href: '/cenik/', label: 'Ceník' },
  { href: '/lokality/', label: 'Lokality' },
  { href: '/radce/', label: 'Rádce' },
] as const;

/** Kořen webu bez koncového lomítka ('' nebo '/VKL4U') – pro nasazení do podsložky na GitHub Pages. */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const withBase = (path: string) => `${BASE}${path}`;
export const stripBase = (pathname: string) => (BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) || '/' : pathname);
