# Guidewise

[![CI](https://github.com/mahak867/Guide-wise/actions/workflows/ci.yml/badge.svg)](https://github.com/mahak867/Guide-wise/actions/workflows/ci.yml)

**Brand rules that run.** Guidewise checks marketing copy and creatives against a team's approved brand rules and dated facts before they are published. Every finding quotes the exact words and the rule it breaks. Every suggested fix is re-tested before it is offered. Risky content goes to the right reviewer, and a person approves the final version.

**Live: https://guidewise-kohl.vercel.app** · opens with no sign-in (a private demo workspace per visitor; optional sign-in for an organisation) · [2-minute walkthrough](https://guidewise-kohl.vercel.app/demo.webm) (recorded on 21 Nov 2026 from the live site)

**Winner, CodeNova India 2026.** Team **Guide Wise**: Mahak Fahad (backend and AI) and Roshini R (frontend and design), Chennai Institute of Technology · [who built what](docs/CONTRIBUTIONS.md) · Final product PDF: [`docs/round3/Guidewise_Round3.pdf`](docs/round3/Guidewise_Round3.pdf)

> **Going from demo to a real marketing team?** Read [**docs/PRODUCTION.md**](docs/PRODUCTION.md): what stays the same, what changes (sign-in, organisations, row-level security, a paid AI key), what it costs, and where it fits a team's day.

## In 60 seconds

**What it is.** A brand-governance reviewer for regulated marketing (the demo is PrepPath Academy, a fictional JEE/NEET coaching brand). The core loop: **draft → code checks and AI checks → cited findings with re-tested fixes → routed to the right reviewer → human approval with a fingerprinted record.** Numbers are always compared by code, never by AI, and a finding with no source in the draft is dropped.

**How to try it** (each path takes under a minute from the home page):

| Try | Path |
| --- | --- |
| The core loop | **Review the sample post** → open a finding (quote, rule, source, tested fix) → **Accept all** → **Submit for review** → act as Kavya (compliance), then Arjun (brand) → **Approve** → open the approval record |
| Round 3, improvement 1: change impact | **Facts and assets** → act as Meera → **Edit** on F-3 → change the figure → Save. The approved WhatsApp post that cites it goes back for re-approval |
| Round 3, improvement 2: API and MCP | **API** page → Create key → **Call check_draft** in the playground. Same findings as the app, logged in the audit trail |
| Round 3, improvement 3: campaign with AI vision | **New review → Use the sample campaign → Run review**. Price, date and promo-code mismatches across caption, creative, brochure and landing page; a person in a creative flagged for consent |
| Try to break it | **New review → Try a hard case**: seven drafts built to get past a checker |
| Watch it run | "Watch it run (2 min)" on the home page: the app plays the whole journey by itself in your own private workspace (review, fix and undo, two sign-offs, the receipt, a campaign, a fact change, the Results page), with a caption per step and Pause, Next and Stop. |

**What is measured.** Accuracy on 40 held-out drafts for each of two fictional brands, image and privacy evaluations, the AI helpers, a load test, and live test suites on every release (below). **What is not:** accuracy on real marketers' drafts (our test set is our own), use by real users (two outside students so far, see [known issue 13](docs/KNOWN_ISSUES.md)), and the AI helpers after their fixes.

## For judges: five things to check, a minute each

Full guide: [docs/START_HERE.md](docs/START_HERE.md).

1. **Accuracy, re-run live on two brands.** Open [Results](https://guidewise-kohl.vercel.app/results): the code-check evaluation runs again in front of you, on PrepPath and on a second, fictional health insurer (brand selector at the top).
2. **A live probe of the deployed site.** [Live site check](https://github.com/mahak867/Guide-wise/actions/workflows/live.yml) runs every morning on GitHub Actions against the deployed site: 290 checks of bad input, wrong roles, other workspaces, races, accounts, direct database access with the public key, and the three improvements end to end with a real MCP client (290 of 290 passed on 21 Nov).
3. **An MCP server and a REST API with the same findings as the app.** [API page](https://guidewise-kohl.vercel.app/developers): Create key, then Call check_draft, over REST or MCP; each call is in the audit trail.
4. **Change impact.** [Facts and assets](https://guidewise-kohl.vercel.app/facts): act as Meera, Edit F-3, change the figure, Save. Every draft that used F-3 is re-checked, and the approved post that cites it goes back for re-approval.
5. **The database is closed to the public key.** Only the server can read or write the tables; with the public key every read and write is refused (migration 011, checked by the probe's "public key" checks, threat T17 in [THREAT_MODEL.md](docs/THREAT_MODEL.md)).

## Screenshots

All taken from the live site on 21 Nov 2026 (`docs/round3/shots.mjs`, `docs/round3/shots-extra.mjs`).

| | |
| --- | --- |
| ![Home](docs/round3/img/01-home.png) Home: one next step, the sample post | ![Review](docs/round3/img/02-review.png) Review: findings quote the words and the rule, with re-tested fixes |
| ![Change impact](docs/round3/img/03-impact.png) Change impact: edit a fact, see every draft it touches | ![Re-approval](docs/round3/img/04-reapproval.png) An approved post sent back for re-approval, with the reason |
| ![API and MCP](docs/round3/img/05-api.png) API playground: check_draft returns the app's findings | ![Campaign](docs/round3/img/06-campaign.png) Campaign review: caption, creative and documents together |
| ![Vision](docs/round3/img/07-vision.png) AI vision flags a person for consent; the inspector outlines the problem | ![Documents](docs/round3/img/08-documents.png) Mismatched fee, date and code across documents |
| ![Insights](docs/round3/img/09-insights.png) Insights: dismissed rules and AI-drafted amendments | ![Bulk check](docs/round3/img/10-bulk.png) Bulk check of a content calendar |

## Architecture

```mermaid
flowchart LR
  subgraph Clients
    W[Web app<br/>Next.js 16, React 19]
    X[Chrome extension]
    M[AI writing tools<br/>MCP client]
  end
  W -->|x-workspace, role or sign-in token| P[proxy.ts<br/>membership check]
  X -->|API key| A[REST API /api/v1]
  M -->|API key| C[MCP server /api/mcp]
  P --> R[App API routes]
  R --> G[governance.ts]
  A --> G
  C --> G
  G --> E1
  subgraph E[Review engine]
    direction TB
    E1[1 Redact personal data] --> E2[2 Code checks: 31 rules, Facts Register]
    E2 --> E3[3-5 AI checks, vision, documents]
    E3 --> E4[6 Cross-source consistency]
    E4 --> E5[7 Verifier: no source, no flag]
    E5 --> E6[8 Fix re-test]
    E6 --> E7[9 Risk routing]
  end
  E3 -->|one adapter, fallback, cache| AI[(Claude / Groq / Gemini)]
  R --> DB[(Supabase Postgres<br/>10 migrations, approval-gate trigger,<br/>closed members and invites)]
  W -.->|OCR, palette, contrast, logo<br/>in the browser| W
```

Images are analysed in the browser (tesseract.js OCR, palette, WCAG contrast, logo matching), so no image text leaves the page unless AI vision is on. Only steps 3–5 use AI; numbers are always compared by code. Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Measured on our own test set

| 40 held-out drafts | Precision | Recall | Critical errors caught | Hard phrasings caught | Same result on a second run |
| --- | --- | --- | --- | --- | --- |
| Code checks only | 100% (93–100%) | 74% (63–83%) | 68% | 0 of 17 | n/a (no randomness) |
| Code + AI checks (live, Groq) | 92% (83–96%) | 98% (92–100%) | 100% | 17 of 17 | 83% |
| Second brand (Suraksha Health, insurance), 40 held-out drafts, code checks only | 97% (84–99%) | 79% (64–89%) | 67% | 0 of 8 | 10 of 10 clean drafts left alone (first held-out run 91% / 79%, 8 of 10 clean drafts left alone; an age and the approved helpline were read as figures, fixed after that run with drafts and labels unchanged); both brands together (80 drafts): precision 99% (93–100%), recall 76% (67–83%) |
| Suraksha Health, code and AI (verified run, 21 Nov; AI answered on 40 of 40 drafts) | 72% (57–83%) | 87% (73–94%) | 92% | 3 of 8 | 68%; 8 of 10 clean drafts left alone |

On a brand the AI was never tuned for, it caught more problems but raised more false alarms; every finding still needs a quoted source and a person's decision before anything blocks publication, and tuning per brand is on the roadmap (December pilot).

95% Wilson intervals. The set is 60 planted-error drafts (20 development, 40 held out), generated from a fixed seed; its fingerprint is shown on the live **Results** page, which re-runs the code checks on demand. The AI row ran twice on the live site with the answer cache off; the first run is reported. Four of its six false flags are the AI calling "cheapest" or "Best" an unsupported superlative where our answer key planted only the "cheap" term rule; we count them as false rather than change the key afterwards. **The numbers are optimistic because the same team wrote the rules and the drafts.**

| Other evaluation | Result |
| --- | --- |
| Images: 88 generated creatives with planted colour, contrast, logo (missing, small, crowded, recoloured, stretched), text-size and alt-text errors | 71 of 74 caught (96%), 0 false alarms in 302 clean checks; missed: a very dark off-palette brown, mist text on white (contrast 1.12) and 12 px small print |
| Privacy: personal data in 24 drafts, canaries in 3 confidential ones | 0 leaks in 144 AI prompts |
| AI helpers, live, **measured before the fixes** ([EVAL_HELPERS.md](docs/EVAL_HELPERS.md)) | Guide compiler: 16 of 17 expected rules, 7 of 8 planted problems warned, 0 false warnings. Rule amendment: 7 of 8 pass the code gate, but the dismissed text was still flagged after all 7 (fixed since; not yet re-measured) |
| Load test, live ([LOAD_TEST.md](docs/LOAD_TEST.md)) | 20 then 50 concurrent visitors through the creator journey, AI off: 980 requests, 0 failed |

**Tests** (latest full run on the live site, 21 Nov 2026): **349 unit tests**; a **22-step** browser journey; a **62-step** sweep of every page and control at desktop and phone size, with axe-core accessibility checks (**0 serious or critical issues across 30 page checks**); a **290-check** API probe (bad input, wrong roles, another visitor's workspace, accounts with forged roles and invites, the three improvements end to end with a real MCP client, and race checks); the Chrome extension end to end. Unit tests and the evaluation run in CI on every push; the probe also runs against the live site every morning (all 290 checks), and a nightly workflow re-runs the AI evaluation on PrepPath; first verified run, 21 Nov 2026 (AI answered on 40 of 40 drafts): precision 89.0% (79.8–94.3%), recall 98.5% (91.9–99.7%), 17 of 17 hard phrasings, 10 of 10 clean drafts left alone, 85.0% same result on both runs. Details: [docs/TESTING.md](docs/TESTING.md).

## Round 3: the three improvements we promised

1. **Change impact.** Change, expire or delete a fact, or change a rule, and every draft that used it is re-checked. An approved piece that no longer passes goes back for re-approval with the reason; the Impact panel lists everything touched; Insights shows each amended rule's dismissal rate before and after. *Tested live:* 6 probe checks.
2. **API and MCP server.** Scoped keys (shown once, stored hashed, revocable, rate-limited); `get_brief` (rules in force and only facts valid today) and `check_draft` (the same cited findings as the app) over REST and MCP; a playground and an audit trail. *Tested live:* 13 probe checks including a real MCP SDK client. Reference: [docs/API.md](docs/API.md).
3. **Campaign review with AI vision.** A caption, up to 4 creatives and up to 4 documents (pasted, PDF or Word, or read from a live web page) reviewed together: every check on every document; prices, figures, dates and promo codes compared across all of them; AI vision reads stylised text and flags people shown for a consent check, routed to compliance. *Tested live:* 5 campaign checks and 5 web-page-reader checks.

Each is tested against exactly the test we wrote down at Round 2 ([docs/TESTING.md](docs/TESTING.md)).

## Beyond the three promises

- **Bulk check** (`/bulk`): paste a content calendar or upload a CSV of up to 50 posts; a verdict per post in seconds, with no AI quota spent, a results CSV and "Open as a review".
- **Chrome extension** ([extension/](extension/README.md)): check selected text in LinkedIn, Gmail, X or any page through the API; reads a page only when clicked.
- **Read-only share links**: send an approved record outside the workspace; valid 30 days, revocable, only a hash stored.
- **Channel previews**: the draft as an Instagram caption, LinkedIn post, Facebook ad, WhatsApp message, email or page, with the cut marked and warnings for a disclaimer or call to action hidden after it.
- **Undo and keyboard review, with precedents**: undo a fix for 10 seconds; J/K, A, D, U, ?; each finding says how the team settled the same rule before.
- **Time-limited exceptions and dual sign-off**: only a reviewer grants an exception, which reopens when it expires; high-risk drafts need compliance, then brand.
- **Approval bound to the Brand Kit version, and a database approval gate**: approval re-checks against the current kit, and a trigger (migration 009) refuses approval while a violation is open.
- **Web page reader with hidden-text detection**: text a page hides from readers is labelled and checked; private and metadata addresses are refused.
- **Source passage per finding**: a finding of a rule compiled from a brand guide quotes the guide passage it came from, with its source, under "Why it was flagged".
- **31 Brand Kit rules**, each with its own flag and pass test sentences, including paid-partnership labels, offer end dates, competitor names and vague link text.
- **Security headers and a threat model**: CSP, no framing, HSTS; 17 threats, each mapped to the test that proves it ([THREAT_MODEL.md](docs/THREAT_MODEL.md)).
- **Load test** and **accessibility checks** (axe-core in every sweep), above.

## What runs

| Stage | What it does |
| --- | --- |
| 1 Redact | Emails, phones, Aadhaar, PAN and card numbers masked before any AI call; confidential drafts never sent |
| 2 Code checks | 31 Brand Kit rules and every figure compared with the Facts Register (subject first, then value; embargoed, expired and wrong-subject figures flagged) |
| 3–5 AI checks, vision, documents | One rule per call, run twice when it finds something; vision for text OCR missed and people shown; every check on each campaign document |
| 6 Consistency | Prices, figures, dates and promo codes compared across caption, creatives and documents, by code |
| 7 Verifier | A finding whose quote, rule or fact does not exist is dropped: no source, no flag |
| 8 Fix re-test | Every fix applied and checked again before it is offered |
| 9 Route and approve | A fixed table routes to brand or compliance; a person approves; the record carries a SHA-256 fingerprint and the Brand Kit version |
| Workflow | Image inspector outlines each creative's problems; select words in a draft to make them a rule; the review page updates live when a teammate acts; "Invite a teammate" makes a 7-day, revocable join link to the workspace |

Without any AI key, the code checks and the whole workflow still run, and the app says so. Area-by-area detail (image checks, Facts Register, Brand Kit, workflow, Insights, reliability): [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#features-in-detail).

## Changes from the Round 1 plan (summary)

- **AI provider:** planned on Claude; built as one adapter (Claude, Groq, Gemini) so judges get AI checks on free tiers.
- **Sign-in (optional):** Supabase Auth with email and password. Nobody has to sign in: the demo is still a private workspace per visitor. Signing up claims the current workspace as an organisation's (you become its manager); from then on only its members open it, each with the role stored for them, and invite links add members. Roles are enforced on the server either way.
- **Image review:** planned for Round 3; a first version shipped in Round 2 (palette, contrast, alt text, OCR, logo), and AI vision in Round 3.
- **Writing-style libraries** (alex, write-good): replaced by Brand Kit rules with test sentences.
- **Hands-on tests with students:** moved from Round 2 to Round 3; two outside students tested it (about 12 and 20 minutes); one found what happens after a review unclear at first, so New review now explains it (see [known issue 13](docs/KNOWN_ISSUES.md)).
- **Round 1 penalty figure** ("up to ₹10 lakh / ₹50 lakh"): withdrawn, because we could not confirm it.

Full table with reasons: [`docs/round2/SUBMISSION.md`](docs/round2/SUBMISSION.md).

## Documentation

[**From demo to a real team**](docs/PRODUCTION.md) · [Architecture](docs/ARCHITECTURE.md) · [Testing](docs/TESTING.md) · [Threat model](docs/THREAT_MODEL.md) · [Load test](docs/LOAD_TEST.md) · [AI helper evaluation](docs/EVAL_HELPERS.md) · [API and MCP](docs/API.md) · [Known issues](docs/KNOWN_ISSUES.md) · [Roadmap](docs/ROADMAP.md) · [Changelog](docs/CHANGELOG.md) · [Contributions](docs/CONTRIBUTIONS.md) · [Chrome extension](extension/README.md)

## Team

- **Mahak Fahad** (team leader): backend and AI/ML — review pipeline, Facts Register, visual checks, evaluation, API, database, deployment.
- **Roshini R:** frontend and design — directed the home page, the visual style and the review page ([details](docs/CONTRIBUTIONS.md)).

## Stack

Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS 4, Supabase Postgres, Vercel (functions in Mumbai, next to the database). Open source used: supabase-js, Model Context Protocol SDK, groq-sdk, @google/genai, Anthropic SDK, Zod, mammoth (DOCX), unpdf (PDF), tesseract.js (OCR), axe-core, Vitest, Playwright.

## Tests

```bash
npm test                                                         # 349 unit tests, including a deliberately wrong AI and fuzzing
npm run eval                                                     # accuracy on the held-out set (code checks)
npm run eval:images                                              # 88 creatives with planted colour, contrast, logo, text-size and alt-text errors
npm run eval:privacy                                             # personal data and confidential canaries never reach the AI
npm run eval:helpers                                             # the guide compiler and the rule-amendment helper, live (about 30 AI calls)
BASE_URL=https://guidewise-kohl.vercel.app npm run e2e           # 22-step journey
BASE_URL=https://guidewise-kohl.vercel.app npm run e2e:sweep     # 59 steps: every page and control, desktop and phone, with axe-core
BASE_URL=https://guidewise-kohl.vercel.app npm run e2e:api       # 290 checks: bad input, wrong roles, other workspaces, races, accounts
BASE_URL=https://guidewise-kohl.vercel.app npm run e2e:extension # the Chrome extension in Chromium against the live API
BASE_URL=https://guidewise-kohl.vercel.app VISITORS=20 npm run test:load  # concurrent visitors, AI off
```

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```

Apply the migrations in `supabase/migrations/` (001 to 010, in order) to a Supabase project first. The app seeds the PrepPath demo on first load. To check the setup, open `http://localhost:3000/api/health`: `database.ok` should be `true`, and `ai.chain` lists the AI services your keys switched on ("none" means rules-only mode, which still runs every code check and the whole workflow). Verified on a clean checkout: `npm ci`, `npm test` (all pass, no keys needed) and `npm run build`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_KEY` | Supabase project URL and publishable key |
| `GROQ_API_KEY`, `GEMINI_API_KEY`, `ANTHROPIC_API_KEY` | Optional; set any. Keys present are tried in turn, falling through on errors, timeouts or rate limits. With none, Guidewise runs in rules-only mode |
| `GROQ_MODEL`, `GROQ_BACKUP_MODEL`, `GEMINI_MODEL`, `GUIDEWISE_MODEL`, `GROQ_VISION_MODEL` | Optional model overrides (Groq defaults to `openai/gpt-oss-120b` with `openai/gpt-oss-20b` as backup, `off` to disable; Gemini defaults to `gemini-3.5-flash-lite`) |
| `EVAL_TOKEN` | Optional; protects the endpoint that measures AI accuracy |

## Limits, stated plainly

- **No sign-in.** Judges open the link directly and switch roles with "Acting as". Browsers never receive database credentials, and since migration 011 the public key cannot read or write any table: every read and write goes through our API (with a server-only key), which enforces the role rules and scopes each query to the visitor's random workspace ID, and the API probe checks that one workspace cannot read another's drafts. A real deployment adds sign-in and per-organisation row-level security ([PRODUCTION.md](docs/PRODUCTION.md)).
- **Our numbers come from our own test set.** Real marketers' drafts will be harder; the December pilot re-measures on them. The AI-helper numbers are from before their fixes.
- **Only two hands-on user tests** (two students; one found what happens after a review unclear at first); otherwise usability rests on our own browser tests at desktop and phone size.
- **Free AI tiers.** Heavy simultaneous use can hit rate limits; the review then continues with code checks and says so. The load test ran with AI off to keep the quota for judges.
- The logo check matches the logo file itself: a redrawn, recoloured or heavily stretched logo is reported as missing, and a reviewer can dismiss that with a reason. AI vision flags people shown for a consent check but does not recognise who they are.
- A PDF brochure is read as text; pictures inside it are not checked. The web page reader reads the HTML the server sends, so a page built entirely in JavaScript shows little text.
- Brand-name spelling catches case and spacing at capital letters ("Preppath", "Prep Path"), not every misspelling.
- The API rate limit is counted per server instance, so it is approximate.
- Guidewise supports reviewers. It does not give legal advice. Penalty precedents are cited as reported in the linked press coverage.

All 14 known issues, with where each lives in the code: [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md).

## Disclosures

- Claude (Anthropic) was used to help write the code and documents during the build windows. The team reviewed it and is responsible for it.
- Round 2 code was written in its window (13–16 November 2026); the Round 3 work in its window (from 18 November 2026, 11:59 PM IST). The commit history shows both.
- In the product, AI checks run on Groq and Gemini (Claude supported) through one adapter; personal data is masked before any call.
- PrepPath Academy, its rules, facts and students are fictional and were written by the team.
