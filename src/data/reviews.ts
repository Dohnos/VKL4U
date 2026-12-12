/**
 * ⚠️ DEMO RECENZE – před spuštěním nahraďte skutečnými recenzemi zákazníků
 * (např. z Google Business Profile / Firmy.cz). Smyšlené recenze nesmí zůstat
 * na ostrém webu (zákon o ochraně spotřebitele).
 * Recenze se záměrně NEvkládají do strukturovaných dat (AggregateRating).
 */
export interface Review {
  name: string;
  city: string;
  text: string;
  rating: number;
  service: string;
  date: string;
}

export const reviews: Review[] = [
  {
    name: 'Jana K.',
    city: 'Olomouc',
    service: 'Vyklizení pozůstalosti',
    rating: 5,
    date: '2026-10',
    text: 'Po mamince zůstal byt 3+1 plný věcí a já bydlím v Praze. Stačilo poslat fotky a předat klíče. Dostala jsem fotky průběhu a krabici s dokumenty a fotkami, na které bych sama zapomněla. Moc děkuji za lidský přístup.',
  },
  {
    name: 'Petr M.',
    city: 'Prostějov',
    service: 'Vyklizení domu',
    rating: 5,
    date: '2026-09',
    text: 'Vyklízeli celý dům po dědovi včetně stodoly a dílny. Za dva dny hotovo, cena přesně podle domluvy. Líbilo se mi, že nářadí a starý nábytek nevyhodili, ale našli mu nové majitele.',
  },
  {
    name: 'Lucie a Tomáš',
    city: 'Brno',
    service: 'Odvoz retro nábytku',
    rating: 5,
    date: '2026-08',
    text: 'Retro obývací stěnu a křesla po babičce jsme nechtěli dát na skládku. Kluci je odvezli a prý už zdobí byt mladého páru v Brně. Přesně tak to má být.',
  },
  {
    name: 'Ing. Radek S.',
    city: 'Ostrava',
    service: 'Vyklizení bytu',
    rating: 5,
    date: '2026-07',
    text: 'Byt po nájemníkovi v Porubě v hrozném stavu. Vyklizeno za jeden den, včetně sklepa. Spolehliví, rychlí, bez řečí.',
  },
  {
    name: 'Marie H.',
    city: 'Šumperk',
    service: 'Odvoz knih',
    rating: 5,
    date: '2026-06',
    text: 'Manžel měl přes 2 000 knih. Měla jsem strach, že skončí ve sběru, ale většina šla do antikvariátu a knihovny. Velmi děkuji.',
  },
  {
    name: 'Martin V.',
    city: 'Zlín',
    service: 'Vyklizení sklepa a půdy',
    rating: 5,
    date: '2026-05',
    text: 'Vyklizení půdy a sklepa v baťovském domku. Rychlá domluva přes WhatsApp, přijeli druhý den. Doporučuji.',
  },
];
