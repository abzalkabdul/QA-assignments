# Windows PowerShell version of run_levels.sh
# Start target.py in another terminal first.
$levels = 50, 100, 150, 200
$runTime = "3m"
New-Item -ItemType Directory -Force -Path results | Out-Null
foreach ($u in $levels) {
  Write-Host "=== $u users, $runTime ==="
  locust -f locustfile.py --host http://127.0.0.1:8000 `
    --headless --users $u --spawn-rate 25 --run-time $runTime `
    --reset-stats --only-summary --csv "results/u$u" --html "results/u$u.html"
  Start-Sleep -Seconds 10
}
python make_table.py
