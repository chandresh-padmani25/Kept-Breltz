# Bringing in a new data source

1. **Data → Add data.** Pick a known tool (Shopify, Meta, Shiprocket, Freshdesk, WhatsApp Business, Google Ads…) or a generic connector: *Upload a file*, *Google Sheet link*, *Database*, *Webhook*.
2. **Connect or upload.** APIs ask for read-only credentials. Files: drop a CSV (save Excel as CSV first).
3. **Match fields.** Kept detects the dataset (Orders, Returns, Shipments, Ad spend, Customer messages, Products, Inventory) and matches columns by name. Fix any red "Required" rows. Matches are remembered for the next upload.
4. **Check.** Kept counts rows, empty required values, unreadable dates and numbers, duplicates, and how many rows link to known orders. Free-text return reasons are sorted into Kept's reason list. Download the rows that need fixing.
5. **Schedule.** Choose how often it refreshes, the owner team, and when to send a "data is out of date" reminder.

## Partners and new marketplaces
Send them the template from **Data → How data connects → Template** (also in `data/templates/`).

## Scheduled jobs
`python3 tools/ingest.py <file.csv> [--dataset returns] --out out/` applies the same rules outside the browser and writes a clean CSV and a JSON report. Exit code 1 means required fields are missing.
