export type IconName =
  | 'apartment' | 'house' | 'heart' | 'box' | 'gramophone' | 'books' | 'sofa' | 'office'
  | 'phone' | 'camera' | 'truck' | 'recycle' | 'check' | 'clock' | 'shield' | 'leaf' | 'sparkle' | 'pin';

export interface Faq { q: string; a: string }

export interface Service {
  slug: string;
  name: string; // krátký název
  h1: string;
  title: string; // <title>
  description: string; // meta description
  icon: IconName;
  short: string; // perex do karet
  /** fráze pro „{service} v Olomouci“ na stránkách měst */
  cityPhrase: string;
  intro: string[];
  includes: string[];
  whenTitle: string;
  when: string[];
  secondLife: string;
  priceFrom: number;
  priceNote: string;
  faq: Faq[];
  keywords: string[];
  featured?: boolean;
}

export const services: Service[] = [
  {
    slug: 'vyklizeni-bytu',
    name: 'Vyklizení bytu',
    h1: 'Vyklizení bytu s odvozem starých věcí',
    title: 'Vyklizení bytu – Olomouc a celá Morava | cena od 4 900 Kč',
    description:
      'Vyklízení bytů rychle a bez starostí. Odvezeme nábytek, krámy, starožitnosti i knihy, použitelné věci dostanou druhý život. Nacenění podle fotek zdarma.',
    icon: 'apartment',
    short: 'Garsonky, panelové i činžovní byty. Vyneseme, odvezeme, uklidíme.',
    cityPhrase: 'vyklizení bytu',
    featured: true,
    intro: [
      'Stěhujete se, prodáváte byt po rodičích, nebo vám odešel nájemník a nechal za sebou nepořádek? Vyklidíme celý byt od sklepa po balkon, včetně nábytku, spotřebičů, oblečení, nádobí a všech drobností.',
      'Nejsme jen odvoz odpadu. Všechno, co ještě může sloužit, třídíme: retro nábytek, starožitnosti, knihy, gramodesky nebo porcelán dostanou druhý život u sběratelů, v antikvariátech nebo u lidí, kterým udělají radost. Do sběrného dvora jde jen to, co opravdu dosloužilo.',
    ],
    includes: [
      'Nacenění podle fotek zdarma, případně obhlídka na místě',
      'Vynesení všech věcí i bez výtahu, včetně sklepa a balkonu',
      'Demontáž nábytku, kuchyňské linky, skříní a polic',
      'Třídění: druhý život / recyklace / ekologická likvidace',
      'Odvoz a likvidace s dokladem o předání odpadu',
      'Zametení a základní úklid po vyklizení (úklid na klíč na přání)',
    ],
    whenTitle: 'Kdy se vyklizení bytu hodí',
    when: [
      'Prodej nebo pronájem bytu',
      'Vyklizení bytu po zemřelém',
      'Byt po nájemníkovi',
      'Stěhování do menšího nebo do domova seniorů',
      'Rekonstrukce bytu',
    ],
    secondLife:
      'Z běžného bytu 2+1 zachráníme průměrně 30–40 % věcí. Ty pak nekončí na skládce a vy platíte méně za likvidaci.',
    priceFrom: 4900,
    priceNote: 'Garsonka od 4 900 Kč, byt 2+1 od 7 900 Kč, 3+1 od 10 900 Kč. Přesnou cenu spočítá kalkulačka nebo ji určíme podle fotek.',
    keywords: ['vyklizení bytu', 'vyklízení bytů', 'vyklizení bytu cena', 'vyklizení bytu po nájemníkovi'],
    faq: [
      { q: 'Kolik stojí vyklizení bytu?', a: 'Cena závisí na velikosti bytu, množství věcí, patře a přístupu. Běžně zařízený byt 2+1 vyklidíme od 7 900 Kč včetně odvozu a likvidace. Pokud jsou v bytě starožitnosti, retro věci nebo knihy, cenu snížíme, protože tyto věci nekončí v placené likvidaci.' },
      { q: 'Jak dlouho vyklizení bytu trvá?', a: 'Běžný byt 2+1 až 3+1 zvládneme za jeden den. Garsonku často za pár hodin. Velmi zaplněné byty mohou trvat 2 dny.' },
      { q: 'Musím být u vyklizení přítomen?', a: 'Nemusíte. Stačí předat klíče a domluvit, co si chcete ponechat. Po dokončení pošleme fotky vyklizeného bytu a klíče vrátíme.' },
      { q: 'Odvezete i elektrospotřebiče a staré matrace?', a: 'Ano. Lednice, pračky, televize i matrace odvážíme a předáváme k ekologické recyklaci podle zákona.' },
      { q: 'Co když v bytě najdete cennosti nebo dokumenty?', a: 'Doklady, fotografie, šperky, peníze a osobní dokumenty vždy odkládáme stranou a předáme vám je. Nic osobního nevyhazujeme.' },
    ],
  },
  {
    slug: 'vyklizeni-domu',
    name: 'Vyklizení domu',
    h1: 'Vyklizení rodinného domu, chalupy a chaty',
    title: 'Vyklizení domu, chalupy a chaty | odvoz a likvidace | Morava',
    description:
      'Vyklidíme celý rodinný dům včetně půdy, sklepa, garáže, dílny a zahrady. Starožitnosti a retro věci zachráníme. Olomoucký, Zlínský, Jihomoravský a Moravskoslezský kraj.',
    icon: 'house',
    short: 'Celé domy od půdy po sklep, včetně dílny, garáže a zahrady.',
    cityPhrase: 'vyklizení domu',
    featured: true,
    intro: [
      'Vyklizení rodinného domu je větší akce než byt. Kromě obytných místností to bývá půda, sklep, garáž, dílna, kůlna, stodola i zahrada. Máme na to tým, auta i zkušenosti a celý dům zvládneme obvykle za 1–3 dny.',
      'Domy po prarodičích bývají plné poctivých věcí: masivního nábytku, nářadí, porcelánu, knih, retro elektroniky a starožitností. Ty zachráníme a předáme dál. Zbytek ekologicky zlikvidujeme a dům předáme čistý, připravený k prodeji nebo rekonstrukci.',
    ],
    includes: [
      'Vyklizení všech místností, půdy, sklepa, garáže a dílny',
      'Vyklizení kůlen, stodol, zahradních domků a skleníků',
      'Demontáž nábytku, kuchyně a vestavěných skříní',
      'Odvoz kovového šrotu, dřeva a stavební suti (dle domluvy)',
      'Třídění věcí pro druhý život, recyklaci a likvidaci',
      'Zametení a úklid na klíč',
    ],
    whenTitle: 'Typické zakázky',
    when: [
      'Dům po zemřelých rodičích nebo prarodičích',
      'Příprava domu k prodeji',
      'Vyklizení chalupy nebo chaty',
      'Dům před rekonstrukcí nebo demolicí',
      'Zdědená nemovitost ve vzdáleném městě',
    ],
    secondLife:
      'V rodinných domech najdeme nejvíc pokladů: hoblice, smaltované nádobí, staré rádio, skleněné lustry. Místo kontejneru putují k lidem, kteří je ocení.',
    priceFrom: 19900,
    priceNote: 'Vyklizení rodinného domu od 19 900 Kč. Cenu ovlivní velikost domu, zaplnění, půda, sklep a hospodářské budovy.',
    keywords: ['vyklizení domu', 'vyklízení domů', 'vyklizení chalupy', 'vyklizení chaty'],
    faq: [
      { q: 'Kolik stojí vyklizení rodinného domu?', a: 'Běžně zařízený rodinný dům vyklidíme od 19 900 Kč. Větší domy s půdou, sklepem a stodolou se pohybují mezi 30 000 a 60 000 Kč. Konkrétní cenu určíme podle fotek nebo po obhlídce, kterou máme zdarma.' },
      { q: 'Odvezete i šrot, dřevo a stavební suť?', a: 'Ano. Kovový šrot odvezeme do výkupu, dřevo k dalšímu využití a suť do recyklačního střediska. Na suť je potřeba upozornit předem kvůli kontejneru.' },
      { q: 'Vyklízíte i chalupy na horách?', a: 'Ano, vyklízíme chalupy v Jeseníkách, Beskydech, na Vysočině i v Moravském krasu. Horší přístup zohledníme v plánování.' },
      { q: 'Můžu si nechat některé věci?', a: 'Samozřejmě. Označte nám, co chcete ponechat. Věci můžeme i odvézt k vám nebo k příbuzným.' },
    ],
  },
  {
    slug: 'vyklizeni-pozustalosti',
    name: 'Vyklizení pozůstalosti',
    h1: 'Vyklizení bytu nebo domu po zemřelém',
    title: 'Vyklizení pozůstalosti a bytu po zemřelém | Vyklizeni4U',
    description:
      'Citlivé vyklizení bytu či domu po zemřelém. Osobní věci a dokumenty vám předáme, starožitnosti a vzpomínky dostanou druhý život. Diskrétně, rychle, na celé Moravě.',
    icon: 'heart',
    short: 'Citlivě a s respektem. Osobní věci předáme, cennosti ochráníme.',
    cityPhrase: 'vyklizení pozůstalosti',
    featured: true,
    intro: [
      'Vyklízet byt nebo dům po blízkém člověku je těžké, emočně i fyzicky. Přebereme to za vás. Pracujeme diskrétně, s respektem a beze spěchu tam, kde je potřeba.',
      'Všechny osobní dokumenty, fotografie, dopisy a cennosti vám předáme. Věci po vašich blízkých nekončí bezmyšlenkovitě v kontejneru: knihy, nábytek, nádobí, starožitnosti a retro předměty dostanou druhý život a udělají radost někomu dalšímu.',
    ],
    includes: [
      'Úvodní konzultace a nacenění zdarma, i na dálku',
      'Pečlivé třídění, osobní věci a dokumenty předáme',
      'Starožitnosti, sbírky a retro předměty dostanou druhý život',
      'Kompletní vyklizení bytu, domu, sklepa i garáže',
      'Vyklizení i bez vaší přítomnosti, stačí předat klíče',
      'Fotodokumentace před a po, předání vyklizené nemovitosti',
    ],
    whenTitle: 'S čím vám pomůžeme',
    when: [
      'Byt po zemřelém, který je potřeba vrátit pronajímateli',
      'Dům po rodičích určený k prodeji',
      'Dědictví ve vzdáleném městě',
      'Vyklizení pokoje v domově seniorů',
      'Dohoda mezi dědici, co komu připadne',
    ],
    secondLife:
      'Vzpomínky necháváme vám, věcem dáváme další život. Knihovna po dědečkovi míří do antikvariátu, babiččin porcelán ke sběrateli, retro křeslo do nového bytu.',
    priceFrom: 4900,
    priceNote: 'Cena je stejná jako u běžného vyklizení. Za citlivý přístup si nic navíc neúčtujeme. Hodnotné věci mohou cenu snížit.',
    keywords: ['vyklizení bytu po zemřelém', 'vyklizení pozůstalosti', 'vyklizení bytu po babičce', 'pozůstalost vyklizení'],
    faq: [
      { q: 'Kdy můžeme byt po zemřelém vyklidit?', a: 'Vyklidit lze kdykoliv po dohodě s dědici nebo pronajímatelem. Pokud ještě probíhá dědické řízení, doporučujeme nejdřív konzultaci s notářem, zda je potřeba sepsat majetek. Rádi poradíme.' },
      { q: 'Co se stane s osobními věcmi a dokumenty?', a: 'Doklady, fotografie, dopisy, vyznamenání, šperky a peníze vždy odkládáme a předáváme pozůstalým. Nic osobního nevyhazujeme bez vašeho souhlasu.' },
      { q: 'Musím být při vyklízení přítomen?', a: 'Nemusíte. Mnoho klientů bydlí daleko, takže nám předají klíče a my posíláme průběžně fotky. Nalezené osobní věci zašleme nebo předáme osobně.' },
      { q: 'Snížíte cenu, když jsou v bytě hodnotné věci?', a: 'Ano. Starožitnosti, retro nábytek, sbírky a knihy nekončí v placené likvidaci, ale dostanou druhý život. Úsporu promítneme do ceny.' },
    ],
  },
  {
    slug: 'odvoz-starozitnosti-a-retro',
    name: 'Odvoz starožitností a retro věcí',
    h1: 'Odvoz starožitností, retro věcí a sběratelských předmětů',
    title: 'Odvoz starožitností a retro věcí | druhý život místo skládky',
    description:
      'Odvezeme starožitnosti, retro nábytek, gramodesky, porcelán, sklo, hodiny, hračky i staré rádia. Dáme jim druhý život u sběratelů a lidí, kterým udělají radost.',
    icon: 'gramophone',
    short: 'Retro nábytek, porcelán, gramodesky, hodiny… Dáme jim druhý život.',
    cityPhrase: 'odvoz starožitností a retro věcí',
    featured: true,
    intro: [
      'Tohle je naše specializace. Starožitnosti a retro předměty nepatří na skládku. Každý kus má svůj příběh a někde je člověk, kterému udělá radost: sběratel, restaurátor, mladý pár zařizující byt v retro stylu nebo divadlo, které hledá kulisy.',
      'Odvezeme od vás starý nábytek z 50.–80. let, porcelán, sklo, hodiny, rádia, gramofony a desky, fotoaparáty, hračky, obrazy, lampy, smaltované nádobí i dílenské nářadí. Věci pečlivě naložíme, převezeme a najdeme jim nový domov.',
    ],
    includes: [
      'Odvoz jednotlivých kusů i celých sbírek',
      'Šetrné snesení a naložení křehkých předmětů',
      'Retro nábytek: konferenční stolky, křesla, komody, sekretáře',
      'Porcelán, sklo, keramika, lustry a lampy',
      'Gramofony, desky, rádia, fotoaparáty, hodiny',
      'Hračky, odznaky, pohlednice, plakáty a drobnosti',
    ],
    whenTitle: 'Co rádi odvezeme',
    when: [
      'Retro nábytek (sekretáře, komody, křesla, „Jitona“, „Interiér Praha“)',
      'Starožitný nábytek a dekorace',
      'Sbírky (známky, mince, pohlednice, odznaky)',
      'Starou techniku: rádia, magnetofony, gramofony, fotoaparáty',
      'Lidovou keramiku, kroje, výšivky',
    ],
    secondLife:
      'Spolupracujeme se sběrateli, restaurátory, bazary, antikvariáty, divadly a charitami. Věci, které ještě mohou sloužit, nikdy nevyhazujeme.',
    priceFrom: 0,
    priceNote: 'Odvoz hodnotných retro věcí a starožitností často děláme zdarma nebo za symbolickou cenu. Záleží na množství a stavu. Pošlete fotky.',
    keywords: ['odvoz starožitností', 'odvoz retro nábytku', 'kam se starožitnostmi', 'retro nábytek odvoz zdarma'],
    faq: [
      { q: 'Je odvoz starožitností zdarma?', a: 'Pokud jde o věci, které dokážeme předat dál, odvoz je často zdarma nebo za symbolickou cenu. U kombinace s vyklizením bytu se hodnota věcí promítne do slevy.' },
      { q: 'Vykupujete starožitnosti?', a: 'Starožitnosti nevykupujeme. Naší specializací je odvoz a předání věcí dál, ke sběratelům, restaurátorům a lidem, kterým udělají radost. Díky tomu je odvoz výhodný a věci nekončí na skládce.' },
      { q: 'Co když je nábytek poškozený?', a: 'Poškozený retro nábytek často zachrání restaurátor nebo kutil. Co už opravit nejde, ekologicky zlikvidujeme.' },
      { q: 'Odvezete jen jeden kus?', a: 'Ano, ale u jednoho kusu se vyplatí spojit odvoz s naší jízdou do vaší oblasti. Pošlete fotku a domluvíme se.' },
    ],
  },
  {
    slug: 'odvoz-knih',
    name: 'Odvoz knih',
    h1: 'Odvoz knih a celých knihoven',
    title: 'Odvoz knih a knihoven | kam se starými knihami | Morava',
    description:
      'Nevíte, kam se starými knihami? Odvezeme celé knihovny, časopisy, encyklopedie i noty. Knihy dostanou druhý život v antikvariátech, knihobudkách a knihovnách.',
    icon: 'books',
    short: 'Celé knihovny, encyklopedie, časopisy. Knihy putují k novým čtenářům.',
    cityPhrase: 'odvoz knih',
    intro: [
      'Knihy se nevyhazují. Odvezeme vaši domácí knihovnu, od pár krabic po tisíce svazků, a postaráme se, aby se dostala k novým čtenářům.',
      'Knihy třídíme: vzácné a sběratelské míří do antikvariátů, čtivé do knihobudek, škol, knihoven a domovů seniorů, poškozené do recyklace papíru. Odvezeme i knihovní skříně a regály.',
    ],
    includes: [
      'Odvoz knih v jakémkoliv množství',
      'Balení do krabic a snesení z bytu',
      'Encyklopedie, časopisy, noty, mapy, komiksy',
      'Demontáž a odvoz knihovních stěn a regálů',
      'Předání do antikvariátů, knihoven a knihobudek',
      'Recyklace poškozeného papíru',
    ],
    whenTitle: 'Kdy se ozvat',
    when: [
      'Knihovna po rodičích nebo prarodičích',
      'Stěhování do menšího bytu',
      'Vyklizení bytu se spoustou knih',
      'Rušení kanceláře nebo archivu',
    ],
    secondLife:
      'Ročně předáme dál tisíce knih. Každá, která se vrátí do oběhu, udělá radost dalšímu čtenáři.',
    priceFrom: 0,
    priceNote: 'Odvoz menších knihoven často zdarma. Velké knihovny a kombinace s vyklizením naceníme podle množství.',
    keywords: ['odvoz knih', 'kam se starými knihami', 'odvoz knihovny', 'odvoz knih zdarma'],
    faq: [
      { q: 'Kam se starými knihami?', a: 'Nejlepší je dát jim druhý život. My knihy roztřídíme a předáme antikvariátům, knihovnám, školám a knihobudkám. Do sběru jdou jen poškozené kusy.' },
      { q: 'Je odvoz knih zdarma?', a: 'Menší knihovny v našem okolí odvážíme často zdarma. U velkého množství nebo vzdálené lokality účtujeme jen dopravu a práci.' },
      { q: 'Odvezete i encyklopedie a časopisy?', a: 'Ano. Encyklopedie, časopisy, učebnice i noty odvezeme. Co nepůjde předat dál, recyklujeme.' },
    ],
  },
  {
    slug: 'odvoz-nabytku',
    name: 'Odvoz nábytku a krámů',
    h1: 'Odvoz a likvidace starého nábytku a krámů',
    title: 'Odvoz starého nábytku a krámů | likvidace od 1 900 Kč',
    description:
      'Odvezeme starý nábytek, sedačky, skříně, matrace, spotřebiče a všechny krámy. Snesení i bez výtahu, demontáž a ekologická likvidace. Co jde, dostane druhý život.',
    icon: 'sofa',
    short: 'Sedačky, skříně, matrace, spotřebiče, krámy. Snesení i demontáž.',
    cityPhrase: 'odvoz nábytku',
    intro: [
      'Potřebujete se zbavit staré sedačky, skříně, postele nebo hromady krámů? Přijedeme, rozebereme, sneseme a odvezeme. I bez výtahu a i z pátého patra.',
      'Nábytek, který ještě poslouží, předáme charitám, azylovým domům nebo lidem, kteří si zařizují bydlení. Zbytek ekologicky zlikvidujeme a vytřídíme dřevo, kov a čalounění.',
    ],
    includes: [
      'Odvoz jednotlivých kusů i celých místností',
      'Demontáž skříní, postelí, kuchyňských linek',
      'Snesení bez výtahu, z půdy i ze sklepa',
      'Odvoz matrací, koberců a spotřebičů',
      'Ekologická likvidace s tříděním',
      'Použitelný nábytek dostane druhý život',
    ],
    whenTitle: 'Co nejčastěji odvážíme',
    when: [
      'Sedačky a křesla',
      'Skříně, obývací stěny, postele',
      'Matrace a koberce',
      'Lednice, pračky, sporáky',
      'Krámy z garáže, sklepa nebo zahrady',
    ],
    secondLife:
      'Funkční nábytek předáváme charitám a rodinám v nouzi. Pomáhá tam, kde je potřeba.',
    priceFrom: 1900,
    priceNote: 'Odvoz několika kusů nábytku od 1 900 Kč včetně snesení a likvidace. Kalkulačka vám ukáže orientační cenu.',
    keywords: ['odvoz nábytku', 'likvidace nábytku', 'odvoz starého nábytku', 'odvoz sedačky', 'odvoz krámů'],
    faq: [
      { q: 'Kolik stojí odvoz starého nábytku?', a: 'Odvoz několika kusů včetně snesení a likvidace začíná na 1 900 Kč. Cena závisí na množství, patře a vzdálenosti.' },
      { q: 'Odvezete jen jednu sedačku?', a: 'Ano. Jednotlivé kusy odvážíme rádi, nejvýhodněji v rámci naší trasy ve vaší oblasti.' },
      { q: 'Musím nábytek rozebrat sám?', a: 'Nemusíte. Demontáž zajistíme sami, máme nářadí i zkušenosti.' },
    ],
  },
  {
    slug: 'vyklizeni-sklepu-pudy-garaze',
    name: 'Vyklizení sklepa, půdy a garáže',
    h1: 'Vyklizení sklepa, půdy, garáže a kůlny',
    title: 'Vyklizení sklepa, půdy a garáže | odvoz krámů od 2 900 Kč',
    description:
      'Vyklidíme sklep, půdu, garáž, kůlnu i dílnu. Odvezeme krámy, staré nářadí, šrot i retro poklady. Rychle, i bez vaší přítomnosti. Olomouc a celá Morava.',
    icon: 'box',
    short: 'Sklepy, kóje, půdy, garáže, dílny. Krámy pryč za pár hodin.',
    cityPhrase: 'vyklizení sklepa, půdy a garáže',
    intro: [
      'Sklep, půda a garáž jsou místa, kde se věci hromadí desítky let. Vyklidíme je rychle a důkladně, včetně prachu, rozbitých regálů a starých zavařenin.',
      'Právě tady se často schovávají retro poklady: stará kola, smaltované cedule, rádia, nářadí, kufry nebo hračky. Ty vytřídíme a dáme jim druhý život.',
    ],
    includes: [
      'Vyklizení sklepních kójí v panelových i činžovních domech',
      'Vyklizení půdy včetně snesení po úzkých schodech',
      'Vyklizení garáže, dílny a kůlny',
      'Odvoz kovového šrotu a starých pneumatik',
      'Zametení a úklid prostoru',
      'Retro nálezy předáme dál',
    ],
    whenTitle: 'Typicky vyklízíme',
    when: [
      'Sklepní kóje před prodejem bytu',
      'Půdy na výzvu SVJ nebo správce domu',
      'Garáže a dílny po kutilech',
      'Kůlny, stodoly a zahradní domky',
    ],
    secondLife:
      'Staré nářadí míří k řemeslníkům, kola k nadšencům do renovací a smaltované nádobí ke sběratelům.',
    priceFrom: 2900,
    priceNote: 'Sklepní kóje od 2 900 Kč, půda nebo garáž od 3 900 Kč. Cena závisí na objemu a přístupu.',
    keywords: ['vyklizení sklepa', 'vyklizení půdy', 'vyklizení garáže', 'odvoz krámů ze sklepa'],
    faq: [
      { q: 'Kolik stojí vyklizení sklepa?', a: 'Sklepní kóji vyklidíme od 2 900 Kč včetně odvozu a likvidace. Větší sklepy a půdy naceníme podle fotek.' },
      { q: 'Vyklidíte půdu na výzvu SVJ?', a: 'Ano. Často vyklízíme společné půdy a sklepy na žádost SVJ nebo správce. Domluvíme se i přímo se správcem.' },
      { q: 'Odvezete staré pneumatiky a autobaterie?', a: 'Ano, předáme je do zpětného odběru. Je potřeba je uvést v poptávce.' },
    ],
  },
  {
    slug: 'vyklizeni-firem',
    name: 'Vyklizení firem a kanceláří',
    h1: 'Vyklizení kanceláří, firem a provozoven',
    title: 'Vyklizení kanceláří a firemních prostor | odvoz nábytku',
    description:
      'Vyklidíme kanceláře, provozovny, sklady i obchody. Odvoz kancelářského nábytku a vybavení, ekologická likvidace, doklady pro firmy. Morava.',
    icon: 'office',
    short: 'Kanceláře, sklady, provozovny. Rychle, mimo pracovní dobu, s doklady.',
    cityPhrase: 'vyklizení kanceláří a firem',
    intro: [
      'Stěhujete firmu, rušíte provozovnu nebo předáváte kancelář pronajímateli? Vyklidíme kancelářský nábytek, vybavení, archivy i sklady, klidně o víkendu nebo v noci, abychom vám nenarušili provoz.',
      'Použitelný kancelářský nábytek předáme neziskovým organizacím a začínajícím firmám. Elektroodpad předáme k recyklaci a vystavíme doklady.',
    ],
    includes: [
      'Vyklizení kanceláří, skladů, obchodů a provozoven',
      'Demontáž a odvoz kancelářského nábytku',
      'Ekologická likvidace elektroodpadu',
      'Odvoz archivů ke skartaci (zajištění skartační firmy)',
      'Práce mimo pracovní dobu a o víkendu',
      'Fakturace a doklady o likvidaci',
    ],
    whenTitle: 'Pro koho',
    when: [
      'Firmy při stěhování',
      'Pronajímatelé komerčních prostor',
      'Správci nemovitostí',
      'Ukončení podnikání',
    ],
    secondLife:
      'Kancelářské stoly a židle dostanou druhý život v neziskovkách, spolcích a školách.',
    priceFrom: 6900,
    priceNote: 'Cenu stanovíme individuálně po obhlídce nebo podle fotek. Fakturujeme s DPH.',
    keywords: ['vyklizení kanceláře', 'vyklizení firmy', 'odvoz kancelářského nábytku'],
    faq: [
      { q: 'Vystavíte fakturu a doklad o likvidaci?', a: 'Ano. Fakturujeme a k odpadu dodáme doklad o předání do oprávněného zařízení.' },
      { q: 'Můžete pracovat o víkendu?', a: 'Ano, vyklízení firem běžně plánujeme na víkendy nebo večery.' },
    ],
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
export const serviceUrl = (s: Service) => `/${s.slug}/`;
