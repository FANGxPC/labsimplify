# STEM for Tomorrow 2026 Alignment

**Event window:** November 30–December 19, 2026  
**Submission target:** December 19, 2026, 11:30 AM IST, leaving a two-hour buffer before the stated 1:30 PM IST deadline.  
**Project status:** Planning and documentation only; the application, hosted demo, screenshots, and video still need to be built.

## Project position

**One-line pitch:** LabSimplify helps people understand what a lab report says by turning confirmed report rows into plain-language explanations, source-linked values, and visual context they can use to prepare for a clinician conversation.

- **Primary track:** Biology & Healthcare.
- **Secondary fit:** Open Innovation.
- **Best category-award fit:** Social Impact.
- **STEM methods to show:** in-browser OCR and text extraction, deterministic parsing, reference-range comparisons, compatible time-series arithmetic, and interactive 3D visualization.
- **Technology & AI Innovation:** describe only the OCR and implementation that actually ship. Do not claim a diagnosis model, generative medical AI, or an AI feature that was not built.

## Tag fit

- **Social Good:** appropriate to the goal of making common report wording easier to understand; present the comprehension walkthrough as early usability evidence, not proof of health outcomes.
- **Beginner Friendly:** use only if the working app and first-time-reader walkthrough support that claim.
- **AR/VR:** a Three.js 3D view by itself is not an AR/VR experience. Use this tag only if a real, tested WebXR/AR interaction is added; it is not required for the current scope.

The project’s distinctive demo path connects the report’s original line to a confirmed value, a plain-language explanation, a related body-system view, and a useful visit-preparation question. The body map shows a reviewed test association; it does not identify a diseased organ.

## How the demo supports judging

| Judging criterion | Evidence to show |
| --- | --- |
| Real-world impact | A five-person comprehension walkthrough with fictional reports. Report the actual result and the wording/navigation changes made from it; do not present it as clinical validation. |
| Innovation & creativity | Follow one confirmed result from its source line through its plain-language explanation to the 3D system map and visit brief. |
| Technical implementation & STEM relevance | Show selectable-text extraction and local OCR, the review/edit step, report-specific range logic, compatible report comparison, Three.js rendering, and the 2D accessible fallback. |
| Functionality & execution | Run the bundled fictional digital and scanned report pair through extraction, user confirmation, source trace, visualizations, and print flow. Show the manual-entry fallback for unsupported rows. |
| Presentation & documentation | Use the timed demo script, readable screenshots, public repo, implementation notes, and complete acknowledgments. |

## Build-window evidence and disclosures

- Keep implementation commits and this build log dated inside the event window. The Agastya write-up supplied as a reference is not submitted as code or as completed project work.
- Add a short dated entry for each meaningful feature, including the commit and a real verification result. Keep the planning-only status clear until the app works.
- Use fictional reports and synthetic test data in public files, screenshots, and recordings.
- Disclose the actual libraries, content sources, model assets, datasets, and AI coding tools in the final Devpost acknowledgments. Include versions and licenses where available; do not list planned dependencies as used.

## Free-only implementation

- Static public GitHub repository and GitHub Pages hosting.
- Browser-side PDF extraction, OCR, parsing, charts, and 3D rendering.
- No paid API, model service, account, API key, database, analytics, or required custom domain.
- Audit every 3D asset’s redistribution terms and attribution before inclusion; exclude non-commercial-only assets.

## Submission readiness

- [ ] Confirm student eligibility, eligible country, age/parental-permission requirement, team size (1–4), and one-project-per-person rule.
- [ ] Complete all seven Devpost fields in [DEVPOST_SUBMISSION.md](DEVPOST_SUBMISSION.md).
- [ ] Publish a working prototype or hosted demo and capture screenshots from the actual build.
- [ ] Record and review a 2–5 minute walkthrough from the actual build.
- [ ] Verify the repo is public and contains the source, setup steps, privacy/medical scope, asset credits, and AI disclosures.
- [ ] Submit by December 19, 2026, 11:30 AM IST target time; do not wait for the 1:30 PM deadline.

## Delivery checkpoints

- **December 17:** feature freeze; choose reliability and a complete sample flow over adding further scope.
- **December 18:** final walkthrough, fix blocking issues, capture screenshots, record the video, and complete the Devpost draft.
- **December 19 by 11:30 AM IST:** submit and verify the Devpost page before the event deadline.
