# Projekt Vyklizeni4U: projektový deník

> Živý dokument o stavu projektu, rozhodnutích a dalších krocích. Aktualizovat při každé verzi.
> Historie změn je v [`CHANGELOG.md`](CHANGELOG.md), technický návod v [`README.md`](README.md).

**Aktuální verze:** 1.2.0 · **Doména:** vyklizeni4u.cz (+ vyklizim4u.cz → 301) · **Náhled:** https://dohnos.github.io/VKL4U/

## Cíl
Web pro **sběr poptávek** na vyklízení bytů, domů a pozůstalostí s odvozem starožitností, knih,
retro věcí a starých krámů. Hlavní myšlenka značky: *„Vyklidíme. Odvezeme. Dáme věcem druhý život.“*
Věci **nevykupujeme**. Hodnotné kusy předáme dál a jejich hodnotu promítneme do nižší ceny.

## Působnost
- **Základna:** Olomouc (doprava zdarma do 25 km)
- **Specializace:** Olomoucký kraj (14 měst)
- **Další kraje:** Jihomoravský (10), Zlínský (9), Moravskoslezský (10)

## Rozhodnutí
| Datum | Rozhodnutí | Důvod |
|---|---|---|
| 2026-12-12 | Doména **vyklizeni4u.cz** | obsahuje hledané slovo „vyklizení“, vazba na značku VKL4U |
| 2026-12-12 | **Astro**, statický výstup, téměř bez JS | rychlost a indexace (Lighthouse 98/100/100/100) |
| 2026-12-12 | Černobílý design, typografie Space Grotesk + Inter | přání klienta: moderní, black & white |
| 2026-12-12 | Ploché URL `/vyklizeni-{mesto}/`, `/{sluzba}/`, `/{kraj}/` | klíčové slovo v URL, krátké odkazy |
| 2026-12-12 | Každé město má unikátní data (zástavba, tip, části, obce, dojezd) | ochrana před „doorway pages“ penalizací |
| 2026-12-12 | Recenze **mimo** schema.org (AggregateRating) | jde o demo data; vlastní recenze nejsou pro rich results |
| 2026-12-12 | `noindex`, dokud není `PUBLIC_SITE_LAUNCHED=true` | demo data se nesmí dostat do Googlu |
| 2026-12-12 | ~~Cloudflare~~ → **Firebase (Firestore + Hosting)** | volba klienta |
| 2026-12-12 | Firestore přes **REST bez SDK** | ~1 kB místo ~100 kB JavaScriptu |
| 2026-12-12 | GitHub Pages jako **dočasný náhled**, dokud nebude Firebase | workflow přepne cíl sám |
| 2026-12-12 | Fotky z formuláře jen při nastaveném Storage bucketu | Firebase Storage vyžaduje tarif Blaze |

## Architektura
```
Prohlížeč ── statické HTML (Firebase Hosting / GitHub Pages)
    │
    └─ formulář ── REST ──► Firestore  (kolekce leads, pravidla: jen create s validací)
                  └─ REST ──► Storage  (leads/{id}/foto-N.jpg, max 5 MB, jen obrázky)
```
- **Data webu:** `src/config/site.ts` (firma), `src/config/pricing.ts` (ceny), `src/data/*.ts` (služby, kraje, města, recenze)
- **Šablony:** `src/components/pages/{Service,Region,City}Page.astro`, jedna routa `src/pages/[slug].astro`
- **Poptávka:** `src/scripts/lead-form.ts` (kroky, validace, fotky) → `src/scripts/leads.ts` (Firestore REST)
- **Pravidla:** `firebase/firestore.rules`, `firebase/storage.rules`, test `firebase/test-rules.mjs`

## Stav
- [x] Web, 70 stránek, SEO, kalkulačka, formulář
- [x] Menu: desktop dropdowny a mobilní panel (opraveno ve verzi 1.2.0)
- [x] Firebase konfigurace, pravidla otestovaná v emulátoru (10/10) a E2E test formuláře s fotkou
- [x] CI: kontrola typů, build a nasazení (Firebase nebo GitHub Pages)
- [ ] **Klient:** vytvořit Firebase projekt a vložit klíče (postup v README)
- [ ] **Klient:** reálné údaje firmy, recenze, statistiky (`site.ts`, `reviews.ts`)
- [ ] **Klient:** fotky do `src/assets/photos/` (zatím ilustrace; Pixabay a Canva nebyly z build prostředí dostupné)
- [ ] Upozornění na novou poptávku (e-mail): Cloud Function nebo rozšíření Trigger Email (tarif Blaze)
- [ ] Firebase App Check (reCAPTCHA Enterprise) proti spamu do Firestore
- [ ] Ověřit hledanost klíčových slov ve Skliku a Keyword Planneru
- [ ] Fáze 2: kombinované stránky služba + město (5–8 největších měst), galerie realizací, další články
- [ ] Po spuštění: Search Console, Seznam Webmaster, Firmy.cz, Google Business Profile

## Jak vydat novou verzi
1. Upravit kód a ověřit `npm run check && npm run build` (při změně pravidel i `npm run test:rules`).
2. Zvýšit `version` v `package.json` (patch / minor / major).
3. Zapsat změny do `CHANGELOG.md` a aktualizovat sekce **Stav** a **Rozhodnutí** v tomto souboru.
4. Commit se zprávou `vX.Y.Z: …` a push do `main`. CI web sestaví a nasadí.
5. Volitelně GitHub → Releases → *Draft a new release* s tagem `vX.Y.Z` a textem z CHANGELOGu.

## Známá omezení
- Firestore REST s veřejným API klíčem: zápis chrání jen pravidla (validace polí, `createdAt` ±10 min).
  Proti hromadnému spamu doporučeno App Check.
- Bez Blaze tarifu nejsou fotky ani e-mailové upozornění. Poptávky se čtou ve Firebase konzoli.
