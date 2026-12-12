# Projekt Vyklizeni4U: projektový deník

> Živý dokument o stavu projektu, rozhodnutích a dalších krocích. Aktualizovat při každé verzi.
> Historie změn je v [`CHANGELOG.md`](CHANGELOG.md), technický návod v [`README.md`](README.md).

**Aktuální verze:** 1.3.0 · **Doména:** vyklizeni4u.cz (+ vyklizim4u.cz → 301) · **Náhled:** https://dohnos.github.io/VKL4U/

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
| 2026-12-12 | ~~Firebase~~ → **Cloudflare: Worker + D1** (hosting i databáze) | volba klienta (v1.3.0) |
| 2026-12-12 | Jeden Worker se **static assets** místo Cloudflare Pages | doporučená cesta Cloudflare; Worker běží jen pro `/api/*` |
| 2026-12-12 | D1 a R2 bez ID v konfiguraci, Wrangler je založí sám (EU) | klient nemusí nic kopírovat |
| 2026-12-12 | Tabulku `leads` zakládá Worker (`CREATE TABLE IF NOT EXISTS`) | žádné migrace v CI |
| 2026-12-12 | E-mail přes **Email Routing (send_email)**, fotky v příloze | „Cloudflare SMTP“ neexistuje; tohle je zdarma a bez další služby |
| 2026-12-12 | Fotky: **R2 nebo Cloudinary** (`PHOTO_STORAGE`), upload přes Worker | volba klienta; tajný klíč Cloudinary zůstává na serveru |
| 2026-12-12 | Volitelné vazby (R2, e-mail) zapínají **GitHub Variables** | nasazení projde i bez nich |
| 2026-12-12 | GitHub Pages jako **dočasný náhled**, dokud nebude Cloudflare | workflow přepne cíl sám |

## Architektura
```
Prohlížeč ──► Cloudflare (Worker „vyklizeni4u“)
               ├─ statické stránky z dist/  (assets, _headers; Worker se nespouští)
               └─ POST /api/lead ─► Worker
                    ├─ kontrola: původ, limit 5/min/IP, skryté pole, Turnstile (volitelně), validace
                    ├─ D1  vyklizeni4u-db → tabulka leads
                    ├─ fotky → R2 (vyklizeni4u-fotky) nebo Cloudinary (PHOTO_STORAGE)
                    └─ e-mail přes Email Routing → NOTIFY_EMAIL (údaje + fotky v příloze)
```
- **Data webu:** `src/config/site.ts` (firma), `src/config/pricing.ts` (ceny), `src/data/*.ts` (služby, kraje, města, recenze)
- **Šablony:** `src/components/pages/{Service,Region,City}Page.astro`, jedna routa `src/pages/[slug].astro`
- **Poptávka (prohlížeč):** `src/scripts/lead-form.ts` → `src/scripts/leads.ts` (zmenší fotky, POST multipart)
- **Poptávka (server):** `worker/index.ts`, `lead.ts`, `photos.ts`, `mail.ts`; konfigurace `wrangler.jsonc`
- **Nasazení:** `scripts/wrangler-config.mjs` vytvoří z GitHub Variables `wrangler.deploy.jsonc`

## Stav
- [x] Web, 70 stránek, SEO, kalkulačka, formulář
- [x] Menu: desktop dropdowny a mobilní panel (opraveno ve verzi 1.2.0)
- [x] Cloudflare Worker + D1 + R2/Cloudinary + e-mail, lokálně otestováno (`wrangler dev`):
      API (platná/neplatná poptávka, spam, cizí původ, limit), e-mail s přílohou, E2E formulář s fotkou
- [x] CI: kontrola typů (web + Worker), build a nasazení (Cloudflare nebo GitHub Pages)
- [ ] **Klient:** doména do Cloudflare, API token a proměnné v GitHubu (postup v README)
- [ ] **Klient:** Email Routing + ověřená adresa pro `NOTIFY_EMAIL`; volba fotek (R2 / Cloudinary)
- [ ] **Klient:** reálné údaje firmy, recenze, statistiky (`site.ts`, `reviews.ts`)
- [ ] **Klient:** fotky do `src/assets/photos/` (zatím ilustrace; Pixabay a Canva nebyly z build prostředí dostupné)
- [ ] Po nasazení: odeslat zkušební poptávku a ověřit e-mail, D1 a fotky na produkci
- [ ] Zvážit Turnstile, pokud začne chodit spam
- [ ] Jednoduchá administrace poptávek (seznam, stav), zatím e-mail + konzole D1
- [ ] Ověřit hledanost klíčových slov ve Skliku a Keyword Planneru
- [ ] Fáze 2: kombinované stránky služba + město (5–8 největších měst), galerie realizací, další články
- [ ] Po spuštění: Search Console, Seznam Webmaster, Firmy.cz, Google Business Profile

## Jak vydat novou verzi
1. Upravit kód a ověřit `npm run check && npm run build`, změny API vyzkoušet přes `npm run cf:dev`.
   Při změně `wrangler.jsonc` spustit `npm run cf:types`.
2. Zvýšit `version` v `package.json` (patch / minor / major).
3. Zapsat změny do `CHANGELOG.md` a aktualizovat sekce **Stav** a **Rozhodnutí** v tomto souboru.
4. Commit se zprávou `vX.Y.Z: …` a push do `main`. CI web sestaví a nasadí.
5. Volitelně GitHub → Releases → *Draft a new release* s tagem `vX.Y.Z` a textem z CHANGELOGu.

## Známá omezení
- E-mail přes Email Routing jde jen na **ověřené** adresy, tedy majiteli, ne zákazníkovi.
- Změna struktury tabulky `leads` vyžaduje ruční `ALTER TABLE` v konzoli D1 (Worker zakládá jen novou tabulku).
- Bez `PHOTO_STORAGE` se fotky neukládají, přijdou jen v e-mailu (limit příloh 15 MB, fotky se zmenšují na 1600 px).
- Náhled na GitHub Pages nemá API, formulář tam běží v demo režimu.
