# AI appendix (Level 1)

**Tool:** Claude (claude.ai), model: [FILL exact model name], date: [FILL]

## Prompts used (exact text)

### Prompt 1
```
[FILL: paste your exact prompt]
```

### Prompt 2
```
[FILL]
```

## Raw output

[FILL: paste the AI answer without changes, or link to raw/ai-output-1.md]

## What I changed and why

| # | AI output | My change | Why |
|---|---|---|---|
| 1 | [FILL] | [FILL] | [FILL] |
| 2 | [FILL] | [FILL] | [FILL] |
| 3 | [FILL] | [FILL] | [FILL] |

## How I checked the numbers

Every number in REPORT.md comes from `results/u<N>_stats.csv`. `make_table.py` copies it and does not
recalculate it. I did not take any number from the AI's text. I checked that:
- percentiles are not averaged across runs or endpoints;
- throughput (measured) and offered load (users × 0.91) are separate columns;
- the knee is supported by rows from the table, not only by the chart.
