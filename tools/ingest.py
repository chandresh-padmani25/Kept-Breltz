#!/usr/bin/env python3
"""Kept ingestion reference — maps any CSV to a Kept dataset, checks quality, writes a clean file + report.

Same logic as the in-app "Add data" wizard, so files can also be loaded by a scheduled job.
Usage:
  python3 tools/ingest.py data/examples/returns_sheet_week47.csv
  python3 tools/ingest.py my_file.csv --dataset returns --out out/
Outputs <out>/<name>.clean.csv and <out>/<name>.report.json. Exit code 1 if required fields are missing.
"""
import csv, json, re, sys, argparse, pathlib
from datetime import datetime
ROOT = pathlib.Path(__file__).resolve().parent.parent
PF = json.loads((ROOT / "data" / "platform.json").read_text(encoding="utf-8"))
DS = PF["datasets"]
KW = {"fit": ["laptop", "16", "inch", "doesn't fit", "tight", "sleeve", "compartment"], "small": ["small", "smaller", "size", "compact", "tiny", "space", "looked bigger", "capacity"],
      "colour": ["colour", "color", "shade", "grey", "gray", "brown", "pink", "dull", "sage", "rose"], "multi": ["two colours", "2 colours", "compare", "ordered two", "ordered both"],
      "mind": ["changed my mind", "change of mind", "don't need", "no longer", "found another", "not needed"], "gift": ["gift"],
      "quality": ["stitch", "broke", "broken", "tear", "defect", "quality", "puller", "loose", "faulty"], "damage": ["damaged", "crushed", "scuff", "torn", "dirt", "dent"],
      "wrong": ["wrong", "instead of", "different product", "incorrect"]}

def norm(s): return re.sub(r"\s+", " ", re.sub(r"[^a-z0-9 ]", " ", str(s).lower())).strip()

def auto_map(ds, headers):
    m, used, nh = {}, set(), [norm(h) for h in headers]
    for key, label, req, typ, syn in DS[ds]["fields"]:
        best, bs = -1, 0
        for i, h in enumerate(nh):
            if i in used: continue
            sc = 0
            for si, s in enumerate([key.replace("_", " "), norm(label)] + syn):
                s = norm(s)
                if h == s: sc = max(sc, 3 + (20 - si) / 100)
                elif s in h or (h in s and len(h) > 2): sc = max(sc, 2)
                elif any(len(w) > 3 and w in h.split() for w in s.split()): sc = max(sc, 1)
            if sc > bs: bs, best = sc, i
        if best >= 0 and bs >= 1: m[key] = best; used.add(best)
    return m

def detect(headers):
    def score(k):
        m = auto_map(k, headers); req = [f for f in DS[k]["fields"] if f[2]]
        return sum(1 for f in req if f[0] in m) / len(req) + len(m) * .02
    return max(DS, key=score)

def classify(text):
    t, best, bs = f" {str(text).lower()} ", None, 0
    for k, words in KW.items():
        s = sum(2 if len(w) > 6 else 1 for w in words if w in t)
        if s > bs: bs, best = s, k
    return best

def is_date(v):
    for fmt in ("%Y-%m-%d", "%Y-%m-%d %H:%M", "%Y-%m-%d %H:%M:%S", "%d/%m/%Y", "%d-%m-%Y", "%m/%d/%Y"):
        try: datetime.strptime(v[:len(datetime.now().strftime(fmt))] if " " not in fmt else v[:19], fmt); return True
        except ValueError: pass
    return bool(re.match(r"^\d{4}-\d{2}-\d{2}", v))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("file"); ap.add_argument("--dataset"); ap.add_argument("--out", default="out")
    a = ap.parse_args(); src = pathlib.Path(a.file); text = src.read_text(encoding="utf-8-sig")
    dialect = csv.Sniffer().sniff(text.splitlines()[0], delimiters=",;\t")
    rows = [r for r in csv.reader(text.splitlines(), dialect) if any(c.strip() for c in r)]
    headers, rows = [h.strip() for h in rows[0]], rows[1:]
    ds = a.dataset or detect(headers); mp = auto_map(ds, headers); d = DS[ds]
    checks, bad = [], set()
    missing = [f[1] for f in d["fields"] if f[2] and f[0] not in mp]
    if missing: checks.append(["bad", "Missing required fields", ", ".join(missing)])
    for key, label, req, typ, _ in d["fields"]:
        if key not in mp: continue
        i = mp[key]; vals = [(r[i] if i < len(r) else "").strip() for r in rows]
        blanks = [n for n, v in enumerate(vals) if not v]
        if req and blanks: checks.append(["warn", f"{label}: {len(blanks)} empty", ""]); bad.update(blanks)
        if typ == "date":
            badd = [n for n, v in enumerate(vals) if v and not is_date(v)]
            if badd: checks.append(["warn", f"{label}: {len(badd)} dates not readable", ""]); bad.update(badd)
        if typ == "number":
            badn = [n for n, v in enumerate(vals) if v and not re.match(r"^-?[\d,]*\.?\d+$", v.replace("₹", "").strip())]
            if badn: checks.append(["warn", f"{label}: {len(badn)} not numbers", ""]); bad.update(badn)
    report = {"file": src.name, "dataset": ds, "rows": len(rows), "mapping": {k: headers[v] for k, v in mp.items()}, "checks": checks}
    if ds in ("returns", "messages"):
        cols = [mp[k] for k in ("reason", "comment", "message") if k in mp]
        cl = [classify(" ".join(r[i] for i in cols if i < len(r))) for r in rows]
        report["reasons"] = {k: cl.count(k) for k in set(cl) if k}; report["reasons_understood"] = round(sum(1 for c in cl if c) / max(1, len(cl)), 3)
    report["verdict"] = "Needs fixes" if any(c[0] == "bad" for c in checks) else "Ready with warnings" if checks else "Ready"
    out = pathlib.Path(a.out); out.mkdir(parents=True, exist_ok=True)
    keys = [f[0] for f in d["fields"] if f[0] in mp]
    with open(out / f"{src.stem}.clean.csv", "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh); w.writerow(keys + (["reason_group"] if "reasons" in report else []))
        for n, r in enumerate(rows):
            row = [(r[mp[k]] if mp[k] < len(r) else "").strip() for k in keys]
            if "reasons" in report: row.append(classify(" ".join(row)) or "unclear")
            w.writerow(row)
    (out / f"{src.stem}.report.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
    print(json.dumps({k: report[k] for k in report if k != "checks"}, indent=1)); print("checks:", *[f"  {c[0].upper():5} {c[1]}" for c in checks], sep="\n")
    sys.exit(1 if report["verdict"] == "Needs fixes" else 0)

if __name__ == "__main__": main()
