# Kept as a long-term product

## The idea
Breltz's problems will change: this year returns, next year repeat purchases, stock-outs or ad efficiency.
Kept is built around what stays the same — **one way of working, one set of data, one library of metrics and learnings** — so each new problem starts further ahead than the last.

## The lifecycle every problem follows
| # | Step | Done when | Where in Kept |
|---|---|---|---|
| 1 | Define | Name, why it matters, owner teams | New problem wizard |
| 2 | Connect data | Every source the problem needs is connected | Data → Add data |
| 3 | Baseline | The goal metric has a starting value | Computed, or "Record today's value" |
| 4 | Find causes | At least one likely cause, with evidence | Causes → Add a likely cause / evidence |
| 5 | Fix | At least one fix started, owned by a team | Cause → The fix |
| 6 | Test | A fair test is running | Cause → The proof |
| 7 | Prove | A fix met its rule and was rolled out | Roll it out → saved to Playbooks |
| 8 | Monitor | The goal metric stays on watch; close with an outcome | Progress → Move to monitoring / Close |

The **Next step** card and the dark bottom bar always show the single next action, so nobody needs training to move a problem forward.

## What carries over from one problem to the next
- **Data sources** — connected once, used by every problem. Freshness reminders go to the owner team.
- **Dataset schemas** — Orders, Returns, Shipments, Ad spend, Customer messages, Products, Inventory. Any new tool maps into these.
- **Metric library** — one definition per number. New metrics are built from existing measures with a live preview.
- **Playbooks** — proven fixes (with their measured effect), rules that stop mistakes recurring, fix ideas, and problem templates.
- **Teams, review rhythm, costs** — owned by teams, never by named people; costs edited by Finance recalculate profit everywhere.
- **Backup** — the whole workspace exports to one file and can be restored anywhere.

## Operating model
| Who | Does what | How often |
|---|---|---|
| Leadership | Picks which problems to work on; closes them with an outcome | Quarterly |
| Problem owner team | Moves the problem through the lifecycle | At each review |
| Data owner team | Keeps its sources fresh; fixes upload warnings | As scheduled |
| Finance | Maintains cost inputs; confirms the margin definition | Monthly |
| Everyone | Uses the Team summary on whatever day the team meets | Each review |

## Production architecture (pilot → scale)
```
Sources (APIs, sheets, files, webhooks, databases)
   → Ingestion (scheduled pulls, uploads, webhook receiver)          [tools/ingest.py rules]
   → Raw store (unchanged copies, 13-month retention)
   → Standard datasets (Orders, Returns, Shipments, Ads, Messages, Products, Inventory)
   → Linking on order number / SKU / ad ID / hashed contact
   → Metric layer (the library — one definition per number)
   → Problems, fixes, tests, playbooks (this app)
   → Summaries & alerts (email / Teams / WhatsApp)
```
Suggested stack for the pilot: managed connectors or scheduled scripts → a cloud warehouse (e.g. BigQuery/Postgres) → the metric layer as SQL views → this front end served behind single sign-on. Credentials encrypted and revocable; connections read-only; phone/email hashed.

## Roadmap
| When | What |
|---|---|
| Weeks 0–6 | Connect the 10 core sources for real; replace sample data; Finance cost inputs |
| Months 2–3 | Real test results from Meta/Shopify experiments; reminders for stale data |
| Months 4–6 | Return-risk prediction; feed profit-after-returns back to Meta |
| Year 2 | Second and third problems from templates; cross-problem playbook search |
