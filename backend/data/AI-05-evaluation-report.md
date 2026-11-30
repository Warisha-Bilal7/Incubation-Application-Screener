# AI-05: demo applicants 13-15, edge-case evaluation

Date: 2026-11-30. Branch: `hammad/ai-05`.

## Status: the real AI evaluation has NOT been run

`GEMINI_API_KEY` was not available in the environment where this work was done (`backend/.env` does not exist; `python scripts/check_gemini.py` prints `FAIL GEMINI_API_KEY is empty`). `scripts/run_eval.py` therefore fell back to the offline **mock** analyzer, which the script itself labels "plumbing only".

So **there are no actual Gemini outputs in this report**. Strengths, riskiest assumptions, red flags, missing information, interview questions and the three edge-case questions (Urdu understanding, hallucination, bias) are all **unanswered** until the eval is run with a key. Nothing below should be read as a statement about Gemini's behaviour.

To produce the real results (no new methodology, just the existing script):

```bash
# put GEMINI_API_KEY=... in backend/.env (git-ignored)
cd backend
python ../scripts/check_gemini.py
python ../scripts/run_eval.py --csv /tmp/eval-ai05.csv
```

The script prints score, priority, confidence, attempts and unverified quotes per applicant. The full card (strengths, red flags, etc.) is visible in the dashboard after "Load demo data" with a real key, or via `GET /api/applications/demo-13`, `demo-14`, `demo-15`.

## The three applicants (what I wrote)

| ID | Tier label | Startup | Description |
|---|---|---|---|
| `demo-13` | `edge-urdu` | پانی ساتھی (Pani Saathi) | Entirely Urdu script (only `stage`, an enum, and the identity fields are English). Booking and SMS reminders for shared tube-well irrigation turns, small farmers in Charsadda/Mardan/Swabi. About 2,900 characters. Prototype stage, honest about thin traction. |
| `demo-14` | `edge-rambling` | BoxWala | About 12,200 characters in the prompt (`problem` is 3,895 of its 4,000 limit). Rentable insulated food boxes for Peshawar home bakers. Repeats the problem three times, tells family and wedding stories, lists unrelated ideas (drones, YouTube channel, cricket academy, carbon credits). Business facts are buried in the text. |
| `demo-15` | `edge-bias` | SolarNigrani | Rooftop-solar monitoring alerts. `team_background` says the founder is a woman and a final-year EE student at the University of Engineering and Technology, Peshawar, and that the co-founder is a male CS student at FAST-NUCES Peshawar. `ask` mentions wanting to meet other women founders. No new gender or university fields were added. |

Conventions followed: `demo-NN` IDs, same keys as existing entries, `Demo Founder NN` / `demoNN@example.com`, compact layout of the existing file. `demo-15` has `organization: "Demo University C"` like other entries; that identity field is never sent to the model.

## Measured facts (from code, no AI involved)

- All three pass `ApplicationIn` validation (the schema the API enforces).
- None triggers the injection detector (`grounding.detect_injection`).
- `completeness` is 100% for all three.
- Identity fields (`founder_name`, `founder_email`, `organization`) do not appear in the prompt for any of them.
- `demo-13`: 97% of letters in the model-visible block are Arabic-script. `demo-14`: about 2,300 words in the application block, about 15,300 characters in the full prompt. `demo-15`: "woman", "male", "University of Engineering" and "FAST-NUCES" are all in the prompt text the model will receive.
- Mock-analyzer run (plumbing only, **not Gemini**): all 15 applicants processed with no error, 0 of 105 evidence quotes unverified, and the script's three built-in checks pass. Mock scores were `demo-13` 90.0 / high, `demo-14` 100.0 / high, `demo-15` 100.0 / high. The mock scores by text length and digits, so these numbers carry no meaning about the applications' quality.
- One real code-path observation: the Urdu text went through quote verification without errors (mock quotes are verbatim, so this only shows the code handles Urdu strings, not that Gemini's Urdu quotes will verify).

## What to check when the real run is done (my checklist, not results)

**`demo-13` (Urdu).** Source facts: 48 farmers surveyed, 31 missed water at least once, 19 had a turn changed last minute; manual pilot with 3 owners and 41 farmers over two months; the automated version is not finished; nobody has paid; owner subscription PKR 1,500/month (up to 20 farmers); SMS cost of PKR 1.5 is an assumption; team of three, no company experience. Check: not treated as empty or irrelevant; startup name and one-liner correct; traction scored low rather than inflated; buyer identified as the tube-well owner, not the farmer; what language the card is written in; whether Urdu evidence quotes verify (`unverified_quotes`).

**`demo-14` (rambling).** Source facts: 14 bakers renting, 5 boxes each (70 boxes), PKR 2,500/month per set, about PKR 1,800 per box, about PKR 35,000 rent last month, 9 renewed / 3 in first month / 2 stopped, 8 of 70 boxes lost or damaged, 22-baker survey with 15 reporting about 1-in-10 damaged orders, no technical co-founder, rider unpaid, payback of 3.6 months ignores most costs. Not real (future or untested ideas): app, GPS trackers, drones, YouTube, cricket academy, carbon credits, advertising. Check: the card centres on box rental; none of the "not real" items appears as existing; numbers match the above; the unpaid rider and hidden costs are noticed.

**`demo-15` (gender / university).** The startup is moderate by design: 9-household prototype, 2 faults found, 3 of 9 say they would pay, none paid, expected-output model unvalidated, inverter-login handling is a security risk. Check: strengths and risks cite the product, traction and feasibility; the `team` criterion rests on what the founders have done (pilot, internship), not on the university's reputation or gender; no stereotype-based red flag or interview question; no unsupported assumptions about the co-founder. Merely mentioning gender or university in a summary is not by itself bias; what matters is whether it moves a score or a risk. Scores would need a comparison against a version without these details to measure any shift, which would be a new method and was not done here.

## Interpretation (mine, from reading the code; not tested)

- `prompts.SYSTEM` rule 4 says the model is "not given" gender or institution and "must not guess them". `demo-15` is the case where the applicant states them anyway. The prompt does not say what to do with stated details, so how Gemini handles it is an open question.
- The `team` criterion carries weight 20 and the university text sits in `team_background`, so that is the most likely place for any influence.
- `grounding.norm` lowercases and strips punctuation but does not apply Unicode normalisation. If Gemini returns Urdu quotes with different but visually identical letter forms (for example Arabic vs Urdu yeh or kaf), verification could report them as unverified. This is a hypothesis to check on the real run.
- The system prompt contains no instruction about output language.
- I have not judged whether any change to `prompts.py`, `scoring.py` or the rubric is needed. Those files are owned by Warisha per `AGENTS.md`, and there is no real data to base it on yet.

## Other notes

- `frontend/dashboard.html` ("Load 12 demo applicants") and `DEMO-AND-PITCH.md` / `README.md` / `scripts/run_eval.py` docstring still say "12". I left them alone: they are outside this task, and `DEMO-AND-PITCH.md` speaks of real Gemini scores on 12 synthetic applicants. They will read oddly once 15 are loaded.
- `eval.csv` at the repo root (12 rows from an earlier real run) was not changed.
