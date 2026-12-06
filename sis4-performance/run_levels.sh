#!/bin/bash
# Runs the load test at 4 levels, 3 minutes each, and saves CSV files to results/.
# Start target.py in another terminal first.
LEVELS="${LEVELS:-50 100 150 200}"
RUN_TIME="${RUN_TIME:-3m}"
mkdir -p results
for u in $LEVELS; do
  echo "=== $u users, $RUN_TIME ==="
  locust -f locustfile.py --host http://127.0.0.1:8000 \
    --headless --users "$u" --spawn-rate 25 --run-time "$RUN_TIME" \
    --reset-stats --only-summary --csv "results/u$u" --html "results/u$u.html"
  sleep 10   # let the server calm down between levels
done
python make_table.py
