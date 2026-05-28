# FanVerse

SaaS tout-en-un pour fans Kpop — collection photocards, streaming, alertes concerts, fan projects.

Stack : **Next.js 14** · **Supabase** · **Stripe** · **next-intl** · **Tailwind + shadcn/ui**

## Prérequis

- Node.js 18+
- Compte [Supabase](https://supabase.com)
- Compte [Stripe](https://stripe.com) (USD + EUR)
- Compte [eBay Developer](https://developer.ebay.com) (Semaine 1, J2-4)

## Installation

```bash
cd fanverse
npm install
cp .env.example .env.local
# Remplir .env.local avec vos clés API
npm run dev
```

Ouvrir [http://localhost:3000/en](http://localhost:3000/en) ou [http://localhost:3000/fr](http://localhost:3000/fr).

## Configuration Supabase

1. Créer un projet sur [supabase.com](https://supabase.com)
2. Copier **Project URL** et **anon key** dans `.env.local`
3. Exécuter le schéma initial :
   - Supabase Dashboard → SQL Editor
   - Coller le contenu de `supabase/migrations/001_initial_schema.sql`
   - Run

## Configuration Stripe

1. Créer 4 produits/prix dans Stripe Dashboard :
   - Fan Premium USD ($14.99/mo)
   - Fan Premium EUR (€12.99/mo)
   - Fan Pro USD ($24.99/mo)
   - Fan Pro EUR (€21.99/mo)
2. Copier les Price IDs dans `.env.local`
3. Configurer le webhook : `POST /api/stripe/webhook`

## Structure du projet

```
fanverse/
├── messages/          # i18n EN + FR
├── src/
│   ├── app/
│   │   ├── [locale]/  # Pages localisées
│   │   └── api/       # Routes API (Stripe, etc.)
│   ├── components/    # UI components
│   ├── i18n/          # next-intl config
│   ├── lib/           # Supabase, Stripe clients
│   └── types/         # TypeScript types
└── supabase/
    └── migrations/    # Schéma SQL
```

## Roadmap Semaine 1

| Jour | Tâche | Statut |
|------|-------|--------|
| J1 | Next.js + Supabase + Stripe + next-intl | ✅ |
| J2-4 | DB + Collection Tracker + scraper eBay | ⏳ |
| J5-7 | Wishlist + profil public + Stripe Checkout | ⏳ |

## Scripts

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de dev |
| `npm run build` | Build production |
| `npm run start` | Serveur production |
| `npm run lint` | ESLint |

## Clés API requises

Voir `.env.example` pour la liste complète. Envoie-moi tes clés quand tu es prêt :

- `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `STRIPE_SECRET_KEY` + `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- `STRIPE_PRICE_*` (4 price IDs)
- `EBAY_APP_ID` + `EBAY_CERT_ID` (Semaine 1 J2)
