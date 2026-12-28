#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const VERSION = "1.1.0";
const IGNORE_DIRS = new Set([
  "node_modules",
  ".git",
  ".next",
  "dist",
  "build",
  "out",
  "coverage",
  ".turbo",
  ".vercel",
  ".cache",
  ".svelte-kit",
  "__pycache__",
  ".venv",
  "venv",
]);

const CODE_EXTS = new Set([
  ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".json", ".yaml", ".yml",
  ".vue", ".svelte", ".astro", ".html", ".py", ".rb", ".go", ".php", ".dart", ".css",
]);

function parseArgs(argv) {
  const opts = { target: ".", json: false, strict: false, help: false, version: false };
  for (const arg of argv) {
    if (arg === "--json") opts.json = true;
    else if (arg === "--strict") opts.strict = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--version" || arg === "-v") opts.version = true;
    else if (!arg.startsWith("-")) opts.target = arg;
  }
  return opts;
}

function walkFiles(rootDir, maxFiles = 2500) {
  const files = [];
  function walk(dir) {
    if (files.length >= maxFiles) return;
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (files.length >= maxFiles) break;
      const full = path.join(dir, entry.name);
      const rel = path.relative(rootDir, full).replace(/\\/g, "/");
      if (entry.isDirectory()) {
        if (IGNORE_DIRS.has(entry.name)) continue;
        walk(full);
      } else if (entry.isFile()) {
        files.push({ full, rel, name: entry.name, ext: path.extname(entry.name).toLowerCase() });
      }
    }
  }
  walk(rootDir);
  return files;
}

function safeRead(filePath, maxBytes = 150000) {
  try {
    const stat = fs.statSync(filePath);
    if (stat.size > maxBytes) {
      const fd = fs.openSync(filePath, "r");
      const buf = Buffer.alloc(maxBytes);
      fs.readSync(fd, buf, 0, maxBytes, 0);
      fs.closeSync(fd);
      return buf.toString("utf8");
    }
    return fs.readFileSync(filePath, "utf8");
  } catch {
    return "";
  }
}

function detectStack(rootDir, files, contents) {
  const tags = [];
  const pkgFile = files.find((f) => f.rel === "package.json");
  let deps = {};
  if (pkgFile) {
    try {
      const pkg = JSON.parse(safeRead(pkgFile.full));
      deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
    } catch {}
  }
  const hasMatch = (re) => {
    for (const text of contents.values()) {
      if (re.test(text)) return true;
    }
    return false;
  };
  if (deps.next) tags.push("Next.js");
  if (deps.vite) tags.push("Vite");
  if (deps.react && !deps.next) tags.push("React");
  if (deps.astro) tags.push("Astro");
  if (deps.svelte) tags.push("Svelte");
  if (files.some((f) => f.rel === "pubspec.yaml")) tags.push("Flutter");
  if (hasMatch(/builtwithrocket\.new|img\.rocket\.new|static\.rocket\.new\/rocket-web\.js/i)) tags.push("Rocket.new");
  if (
    hasMatch(/cdn\.created\.app|createusercontent\.com|\.created\.app|__create/i) ||
    files.some((f) => f.rel.includes("__create"))
  ) {
    tags.push("Anything (Create.xyz)");
  }
  if (deps["@base44/sdk"] || hasMatch(/@base44\/sdk|base44\.com/i)) tags.push("Base44");
  if (deps["lovable-tagger"]) tags.push("Lovable");
  if (files.some((f) => f.rel.startsWith(".bolt/"))) tags.push("Bolt.new");
  if (files.some((f) => f.rel === ".replit" || f.rel === "replit.nix")) tags.push("Replit");
  if (files.some((f) => f.rel === "components.json") && deps["lucide-react"]) tags.push("shadcn/v0");
  if (files.some((f) => f.rel === "CLAUDE.md")) tags.push("Claude Code");
  if (tags.length === 0 && files.some((f) => f.ext === ".py")) tags.push("Python");
  if (tags.length === 0) tags.push("Web Prototype");
  return { tags, deps };
}

function runAudit(targetDir) {
  const absRoot = path.resolve(targetDir);
  if (!fs.existsSync(absRoot) || !fs.statSync(absRoot).isDirectory()) {
    throw new Error(`Target directory not found: ${absRoot}`);
  }

  const files = walkFiles(absRoot);
  const codeFiles = files.filter((f) => CODE_EXTS.has(f.ext));
  const contents = new Map();
  for (const f of codeFiles) {
    contents.set(f.rel, safeRead(f.full));
  }
  const { tags: stack, deps } = detectStack(absRoot, files, contents);

  const findMatches = (regex, limit = 5) => {
    const hits = [];
    for (const [rel, text] of contents.entries()) {
      if (regex.test(text)) {
        hits.push(rel);
        if (hits.length >= limit) break;
      }
    }
    return hits;
  };

  // 1. Forms & backend API wiring
  const hasApiRoutes = files.some((f) =>
    /(^|\/)(api|server|functions|supabase\/functions)\//i.test(f.rel) ||
    /route\.(ts|tsx|js|mjs)$/i.test(f.rel)
  );
  const hasServerActions = findMatches(/["']use server["']/).length > 0;
  const stubFormHits = findMatches(/onSubmit=\{[^}]*(alert\(|console\.log\(|TODO)/i);
  const mailtoFormHits = findMatches(/<form[^>]+mailto:/i);
  const hasForms = findMatches(/<form[\s>]/i).length > 0;

  let formsStatus = "pass";
  let formsDetail = "Backend routes or server actions detected with no stub form handlers.";
  if (stubFormHits.length > 0 || mailtoFormHits.length > 0) {
    formsStatus = "fail";
    formsDetail = `Stub or mailto form handler found in: ${[...stubFormHits, ...mailtoFormHits].slice(0, 3).join(", ")}`;
  } else if (!hasApiRoutes && !hasServerActions) {
    formsStatus = hasForms ? "fail" : "warn";
    formsDetail = hasForms
      ? "Forms exist in UI, but no server API routes or server actions were detected."
      : "No server API routes or backend handlers detected (static frontend only).";
  }

  // 2. Persistent database & auth vs browser mocks
  const dbDepNames = [
    "prisma", "@prisma/client", "drizzle-orm", "mongoose", "mongodb", "pg", "postgres",
    "@supabase/supabase-js", "firebase", "firebase-admin", "@neondatabase/serverless",
    "convex", "@libsql/client", "better-sqlite3", "typeorm", "sequelize",
  ];
  const hasDbDep = dbDepNames.some((d) => Boolean(deps[d]));
  const hasDbFiles = files.some((f) => /schema\.prisma|drizzle\.config|supabase\/migrations|\.sql$/i.test(f.rel));
  const localStorageHits = findMatches(/localStorage\.(setItem|getItem)/);
  const mockDataHits = findMatches(/\b(MOCK_|SAMPLE_|DUMMY_)[A-Z0-9_]+\b/);

  let dataStatus = "pass";
  let dataDetail = "Persistent database client or schema detected.";
  if (!hasDbDep && !hasDbFiles) {
    dataStatus = localStorageHits.length > 0 || mockDataHits.length > 0 ? "fail" : "warn";
    const evidence = [...localStorageHits, ...mockDataHits].slice(0, 3).join(", ");
    dataDetail = evidence
      ? `No database client detected; state relies on localStorage/mock constants (${evidence}).`
      : "No database client or migration schema found in package.json or repo.";
  } else if (mockDataHits.length > 0) {
    dataStatus = "warn";
    dataDetail = `Database configured, but mock data constants still appear in: ${mockDataHits.slice(0, 3).join(", ")}`;
  }

  // 3. Payment & webhook verification
  const hasPaymentDep = Boolean(
    deps.stripe || deps["@stripe/stripe-js"] || deps["@paddle/paddle-node-sdk"] || deps["@lemonsqueezy/lemonsqueezy.js"]
  );
  const webhookVerifyHits = findMatches(/constructEvent|verifyWebhook|paddle.*webhook|x-signature|stripe-signature/i);
  const checkoutHits = findMatches(/checkout\.sessions\.create|buy\.stripe\.com|PaymentLink|createCheckout/i);

  let payStatus = "fail";
  let payDetail = "No Stripe/payment checkout or verified webhook handler detected.";
  if (webhookVerifyHits.length > 0) {
    payStatus = "pass";
    payDetail = `Verified payment webhook handling detected (${webhookVerifyHits[0]}).`;
  } else if (hasPaymentDep || checkoutHits.length > 0) {
    payStatus = "warn";
    payDetail = "Payment SDK or checkout link found, but no webhook signature verification (constructEvent) was detected.";
  }

  // 4. SEO, crawlability & social metadata
  const hasRobots = files.some((f) => /(^|\/)robots\.(txt|ts|js|mjs)$/i.test(f.rel));
  const hasSitemap = files.some((f) => /(^|\/)sitemap\.(xml|ts|js|mjs)$/i.test(f.rel));
  const hasMetaDesc = findMatches(/name=["']description["']|export\s+(const|async\s+function)\s+(metadata|generateMetadata)/i).length > 0;
  const hasOg = findMatches(/og:title|openGraph/i).length > 0;

  let seoStatus = "pass";
  let seoDetail = "robots, sitemap, and page/OG metadata detected.";
  const missingSeo = [];
  if (!hasRobots) missingSeo.push("robots.txt/robots.ts");
  if (!hasSitemap) missingSeo.push("sitemap.xml/sitemap.ts");
  if (!hasMetaDesc) missingSeo.push("meta description");
  if (!hasOg) missingSeo.push("Open Graph tags");
  if (missingSeo.length >= 3) {
    seoStatus = "fail";
    seoDetail = `Missing crawl and share basics: ${missingSeo.join(", ")}.`;
  } else if (missingSeo.length > 0) {
    seoStatus = "warn";
    seoDetail = `Partially configured; still missing: ${missingSeo.join(", ")}.`;
  }

  // 5. Environment & secret hygiene
  const committedEnvFiles = files
    .filter((f) => /^\.env(\.local|\.production|\.development)?$/i.test(f.name))
    .map((f) => f.rel);
  const hardcodedSecretHits = findMatches(
    /\b(sk_live_[0-9a-zA-Z]{16,}|rk_live_[0-9a-zA-Z]{16,}|ghp_[0-9a-zA-Z]{24,}|AIza[0-9A-Za-z_-]{30,}|xoxb-[0-9A-Za-z-]{20,})\b/
  );
  const hasEnvExample = files.some((f) => /^\.env\.(example|sample|template)$/i.test(f.name));

  let secretStatus = "pass";
  let secretDetail = "No committed .env files or hardcoded live secrets found.";
  if (hardcodedSecretHits.length > 0 || committedEnvFiles.length > 0) {
    secretStatus = "fail";
    const parts = [];
    if (committedEnvFiles.length > 0) parts.push(`env file present (${committedEnvFiles.join(", ")})`);
    if (hardcodedSecretHits.length > 0) parts.push(`possible live token in ${hardcodedSecretHits.slice(0, 3).join(", ")}`);
    secretDetail = `Secret exposure risk: ${parts.join("; ")}.`;
  } else if (!hasEnvExample) {
    secretStatus = "warn";
    secretDetail = "No hardcoded secrets found, but adding .env.example helps repeatable deploys.";
  }

  // 6. Transactional email delivery
  const emailDeps = ["resend", "postmark", "@sendgrid/mail", "nodemailer", "@aws-sdk/client-ses", "mailgun.js", "loops"];
  const hasEmailDep = emailDeps.some((d) => Boolean(deps[d]));
  const emailApiHits = findMatches(/api\.resend\.com|api\.postmarkapp\.com|sendEmail|sendTransacEmail|nodemailer/i);

  let emailStatus = "fail";
  let emailDetail = "No transactional email provider (Resend, Postmark, SES, SendGrid, Nodemailer) detected for receipts or onboarding.";
  if (hasEmailDep || emailApiHits.length > 0) {
    emailStatus = "pass";
    emailDetail = "Transactional email delivery integration detected.";
  }

  // 7. Legal pages & error resilience
  const hasPrivacy = files.some((f) => /privacy/i.test(f.rel));
  const hasTerms = files.some((f) => /terms/i.test(f.rel));
  const hasErrorBoundary = files.some((f) => /(^|\/)(error|not-found|404)\.(tsx|jsx|ts|js|html|astro|svelte)$/i.test(f.rel));

  let opsStatus = "pass";
  let opsDetail = "Privacy policy, terms, and error handling pages detected.";
  const missingOps = [];
  if (!hasPrivacy) missingOps.push("privacy policy route");
  if (!hasTerms) missingOps.push("terms route");
  if (!hasErrorBoundary) missingOps.push("error/404 page");
  if (missingOps.length >= 2) {
    opsStatus = "fail";
    opsDetail = `Missing launch essentials: ${missingOps.join(", ")}.`;
  } else if (missingOps.length === 1) {
    opsStatus = "warn";
    opsDetail = `Almost complete; missing: ${missingOps[0]}.`;
  }

  // 8. Portable hosting & sunsetting builder lock-in (Rocket.new Dec 31, Anything/Create.xyz Jan 4, Base44/Lovable/Bolt)
  const rocketHits = findMatches(
    /builtwithrocket\.new|img\.rocket\.new|static\.rocket\.new\/rocket-web\.js|aiIntegrations\/|rocket-shot/i
  );
  const anythingHits = findMatches(
    /cdn\.created\.app|createusercontent\.com|\.created\.app|ucarecdn\.com|__create\//i
  );
  const base44Hits = findMatches(/@base44\/sdk|base44\.auth|base44\.entities|base44\.integrations/i);
  const builderOgHits = findMatches(/lovable\.dev\/opengraph-image|bolt\.new\/static\/og/i);

  let lockInStatus = "pass";
  let lockInDetail = "No sunsetting builder hosts (Rocket.new, Anything/Create.xyz) or platform-locked runtime assets detected.";
  const urgentIssues = [];
  if (rocketHits.length > 0) {
    urgentIssues.push(`Rocket.new shutdown dependency (closes Dec 31, 2026) in ${rocketHits.slice(0, 3).join(", ")}`);
  }
  if (anythingHits.length > 0) {
    urgentIssues.push(`Anything/Create.xyz shutdown dependency (hosting ends Jan 4, 2027) in ${anythingHits.slice(0, 3).join(", ")}`);
  }
  if (base44Hits.length > 0) {
    urgentIssues.push(`Base44 proprietary SDK runtime lock-in in ${base44Hits.slice(0, 3).join(", ")}`);
  }
  if (urgentIssues.length > 0) {
    lockInStatus = "fail";
    lockInDetail = urgentIssues.join("; ") + ".";
  } else if (builderOgHits.length > 0) {
    lockInStatus = "warn";
    lockInDetail = `Builder-branded Open Graph asset still referenced in ${builderOgHits.slice(0, 3).join(", ")}.`;
  }

  const checks = [
    { id: "forms-backend", title: "Real backend & form wiring", status: formsStatus, detail: formsDetail },
    { id: "persistent-data", title: "Persistent database (not mock/localStorage)", status: dataStatus, detail: dataDetail },
    { id: "stripe-webhooks", title: "Payments & verified webhooks", status: payStatus, detail: payDetail },
    { id: "seo-metadata", title: "SEO crawlability & Open Graph metadata", status: seoStatus, detail: seoDetail },
    { id: "secret-hygiene", title: "Environment & secret hygiene", status: secretStatus, detail: secretDetail },
    { id: "transactional-email", title: "Transactional email delivery", status: emailStatus, detail: emailDetail },
    { id: "legal-and-ops", title: "Privacy, terms & error pages", status: opsStatus, detail: opsDetail },
    { id: "builder-lock-in", title: "Portable hosting & builder lock-in (Rocket.new / Anything / Base44)", status: lockInStatus, detail: lockInDetail },
  ];

  const score = checks.filter((c) => c.status === "pass").length;
  const warnings = checks.filter((c) => c.status === "warn").length;
  const failures = checks.filter((c) => c.status === "fail").length;

  return {
    version: VERSION,
    target: absRoot,
    filesScanned: files.length,
    stack,
    score,
    maxScore: checks.length,
    warnings,
    failures,
    checks,
    nextSteps: {
      finishYourApp: "https://founden.ai/finish-your-app?utm_source=github&utm_medium=cli&utm_campaign=prototype_launch_check#prototype-import",
      migrateApp: "https://founden.ai/migrate?utm_source=github&utm_medium=cli&utm_campaign=prototype_launch_check#app-export",
      exportCheck: "https://founden.ai/export-check?utm_source=github&utm_medium=cli&utm_campaign=prototype_launch_check",
      blueprint: "https://founden.ai/blueprint?utm_source=github&utm_medium=cli&utm_campaign=prototype_launch_check",
      desktop: "https://founden.ai/desktop?utm_source=github&utm_medium=cli&utm_campaign=prototype_launch_check",
    },
  };
}

function printHuman(report) {
  const badge = (s) => (s === "pass" ? "[PASS]" : s === "warn" ? "[WARN]" : "[FAIL]");
  console.log("");
  console.log(`Prototype Launch Check v${report.version}`);
  console.log(`Target: ${report.target}`);
  console.log(`Stack:  ${report.stack.join(", ")} (${report.filesScanned} files scanned)`);
  console.log(`Score:  ${report.score}/${report.maxScore} ready (${report.warnings} warn, ${report.failures} fail)`);
  console.log("");
  for (const c of report.checks) {
    console.log(`${badge(c.status)} ${c.title}`);
    console.log(`       ${c.detail}`);
  }
  console.log("");
  if (report.score < report.maxScore) {
    console.log("Ready to move off a closing builder or turn this prototype into a live paying business?");
    console.log(`  Migrate a Rocket.new / Anything .zip or live URL:         ${report.nextSteps.migrateApp}`);
    console.log(`  Browser-only .zip export inspector (free, no upload):     ${report.nextSteps.exportCheck}`);
    console.log(`  Import & ship (hosting + custom domain + email + Stripe): ${report.nextSteps.finishYourApp}`);
    console.log(`  Run locally on Mac with your own Claude/ChatGPT plan:     ${report.nextSteps.desktop}`);
  } else {
    console.log(`All ${report.maxScore} prototype-to-production checks passed.`);
    console.log(`  Full operating stack reference: ${report.nextSteps.blueprint}`);
  }
  console.log("");
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log("Usage: prototype-launch-check [path] [--json] [--strict] [--version]");
    console.log("");
    console.log("Audits Rocket.new, Anything (Create.xyz), Lovable, Bolt, Replit, v0, Cursor,");
    console.log("or Claude Code exports for the 8 blockers between a demo and a live business.");
    process.exit(0);
  }
  if (opts.version) {
    console.log(VERSION);
    process.exit(0);
  }
  try {
    const report = runAudit(opts.target);
    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      printHuman(report);
    }
    if (opts.strict && report.score < report.maxScore) {
      process.exit(1);
    }
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }
}

main();
