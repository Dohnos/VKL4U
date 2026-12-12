export type RegionKey = 'olomoucky' | 'jihomoravsky' | 'zlinsky' | 'moravskoslezsky';

export interface Region {
  key: RegionKey;
  slug: string;
  name: string; // Olomoucký kraj
  locative: string; // v Olomouckém kraji
  to: string; // do Olomouckého kraje
  short: string; // Olomoucko
  intro: string;
  note: string;
  primary?: boolean;
}

export const regions: Region[] = [
  {
    key: 'olomoucky',
    slug: 'olomoucky-kraj',
    name: 'Olomoucký kraj',
    locative: 'v Olomouckém kraji',
    to: 'do Olomouckého kraje',
    short: 'Olomoucko',
    primary: true,
    intro:
      'Olomoucký kraj je náš domov. Základnu máme v Olomouci, takže na Hané, na Šumpersku i na Jesenicku jsme rychle a v Olomouci a blízkém okolí bez příplatku za dopravu.',
    note:
      'Od olomouckých paneláků na Nové Ulici přes hanácké statky kolem Prostějova a Přerova až po horské chalupy na Jesenicku. Každý typ stavby má svá specifika a my je známe: úzká schodiště činžáků, půdy plné sena i sklepy s desítkami let starými zavařeninami.',
  },
  {
    key: 'jihomoravsky',
    slug: 'jihomoravsky-kraj',
    name: 'Jihomoravský kraj',
    locative: 'v Jihomoravském kraji',
    to: 'do Jihomoravského kraje',
    short: 'jižní Morava',
    intro:
      'Do Brna a celého Jihomoravského kraje jezdíme pravidelně. Po dálnici D46 a D1 jsme z Olomouce v Brně zhruba za hodinu, takže zakázky zvládáme i během jednoho dne.',
    note:
      'Brněnská sídliště, prvorepublikové vily v Žabovřeskách, vinné sklepy na Břeclavsku i rodinné domy na Znojemsku. Na jižní Moravě se často vyklízí po generacích a my víme, že mezi starými věcmi bývají opravdové poklady.',
  },
  {
    key: 'zlinsky',
    slug: 'zlinsky-kraj',
    name: 'Zlínský kraj',
    locative: 've Zlínském kraji',
    to: 'do Zlínského kraje',
    short: 'Zlínsko a Valašsko',
    intro:
      'Zlínský kraj obsluhujeme od Kroměříže přes Zlín a Slovácko až po Valašsko. Kroměříž máme z Olomouce za necelou hodinu.',
    note:
      'Typické baťovské cihlové domky ve Zlíně a Otrokovicích, historické domy v Kroměříži, roubenky a chalupy na Valašsku. Baťovské domky mají malé půdy a sklepy, kam se vejde neuvěřitelně mnoho věcí.',
  },
  {
    key: 'moravskoslezsky',
    slug: 'moravskoslezsky-kraj',
    name: 'Moravskoslezský kraj',
    locative: 'v Moravskoslezském kraji',
    to: 'do Moravskoslezského kraje',
    short: 'Ostravsko a Slezsko',
    intro:
      'Ostravu, Havířov, Karvinou, Opavu i Frýdek-Místek obsluhujeme pravidelně. Po D1 jsme z Olomouce v Ostravě zhruba za hodinu a čtvrt.',
    note:
      'Hornické kolonie, sorely v Porubě a Havířově, panelová sídliště i horské chalupy v Beskydech. Na Ostravsku se často vyklízejí byty po dlouholetých nájemnících a pozůstalosti po horníkových rodinách, plné poctivého nábytku a retro kousků.',
  },
];

export const regionByKey = (key: RegionKey) => regions.find((r) => r.key === key)!;
