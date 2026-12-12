# Vyklizeni4U – web pro poptávky vyklízení (Astro)

Statický web **vyklizeni4u.cz** pro sběr poptávek na vyklízení bytů, domů a pozůstalostí s odvozem
starožitností, knih, retro věcí a starých krámů. Základna Olomouc, působnost Olomoucký, Zlínský,
Jihomoravský a Moravskoslezský kraj.

- **Astro 7**, statický výstup, ~8 kB JavaScriptu (jen kalkulačka a formulář), CSS inline
- **Lighthouse (mobil):** výkon 98 · přístupnost 100 · best practices 100 · SEO 100
- **70 stránek:** 8 služeb, 4 kraje, 43 měst, ceník s kalkulačkou, rádce, poptávka…

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # výstup do dist/
```

## ⚠️ Před spuštěním (DEMO data)

| Co | Kde |
|---|---|
| Název firmy, IČO, adresa, telefon, e-mail, WhatsApp | `src/config/site.ts` |
| Statistiky (počet zakázek, hodnocení) | `src/config/site.ts` → `stats` |
| Recenze (**smyšlené – nutno nahradit reálnými**) | `src/data/reviews.ts` |
| Ceny kalkulačky a ceníku | `src/config/pricing.ts` |
| Fotky (místo ilustrací) | `src/assets/photos/` – viz README tam |
| Text GDPR (nechat zkontrolovat) | `src/pages/ochrana-osobnich-udaju.astro` |
| **Povolit indexaci** | proměnná `PUBLIC_SITE_LAUNCHED=true` |

Dokud není `PUBLIC_SITE_LAUNCHED=true`, mají všechny stránky `noindex`, aby se demo data nedostala do Googlu.

## Struktura

```
src/
  config/site.ts        firemní údaje, navigace
  config/pricing.ts     ceník + parametry kalkulačky
  data/services.ts      8 služeb (texty, FAQ, ceny od, klíčová slova)
  data/regions.ts       4 kraje
  data/cities.ts        43 měst – části, okolní obce, vzdálenost, unikátní texty
  data/reviews.ts       recenze (DEMO)
  content/radce/*.md    články rádce (Markdown)
  pages/[slug].astro    služby + kraje + města (ploché SEO URL)
  components/pages/     šablony ServicePage / RegionPage / CityPage
  scripts/leads.ts      odeslání poptávky (Firebase / Cloudflare / demo)
firebase/               bezpečnostní pravidla Firestore + Storage
cloudflare/             Worker + D1 schéma (alternativa k Firebase)
```

Nové město přidáte jedním záznamem v `src/data/cities.ts`. Stránka, sitemap, odkazy v patičce,
kalkulačka i formulář se vygenerují samy.

## Databáze poptávek

Nastavuje se proměnnou `PUBLIC_LEADS_PROVIDER` (`demo` | `firebase` | `cloudflare`).

### Varianta A – Firebase (doporučeno pro GitHub Pages)
1. console.firebase.google.com → nový projekt → **Firestore** (region `eur3`) a **Storage**.
2. Projekt → Nastavení → Web app → zkopírujte `apiKey`, `projectId`, `storageBucket`.
3. Nahrajte pravidla: `npx firebase-tools deploy --only firestore:rules,storage` (soubor `firebase.json`).
   Pravidla povolují z webu jen **vytvoření** poptávky s validací. Číst může pouze admin.
4. Nastavte proměnné `PUBLIC_LEADS_PROVIDER=firebase`, `PUBLIC_FIREBASE_API_KEY`,
   `PUBLIC_FIREBASE_PROJECT_ID`, `PUBLIC_FIREBASE_STORAGE_BUCKET`.
5. Poptávky uvidíte ve Firestore v kolekci `leads`, fotky ve Storage `leads/{id}/`.
   Upozornění e-mailem: rozšíření **Trigger Email** nebo Cloud Function na `leads/{id}` onCreate.

### Varianta B – Cloudflare (D1 + R2 + Worker, s Turnstile antispamem)
```bash
cd cloudflare
npx wrangler d1 create vyklizeni4u-leads          # ID vložte do wrangler.toml
npx wrangler d1 execute vyklizeni4u-leads --remote --file=schema.sql
npx wrangler r2 bucket create vyklizeni4u-photos
npx wrangler secret put TURNSTILE_SECRET           # volitelné
npx wrangler secret put NOTIFY_WEBHOOK             # volitelné (Slack/Make/Telegram)
npx wrangler deploy
```
Pak `PUBLIC_LEADS_PROVIDER=cloudflare`, `PUBLIC_CF_LEADS_ENDPOINT=https://…/api/leads`,
volitelně `PUBLIC_TURNSTILE_SITEKEY`.

## Nasazení na GitHub Pages

Push do větve `main` spustí `.github/workflows/deploy.yml`: instalace, kontrola typů, build a nasazení.

1. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Pokud je výchozí větev jiná než `main`, přepněte ji v **Settings → General → Default branch** na `main`
   (prostředí `github-pages` standardně povoluje nasazení jen z výchozí větve).
3. Volitelně **Settings → Secrets and variables → Actions → Variables** (viz `.env.example`).
4. Web poběží na **https://dohnos.github.io/VKL4U/**. Odkazy se při buildu automaticky doplní o `/VKL4U/`.

### Vlastní doména (až bude DNS připravené)
1. Přidejte Actions variable `CUSTOM_DOMAIN=vyklizeni4u.cz` (workflow pak vytvoří `CNAME` a web poběží v kořeni domény).
2. U registrátora nastavte DNS:
   - `A` záznamy pro `vyklizeni4u.cz`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` pro `www` → `dohnos.github.io`
3. **Settings → Pages → Custom domain** = `vyklizeni4u.cz` a zapněte **Enforce HTTPS**.
4. Doménu `vyklizim4u.cz` přesměrujte (301) na `vyklizeni4u.cz` u registrátora.

Canonical URL a sitemap vždy míří na `https://vyklizeni4u.cz`, takže se dočasná adresa na github.io neindexuje
jako duplicita (a do spuštění má web stejně `noindex`).

## SEO – co je hotové

- **Struktura URL:** `/vyklizeni-bytu/` (služby), `/olomoucky-kraj/` (kraje), `/vyklizeni-olomouc/` (města), `/radce/…`
- **Unikátní title a description** na všech 70 stránkách (ověřeno auditem), jeden H1, canonical, OG, sitemap, robots.txt
- **Schema.org:** LocalBusiness (areaServed kraje a města), Service s areaServed City, FAQPage, BreadcrumbList, Article
- **Stránky měst nejsou šablonové kopie:** každé město má vlastní popis zástavby, místní tip, části města, okolní obce,
  vzdálenost, cenu dopravy, termín, předvyplněnou kalkulačku a formulář a 3 varianty úvodního textu
- **Interní prolinkování:** patička → všechna města, služby → velká města, města → služby a sousední města, kraj → města
- **Konverze:** 3krokový formulář s fotkami, kalkulačka → předvyplněná poptávka, sticky lišta Zavolat/WhatsApp/Poptávka
  na mobilu, měření `generate_lead`, `click_phone`, `click_whatsapp` (GA4, po souhlasu s cookies)

### Mapa klíčových slov
| Stránka | Hlavní slova |
|---|---|
| `/` | vyklízení bytů, vyklizení bytu a domu, odvoz starých věcí, Morava |
| `/vyklizeni-bytu/` | vyklizení bytu, vyklízení bytů, cena, po nájemníkovi |
| `/vyklizeni-domu/` | vyklizení domu, chalupy, chaty |
| `/vyklizeni-pozustalosti/` | vyklizení bytu po zemřelém, pozůstalosti, po babičce |
| `/odvoz-starozitnosti-a-retro/` | odvoz starožitností, retro nábytku, kam se starožitnostmi |
| `/odvoz-knih/` | odvoz knih, kam se starými knihami, odvoz knihovny |
| `/odvoz-nabytku/` | odvoz nábytku, likvidace nábytku, odvoz sedačky, krámů |
| `/vyklizeni-sklepu-pudy-garaze/` | vyklizení sklepa, půdy, garáže |
| `/vyklizeni-{mesto}/` | vyklizení bytu {město}, vyklízení {město}, odvoz nábytku {město} |
| `/cenik/` | cena vyklizení bytu, kolik stojí vyklizení, kalkulačka |

## Po spuštění (checklist)

- [ ] Google Search Console + odeslat `sitemap-index.xml`
- [ ] **Seznam Webmaster** (search.seznam.cz/webmaster) + sitemap. Seznam má v ČR stále významný podíl.
- [ ] **Firmy.cz** profil (Seznam) a **Google Business Profile** (Olomouc, oblast působnosti = 4 kraje)
- [ ] Sbírat recenze na Google a Firmy.cz a reálné recenze přenést do `reviews.ts`
- [ ] Vlastní fotky z realizací (před/po) do `src/assets/photos/`
- [ ] Přidávat články do rádce (1–2 měsíčně), např. „Kam se starým nábytkem v Olomouci“
- [ ] Kombinované stránky služba + město pro 5–8 největších měst (fáze 2)
- [ ] Ověřit hledanost klíčových slov ve Skliku a v Google Keyword Planneru a doladit texty
