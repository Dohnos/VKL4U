# Vyklizeni4U – web pro poptávky vyklízení

Statický web **vyklizeni4u.cz** v Astro: vyklízení bytů, domů a pozůstalostí s odvozem starožitností,
knih, retro věcí a starých krámů. Web i příjem poptávek běží na **Cloudflare**: Worker se statickými
stránkami, databáze **D1**, fotky v **R2** nebo **Cloudinary**, upozornění e-mailem přes **Email Routing**.
Do nastavení Cloudflare běží náhled na GitHub Pages.

📒 Stav projektu a rozhodnutí: [`PROJECT.md`](PROJECT.md) · 📝 Historie verzí: [`CHANGELOG.md`](CHANGELOG.md)

```bash
npm install
npm run dev          # http://localhost:4321 (formulář v demo režimu)
npm run cf:dev       # http://localhost:8787 web + API lokálně (D1, R2, e-mail bez účtu Cloudflare)
npm run check        # kontrola typů webu i Workeru
npm run build        # výstup do dist/
npm run deploy       # ruční nasazení (po `npx wrangler login`), hodnoty bere z .env
```

## ⚠️ Před spuštěním přepsat DEMO data

| Co | Kde |
|---|---|
| Firma, IČO, adresa, telefon, e-mail, WhatsApp, statistiky | `src/config/site.ts` |
| Recenze (**smyšlené, nutno nahradit reálnými**) | `src/data/reviews.ts` |
| Ceny kalkulačky a ceníku | `src/config/pricing.ts` |
| Fotky (jinak se zobrazí ilustrace) | `src/assets/photos/` (viz README tam) |
| Text GDPR (nechat zkontrolovat) | `src/pages/ochrana-osobnich-udaju.astro` |
| **Povolit indexaci** | proměnná `PUBLIC_SITE_LAUNCHED=true` |

## Nasazení na Cloudflare

Jak to funguje: workflow `.github/workflows/build-deploy.yml` při pushi do `main` sestaví web a příkazem
`wrangler deploy` nahraje **Worker `vyklizeni4u`**. Ten obsluhuje statické stránky z `dist/` a API
`/api/lead`. Při prvním nasazení si Wrangler sám založí databázi **D1 `vyklizeni4u-db`** (v EU) a případně
bucket R2. Tabulku `leads` založí Worker při první poptávce. Nic se nemusí vytvářet ručně ani kopírovat ID.

### 1. Účet, doména, klíč (povinné)
1. Účet na [dash.cloudflare.com](https://dash.cloudflare.com) (stačí tarif Free).
2. **Add a site** → `vyklizeni4u.cz` → Free → u registrátora domény změňte NS servery na ty od Cloudflare.
3. **Account ID**: dashboard → *Workers & Pages* → vpravo *Account details* → zkopírovat.
4. **API token**: *My Profile → API Tokens → Create Token* → šablona **Edit Cloudflare Workers** →
   přidejte řádky **Account · D1 · Edit**, **Account · Email Routing Addresses · Read** a **Zone · DNS · Edit**
   (pro připojení domény) → *Account Resources*: váš účet, *Zone Resources*: `vyklizeni4u.cz`.
5. GitHub repo → **Settings → Secrets and variables → Actions**:

   | Typ | Název | Hodnota |
   |---|---|---|
   | Secret | `CLOUDFLARE_API_TOKEN` | token z bodu 4 |
   | Variable | `CLOUDFLARE_ACCOUNT_ID` | ID z bodu 3 |
   | Variable | `CUSTOM_DOMAIN` | `vyklizeni4u.cz` (až je doména v Cloudflare aktivní) |
   | Variable | `NOTIFY_EMAIL` | vaše schránka pro poptávky (viz krok 2) |

6. **Actions → Build a nasazení → Run workflow** (nebo jakýkoliv push do `main`).
7. Kontrola: `https://vyklizeni4u.cz/api/status` (nebo adresa `*.workers.dev` z logu) vrátí, co je zapnuté.

### 2. E-mail s poptávkou (doporučeno)
Cloudflare nemá klasické SMTP. Ze stejného účtu ale umí posílat e-maily přes **Email Routing**, zdarma.
1. Doména → **Email → Email Routing → Enable** (Cloudflare přidá MX a SPF záznamy).
2. **Destination addresses** → přidejte svou schránku (Gmail, Seznam…) a potvrďte ověřovací e-mail.
3. Variable `NOTIFY_EMAIL` = tato adresa. Volitelně `MAIL_FROM` (výchozí `web@vyklizeni4u.cz`).
4. Tip: v *Routing rules* si nastavte i `poptavky@vyklizeni4u.cz` → vaše schránka.

Každá poptávka pak přijde jako e-mail s číslem (`V4U-1A2B3C`), všemi údaji a **fotkami v příloze**.
*Odpovědět* míří rovnou na e-mail zákazníka. E-mail jde jen na ověřené adresy, takže zákazníkovi
potvrzení neposílá (zobrazí se mu stránka s poděkováním a číslem poptávky).

### 3. Fotky (volitelné): R2 nebo Cloudinary
Bez nastavení přijdou fotky jen jako přílohy e-mailu. Pro trvalé uložení zvolte jedno:

| | R2 (Cloudflare) | Cloudinary |
|---|---|---|
| Nastavení | dashboard → **R2 Object Storage** → aktivovat (zdarma 10 GB, vyžaduje kartu) | účet na cloudinary.com (Free) → *Settings → API Keys* |
| GitHub Variables | `PHOTO_STORAGE=r2` | `PHOTO_STORAGE=cloudinary`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` |
| GitHub Secrets | – | `CLOUDINARY_API_SECRET` |
| Kde fotky najdu | R2 → bucket `vyklizeni4u-fotky` → `leads/RRRR-MM/{id}/` | Media Library → `vyklizeni4u/leads/…`, odkazy jsou i v e-mailu |

Fotky nahrává Worker (podepsaný upload), API secret se do prohlížeče nikdy nedostane.

### 4. Ochrana proti spamu (volitelné): Turnstile
Vždy zapnuto: skryté pole pro roboty, max. 5 odeslání/min z jedné IP, kontrola původu a validace dat.
Navíc lze zapnout **Turnstile** (neviditelná „captcha“ od Cloudflare): dashboard → *Turnstile → Add widget*
→ hostname `vyklizeni4u.cz`, režim *Managed* → Variable `PUBLIC_TURNSTILE_SITE_KEY`, Secret `TURNSTILE_SECRET`.

### 5. www a vyklizim4u.cz
- **www:** DNS záznam `AAAA www 100::` (proxied) + *Rules → Redirect Rules → šablona „Redirect from WWW to root“*.
- **vyklizim4u.cz:** přidat jako další doménu, DNS `AAAA @ 100::` (proxied) a Redirect Rule
  301 na `https://vyklizeni4u.cz` se zachováním cesty.

### 6. Kde najdu poptávky
- **E-mail** (krok 2), nejpohodlnější.
- **D1:** *Workers & Pages → D1 → vyklizeni4u-db → Console*:
  ```sql
  SELECT ref, created_at, service, city, name, phone, email, note, status
  FROM leads ORDER BY created_at DESC LIMIT 50;
  UPDATE leads SET status = 'done' WHERE ref = 'V4U-1A2B3C';
  ```
  Sloupec `emailed` ukazuje, zda odešel e-mail, `notify_error` případnou chybu (fotky, e-mail).

Po přechodu na Cloudflare lze v nastavení repa vypnout GitHub Pages
(dokud chybí `CLOUDFLARE_API_TOKEN`, workflow nasazuje náhled na https://dohnos.github.io/VKL4U/).

### Cena
Na tarifu Free: statické stránky bez limitu, Worker 100 000 požadavků/den (spouští se jen pro `/api/*`),
D1 5 GB, Email Routing zdarma, R2 10 GB/měsíc zdarma.

## Struktura

```
src/
  config/site.ts         firemní údaje, kontakty, navigace
  config/pricing.ts      ceník a parametry kalkulačky
  data/services.ts       8 služeb (texty, FAQ, ceny, klíčová slova)
  data/regions.ts        4 kraje
  data/cities.ts         43 měst (části, okolní obce, vzdálenost, unikátní texty)
  data/reviews.ts        recenze (DEMO)
  content/radce/*.md     články rádce
  pages/[slug].astro     služby + kraje + města (ploché SEO URL)
  components/pages/      šablony ServicePage / RegionPage / CityPage
  components/Header.astro  menu (desktop dropdowny, mobilní panel)
  scripts/lead-form.ts   formulář (kroky, validace, fotky)
  scripts/leads.ts       odeslání na /api/lead (zmenšení fotek, demo režim)
public/_headers          cache a bezpečnostní hlavičky na Cloudflare
worker/                  Cloudflare Worker: index.ts (API), lead.ts (validace, D1),
                         photos.ts (R2/Cloudinary), mail.ts (e-mail přes Email Routing)
wrangler.jsonc           konfigurace Workeru (assets, D1, R2, e-mail, limit)
scripts/wrangler-config.mjs  z GitHub proměnných vytvoří konfiguraci pro nasazení
```

Nové město přidáte jedním záznamem v `src/data/cities.ts`. Stránka, sitemap, menu, patička,
kalkulačka i formulář se vygenerují samy.

## SEO

- URL: `/vyklizeni-bytu/` (služby), `/olomoucky-kraj/` (kraje), `/vyklizeni-olomouc/` (města), `/radce/…`
- Unikátní title a description na všech stránkách, jeden H1, canonical na `https://vyklizeni4u.cz`, OG, sitemap, robots
- Schema.org: LocalBusiness, Service (areaServed City), FAQPage, BreadcrumbList, Article
- Stránky měst mají vlastní obsah (zástavba, místní tip, části města, obce, dojezd, cena dopravy)
- Lighthouse (mobil): výkon 98 · přístupnost 100 · best practices 100 · SEO 100

| Stránka | Hlavní klíčová slova |
|---|---|
| `/` | vyklízení bytů, vyklizení bytu a domu, odvoz starých věcí |
| `/vyklizeni-bytu/` | vyklizení bytu, vyklízení bytů, cena, po nájemníkovi |
| `/vyklizeni-domu/` | vyklizení domu, chalupy, chaty |
| `/vyklizeni-pozustalosti/` | vyklizení bytu po zemřelém, pozůstalosti |
| `/odvoz-starozitnosti-a-retro/` | odvoz starožitností, retro nábytku |
| `/odvoz-knih/` | odvoz knih, kam se starými knihami |
| `/odvoz-nabytku/` | odvoz nábytku, likvidace nábytku, odvoz krámů |
| `/vyklizeni-sklepu-pudy-garaze/` | vyklizení sklepa, půdy, garáže |
| `/vyklizeni-{mesto}/` | vyklizení bytu {město}, vyklízení {město} |
| `/cenik/` | cena vyklizení bytu, kolik stojí vyklizení |

### Po spuštění
- [ ] Google Search Console + sitemap `sitemap-index.xml`
- [ ] Seznam Webmaster + sitemap, profil na **Firmy.cz**
- [ ] **Google Business Profile** (Olomouc, oblast působnosti 4 kraje)
- [ ] Reálné recenze a fotky z realizací
