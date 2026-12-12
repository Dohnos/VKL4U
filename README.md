# Vyklizeni4U – web pro poptávky vyklízení

Statický web **vyklizeni4u.cz** v Astro: vyklízení bytů, domů a pozůstalostí s odvozem starožitností,
knih, retro věcí a starých krámů. Poptávky se ukládají do **Firebase Firestore**, web běží na
**Firebase Hosting** (do té doby náhled na GitHub Pages).

📒 Stav projektu a rozhodnutí: [`PROJECT.md`](PROJECT.md) · 📝 Historie verzí: [`CHANGELOG.md`](CHANGELOG.md)

```bash
npm install
npm run dev          # http://localhost:4321 (formulář v demo režimu)
npm run check        # kontrola typů
npm run build        # výstup do dist/
npm run test:rules   # test pravidel Firestore/Storage v emulátoru (vyžaduje Javu)
npm run deploy       # ruční nasazení na Firebase (po `npx firebase-tools login`)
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

## Nasazení na Firebase

### 1. Firebase projekt
1. [console.firebase.google.com](https://console.firebase.google.com) → **Create project** (např. `vyklizeni4u`).
2. **Build → Firestore Database → Create database**, lokace **europe-west3 (Frankfurt)**, *production mode*.
3. *(volitelné, tarif Blaze)* **Build → Storage → Get started**, stejná lokace. Umožní nahrávat fotky z formuláře.
4. **Project settings → General → Your apps → Web (`</>`)**: zaregistrujte aplikaci a zkopírujte
   `apiKey`, `projectId` a `storageBucket`.
5. **Build → Hosting → Get started** (aktivace hostingu).
6. V `.firebaserc` přepište `vyklizeni4u` na skutečné ID projektu.

### 2. Automatické nasazení z GitHubu
1. **Google Cloud Console → IAM → Service accounts** (projekt Firebase) → *Create service account*
   s rolemi **Firebase Admin** a **Service Usage Consumer** → *Keys → Add key → JSON*.
2. GitHub repo → **Settings → Secrets and variables → Actions**:
   - **Secret** `FIREBASE_SERVICE_ACCOUNT` = celý obsah JSON klíče
   - **Variables** `PUBLIC_FIREBASE_API_KEY`, `PUBLIC_FIREBASE_PROJECT_ID`,
     volitelně `PUBLIC_FIREBASE_STORAGE_BUCKET`, `PUBLIC_GA_ID`, `PUBLIC_SKLIK_RETARGETING_ID`,
     a až bude vše hotové `PUBLIC_SITE_LAUNCHED=true`
3. Push do `main` → workflow `.github/workflows/build-deploy.yml` provede kontrolu, build a
   `firebase deploy` (hosting + pravidla Firestore, a pravidla Storage, pokud je nastaven bucket).

Dokud secret `FIREBASE_SERVICE_ACCOUNT` neexistuje, workflow nasazuje náhled na
**https://dohnos.github.io/VKL4U/** (GitHub Pages). Po přechodu na Firebase lze Pages v nastavení repa vypnout.

### 3. Doména
1. **Hosting → Add custom domain** → `vyklizeni4u.cz` (a `www.vyklizeni4u.cz`). Firebase zobrazí DNS záznamy
   (TXT pro ověření + A záznamy), ty zadejte u registrátora.
2. Přidejte i `vyklizim4u.cz` s volbou **Redirect** na `vyklizeni4u.cz`.
3. SSL certifikát vystaví Firebase automaticky (do 24 h).

### 4. Kde najdu poptávky
**Firestore Database → kolekce `leads`**: každá poptávka obsahuje službu, město, velikost, poznámku,
kontakt, odhad z kalkulačky, stránku, ze které přišla, a UTM. Fotky jsou ve **Storage → `leads/{id}/`**.
Upozornění e-mailem lze doplnit (Cloud Function nebo rozšíření *Trigger Email*, obojí vyžaduje Blaze).

### Bezpečnost
- Web smí do Firestore jen **vytvořit** poptávku. Pravidla kontrolují povolená pole, délky, telefon,
  `status == 'new'` a čerstvé `createdAt`. Číst a mazat může jen přihlášený admin (custom claim `admin`).
- Storage přijme jen `leads/{id}/foto-N.jpg`, obrázek do 5 MB.
- `npm run test:rules` ověří 10 scénářů (povolené i zakázané zápisy) v emulátoru.
- `apiKey` Firebase není tajný. Pro ochranu proti spamu doporučujeme zapnout **App Check**.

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
  scripts/leads.ts       uložení do Firestore/Storage (REST, bez SDK)
firebase/                pravidla Firestore + Storage, indexy, test pravidel
firebase.json            hosting (cache, bezpečnostní hlavičky) + pravidla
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
