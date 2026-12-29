# Migrating Off Rocket.new (Dec 31, 2026) and Anything / Create.xyz (Jan 4, 2027)

Two AI app builders are shutting down hosting within days of each other:

- **Rocket.new (formerly DhiWise):** shuts down completely on **December 31, 2026**. Hosted apps, custom domains pointed at Rocket, downloads, GitHub sync, `img.rocket.new` image URLs, and `static.rocket.new/rocket-web.js` go offline.
- **Anything (formerly Create.xyz / `.created.app`):** switches off hosting and `.created.app` addresses on **January 4, 2027**. Exports remain downloadable at `anything.com/migrate` until permanent deletion on **March 4, 2027**.

## 1. Audit your exported code in one command

Unzip your download and run:

```bash
npx github:founden-bot/prototype-launch-check ./your-exported-app
```

Check #8 flags leftover shutdown dependencies before they break in production:

- **Rocket.new:** `*.builtwithrocket.new`, `img.rocket.new`, `static.rocket.new/rocket-web.js`, and Flutter/web `aiIntegrations/*` references.
- **Anything (Create.xyz):** `*.created.app`, `cdn.created.app`, `createusercontent.com`, `ucarecdn.com`, and `__create/` runtime hooks.
- **Other builders:** Base44 proprietary SDK hooks (`@base44/sdk`, `base44.auth`, `base44.entities`) and builder-hosted Open Graph images.

## 2. Inspect your `.zip` locally (without uploading)

If you have not unzipped your export yet, check what is present and what is missing (database dumps, images, placeholder env vars, silent contact forms) locally in your browser:

- **Browser-only `.zip` inspector (free, no account):** [founden.ai/export-check](https://founden.ai/export-check?utm_source=github&utm_medium=docs&utm_campaign=rocket_anything_migration)

## 3. What carries over vs what needs action

### Rocket.new exports
- **Supabase stays intact:** Rocket web apps connect to your own Supabase project. Existing user accounts, passwords, and rows stay where they are. Update Authentication > URL Configuration in Supabase once your new host URL is live.
- **Environment variables:** Rocket downloads replace secrets with placeholders. Copy your real keys before deploying.
- **Hosted images:** Replace any `img.rocket.new` URLs with local assets or your own object storage before December 31.
- **Full step-by-step guide:** [Rocket.new shutting down: move your app by Dec 31, 2026](https://founden.ai/articles/rocket-new-shutting-down-move-your-app-by-dec-31-2026?utm_source=github&utm_medium=docs&utm_campaign=rocket_anything_migration)

### Anything (Create.xyz) exports
- **Database dump & images:** Export from `anything.com/migrate`. Large databases can be omitted with a note inside the zip; verify the SQL dump and any `createusercontent.com` / `ucarecdn.com` images are saved.
- **Zero-downtime domain move:** Keep your current site online while deploying the new host, verify ownership with your new host's TXT record (for example `_vercel`), then switch DNS.
- **Full step-by-step guide:** [Anything is shutting down: move your app by Jan 4, 2027](https://founden.ai/articles/anything-is-shutting-down-move-your-app-by-jan-4-2027?utm_source=github&utm_medium=docs&utm_campaign=rocket_anything_migration)

## 4. Rebuild and host from your `.zip` or live URL

If you want hosting, Postgres/Supabase continuity, custom domain, transactional email, and Stripe billing wired up from your `.zip` export or live web address:

- **Migrate on Founden:** [founden.ai/migrate#app-export](https://founden.ai/migrate?utm_source=github&utm_medium=docs&utm_campaign=rocket_anything_migration#app-export)
- Preview a first look free before paying; Pro is **$9 for your first month** (1,000 credits, then $29/mo, cancel anytime) or **$19 once** (1,000 credits, no subscription).
- **Start with $0/mo (10% of revenue when you earn, 200 starter cloud credits):** [founden.ai/plans](https://founden.ai/plans?utm_source=github&utm_medium=docs&utm_campaign=rocket_anything_migration) | [Break-Even Calculator](https://founden-bot.github.io/ai-app-builder-benchmarks-2027/revenue-share-calculator/)
