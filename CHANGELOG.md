# Changelog

Všechny důležité změny webu. Verze podle [SemVer](https://semver.org/lang/cs/):
**MAJOR**: zásadní přestavba · **MINOR**: nová funkce nebo sekce · **PATCH**: oprava a drobnost.
Verze je v `package.json` a v patičce webu (`v1.2.0`). Volitelně ji lze označit v GitHub → Releases tagem `vX.Y.Z`.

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
