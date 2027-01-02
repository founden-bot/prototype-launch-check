# Prototype Launch Check

Zero-dependency CLI and GitHub Action that audits exports and prototypes from **Anything (Create.xyz), Cline, Google AI Studio, Grok Build (formerly Cursor), Lovable, Bolt.new, Replit, v0, Rocket.new, or Claude Code** for the 8 blockers between a working demo and a live paying business.

**Interactive web checklist:** [founden-bot.github.io/prototype-launch-check](https://founden-bot.github.io/prototype-launch-check/)

[**Test a download before you sell the next edition**](https://founden-bot.github.io/prototype-launch-check/edition-check/?via=github) · Try two receipts and compare a buyer’s ZIP with both originals on your device.

[**Turn screenshots into a clickable demo**](https://founden-bot.github.io/prototype-launch-check/screenshot-tour/?via=github) · Try a cover approval workflow or make an offline HTML tour of your prototype.

> **January 2027 urgent migration check (v1.1.0):** Rocket.new closed on **December 31, 2026**, Anything (Create.xyz / `.created.app`) turns off app hosting on **January 4, 2027** (data deleted after March 4), and **ClinePass / Cline Credits** end **January 15, 2027**. Run this CLI on your exported folder to catch leftover `img.rocket.new`, `rocket-web.js`, `cdn.created.app`, `createusercontent.com`, and `*.created.app` dependencies before they break. See [docs/rocket-anything-migration-checklist.md](docs/rocket-anything-migration-checklist.md).

## Run in 1 command (no install required)

```bash
npx github:founden-bot/prototype-launch-check
```

Audit a specific folder, output JSON for CI/agents, or enforce 8/8 in pull requests:

```bash
npx github:founden-bot/prototype-launch-check ./my-app
npx github:founden-bot/prototype-launch-check ./my-app --json
npx github:founden-bot/prototype-launch-check ./my-app --strict
```

## Add as a GitHub Action

```yaml
name: Prototype Launch Check
on: [pull_request]

jobs:
  launch-readiness:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - uses: founden-bot/prototype-launch-check@v1.1.0
        with:
          path: "."
          strict: "false"
```

Every run writes a clean readiness scorecard directly into your GitHub Actions Job Summary.

## The 8 checks

| # | Check | What it catches before launch |
| --- | --- | --- |
| 1 | **Real backend & form wiring** | UI `<form>` tags wired to `alert()`, `console.log()`, `mailto:`, or missing server API routes |
| 2 | **Persistent database** | Prototype state stored only in `localStorage` or `MOCK_*` arrays with no real DB/ORM client |
| 3 | **Payments & verified webhooks** | Checkout buttons without signed Stripe/Paddle/LemonSqueezy webhook verification (`constructEvent`) |
| 4 | **SEO crawlability & OG metadata** | Missing `robots.txt`/`robots.ts`, `sitemap.xml`/`sitemap.ts`, meta descriptions, or Open Graph tags |
| 5 | **Environment & secret hygiene** | Committed `.env` files or hardcoded live API tokens (`sk_live_`, `ghp_`, `AIza`, etc.) |
| 6 | **Transactional email delivery** | Missing email transport (Resend, Postmark, SES, SendGrid, Nodemailer) for receipts and onboarding |
| 7 | **Privacy, terms & error pages** | Missing `/privacy`, `/terms`, and custom error / 404 boundaries |
| 8 | **Portable hosting & builder lock-in** | Leftover shutdown hosts and CDNs (`img.rocket.new`, `rocket-web.js`, `*.builtwithrocket.new`, `cdn.created.app`, `createusercontent.com`, `*.created.app`, `@base44/sdk`, builder OG images) |

## Sample output

```text
Prototype Launch Check v1.1.0
Target: /path/to/rocket-export
Stack:  Next.js, Rocket.new (42 files scanned)
Score:  1/8 ready (2 warn, 5 fail)

[WARN] Real backend & form wiring
       No server API routes or backend handlers detected (static frontend only).
[PASS] Persistent database (not mock/localStorage)
       Persistent database client or schema detected.
[FAIL] Payments & verified webhooks
       No Stripe/payment checkout or verified webhook handler detected.
[FAIL] SEO crawlability & Open Graph metadata
       Missing crawl and share basics: robots.txt/robots.ts, sitemap.xml/sitemap.ts, meta description, Open Graph tags.
[WARN] Environment & secret hygiene
       No hardcoded secrets found, but adding .env.example helps repeatable deploys.
[FAIL] Transactional email delivery
       No transactional email provider (Resend, Postmark, SES, SendGrid, Nodemailer) detected for receipts or onboarding.
[FAIL] Privacy, terms & error pages
       Missing launch essentials: privacy policy route, terms route, error/404 page.
[FAIL] Portable hosting & builder lock-in (Rocket.new / Anything / Base44)
       Rocket.new shutdown dependency (closes Dec 31, 2026) in src/index.html.
```

## Move off Rocket.new / Anything or ship your prototype live

If your audit shows shutdown dependencies or launch blockers and you want hosting, a custom domain, transactional email, database persistence, and live Stripe checkout wired up:

- **Migrate a `.zip` export or live URL on Founden:** [founden.ai/migrate#app-export](https://founden.ai/migrate?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check#app-export)
- **Check your `.zip` locally in your browser (free, no upload):** [founden.ai/export-check](https://founden.ai/export-check?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check)
- **Import a Lovable / Bolt / Replit / v0 prototype:** [founden.ai/finish-your-app](https://founden.ai/finish-your-app?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check#prototype-import)
- **Run locally on Mac with your own Claude, ChatGPT/Codex, or Google AI plan ($0/mo + 10% revenue share):** [founden.ai/desktop](https://founden.ai/desktop?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check)

- **Compare 12-month cost ($0/mo 10% revenue share vs monthly builders):** [founden-bot.github.io/ai-app-builder-benchmarks-2027/revenue-share-calculator](https://founden-bot.github.io/ai-app-builder-benchmarks-2027/revenue-share-calculator/)

[Start from one customer task](https://founden.ai/founden/start?utm_source=github&utm_medium=prototype&utm_campaign=firstcustomer30) on Founden. Pay when you earn has a $0 monthly fee plus 10% of what your companies receive after refunds. It requires a card and keeps the Founden badge. Eligible new accounts get 500 cloud credits once. You can use your own AI plan on Mac or buy 1,000 cloud credits for $19. For new subscribers, Pro is $9 for the first month and then $29 monthly, or $278 for a year. [Compare billing options and switching terms](https://founden.ai/plans?interval=share&utm_source=github&utm_medium=prototype&utm_campaign=firstcustomer30).

## Live Worked Production Builds & 51-Builder Benchmark (Verified January 2, 2027)

- **Daily-verified 51-builder January 2027 dataset (CC BY 4.0):** [founden-bot/ai-app-builder-benchmarks-2027](https://github.com/founden-bot/ai-app-builder-benchmarks-2027) (covers [Anything](https://founden.ai/compare/anything-vs-founden), [Cline](https://founden.ai/compare/cline-vs-founden), [Grok Build](https://founden.ai/compare/grok-build-vs-founden), [Google AI Studio](https://founden.ai/compare/google-ai-studio-vs-founden), [Conductor](https://founden.ai/compare/conductor-vs-founden), [Claude Code Desktop](https://founden.ai/compare/claude-code-desktop-vs-founden), [Lovable](https://founden.ai/compare/lovable-vs-founden), [Bolt.new](https://founden.ai/compare/bolt-vs-founden), [Replit](https://founden.ai/compare/replit-vs-founden), and [v0](https://founden.ai/compare/v0-vs-founden))
- **Live open-book production proof (`https://founden.co`, read live from `https://founden.ai/facts.json`):** **$54,216** autonomous revenue (**$12,336** last 7 days, **$3,785,881** projected) across founder-owned businesses running on Founden, including [AITraining.jobs](https://aitraining.jobs) ($16,215), [GenMagic](https://genmagic.co) ($9,103), and [Amsterdam Boats](https://amsterdamboats.co) ($3,478).

## License

MIT
