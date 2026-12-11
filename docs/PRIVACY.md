# Privacy notes

LabSimplify is a browser-only prototype. It has no backend, account, analytics, advertising, API key, or hosted AI service.

## Report data flow

1. The user chooses a PDF or image through the browser file picker, or opens one of the public fictional sample PDFs.
2. PDF.js reads the selected PDF in the page. It extracts selectable text and renders scanned pages to a local canvas. Tesseract.js reads scanned pages and images in a local worker.
3. The parsed text, source quotes, dates, corrected rows, and any optional visit note stay in React memory for the current page session.
4. A temporary browser object URL lets PDF.js preview the original page. Clearing the session revokes these object URLs and resets the report state.

The OCR worker uses same-origin worker, WebAssembly, and English language files. Its `cacheMethod` is set to `none`. User-selected report bytes and extracted text are not sent to an API, analytics provider, or external OCR service. The bundled synthetic sample PDFs are public fixtures and are fetched from the static app origin when the user chooses the sample case.

## Limits

- This is a prototype, not a clinical or security assessment.
- A static host can receive normal page-request metadata such as IP address and user agent. Report contents are not part of those page requests.
- The local report is available to scripts running in the same page. Use the app only in a trusted browser environment and clear the session when finished on a shared device.
- Clicking a MedlinePlus source link navigates to that public health information site. The app does not attach report data to the link.
- The app does not currently encrypt report files or save them for later. It does not keep a user account or cross-session history.

## Implemented controls

- Same-origin Content Security Policy for scripts, workers, and network requests, with local WebAssembly and inline style support required by the current libraries.
- Same-origin PDF.js and Tesseract.js worker assets and OCR model data.
- No report logging, localStorage, analytics calls, or application backend.
- A clear-session action that removes active rows and page-preview URLs and clears the optional visit note.
- A visible notice that the project is for education and appointment preparation only.
