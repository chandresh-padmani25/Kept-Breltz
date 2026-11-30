# Kept — for Breltz Bags
**Sell what you promise. Keep what you sell.**

Kept is Breltz's workspace for solving business problems with data — one problem at a time, year after year.
It ships with the first problem fully built (**Cut returns & lift margin**) and everything needed to take on the next one:
connect new data, define new metrics, start a new problem from a template, and keep what worked.

## Try it
Open `index.html` in any modern browser — self-contained, works offline, no login. Work is saved in the browser; **Reset demo** clears it.

### 3-minute walkthrough
1. **Overview** — the returns problem: the situation in one sentence, four goal rings, the one fix to start.
2. **Fix** — four steps (problem → why → fix → proof). The dark bar at the bottom always shows the next step.
3. **Problems** (Workspace) — every problem follows the same 8-step lifecycle. Click **Start a new problem** → pick *Cut undelivered COD orders* → 5-step wizard.
4. On the new problem's Overview, the **Next step** card walks you through the lifecycle: connect missing data → add evidence → start a fix → test → enter results → roll out → monitor → close.
5. **Data** → **Add data** → *Upload a file* → *Try a sample returns sheet*. Kept detects the dataset, matches columns, checks quality and sorts free-text reasons. Real CSV files work too.
6. **Metrics** → **New metric** (e.g. Voyager return rate) — live preview from the data.
7. **Playbooks** — proven fixes and rules carried to the next problem. **Settings** — teams, review rhythm, cost inputs (recalculates profit everywhere), backup.

## Project structure
```
index.html, dist/index.html   Single-file build (open this)
src/
  styles.css                  Design system — system typography, soft surfaces, motion, responsive
  engine.js                   Sample-data engine (12-week order ledger, fixed seed)
  core.js                     Metrics, filters, animated charts, panels
  domain.js                   Returns problem: issues, tests, ads, care, stock, listings, data checks
  app.js / pages.js           Returns problem screens
  platform.js                 Long-term layer: problems & lifecycle, data hub & ingestion, metric
                              library, playbooks, settings, backup
data/
  config.json                 Breltz facts: products, ads, teams, returns tests, glossary
  platform.json               Lifecycle, source catalog, dataset schemas, metric library, problem templates
  templates/*.csv             Blank dataset templates to share with partners
  examples/*.csv              Messy real-world-style files for testing ingestion
  sample_orders.csv           Sample ledger export
tools/
  build.py                    Bundles src/ + data → index.html
  ingest.py                   Python ingestion reference: map, check, clean any CSV (same rules as the app)
  validate.js                 23 checks: sample data vs the discovery call, reconciliation, config integrity
  make_examples.js            Regenerates templates and example files
  export_sample_data.js       Exports the sample ledger
  smoke_test.py               Headless click-through of the full lifecycle (needs Playwright)
docs/
  PLATFORM.md                 Long-term product: lifecycle, operating model, production architecture, roadmap
  DATA_ONBOARDING.md          How to bring in a new source, step by step
  GAP_REVIEW.md               What was missing and what changed in this iteration
  METRICS.md                  Metric definitions
  VALIDATION.md               Latest validation results
```

## Extend without code
- **New problem template:** add an entry to `templates` in `data/platform.json` (name, why, metric, target, teams, sources, likely causes).
- **New source:** add to `sources`; it appears in Data and in the problem wizard.
- **New dataset type:** add to `datasets` with fields and synonyms; uploads auto-map to it.
- **New built-in metric:** add to `metrics` using existing measures.
Then run `python3 tools/build.py` and `node tools/validate.js`.

## Important
All numbers are **sample data** — consistent across screens and checked against the discovery call, but invented. API connections and test results are simulated; CSV uploads, mapping, quality checks and reason sorting are real and run in the browser.
