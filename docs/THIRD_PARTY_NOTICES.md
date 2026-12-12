# Third-party notices

Runtime packages included in this checkpoint:

| Package | Version | License | Use |
| --- | ---: | --- | --- |
| React / React DOM | 19.3.1 | MIT | UI and client rendering |
| TypeScript | 5.9.3 | Apache-2.0 | Type checking and app source |
| Vite | 8.4.2 | MIT | Static app build and local development server |
| PDF.js (`pdfjs-dist`) | 6.5.438 | Apache-2.0 | Local PDF text extraction, page rendering, and worker |
| Tesseract.js | 7.0.0 | Apache-2.0 | Local OCR worker |
| Tesseract.js Core | 7.0.0 | Apache-2.0 | Local WebAssembly OCR engine |
| English trained data (`@tesseract.js-data/eng`) | 1.0.0 | MIT | English LSTM OCR data |
| Three.js | 0.187.0 | MIT | Original procedural 3D illustration and interaction |
| Recharts | 3.11.3 | MIT | Visit comparison chart |
| Lucide React | 1.89.0 | ISC | Interface icons |

Optional demo-fixture generator tooling: ReportLab 5.1.0 (BSD license) and Pillow 12.3.0 (HPND license). These packages are used only to regenerate the committed fictional PDFs; they are not app runtime dependencies.

The exact dependency tree is recorded in `package-lock.json`. Local license copies are in [`docs/licenses`](licenses/); the Tesseract worker license is also distributed in [`public/ocr/worker.LICENSE.txt`](../public/ocr/worker.LICENSE.txt). See the package source repositories for notices of transitive dependencies and license details.

## Optional public data services

These are not packaged dependencies and do not require an API key. The browser contacts them only after the user opens a matching 3D structure view. The request uses a fixed public identifier and excludes report data.

| Service | Use in LabSimplify | Attribution / terms |
| --- | --- | --- |
| PubChem PUG REST | Fetches public 3D SDF records for creatinine CID 588, glucose CID 5793, and cholesterol CID 5997. | [PUG REST tutorial](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest-tutorial) and [programmatic access policy](https://pubchem.ncbi.nlm.nih.gov/docs/programmatic-access). PubChem records aggregate contributor data, so record-specific licensing and attribution may vary. |
| AlphaFold Protein Structure Database | Fetches predicted GPT1/ALT (P24298) or hemoglobin beta (P68871) coordinates. | [Database license](https://alphafold.ebi.ac.uk/download): CC BY 4.0 for predictions outside the Kinome dataset. Each protein view links to its prediction record and states its scope. |

The associated report value is never used to select or fetch a structure. Concept scenes are original local geometry and use no remote structure data.
