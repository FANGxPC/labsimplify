# Privacy notes

LabSimplify is a browser-only prototype. It has no backend, account, analytics, advertising, API key, or hosted AI service. Optional public biology database lookups happen only when the user opens a 3D molecular/protein structure or clicks a public reference tab.

## Report data flow

1. The user chooses a PDF or image through the browser file picker, or opens one of the public fictional sample PDFs.
2. PDF.js reads the selected PDF in the page. It extracts selectable text and renders scanned pages to a local canvas. Tesseract.js reads scanned pages and images in a local worker.
3. The parsed text, source quotes, dates, corrected rows, and any optional visit note stay in React memory for the current page session.
4. A temporary browser object URL lets PDF.js preview the original page. Clearing the session revokes these object URLs and resets the report state.

The OCR worker uses same-origin worker, WebAssembly, and English language files. Its `cacheMethod` is set to `none`. User-selected report bytes and extracted text are not sent to an API, analytics provider, or external OCR service. The bundled synthetic sample PDFs and the 3D organ/skin/artery anatomy GLB files are static assets fetched from the app origin.

## Optional public biology lookups

- Opening a molecule, protein, or pathway view requests fixed public identifiers only:
  - **PubChem PUG REST:** fixed compound IDs (`588` creatinine, `5793` glucose, `5997` cholesterol) for 3D SDF conformers, 2D chemical diagrams, and molecular properties.
  - **RCSB PDB:** fixed experimental crystal structure IDs (`1HHO` oxyhemoglobin tetramer, `3IHJ` human ALT1 enzyme complex).
  - **AlphaFold Protein Structure Database:** fixed UniProt accessions (`P24298` GPT1/ALT, `P68871` hemoglobin beta).
  - **Reactome Content Service:** fixed pathway identifiers (`R-HSA-71288`, `R-HSA-71291`, `R-HSA-70171`, `R-HSA-1480926`, `R-HSA-168249`, `R-HSA-76002`, `R-HSA-174824`) for pathway summaries and SVG diagrams.
  - **UniProt REST API:** fixed UniProt protein accessions (`P12277`, `P29972`, `P24298`, `P11166`, `P68871`, `P05164`, `P08514`, `P04114`, `P02647`) for curated protein function metadata.
  - **Wikipedia / Wikimedia REST API:** fixed encyclopedic article slugs for marker context and open-licensed thumbnail illustrations.
- The user report does not supply or alter these identifiers. Requests contain no report file, extracted text, result value, unit, range, or user note.
- Interactive mechanism simulations (`InteractiveMarkerDemo`), interval spectrum charts, connected biomarker summaries, and local concept 3D scenes (`kidney-filter`, `blood-cells`, `platelet-plug`, `ldl-particle`, `hdl-particle`) run completely offline on-device.
- Public biology services receive ordinary network request metadata (IP address and user agent) when opened by the user.

## Optional Gemini Q&A assistant (BYOK)

- By default, the **Ask Q&A** assistant answers offline from LabSimplify's local MedlinePlus-sourced guides without making external AI requests.
- Users who choose to enter a free Google AI Studio Gemini API key hold that key in React session memory only (`Clear key` removes it; developers may optionally provide `VITE_GEMINI_API_KEY` in a local gitignored `.env.local` during local testing only, and should never publish a static bundle containing a personal key).
- When a summary or question is submitted with a Gemini key from the Overview summary or **Ask Q&A**, the browser sends the prompt plus verified report context (or only test names when *"Share confirmed report numbers & ranges"* is unchecked) directly to `generativelanguage.googleapis.com` using Google Search grounding (`gemini-2.5-flash`). Citations are filtered against a strict trusted-domain allowlist (`medlineplus.gov`, `nih.gov`, `cdc.gov`, `who.int`, `mayoclinic.org`, `clevelandclinic.org`, `kidney.org`, `heart.org`, `diabetes.org`, `nhs.uk`, `reactome.org`, `uniprot.org`).

## Implemented controls

- Strict Content Security Policy (`index.html`) restricting connections to `'self'` plus PubChem, AlphaFold, RCSB PDB, UniProt, Reactome, Wikipedia, and Google Gemini (`generativelanguage.googleapis.com`), and restricting images to `'self'`, `data:`, `blob:`, PubChem, and Wikimedia.
- Same-origin PDF.js, Tesseract.js, and 3D anatomy GLB assets (`public/anatomy/`).
- No report logging, `localStorage`, analytics calls, or application backend.
- A clear-session action that removes active rows, page-preview URLs, and personal notes from React state.
- Visible notices stating that visualizations are educational models and not diagnostic tools.
