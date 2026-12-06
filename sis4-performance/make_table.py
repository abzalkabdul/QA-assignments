"""
make_table.py - reads results/u<N>_stats.csv and prints Markdown tables.
Numbers are copied from Locust's CSV, not recalculated
(no averaging of percentiles across runs).
Offered load = users x 0.91 req/s (from PREDICTION.md).
"""
import csv
import glob
import re

PER_USER = 0.91  # predicted req/s per user, see PREDICTION.md


def rows():
    files = glob.glob("results/u*_stats.csv")
    files.sort(key=lambda f: int(re.search(r"u(\d+)_", f).group(1)))
    for f in files:
        users = int(re.search(r"u(\d+)_", f).group(1))
        with open(f, newline="") as fh:
            yield users, {r["Name"]: r for r in csv.DictReader(fh)}


def table(name):
    print(f"\n### {name}\n")
    print("| Users | Offered load (req/s) | Throughput (req/s) | p50 (ms) | p95 (ms) | p99 (ms) | Mean (ms) | Requests | Error rate |")
    print("|---|---|---|---|---|---|---|---|---|")
    for users, data in rows():
        r = data.get(name)
        if not r:
            continue
        n = int(r["Request Count"])
        fails = int(r["Failure Count"])
        err = 100 * fails / n if n else 0
        offered = f"{users * PER_USER:.0f}" if name == "Aggregated" else "-"
        print(f"| {users} | {offered} | {float(r['Requests/s']):.1f} | {r['50%']} | {r['95%']} | "
              f"{r['99%']} | {float(r['Average Response Time']):.0f} | {n} | {err:.2f}% |")


if __name__ == "__main__":
    for name in ["Aggregated", "GET /items", "GET /items/[id]", "GET /report"]:
        table(name)
