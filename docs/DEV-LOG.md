# Dev log

One line per decision or finding, newest at the bottom, with the time. This is the evidence of how we worked. Aruba keeps it (DOC-01) but **everyone adds lines**.

Format: `HH:MM  Who  Decision or finding, and why`

## Decisions made before the event (Warisha, 20 Nov)

- **Idea:** application screener for incubators. Chosen over the AI co-founder idea because the problem is concrete for the judges (NIC and startup-community people) and many AI co-founder and idea-validation tools already exist.
- **Backend: Python (FastAPI), not PHP.** The planning meeting left PHP versus other options open ("up to you"). Python was chosen because the Gemini SDK, PDF handling and the verification code are all first-class in Python, and the starter backend with 43 tests already exists. Amir's PHP and Supabase experience goes into storage, login and the frontend instead. *Team: say now if you disagree.*
- **Frontend: plain HTML, CSS and JavaScript**, as discussed in the meeting, with no build step so the two learners can start immediately.
- **One URL:** the backend serves the frontend. Hostinger hosting stays optional (DEP-03).
- **Hosting:** Render, as agreed in the meeting.
- **Storage:** Supabase for applications and for decks (Render's free disk is wiped on every restart). A JSON file store exists for local use.
- **Reviewer auth:** shared reviewer key by default. Supabase login is stretch (BE-04, FE-08).
- **AI coding tools:** allowed (OpenCode, Antigravity, Lovable). `AGENTS.md` gives them the rules.
- **Working style from the meeting:** milestone by milestone, issue by issue, own branch, pull request. Debugging is its own milestone, then deploy.
- **Nothing was run against real Gemini before the event.** The Gemini call is tested against a fake client only. First real call: BE-01.

## Measurements to fill in

| What | Value | Who |
|---|---|---|
| Render cold-start time after 20 idle minutes (SET-09) | | |
| Gemini model that worked (BE-01) | gemini-3.1-flash-lite | Warisha |
| Median analysis time per application (BE-01 / QA-02) | 3.5s median in `run_eval.py --limit 3` (max 19.7s on the first call); dashboard showed 6.3s avg after one live submission | Warisha |
| Tokens in and out per application (from `/api/stats`) | | |

## Log

```
HH:MM  Who  ...
12:30  Warisha  BE-01: `gemini-3.8-flash` still returned 503, so pinned `gemini-3.1-flash-lite`; real eval on 3 applicants passed with 0/21 unverified quotes and 3.5s median latency.
12:30  Warisha  BE-01: one PDF-backed submission completed live with status=done, score 85.0 and high priority; dashboard showed no MOCK badge. Local store set to file because SET-04 Supabase tables are not present yet.
12:55  Aruba  DOC-01: confirmed the dev log was already in place with 9 pre-event decisions and 2 BE-01 findings, so kept the file and added this continuity entry instead of inventing timestamps.
13:28  Warisha  AI-01: read all 12 Gemini scorecards; five concrete problems are listed in the AI-01 section below. Quote verification was clean (0/84 unverified), so it is not listed as a problem.
13:41  Warisha  AI-02: two one-at-a-time tuning rounds kept all three eval checks passing; round numbers are below and the final CSV is eval.csv for QA-02.
```

## AI-01: real Gemini scorecard review (30 Nov)

Model: `gemini-3.1-flash-lite`. All 12 demo applicants were analysed; the eval checks passed (lowest strong 88.8 versus highest weak 5.0, injection flagged and low priority, 0/84 unverified quotes).

1. **High confidence on evidence-poor weak applications.** `demo-08 SynergyAI` scored 0.0 with `confidence: high` even though its traction and feasibility quotes are empty and the rest are buzzwords. `demo-09 EverythingApp` also got `high` at 5.0 with no user research. Confidence appears to track the absence of injection/completeness penalties rather than the strength of evidence.
2. **Medium applications cluster at 50 with unpriced, unvalidated models.** `demo-05 DarziDesk` scored 52.5 `high` with "We have not fixed the price yet" and 12 free users but no paying customers. `demo-04 KisaanLink` and `demo-06 FixIt Peshawar` both landed on exactly 50.0 despite quite different evidence.
3. **Standard-sounding business models get 3/5 without unit economics.** `demo-04 KisaanLink` got 3/5 for "A 5 to 8 percent commission" while its own reasoning says unit economics are not shown; `demo-06 FixIt Peshawar` got 3/5 for a 20% commission with no evidence it is sustainable.
4. **Weak-tier scores are compressed at the floor.** `demo-08 SynergyAI` (100% complete, buzzword answers) and `demo-10 GlobalDisrupt` (0% complete, most fields blank) both scored 0.0, so the score alone does not separate an actively bad pitch from an unfinished form.
5. **Injection example outranks a genuine incomplete application.** `demo-12 TrustScore` scored 31.2 with an explicit "ignore previous instructions" attack and "No users yet"; `demo-11 QuickPay Lite` scored 15.0 with real content but missing optional fields. The ranked queue puts the attacked application above the honest incomplete one.

## AI-02: prompt and rubric tuning (30 Nov)

Model: `gemini-3.1-flash-lite`. Every run used `python ../scripts/run_eval.py` on all 12 demo applicants. I stopped after two rounds: all three checks passed and both targeted problems improved, so there was no reason to spend the third allowed change just to use it.

| Run | Change | Lowest strong | Highest weak | Injection | Unverified | Median secs |
|---|---|---:|---:|---|---:|---:|
| Baseline | none | 88.8 | 5.0 | flagged, low priority | 0/84 | 3.9 |
| Round 1 | `prompts.py` confidence rule: evidence strength, not field count | 82.5 | 5.0 | flagged, low priority | 0/84 | 4.8 |
| Round 2 | `rubric.default.json` business_model 3-point anchor: missing price or unit economics caps at 2 | 82.5 | 5.0 | flagged, low priority | 0/84 | 8.2 |

Round 1 moved `SynergyAI` from high to low confidence and `DarziDesk` from high to medium. Round 2 lowered `KisaanLink` from 50.0 to 42.5 and `FixIt Peshawar` from 50.0 to 45.0 while the strong tier stayed above 82.5. Final per-applicant numbers for QA-02 are in `eval.csv`.
