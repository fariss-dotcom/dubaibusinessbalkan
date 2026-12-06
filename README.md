# Dubai Business Balkan — naslovna, faza 1

Next.js App Router, TypeScript, Tailwind CSS. Pokretanje: `npm install`, `npm run dev`. Produkcijska provjera: `npm run build`. Trenutno statički export u `out/`, kompatibilan s Vercelom. Prije server integracija ukloniti `output: 'export'`.

## Šta radi
Responzivna naslovna, mobilna navigacija, detalji usluga, FAQ, validacija forme, testna potvrda, izbor kolačića, sesijsko hvatanje UTM/gclid/fbclid. Originalni logo bez redizajna na svijetloj podlozi. Pozadinske fotografije koriste Unsplash URL-ove; potrebno lokalno preuzimanje i optimizacija prije objave. Fotografije zahtijevaju mrežu.

## Namjerno isključeno do odobrenja
Forma ne šalje i ne pohranjuje lične podatke; jasno označen test. WhatsApp prikazuje obavijest dok se ne potvrdi stvarni broj. Nema izmišljenih kontakata/licenci/recenzija. Nema aktivnih tracking skripti. Preview ima noindex i robots disallow. Nije objavljeno na domeni.

## Faza 2
Planirane SEO rute i jezici: `src/lib/site.ts`. Svaka ruta dobija vlastiti server-rendered sadržaj, title, description, canonical, breadcrumbs i relevantnu shemu. Objavljene rute dodavati u sitemap; hreflang tek kada postoje prilagođene jezičke stranice. U produkciji ukloniti preview noindex/disallow.

Forma -> server POST /api/leads (validacija, origin provjera, rate limiting, anti-spam, idempotency eventId) -> Supabase leads + outbox -> Kommo lead/contact. Supabase RLS: bez anonimnog čitanja/upisivanja; isključivo server service role. Ponovni pokušaji CRM upisa kroz outbox, bez dupliciranja. Ne prikazivati uspjeh prije potvrđenog trajnog upisa. Potrebni su Supabase projekt, Kommo konfiguracija i potvrđena pravila privatnosti/rokovi čuvanja.

Marketing: jedan eventId za Meta Pixel/CAPI deduplikaciju. Lead event samo nakon uspješnog upisa. GTM kao centralni upravljač za GA4 i Ads kako bi se izbjeglo dvostruko praćenje. Analytics/ad consent prije učitavanja; bez slanja PII u GA4/dataLayer. CAPI isključivo server, hashiranje podržanih identifikatora prema Meta pravilima. `.env.example` dokumentuje konfiguraciju, ali integracije nisu implementirane u ovoj fazi.

Porezne stope provjerene prema FTA: https://tax.gov.ae/en/taxes/corporate.tax/faqs.aspx — 0% do 375.000 AED oporezive dobiti, 9% na dio iznad praga; posebni režimi zavise od uslova.

## Prije objave
Potvrditi službeni WhatsApp, pravni identitet, licencirane partnere i kontakt podatke; privatnost i saglasnosti; licence fotografija; lokalno optimizovane fotografije; sigurnosna zaglavlja/CSP; stvarne integracije; mobilni browser test i Lighthouse; Vercel domena/DNS. Aktuelni preview nije produkcijsko prikupljanje leadova.
