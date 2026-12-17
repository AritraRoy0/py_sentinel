# PySentinel front end

Next.js 16 (App Router, Cache Components) with Tailwind CSS 4. It talks to the Django API in `../backend`.

## Run locally

```
npm install
npm run dev
```

Open http://localhost:3000. The Django server must be running on the address in `.env.local`:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Before committing, run `npm run lint` and `npm run build`.

## Pages

| Address | What it is |
|---|---|
| `/` | Upload form (the scanner), how it works, what is checked, privacy, questions and answers |
| `/report/<id>` | A saved report, loaded in the browser. Never indexed by search engines |
| `/rules`, `/rules/<slug>` | The public rule catalog (FR-16), prerendered at build time |
| `/about` | How a scan works, what is stored, and the limits of the scan |

## The rule catalog

`lib/rules.json` is generated from the rule files in `backend/scans/rules/`. Do not edit it by hand. After
changing a rule, run this from `backend/`:

```
python manage.py export_rules
```

A backend test fails while the JSON is out of date.

## Search engines

- Each public page sets its title, description, canonical address and sharing card with `pageMetadata()` in
  `lib/site.ts`.
- The site address comes from `NEXT_PUBLIC_SITE_URL` if it is set. Otherwise it uses the production domain
  that Vercel provides at build time.
- `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts`, `app/opengraph-image.tsx` and the icons in `app/` are
  served as `/sitemap.xml`, `/robots.txt` and so on.
- Report pages send `noindex` both as a meta tag and as an `X-Robots-Tag` header (`next.config.ts`).
- `proxy.ts` returns a real 404 status for rule addresses that do not exist.
