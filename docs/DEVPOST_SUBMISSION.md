# Devpost Submission Draft

**Status:** Draft only. The prototype, hosted demo, screenshots, video, and implementation acknowledgments are not ready yet. Replace planned wording with what the shipped build actually does before submitting.

## 1. Project title

**LabSimplify — Understand your lab report**

## 2. Project description

### Problem

People often receive laboratory reports filled with abbreviations, unfamiliar units, flags, and reference ranges. It can be difficult to tell what each test measures, what the report itself says, or where a result was read from.

### Solution

LabSimplify turns a supported report into user-confirmed rows, short plain-language test explanations, report-specific range views, and a source trail back to the original document. An interactive body-system map and compatible visit-to-visit comparisons help people explore the information and prepare neutral questions for a clinician.

### Intended impact

Make common lab-report wording easier to understand and make it easier to discuss the report with a healthcare professional. The app does not diagnose, recommend treatment, or decide what a result means for an individual.

## 3. Technical implementation

**Planned; rewrite after implementation:** A static React/TypeScript app uses PDF.js for selectable text and scanned-page rendering, Tesseract.js for local OCR, a deterministic parser with user correction, report-specific reference-range logic, Recharts for visualizations, and Three.js for the body-system explorer. Selected values retain source-page evidence. Reports are processed in the browser; no hosted AI service or paid API is planned.

After the build, add the actual architecture, supported input formats, key STEM principles, tested browsers, limitations, and exact package versions.

## 4. Project demonstration

- **Hosted demo:** add the public URL after deployment.
- **Screenshots:** add actual screenshots of the results screen, body map, source evidence panel, and 2D fallback.
- **Demo video:** add a 2–5 minute video URL after recording and review.
- Use only fictional reports and synthetic data in public media.

## 5. Source code / project files

Public repository: [github.com/FANGxPC/labsimplify](https://github.com/FANGxPC/labsimplify)

Add setup instructions and the deployed app URL after the implementation is complete.

## 6. Demo video

Record the walkthrough in [DEMO_SCRIPT.md](DEMO_SCRIPT.md), keep it between two and five minutes, and link the final recording here.

## 7. Acknowledgments

This plan and initial documentation were prepared with OpenAI Codex assistance. Before submission, replace this draft with the complete list of tools actually used, including AI-assisted coding tools, package versions and licenses, information sources, and every model asset or dataset with its required attribution. Do not present planned tools or unused assets as dependencies.

## Submitter eligibility check

- [ ] Student eligibility and eligible-country requirements confirmed.
- [ ] Age-of-majority requirement met, or parental permission arranged where required.
- [ ] Team has 1–4 eligible members and this is each person’s only team/project submission for the event.
