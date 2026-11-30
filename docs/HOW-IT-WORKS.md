# How Shortlist works

Shortlist gives reviewers a **reading order and a head start**, not a verdict.

A programme gets more applications than its team can read carefully. Shortlist turns each one into a scorecard with evidence, so reviewers can start with the strongest applications first and see which scores are least certain. A person still makes every decision.

## What happens to an application

1. A founder fills in a short form and can attach a PDF pitch deck.
2. In real Gemini mode, Gemini reads the form answers and any attached deck. It scores seven rubric items from 1 to 5 — problem, solution, market, traction, business model, team and feasibility — and gives a short reason and a supporting quote where the submission has evidence.
3. Plain code checks each quote against the form text and the text it can extract from the PDF. An unmatched quote is marked **"Unverified — quote NOT found verbatim in application"** and the page shows a warning. If more than 30% of the scores have an unmatched quote, confidence drops to low. Gemini gets one retry with the unmatched quotes listed.
4. Plain code also flags instruction-like text in the submission, shows the reviewer a banner, and forces low confidence. Gemini is told to ignore instructions found inside applications.
5. Plain code — not Gemini — calculates the 0–100 score from the rubric weights and sets a reading priority of **high, medium or low**. Reviewers see the applications ranked by that score, open a scorecard, and record their own decision: **shortlist, interview, hold or decline**. The note is optional; the reviewer's name is saved.

If you see the red **MOCK AI** badge, the scores come from an offline stand-in, not Gemini. That mode is for testing the flow, not for judging real applicants.

## What the AI does not see

Founder name, email address and organisation are removed before Gemini is called. Blind review also hides those details from reviewers in the dashboard, detail page, search and CSV export. The startup's own details — including its name and one-line description — are what Gemini scores.

## What keeps it honest

- **Evidence you can check.** Where the submission has evidence, each score shows the quote behind it and whether code found that quote in the submission.
- **No AI verdict.** The output is a reading priority. The decision is recorded by a person.
- **Visible manipulation flags.** Instruction-like text is flagged in code, not trusted by the model.
- **No identity in the model prompt.** Names, emails and organisations never reach Gemini.

## The pipeline at a glance

![Five steps: founder submits; Gemini writes scores and quotes; code checks quotes and flags text; code computes score and priority; a person decides](img/pipeline.png)

The editable draw.io source is [pipeline.drawio](img/pipeline.drawio).

## What we are still honest about

- Identity can leak through free text, for example a university named in the team answer. We do not claim to remove all bias.
- The rubric is a general starting point, not any real programme's criteria.
- The 12 demo applications were written by our team. They show the pipeline behaves sensibly; they do not prove accuracy on real applicants.
- The "minutes saved" figure uses assumed numbers (15 minutes per application down to 3). The screen labels them as assumptions.
- The instruction check matches known phrases. A new phrasing could get past it.
- Image-only decks have no extractable text, so quotes from the image cannot be verified.
