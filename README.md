# LabSimplify

**Understand the page. Know what to ask.**

LabSimplify is a browser-only health-literacy app that turns printed or scanned lab reports into plain-English explanations, interactive 3D anatomy maps, live biological mechanism visuals, and verified Q&A — keeping document parsing local on your device.

> **Educational prototype only.** LabSimplify explains lab terminology and displays your report’s printed intervals for learning and doctor-visit preparation. It does not diagnose disease, prescribe treatment, or replace clinical advice.

![LabSimplify landing page](docs/screenshots/welcome-hero.png)

---

## Screenshots

### 30-second plain-English report summary & flagged spotlights
Groups related markers (glucose + HbA1c, LDL + HDL cholesterol, liver ALT, hemoglobin, kidneys), highlights normal reassuring findings, lists practical daily habits and symptom watch-outs, and offers optional 1-click Gemini summarization strictly grounded in trusted medical institutions.

![In plain English 30-second takeaway](docs/screenshots/plain-english-summary.png)

### Interactive 3D human anatomy atlas (`organs.glb`, `arteries.glb`, `skin.glb`)
Maps tests mentioned in your report onto 3D anatomical structures colored by interval status (above, within, or below printed limits), with direct 3D organ picking, camera focus presets, and callout pins. Untested systems stay muted or hidden.

![Interactive 3D anatomical organ atlas](docs/screenshots/anatomy-3d-atlas.png)

### Side-by-side visual stories, everyday habits & live `<canvas>` simulator
Compares *Inside normal range* vs. *Your report*, lists everyday triggers, practical habits, symptom watch-outs, and doctor questions, and includes an interactive particle/cell simulator where you can test lower, normal, and higher marker levels.

![Visual biology story and interactive level simulator](docs/screenshots/visual-story-simulator.png)

### Full-panel interval spectrum & connected biomarker visuals
Plots every confirmed marker along a normalized interval track alongside paired comparisons (creatinine vs. eGFR, snapshot glucose vs. 3-month HbA1c, proportional LDL/HDL split, and circulating blood triad).

![Report interval spectrum and connected biomarker cards](docs/screenshots/panel-spectrum-connections.png)

### Local verification & trusted-source Q&A (offline + optional Gemini AI)
Every parsed row stays editable and tied to its source quote/page preview, and the **Ask Q&A** assistant answers using local MedlinePlus guides or an optional free Google Gemini API key grounded via Google Search across verified medical domains only.

![Editable report row verification table](docs/screenshots/review-table.png)

![Grounded Q&A assistant with MedlinePlus and optional Gemini key](docs/screenshots/ask-qa-gemini.png)

---

## Setup & Run Locally

### Prerequisites
- **Node.js** `20.19+` or `22.12+`
- **npm** (bundled with Node)
- **Git**

### 1. Clone and install
```bash
git clone https://github.com/FANGxPC/labsimplify.git
cd labsimplify
npm install
```

### 2. Start the development server
```bash
npm run dev
```
Open **`http://localhost:5173/`** in your browser and click **Launch detailed demo report** (two fictional multi-panel checkup visits with normal, high, and low results), **Choose a report** (upload your own PDF, JPEG, PNG, or WebP), or **Or test local PDF + scanned OCR extraction**.

### 3. Optional: Connect Google Gemini API (free tier)
LabSimplify works completely offline out of the box without any API key. To enable live Google-Search-grounded Gemini Q&A and whole-report summaries:
- **In the UI (recommended for hosted/shared use):** Click **Connect Gemini AI (free key)** in the Overview summary or **Ask Q&A** tab and paste a free [Google AI Studio API key](https://aistudio.google.com/apikey). The key is stored in React session memory only (`Clear key` or closing the tab erases it).
- **For local dev convenience:** Copy `.env.example` to gitignored `.env.local`:
  ```bash
  cp .env.example .env.local
  ```
  Set `VITE_GEMINI_API_KEY=AIza...` inside `.env.local` and restart `npm run dev`. Never commit `.env.local` or publish a static bundle built with a personal API key.

### 4. Typecheck and production build
```bash
npm run typecheck
npm run build
npm run preview
```

### 5. Optional: Regenerate synthetic demo PDFs
```bash
python3 -m pip install -r requirements-demo.txt
python3 tools/generate_demo_reports.py
```

---

## What the App Supports

- **Local file parsing:** PDF, JPEG, PNG, and WebP files up to 15 MB (PDFs up to 15 pages). Selectable PDF text uses same-origin PDF.js; scanned PDFs and photos use locally bundled Tesseract.js English OCR.
- **User verification & provenance:** Every parsed test name, value, unit, reference interval, flag (`H`/`L`), report date, and lab name stays editable in the review table before entering results, with matched source quotes and original-page previews.
- **11 deeply mapped biomarkers** across Kidney (`Creatinine`, `eGFR`), Liver (`ALT`), Blood Sugar (`Glucose`, `HbA1c`), Blood Cells (`Hemoglobin`, `WBC`, `Platelets`), and Heart & Vessels (`Total cholesterol`, `LDL`, `HDL`), plus Gemini Q&A fallback explanations for additional markers parsed from user PDFs.
- **Interactive 3D & public bio databases:**
  - Licensed 3D organ, arterial vessel, and skin layers (`human-autonomy` / BodyParts3D / HuBMAP, CC BY 4.0).
  - Live interactive 3D molecular/protein models via **RCSB PDB** (`1HHO`, `3IHJ`), **AlphaFold** (`P24298`, `P68871`), **PubChem** (`588`, `5793`, `5997`), and local animated 3D concept scenes (`kidney-filter`, `blood-cells`, `platelet-plug`, `ldl-particle`, `hdl-particle`).
  - Opt-in **Science & sources** lookups via **Reactome** pathway SVG diagrams, **UniProt** protein entries, **PubChem** 2D chemistry, and **Wikimedia/Wikipedia** overviews.
- **Multi-visit comparison & printable visit brief:** Compares dated visits only when test name, unit, date, and lab facility align, and builds a clean printable doctor-visit checklist with personal notes.

---

## Privacy & Verification Architecture

- **No backend or persistence:** Uploaded PDFs/images, extracted rows, personal visit notes, and optional pasted Gemini keys stay solely in browser React state (`localStorage` is not used; **Clear session** revokes object URLs and resets state).
- **Fixed science IDs:** 3D molecular lookups and public biology API tabs query fixed reference identifiers only and never transmit user lab values.
- **Strict Gemini domain allowlist:** When you connect an optional Gemini key and ask a question or request a panel summary, prompts use verified confirmed report data (with a checkbox to omit numeric values and send test names only) via `generativelanguage.googleapis.com` (`gemini-2.5-flash` + Google Search grounding). Only links matching allowlisted trusted domains (`medlineplus.gov`, `nih.gov`, `cdc.gov`, `who.int`, `mayoclinic.org`, `clevelandclinic.org`, `kidney.org`, `heart.org`, `diabetes.org`, `nhs.uk`, `reactome.org`, `uniprot.org`, `rcsb.org`, `alphafold.ebi.ac.uk`) are displayed.
- **Content Security Policy:** Enforced in `index.html`. See [Privacy notes](docs/PRIVACY.md) for full details.

---

## Stack & Attributions

- **Core:** React 19.3.1, TypeScript 5.9, Vite 8.4.2
- **Document & OCR:** `pdfjs-dist` 6.5.438, `tesseract.js` 7.0.0 + `@tesseract.js-data/eng` 1.0.0
- **3D & Charts:** Three.js 0.187.0, Recharts 3.11.3, Lucide React 1.89.0
- **3D Anatomy Assets:** Adapted from `Nirmitee-tech/human-autonomy` (`@nirmitee-tech/human-body`, BodyParts3D / HuBMAP / Uberon / NCIt, CC BY 4.0) — full credits in [human-body-ATTRIBUTION.md](docs/licenses/human-body-ATTRIBUTION.md) and [Asset credits](docs/ASSET_CREDITS.md)
- **Additional Docs:** [Third-party notices](docs/THIRD_PARTY_NOTICES.md), [Build log](docs/BUILD_LOG.md), [Product spec](docs/PRODUCT_SPEC.md), [LICENSE](LICENSE) (MIT)

## STEM for Tomorrow 2026

- **Track:** Biology & Healthcare (Secondary: Open Innovation / Social Impact)
- **STEM demonstrated:** In-browser PDF/OCR extraction, deterministic parser with provenance verification, WebGL vertex-attribute 3D anatomical atlas (`_part` DataTexture shader), interactive physiological simulations, RCSB PDB/AlphaFold/PubChem/Reactome/UniProt API integrations, and domain-allowlisted grounded health Q&A.
