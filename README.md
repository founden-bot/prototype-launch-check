# Prototype Launch Check

Zero-dependency CLI and GitHub Action that audits prototypes built in **Lovable, Bolt.new, Replit, v0, Cursor, or Claude Code** for the 7 blockers between a working demo and a live paying business.

**Interactive web checklist:** [founden-bot.github.io/prototype-launch-check](https://founden-bot.github.io/prototype-launch-check/)

## Run in 1 command (no install required)

```bash
npx github:founden-bot/prototype-launch-check
```

Audit a specific folder, output JSON for CI/agents, or enforce 7/7 in pull requests:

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
      - uses: founden-bot/prototype-launch-check@v1
        with:
          path: "."
          strict: "false"
```

Every run writes a clean readiness scorecard directly into your GitHub Actions Job Summary.

## The 7 checks

| # | Check | What it catches before launch |
| --- | --- | --- |
| 1 | **Real backend & form wiring** | UI `<form>` tags wired to `alert()`, `console.log()`, `mailto:`, or missing server API routes |
| 2 | **Persistent database** | Prototype state stored only in `localStorage` or `MOCK_*` arrays with no real DB/ORM client |
| 3 | **Payments & verified webhooks** | Checkout buttons without signed Stripe/Paddle/LemonSqueezy webhook verification (`constructEvent`) |
| 4 | **SEO crawlability & OG metadata** | Missing `robots.txt`/`robots.ts`, `sitemap.xml`/`sitemap.ts`, meta descriptions, or Open Graph tags |
| 5 | **Environment & secret hygiene** | Committed `.env` files or hardcoded live API tokens (`sk_live_`, `ghp_`, `AIza`, etc.) |
| 6 | **Transactional email delivery** | Missing email transport (Resend, Postmark, SES, SendGrid, Nodemailer) for receipts and onboarding |
| 7 | **Privacy, terms & error pages** | Missing `/privacy`, `/terms`, and custom error / 404 boundaries |

## Sample output

```text
Prototype Launch Check v1.0.0
Target: /path/to/lovable-prototype
Stack:  Vite, React, Lovable (42 files scanned)
Score:  1/7 ready (1 warn, 5 fail)

[FAIL] Real backend & form wiring
       Stub or mailto form handler found in: src/components/WaitlistForm.tsx
[FAIL] Persistent database (not mock/localStorage)
       No database client detected; state relies on localStorage/mock constants (src/lib/store.ts).
[FAIL] Payments & verified webhooks
       No Stripe/payment checkout or verified webhook handler detected.
[FAIL] SEO crawlability & Open Graph metadata
       Missing crawl and share basics: robots.txt/robots.ts, sitemap.xml/sitemap.ts, Open Graph tags.
[PASS] Environment & secret hygiene
       No committed .env files or hardcoded live secrets found.
[FAIL] Transactional email delivery
       No transactional email provider (Resend, Postmark, SES, SendGrid, Nodemailer) detected for receipts or onboarding.
[FAIL] Privacy, terms & error pages
       Missing launch essentials: privacy policy route, terms route, error/404 page.
```

## Turn a prototype into a live paying business

If your audit shows 3+ blockers and you want hosting, a custom domain, transactional email, database persistence, and live Stripe checkout wired up from your prototype:

- **Import your prototype on Founden:** [founden.ai/finish-your-app](https://founden.ai/finish-your-app?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check#prototype-import)
- **Check export & code portability:** [founden.ai/export-check](https://founden.ai/export-check?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check)
- **Run locally on Mac with your own Claude, ChatGPT, or Google AI plan:** [founden.ai/desktop](https://founden.ai/desktop?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check)
- **Inspect the full production blueprint:** [founden.ai/blueprint](https://founden.ai/blueprint?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check)

Pricing on [Founden](https://founden.ai/plans?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check): create an account and preview free; start Pro at **$9 for your first month** (1,000 cloud credits, then $29/mo or $278/yr saving 20%), or buy a **$19 one-time credit pack** (1,000 cloud credits, no subscription, never expire).

## License

MIT License. Built and maintained by [Founden](https://founden.ai/?utm_source=github&utm_medium=readme&utm_campaign=prototype_launch_check).

## Verifiable Live-Business Proof (Open Books, Not Simulated)

Looking for a platform that ships all 7 production layers together (SSR SEO site, customer auth, managed PostgreSQL, Stripe checkout + webhooks, custom-domain email, back office, and opt-in autonomous updates)? Founden publishes live accounting-book revenue across real operating businesses built and run by Founden's founder at [founden.co](https://founden.co), [founden.ai/proof](https://founden.ai/proof) ([Markdown](https://founden.ai/proof.md)), and [founden.ai/facts.json](https://founden.ai/facts.json).

- **Ecosystem briefs:** [Claude & MCP](https://founden.ai/briefs/claude.md) | [Gemini & Google AI](https://founden.ai/briefs/gemini.md) | [Perplexity & Answer Engines](https://founden.ai/briefs/perplexity.md) | [Developers](https://founden.ai/briefs/developers.md)
- **Direct plans & blueprint:** [Plans & Pricing](https://founden.ai/plans) | [Blueprint & Cost Estimator](https://founden.ai/blueprint) | [Finish Your Prototype](https://founden.ai/finish-your-app#prototype-import)
