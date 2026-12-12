# Changelog

Všechny důležité změny webu. Verze podle [SemVer](https://semver.org/lang/cs/):
**MAJOR**: zásadní přestavba · **MINOR**: nová funkce nebo sekce · **PATCH**: oprava a drobnost.
Verze je v `package.json` a v patičce webu (`v1.3.0`). Volitelně ji lze označit v GitHub → Releases tagem `vX.Y.Z`.

## [1.3.0] – 2026-12-12

### Změněno
- **Hosting a databáze na Cloudflare místo Firebase.** Jeden Worker obsluhuje statický web (assets)
  i API `/api/lead`. Poptávky se ukládají do **D1** (`vyklizeni4u-db`, EU).
- Formulář posílá poptávku na `/api/lead` (multipart s fotkami zmenšenými na 1600 px).
- Nahrávání fotek je zase vždy dostupné.
- Stránka s poděkováním ukazuje číslo poptávky (`V4U-XXXXXX`).

### Přidáno
- E-mail o každé poptávce přes **Cloudflare Email Routing** (`send_email`), fotky v příloze, Reply-To na zákazníka.
- Fotky do **R2** nebo **Cloudinary** (podepsaný upload z Workeru), volba proměnnou `PHOTO_STORAGE`.
- Ochrana proti spamu: limit 5 odeslání/min z IP, kontrola původu, skryté pole, volitelně **Turnstile**.
- `GET /api/status`: přehled zapnutých služeb pro kontrolu nastavení.
- `public/_headers` (cache, bezpečnostní hlavičky), `wrangler.jsonc`, `scripts/wrangler-config.mjs`.
- Skripty `npm run cf:dev`, `cf:types`; `npm run check` kontroluje i Worker.
- Workflow nasazuje na Cloudflare (při `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID`), jinak GitHub Pages.

### Odstraněno
- Firebase: `firebase.json`, `.firebaserc`, `firebase/` (pravidla, test), proměnné `PUBLIC_FIREBASE_*`.

## [1.2.0] – 2026-12-12

### Opraveno
- **Menu na mobilu a tabletu bylo prázdné.** `backdrop-blur` na hlavičce vytvářel containing block,
  takže se panel s `position: fixed` zmenšil na výšku 41 px.

### Přidáno
- Nové menu: na desktopu rozbalovací nabídky **Služby** (8 služeb s ikonami a popisem) a **Lokality**
  (4 kraje s městy). Na mobilu celoobrazovkový panel se službami, kraji (rozbalovací) a kontakty,
  se zamčeným scrollem a zavíráním klávesou Esc.
- Příprava na **Firebase Hosting + Firestore**: `firebase.json` (cache a bezpečnostní hlavičky),
  `.firebaserc`, indexy, workflow nasadí na Firebase automaticky po přidání service accountu.
- Test bezpečnostních pravidel proti emulátoru: `npm run test:rules` (10 scénářů).
- Verze webu v patičce, `CHANGELOG.md`, `PROJECT.md`.
- Bez Firebase Storage (tarif Blaze) formulář nenabízí nahrání fotek a odkáže na WhatsApp a e-mail.

### Odstraněno
- Cloudflare (Worker, D1, R2, Turnstile) a proměnné `PUBLIC_LEADS_PROVIDER` a `PUBLIC_CF_*`.

## [1.1.0] – 2026-12-12

### Přidáno
- Nasazení na GitHub Pages i bez vlastní domény (podsložka `/VKL4U/`): odkazy, assety a přesměrování.
- Kontrola typů (`astro check`) v CI.

## [1.0.0] – 2026-12-12

### Přidáno
- První verze webu v Astro: úvod, 8 služeb, 4 kraje, 43 měst, ceník s kalkulačkou, 3krokový
  poptávkový formulář s fotkami, rádce (3 články), reference, kontakt, GDPR a cookies.
- SEO: unikátní title a description, schema.org (LocalBusiness, Service, FAQPage, BreadcrumbList,
  Article), sitemap, robots, OG obrázek. Lighthouse 98/100/100/100.
- Černobílý design s lineart ilustracemi a automatickou výměnou za fotky v `src/assets/photos/`.
