# Gap review — iteration 4 (long-term product)

## Gaps found in iteration 3
| # | Gap | Risk | What changed |
|---|---|---|---|
| 1 | Built for one problem only | Product loses value once returns are fixed | **Problems** workspace: any number of problems, each with the same 8-step lifecycle; templates for repeat purchases, COD, ad payback, stock-outs, damage; blank problems |
| 2 | No way to bring in data | Pilot can't start without engineering | **Data** hub: source catalog, connect (simulated APIs), **real CSV upload** with auto-detect, field matching, quality checks, reason sorting, schedules and owner teams |
| 3 | No data health over time | Numbers quietly go stale | Freshness vs schedule, stale alerts (Myntra 34 days), sync now, live data checks |
| 4 | Metrics hard-coded | Every new question needs a developer | **Metric library**: 11 built-in metrics plus a builder with live preview |
| 5 | Learnings lost when people leave | Same mistakes repeat | **Playbooks**: proven fixes with effects, rules, fix ideas, templates — reusable in new problems |
| 6 | Teams, costs and rhythm fixed in code | Product breaks on reorganisation | **Settings**: rename/add teams, review rhythm, Finance cost inputs (recalculate profit everywhere), product facts, backup/restore |
| 7 | No lifecycle visibility | Problems stall silently | Lifecycle bar on every problem, switcher and portfolio; **Next step** card drives the next action |
| 8 | No end to a problem | Old problems clutter | Move to monitoring → Close with outcome → reopen if needed |
| 9 | Python/ops tooling missing | Can't run scheduled loads | `tools/ingest.py` reference ingestion; templates and example files; config validation |

## Design
Same calm visual language, extended: problem switcher with frosted popover, lifecycle bars that fill as work progresses, animated data-model diagram, drag-and-drop upload, step indicators in every wizard, success animations, live pulse on connected sources.

## Validation
23 checks pass (`docs/VALIDATION.md`): 11 against discovery-call figures, 7 reconciliation, 5 config integrity. A headless test walks the full lifecycle of a new problem and two real CSV ingestions without errors.
