#!/usr/bin/env python3
"""Regenerate Aloka's public EAPCET historical tables from official archives.

Requires pdfplumber and xlrd; does not run as part of the user-facing app build.
Download the unmodified statements listed in SOURCE_URLS into the input directory.
Usage: python scripts/build-cutoff-data.py /path/to/statements
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
from collections import Counter
import json
from pathlib import Path
import re

SOURCE_URLS = {
    "tg-first": "https://tgeapcet.nic.in/files/TGEAPCET_2025_LASTRANKS_FirstPhase.pdf",
    "tg-second": "https://tgeapcet.nic.in/files/TGEAPCET_2025_LASTRANKS_SecondPhase.pdf",
    "tg-final": "https://tgeapcet.nic.in/files/TGEAPCET_2025_FINALPHASE_LASTRANKS.pdf",
    "ap-archive": "https://apsche.ap.gov.in/Pdf/APEAMCET2024LASTRANKDETAILSNONSW.XLS",
}
TG_COLUMNS = [
    "OC", "BC_A", "BC_B", "BC_C", "BC_D", "BC_E", "SC_I", "SC_II", "SC_III", "ST", "EWS"
]
AP_COLUMNS = ["OC", "SC", "ST", "BCA", "BCB", "BCC", "BCD", "BCE", "OC_EWS"]
B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_"


def compact(v):
    return " ".join(str(v or "").split())


def rank(v):
    if v in ("", "-", "--", "NA", "N/A", None) or not compact(v):
        return None
    number = int(v)
    assert number > 0 and number <= 262143 and float(v) == number, v
    return number


def pack(ranks):
    """Lossless 3 characters per rank (including null through zero sentinel)."""
    codes = [i or 0 for i in ranks]
    return "".join(B64[i >> 12] + B64[(i >> 6) & 63] + B64[i & 63] for i in codes)


def parse_tg(work):
    name, f = work
    import pdfplumber

    rows, names, branches = [], {}, {}
    expected = [f"{c} {sex}" for c in TG_COLUMNS for sex in ("BOYS", "GIRLS")]
    with pdfplumber.open(f) as pdf:
        for page in pdf.pages:
            for table in page.extract_tables():
                for row in table:
                    values = [compact(v) for v in row]
                    code, college, city, district, _, _, branch, branch_name = values[:8]
                    if code == "Inst Code":
                        assert values[8:30] == expected, (name, page.page_number, values[8:30])
                        continue
                    if not re.fullmatch(r"[A-Z0-9]{3,8}", code) or not re.fullmatch(r"[A-Z][A-Z0-9]{1,5}",branch):
                        continue
                    assert len(values) == 31 and college and city, (name, page.page_number, values)
                    names.setdefault(code, [college, city, district])
                    branches.setdefault(branch, branch_name)
                    rows.append([code, branch, page.page_number, pack(rank(v) for v in values[8:30])])
            page.close()
    keys = [(r[0], r[1]) for r in rows]
    assert len(rows) >= 850 and len(keys) == len(set(keys)), (name, len(rows),Counter(k for k in keys if keys.count(k)>1))
    return name, {"names": names, "branches": branches, "rows": rows}


def parse_ap(f):
    import xlrd
    sheet = xlrd.open_workbook(f).sheet_by_index(0)
    assert "APEAPCET-2024" in sheet.cell_value(0,0)
    assert "M P C STREAM" in sheet.cell_value(0,0)
    assert sheet.row_values(1)[12:30] == [f"{c}_{sex}" for c in AP_COLUMNS for sex in ("BOYS", "GIRLS")]
    rows, names = [], {}
    for n in range(2, sheet.nrows):
        v = sheet.row_values(n)
        if not isinstance(v[0], (int,float)):
            continue
        code, college, district, city, region, branch = [compact(v[i]) for i in (1,2,5,6,10,11)]
        assert re.fullmatch(r"[A-Z0-9]{3,8}",code) and re.fullmatch(r"[A-Z][A-Z0-9]{1,5}",branch), (n,v[:12])
        names.setdefault(code, [college,city,district])
        # Keep both area fields. Reg (institution) and A_REG (allocation) are not synonyms.
        rows.append([code, branch, region, compact(v[4]), n+1, pack(rank(i) for i in v[12:30])])
    keys = [(r[0],r[1],r[2]) for r in rows]
    counts = Counter(keys)
    assert len(rows) >= 1500 and all(n==1 for n in counts.values()), (len(rows),[(k,n) for k,n in counts.items() if n!=1][:10])
    return {"names":names, "rows":rows}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source_dir", type=Path)
    parser.add_argument("--output-dir", type=Path, default=Path("public"))
    args = parser.parse_args()
    work = [(name,args.source_dir/(name+".pdf")) for name in SOURCE_URLS if name.startswith("tg")]
    args.output_dir.mkdir(exist_ok=True)
    with ProcessPoolExecutor(len(work)) as pool:
        tg = dict(pool.map(parse_tg,work))
    ap = parse_ap(args.source_dir/"ap-2024.xls")
    for slug,data in {**tg,"ap-archive":ap}.items():
        header = "// Generated official historical rank cells; never use as an admission prediction.\n"
        header += f"// Source: {SOURCE_URLS[slug]}\n"
        header += "export default "
        # Split records across source lines for clear diffs, and rank digits
        # remain lossless: 18-bit integers with no rounding.
        (args.output_dir/f"cutoff-{slug}.js").write_text(header + json.dumps(data,ensure_ascii=False,separators=(",",":")).replace("],[","],\n[")+";\n")
        print(slug, len(data["names"]), len(data["rows"]))
if __name__ == "__main__":
    main()
