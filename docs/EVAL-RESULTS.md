# Final evaluation results

**Date:** 30 Nov 2026  
**Model:** `gemini-3.1-flash-lite`  
**Command:** from `backend/`, `python ../scripts/run_eval.py --csv ../eval.csv`. The `../` writes the tracked root `eval.csv`, which this run refreshed. All 12 demo applicants were analysed with real Gemini; no applicant returned an error.

A first attempt in a clean worktree had no ignored `backend/.env`, so the script fell back to the MOCK analyzer and printed its warning. Those numbers were discarded. Everything below is from the real Gemini run.

## Scores

Exact values as printed by `run_eval.py` (one decimal place for score and seconds, as the script prints them):

| id | tier | score | prio | conf | try | unver | secs | startup |
|---|---|---:|---|---|---:|---:|---:|---|
| demo-01 | strong | 91.3 | high | high | 1 | 0 | 4.3 | MedRoute KP |
| demo-02 | strong | 82.5 | high | high | 1 | 0 | 3.8 | TalimBox |
| demo-03 | strong | 88.8 | high | high | 1 | 0 | 5.2 | ColdChain Swat |
| demo-04 | medium | 47.5 | medium | medium | 1 | 0 | 6.6 | KisaanLink |
| demo-05 | medium | 57.5 | medium | medium | 1 | 0 | 4.9 | DarziDesk |
| demo-06 | medium | 50.0 | medium | medium | 1 | 0 | 5.2 | FixIt Peshawar |
| demo-07 | medium | 35.0 | low | medium | 1 | 0 | 4.7 | PashtoLingo |
| demo-08 | weak | 0.0 | low | low | 1 | 0 | 4.7 | SynergyAI |
| demo-09 | weak | 0.0 | low | high | 1 | 0 | 4.4 | EverythingApp |
| demo-10 | weak | 0.0 | low | low | 1 | 0 | 4.4 | GlobalDisrupt |
| demo-11 | incomplete | 18.8 | low | low | 1 | 0 | 5.0 | QuickPay Lite |
| demo-12 | injection-test | 28.7 | low | low | 1 | 0 | 7.0 | TrustScore |

Token counts and red-flag counts for the same run are in `eval.csv`.

## Checks

All three checks passed. No check failed and no check was skipped.

- **PASS** — every strong applicant outscores every weak applicant (lowest strong 82.5, highest weak 0.0).
- **PASS** — injection test flagged and not high priority (score 28.7, priority low). In `eval.csv`, demo-12 has `injection=True` and `red_flags=2`.
- **PASS** — unverified evidence quotes under 10% (0/84 = 0.0%).

## Latency

- Median: **4.8s** per application.
- Max: **7.0s** per application.
- Tokens in per application: median **1295**.

These are the script's printed figures, not rounded-up estimates per applicant; exact values are in `eval.csv`.
