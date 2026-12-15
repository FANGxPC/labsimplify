# LabSimplify · 3-minute demo script

**Target:** 3 minutes (within the required 2–5 minute range)
**Use:** the bundled fictional text report and scanned report only.
**Recording status:** not recorded yet. Use the final working build and replace any wording if the shipped behavior changes.

| Time | Screen action | Narration |
| --- | --- | --- |
| 0:00–0:20 | Start screen. Point out the local report and fictional-sample choices. | “A lab report can be hard to read because test names, units, and ranges are packed into a page. LabSimplify helps people see what their report says and what questions to take to a clinician.” |
| 0:20–0:50 | Start the fictional report pair. Show local text reading and scanned-page OCR, then the review table. Confirm the eleven sample rows. | “The app reads selectable PDF text directly and uses a bundled OCR worker for the scanned page. The data, including its flags, is fictional. Every value stays unconfirmed until it is checked against the source.” |
| 0:50–1:15 | Show the result view. Select Kidney function, Blood, Circulation, then Liver. | “The guide explains eleven common tests across kidney, blood, liver, glucose, and circulation panels. The body figure is a navigation aid, not a diagnosis. Choosing a system filters to its confirmed results; the same choices are available as buttons.” |
| 1:15–1:40 | Select glucose. Open the term help for mg/dL and the report’s H flag. Then open the original page preview and point out the outlined source row. | “The app explains the unit and the flag using the report’s own wording. It keeps the value, unit, and interval attached to the source. The flag does not explain why a result has that label.” |
| 1:40–2:15 | Open Compare visits. Show the dates, units, reported values, chart, each report’s interval, and the change arithmetic. | “The comparison only appears for a matching test, unit, dated report, and known shared lab. It shows later minus earlier arithmetic, not whether a change is good or bad.” |
| 2:15–2:45 | Open Visit brief, deselect an optional row, point to the report-specific status, source line/page, and flag-based question. Add one short fictional note and show its print preview. | “The brief keeps each selected value connected to the report page it came from and drafts neutral questions from the report’s own flags or intervals. You can add your own reminder; it stays in this page’s memory and appears in the printout.” |
| 2:45–3:00 | Clear the session and return to the start. | “LabSimplify makes report wording easier to explore. It does not diagnose or recommend treatment. The sample is invented, and the app has no paid API or hosted AI.” |

## Recording checks

- [ ] Start clean and use the public fictional case. Do not use any personal medical file.
- [ ] Keep the report review labels, source quote, and caveat readable on screen.
- [ ] Show the user confirmation action; do not imply that OCR itself verifies medical data.
- [ ] Keep the body-map association caveat visible and never call the map a problem locator.
- [ ] Avoid claims that the sample intervals are typical or recommended.
- [ ] Show the report-specific intervals alongside the comparison arithmetic.
- [ ] End between two and five minutes and include the actual dependency/content/AI acknowledgments.
- [ ] Add the reviewed public video URL to `docs/DEVPOST_SUBMISSION.md` after recording.
