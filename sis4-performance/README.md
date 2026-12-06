# SIS 4 — Simple performance test (Locust)

A load test of a small local server. The full report is in [REPORT.md](REPORT.md).
The prediction, written before the run, is in [PREDICTION.md](PREDICTION.md).

> Safety: the test runs only against `127.0.0.1`. Do not point it at any other host.

## Files

| File | What it is |
|---|---|
| `target.py` | Server under test. 10 workers, `/items` and `/items/<id>` take 0.05 s, `/report` takes 0.5 s |
| `locustfile.py` | Workload model: 60% list, 30% detail, 10% report, think time 0.5–1.5 s |
| `run_levels.sh` / `run_levels.ps1` | Runs 4 load levels (50, 100, 150, 200 users), 3 min each |
| `make_table.py` | Turns the CSV results into Markdown tables |
| `results/` | Raw Locust output: `u<N>_stats.csv`, `u<N>_stats_history.csv`, `u<N>.html` |
| `PREDICTION.md` | Prediction made with Little's Law |
| `REPORT.md` | Requirement, results, comparison with the prediction, conclusion |
| `AI_APPENDIX.md` | AI use: prompts, raw output, changes |

## How to run

Requirements: Python 3.10+.

```bash
pip install -r requirements.txt
```

Terminal 1, the target:

```bash
python target.py
```

Terminal 2, the test (about 13 minutes):

```bash
# Linux / macOS / Git Bash
./run_levels.sh

# Windows PowerShell
.\run_levels.ps1
```

When the runs finish, the tables are printed. To print them again:

```bash
python make_table.py
```

Stop `target.py` with Ctrl+C when you are done.

Interactive mode with live charts:

```bash
locust -f locustfile.py --host http://127.0.0.1:8000
# open http://localhost:8089
```

## Test conditions

| Item | Value |
|---|---|
| Machine | [FILL CPU], [FILL RAM], [FILL OS] |
| Python / Locust | [FILL] / [FILL] |
| Load generator | 1 Locust process, same machine as the target |
| Data | none, static JSON of about 30 bytes |
| Load profile | 50 / 100 / 150 / 200 users, spawn rate 25/s, 3 min each, stats reset after ramp-up |
