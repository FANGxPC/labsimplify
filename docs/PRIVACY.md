# Privacy notes

LabSimplify is a browser-only prototype. It has no backend, account, analytics, advertising, API key, or hosted AI service. Optional public structure lookups happen only when the user opens a 3D model.

## Report data flow

1. The user chooses a PDF or image through the browser file picker, or opens one of the public fictional sample PDFs.
2. PDF.js reads the selected PDF in the page. It extracts selectable text and renders scanned pages to a local canvas. Tesseract.js reads scanned pages and images in a local worker.
3. The parsed text, source quotes, dates, corrected rows, and any optional visit note stay in React memory for the current page session.
4. A temporary browser object URL lets PDF.js preview the original page. Clearing the session revokes these object URLs and resets the report state.

The OCR worker uses same-origin worker, WebAssembly, and English language files. Its `cacheMethod` is set to `none`. User-selected report bytes and extracted text are not sent to an API, analytics provider, or external OCR service. The bundled synthetic sample PDFs are public fixtures and are fetched from the static app origin when the user chooses the sample case.

## Optional public structure lookups

- Opening a molecule view requests a fixed PubChem compound ID (creatinine CID 588, glucose CID 5793, or cholesterol CID 5997) and its public 3D SDF record.
- Opening an AlphaFold protein view requests fixed UniProt accessions P24298 (GPT1/ALT) or P68871 (hemoglobin beta), then the prediction's PDB coordinates.
- The user report does not supply or change these identifiers. The request contains no report file, extracted text, result value, unit, range, or user note.
- Kidney-filtration, blood-cell, platelet-plug, and lipoprotein concept scenes are generated locally and make no network request.
- These optional lookups need an internet connection. A failed request leaves the source-linked explanation and marker diagram available.
- PubChem and EMBL-EBI receive ordinary request metadata such as IP address and user agent when their services are used. See [Asset credits](ASSET_CREDITS.md) for data provenance and licensing notes.

## Limits

- This is a prototype, not a clinical or security assessment.
- A static host can receive normal page-request metadata such as IP address and user agent. Optional public structure services receive ordinary request metadata when those views are opened. Report contents are not part of either request.
- The local report is available to scripts running in the same page. Use the app only in a trusted browser environment and clear the session when finished on a shared device.
- Clicking a MedlinePlus source link navigates to that public health information site. The app does not attach report data to the link.
- The app does not currently encrypt report files or save them for later. It does not keep a user account or cross-session history.

## Implemented controls

- Content Security Policy for scripts, workers, and network requests. Connections are limited to the app origin plus PubChem and AlphaFold for opt-in structure lookups, with local WebAssembly and inline style support required by current libraries.
- Same-origin PDF.js and Tesseract.js worker assets and OCR model data.
- No report logging, localStorage, analytics calls, or application backend.
- A clear-session action that removes active rows and page-preview URLs and clears the optional visit note.
- A visible notice that the project is for education and appointment preparation only.
