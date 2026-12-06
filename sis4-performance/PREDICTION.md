# Prediction (written BEFORE the first run)

Commit this file **before** you run `run_levels.sh`. The commit time is the proof.

## Inputs (from target.py and locustfile.py)

| Parameter | Value |
|---|---|
| WORKERS | 10 |
| Normal request (`/items`, `/items/[id]`) | 0.05 s |
| Slow request (`/report`) | 0.5 s |
| Mix | 60% list, 30% detail, 10% report |
| Think time | uniform 0.5–1.5 s, average Z = 1.0 s |

## 1. Server capacity

Average service time S = 0.9 × 0.05 + 0.1 × 0.5 = **0.095 s**

Capacity X_max = WORKERS / S = 10 / 0.095 ≈ **105 req/s**

Note: `/report` is only 10% of the requests but uses 0.05 / 0.095 ≈ **53% of worker time**.

## 2. Load from one virtual user

Below the knee, response time R ≈ S = 0.095 s.

Per user = 1 / (Z + R) = 1 / (1.0 + 0.095) ≈ **0.91 req/s**

## 3. Users at the knee (Little's Law)

N_knee = X_max / per user = 105 / 0.91 ≈ **115 users**

## 4. Predicted results per level

Locust is a *closed* system: a user waits for the answer before the next request.
So above the knee the response time cannot grow without limit. It grows until
N / (Z + R) = X_max, so **R ≈ N / X_max − Z**.

| Users | Offered load (N × 0.91) | Predicted throughput | Predicted mean response time |
|---|---|---|---|
| 50 | 46 req/s | 46 req/s | ≈ 0.095 s (no queue) |
| 100 | 91 req/s | 91 req/s | ≈ 0.1–0.15 s (some queue, near the knee) |
| 150 | 137 req/s | ≈ 105 req/s (flat) | 150 / 105 − 1.0 ≈ **0.43 s** |
| 200 | 182 req/s | ≈ 105 req/s (flat) | 200 / 105 − 1.0 ≈ **0.90 s** |

## 5. Other predictions

1. Below the knee, p50 of `GET /items` ≈ 50 ms.
2. The **aggregated** p95 will be about 500 ms even at 50 users, because 10% of all
   requests are `/report` (0.5 s). That is why the requirement is set on `GET /items`, not on the mix.
3. Above the knee, all endpoints get slower by the same queue time,
   because they share one worker pool.
4. Error rate stays 0%: the server queues requests, it does not reject them.
5. Measured capacity will be a little **below** 105 req/s (HTTP overhead, threads, Locust on the same CPU).
