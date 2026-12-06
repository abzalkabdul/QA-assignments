# SIS 4 — Performance test report

> Fill in every `[FILL]` with **your own** numbers from `results/`. Delete this line before you submit.

## 1. Target

`target.py`, based on the Week 12 practice server, runs on `127.0.0.1:8000`, which is my own machine.

What I changed and why:

| Change | Before | After | Why |
|---|---|---|---|
| WORKERS | 5 | 10 | To model a bigger worker / connection pool |
| New endpoint `/report` | — | 0.5 s, shares the same 10 workers | To see how one slow operation takes capacity from the fast ones |

## 2. Workload model

| Operation | Share | Locust weight |
|---|---|---|
| `GET /items` (list) | 60% | 6 |
| `GET /items/[id]` (detail) | 30% | 3 |
| `GET /report` (slow report) | 10% | 1 |

Think time: uniform 0.5–1.5 s, average 1.0 s.

Source of the mix: **assumed**. I have no analytics. I assumed that users browse lists most often, open
details less often and open reports rarely.

## 3. Performance requirement

> With **100 concurrent users** on **the mixed workload above, measured on `GET /items`**:
> p95 under **200 ms**, p99 under **500 ms**, error rate under **1%**, sustained for **3 minutes**,
> on **my laptop: [FILL CPU], [FILL RAM], [FILL OS], Python [FILL], Locust [FILL]; target and Locust on the same machine**,
> with **no database; each response is a JSON body of about 30 bytes**.

## 4. Test conditions

| Item | Value |
|---|---|
| Machine | [FILL CPU model, cores], [FILL RAM], [FILL OS] |
| Python / Locust | [FILL] / [FILL] |
| Load generator | Locust 1 process, same machine as the target |
| Data | none (static JSON) |
| Load levels | 50, 100, 150, 200 users |
| Spawn rate | 25 users/s |
| Duration | 3 min per level, statistics reset after ramp-up (`--reset-stats`) |
| Pause between levels | 10 s |
| Other load on the machine | [FILL: e.g. only a terminal and a browser open] |
| Date | [FILL] |

## 5. Results

The numbers are copied from `results/u<N>_stats.csv` by `make_table.py`. Each row comes from one run, and
percentiles are not averaged across runs. Offered load = users × 0.91 req/s (see PREDICTION.md).
Throughput = the requests per second that were actually measured.

### All requests (Aggregated)

[FILL: paste the "Aggregated" table from `python make_table.py`]

### GET /items (the requirement is on this one)

[FILL: paste the "GET /items" table]

### GET /report

[FILL: paste the "GET /report" table]

Requirement check at 100 users, `GET /items`: p95 = [FILL] ms (limit 200), p99 = [FILL] ms (limit 500),
errors = [FILL]% (limit 1%) → **[PASS / FAIL]**.

## 6. Prediction vs result

The prediction was committed before the run: [FILL: commit link of PREDICTION.md].

| Value | Predicted | Measured | Difference |
|---|---|---|---|
| Max throughput | 105 req/s | [FILL] | [FILL] % |
| Users at the knee | ≈ 115 | [FILL: between X and Y] | |
| Mean response at 150 users | 0.43 s | [FILL] | |
| Mean response at 200 users | 0.90 s | [FILL] | |
| Aggregated p95 at 50 users | ≈ 500 ms | [FILL] | |

Why the measured capacity is lower than the theoretical one. Keep only the reasons that your data supports:

1. **HTTP overhead.** The 0.05 s is only the `sleep`. Parsing the request, building headers and writing
   to the socket add time while the worker still holds the semaphore.
2. **Thread scheduling and the GIL.** `ThreadingHTTPServer` starts one thread per connection. With 150–200
   connections, Python threads compete for one interpreter lock.
3. **The load generator shares the CPU.** Locust runs on the same machine. Above about 100 users it uses
   noticeable CPU, and that CPU is taken from the target. Locust also measures its own delays as response time.
4. **`time.sleep` sleeps a little longer** than asked (OS timer resolution).
5. **Random think time** makes the arrivals uneven. Short bursts form a queue even below the average capacity,
   so p95 and p99 grow before the knee.

[FILL: 2–4 sentences. Where was I wrong, by how much, and which reason explains it best?
Being wrong with a good explanation scores higher than being right with none.]

## 7. Conclusion

**Knee:** between [FILL] and [FILL] users, at about [FILL] req/s. Above it, throughput stays
[FILL] req/s while offered load grows from [FILL] to [FILL] req/s, and p95 of `GET /items` grows
from [FILL] to [FILL] ms.

**Bottleneck:** the pool of 10 workers. `/report` is 10% of the requests but uses about half of
the worker time, so it slows down every other endpoint.

**What I would investigate next in a real system:**
1. Move `/report` to its own worker pool or to an async job queue, then run the test again and check
   that `GET /items` no longer slows down.
2. Find the real `WORKERS` value (thread pool, DB connection pool) and its usage under load.
3. Run Locust on a separate machine so that the load generator does not compete with the target.
