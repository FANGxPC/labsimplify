# Build Log

Use one dated entry per meaningful piece of work completed during the hackathon. Link the commit and note a real verification result. Keep planned work separate from completed work.

## December 11, 2026

- Created the public LabSimplify repository and drafted its product brief and implementation plan during the event window.
- Refined the concept around plain-language understanding, source-linked report values, visual context, a one-click fictional demo, and the Devpost submission requirements.
- Added the hackathon criteria map, seven-section Devpost draft, and timed three-minute demo script; see the [published planning commit](https://github.com/FANGxPC/labsimplify/commit/4ee9abe1de7c45ea69030e8dfa5e4244ec8b2cde).
- Built the first working local app checkpoint on the isolated `codex/labsimplify-prototype` branch: React/TypeScript app shell, local PDF text extraction, local OCR for image-only pages, editable and confirmable result rows, four source-linked marker guides, report-range views, a Three.js body-system illustration, report comparison, and printable visit brief.
- Generated two visibly fictional PDF fixtures with the same invented lab: a selectable-text report and an image-only scanned report. Both passed through the normal in-browser import/review flow during a manual walkthrough; the scan produced the expected four rows and was labeled for review. The demo then reached the map, compatible two-visit arithmetic/chart, and visit brief.
- Ran `npm run build` successfully after implementing the local app. The build uses code splitting; the largest chunks are the Three.js and Recharts feature chunks. No automated test suite was added or run.
- Reviewed the full demo again in Chromium at 390px and 1280px widths. The start, row review, overview, comparison, and visit brief views have no horizontal overflow; OCR rows remain marked for review; the original report page preview loaded on first open; and the 3D map rendered. Chromium reported no app console errors; four GPU readback performance warnings appeared while rendering the Three.js map.
- Updated public docs with actual dependencies, licenses, content sources, privacy flow, limitations, hackathon fit, and honest Devpost/demo status.
- **Still pending:** end-to-end file-upload checks on varied documents, a public hosted demo, final screenshots, five-person comprehension walkthrough, demo recording, and final eligibility/submission checks.
- **Checkpoint status:** the full app tree is published on the [public feature branch](https://github.com/FANGxPC/labsimplify/tree/codex/labsimplify-prototype). The last app checkpoint commit is [a150779](https://github.com/FANGxPC/labsimplify/commit/a15077963d054433fa31727219175331894f3c11); the verified remote tree matched the local build, and `main` is unchanged.
- Implemented source-row highlighting from normalized positioned lines in selectable PDF text and local OCR. A row outline is rendered only for one unique exact match; missing or repeated matches leave the quote visible without an outline. Fixed a PDF preview render race exposed by React StrictMode. Rebuilt successfully, then manually checked both synthetic source formats in Chromium: the expected Creatinine row was outlined in each, and the selectable-text preview remained aligned at 390px with no horizontal page overflow. Evidence: [scanned report](screenshots/scanned-source-row-highlight.png) and [selectable-text report](screenshots/selectable-source-row-highlight.png). This follow-up is being published to the same feature branch.

Add a dated entry per meaningful milestone with the branch commit and actual verification evidence. Do not backdate work or describe planned features as completed.
