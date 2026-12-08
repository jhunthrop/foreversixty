"""Quantiles of the logged weave delay: d2 / T - 1 over the 625 pooled gaps (pool.py's filters)."""
import json
import statistics as st
import sys

ev = json.load(open(sys.argv[1]))
W = [r for r in ev if r["cls"] == "weave" and r["casts_run"]["Auto Shot"] >= 30 and r["swings"] >= 50
     and 0.15 <= r["casts_run"]["Auto Shot"] / (r["casts_run"]["Auto Shot"] + r["swings"]) <= 0.85]
x = []
for r in W:
    if len(r["clean"]) < 5:
        continue
    T = st.median(r["clean"])
    x += [d2 / T - 1 for g, d1, d2, n in r["weave"]]
x.sort()
n = len(x)
print("n", n, "median", round(st.median(x), 3), "mean", round(st.mean(x), 3))
qs = [x[min(n - 1, int(p / 20 * n))] for p in range(21)]
qs[0], qs[-1] = x[0], x[-1]
print([round(q, 3) for q in qs])
