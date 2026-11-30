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
13:52  Aliyan  AI-03: submitted three PDF-backed applications through /apply.html with Gemini on; all analysed successfully, and the image-only deck behaved as expected because its slide has no extractable text.
14:06  Aliyan  Merged amir/fe-04 (already in main), amir/fe-05 and hammad/fe-11; kept the FE-05 scorecard redesign, restored the three backend validation tests that FE-11 accidentally deleted, and added the brief download button to the redesigned page.
14:14  Aruba  FE-06: apply form now checks required fields, minimums, maximums and email format before any POST; inline errors, character counters and a disabled submit button give feedback while the API call is in flight.
14:20  Aruba  FE-09: merged main into aruba-fe-09 and resolved the frontend/application.html conflict by keeping the blind banner and hidden identity fields with FE-05's scorecard styling; checked blind state, dashboard links and the detail page in the browser with no console errors.
14:21  Hafsa  FE-07: added skip links, stronger focus rings, labelled panels and table headers, and narrow-width/zoom overflow fixes across all pages; Lighthouse accessibility scored 100 on all four pages, and #73 was opened for JS focus restoration after re-renders.
14:23  Aliyan  Merged current main into hafsa/fe-07; kept the FE-06, FE-09 and FE-07 log entries together.
14:28  Aliyan  Restored the FE-06 validation, FE-09 blind-review state and dev-log entries that commit 34012f9 accidentally reverted on main; kept FE-07 accessibility work intact.
14:32  Hammad  QA-02: ran the real Gemini eval on all 12 applicants after AI-02, refreshed eval.csv and recorded the exact scores, three passing checks and 4.8s median latency in docs/EVAL-RESULTS.md; a mock fallback attempt in a worktree without backend/.env was discarded.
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

## AI-03: real PDF path through /apply.html (30 Nov)

Config: `ai_mode=gemini`, model `gemini-3.1-flash-lite`, local file store (SET-04 Supabase tables are still absent). I reset the store, then submitted three applications in the browser at `http://127.0.0.1:8000/apply.html`. The form answers deliberately left out the decks' distinctive numbers so any such number in a scorecard must have come from the PDF. The dashboard showed 3 applications with no MOCK badge.

| Deck | Reference | File | Status | Score | Attempts | Unverified quotes |
|---|---|---|---|---:|---:|---:|
| Sample clinics deck | `c532fa5ba0ca` | `backend/data/sample_deck.pdf` | done | 63.7 | 1 | 0 |
| RiverLoop text deck | `cd2e9d7b1f64` | temp `riverloop_deck.pdf` | done | 72.5 | 1 | 0 |
| Zarra image-only deck | `a716c5bfd0f2` | temp `zarra_image_deck.pdf` | done | 47.5 | 2 | 0 |

**Deck content was mentioned.** For `sample_deck.pdf`, Gemini used deck-only evidence in its reasoning and quotes: "Small clinics lose 30 percent of appointments to no-shows", "Receptionists call patients by hand every evening", "Three clinics in Peshawar piloted the tool for 8 weeks", "No-shows fell from 30 percent to 18 percent" and "Clinics pay PKR 3,000 per month per doctor". None of those numbers appeared in the form. All six non-empty evidence quotes were marked `evidence_verified: true`; the empty feasibility quote was `null`.

For `riverloop_deck.pdf`, Gemini used the deck-only quotes "Irrigation cost fell from PKR 18,000 to PKR 7,500 per acre", "42 pumps installed across 9 villages in the last year" and "Each pump is rented for PKR 1,200 per month", and the summary repeated the 42 pumps and 9 villages. All seven evidence quotes were marked `evidence_verified: true`.

**Image-only slides are expected to be unverifiable.** `zarra_image_deck.pdf` contains one rendered image: pypdf extracts 0 characters, so `verify_quote` has no deck text to match against. Gemini still read the slide visually — its summary mentioned "pilot revenue", which was not in the form — but a quote copied from that slide cannot be marked verified. The analysis took two attempts: the retry path only runs when a quote fails verification, and the final scorecard used only form quotes, so it ended with 0 unverified quotes. This is expected behaviour, not a failure. The two generated decks are temporary test files and were not committed. No submission failed, so no GitHub issue was opened.

**Test note:** a concurrent BE-03 change in `backend/tests/test_api.py` added two `/brief` tests, and one fails because that endpoint is still missing (already tracked in issue #23). I left that file untouched and uncommitted. `python -m pytest -q -k 'not interview_brief'` passed 46 tests with 2 deselected.

## FE-06: apply form validation and success state (30 Nov)

- Added client-side checks copied from `API-CONTRACT.md`: required fields, minimums, maximums, valid email and the 10 MB deck cap. Invalid submissions show inline messages written with `textContent`, set `aria-invalid`, focus the first bad field and make no API call; a 422 response also marks the rejected fields inline.
- Added live character counters to the seven long text fields. The submit button stays disabled with "Submitting…" until the API answers, then is restored on both success and error. A successful submission writes the returned id to `#ref` with `textContent`.
- Verification: `python -m pytest -q` in `backend/` passed 48 tests, including after merging current `main`. The sub-agent checked the script with `node --check` and a DOM shim (empty submit: 6 inline errors, no API call, focus on first invalid field; invalid email and over-max values blocked; API error restored the button). The main agent then confirmed in the in-app browser on mock mode: empty submit showed all six messages with no POST and focused `startup_name`; the button was disabled with "Submitting…" while the request ran; a valid submit returned a reference id and restored the button; no console errors. `apply.html` has no `innerHTML`.

## FE-07: accessibility pass (30 Nov)

Fixes made (HTML/CSS only; no backend or JS logic changed):

- Added a **Skip to content** link as the first focusable item on `index.html`, `apply.html`, `dashboard.html` and `application.html`, with a matching `id="main"` target on each page. The link is off-screen until focused.
- Increased `:focus-visible` outlines from 2px to 3px with a 2px offset, and added the index page's missing `/favicon.svg` link (it was causing a 404 console error).
- Added `role="alert"` to error panels, `role="status"` to the success and sync-status panels, a visually hidden table caption with `scope="col"` headers, a labelled region around the application detail view, and a real `nav` landmark on the landing page. All form inputs, selects and textareas already had labels or `aria-label`; the audit found none missing.
- Let the mock badge wrap and let the header-right shrink so it cannot force horizontal scroll on narrow screens; changed desktop table overflow from `clip` to `auto` so wide tables can be scrolled by keyboard, and disabled sticky table headers at narrow desktop widths where the header wraps.
- Checked contrast mathematically in both themes: muted text, hints, badges, error/success panels and evidence labels all clear WCAG AA 4.5:1; no colour tokens needed changing.

Verification: `python -m pytest -q` passed 48 tests, including after merging current `main`. Headless Chrome checks found no horizontal overflow at 305–1009px CSS widths (including 640px and 641px, the 200%-zoom equivalent on a 1280px desktop), the skip link was first in the Tab order and visible on focus, and there were no console errors after the favicon fix. The main agent re-ran Lighthouse in the in-app browser on all four merged pages: accessibility **100/100** and best practices **100/100**; the only remaining Lighthouse finding is the pre-existing missing meta description (SEO), which is outside this HTML/CSS pass. No console errors on any page.

Issues opened: **#73** — restore keyboard focus after dynamic re-renders (`Save decision`, `Retry analysis`, and the apply success state). This needs JS focus management and was outside the HTML/CSS-only pass. It is labelled `frontend`, `bug`, `owner:amir` (Amir is not a GitHub assignee on this repo, so `owner:amir` is the existing assignment convention). No other issues were opened; inline validation/counters shipped in #26/#72.
