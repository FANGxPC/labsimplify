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
| Three.js | 0.187.0 | MIT | 3D anatomy atlas, concept scenes, and molecular/protein viewer |
| Recharts | 3.11.3 | MIT | Visit comparison chart |
| Lucide React | 1.89.0 | ISC | Interface icons |

## Bundled 3D anatomy assets

- `public/anatomy/organs.glb`, `public/anatomy/skin.glb`, and `public/anatomy/arteries.glb` adapted from [Nirmitee-tech/human-autonomy](https://github.com/Nirmitee-tech/human-autonomy) (`@nirmitee/human-body` v0.2.0). Code patterns adapted under MIT License ([local copy](licenses/human-body-LICENSE.txt)); 3D geometry and FMA/Uberon/NCIt metadata governed by CC BY 4.0 / CC BY 3.0 ([local attribution notice](licenses/human-body-ATTRIBUTION.md)).
  - Required credit: *"Anatomy models adapted from BodyParts3D (© The Database Center for Life Science, CC BY 4.0) and, for the lungs, the HuBMAP Human Reference Atlas, 3D Reference Organ for Lung, Male v1.4 (Kristen Browne and Heidi Schlehlein, CC BY 4.0); the female skeleton from the HuBMAP Human Reference Atlas, 3D Reference Organ Set for United, Female v1.10 (Kristen Browne and Heidi Schlehlein, CC BY 4.0), the Visible Human Female CT (Courtesy of the U.S. National Library of Medicine; the Library does not endorse this package) and, as a build tool only, TotalSegmentator (Apache-2.0); definitions from Uberon (CC BY 3.0) and NCI Thesaurus OBO Edition (CC BY 4.0)."*

## Optional public data services

These free, zero-key public services are contacted directly by the browser only when the user opens a structure viewer or science reference tab. Fixed public identifiers are used; report values and files are never transmitted.

| Service | Use in LabSimplify | Attribution / terms |
| --- | --- | --- |
| PubChem PUG REST | Fetches public 3D SDF conformers, 2D PNG diagrams, and properties for creatinine (`588`), glucose (`5793`), and cholesterol (`5997`). | [PUG REST tutorial](https://pubchem.ncbi.nlm.nih.gov/docs/pug-rest-tutorial) and [programmatic access policy](https://pubchem.ncbi.nlm.nih.gov/docs/programmatic-access). |
| RCSB PDB | Fetches public experimental crystal structures `1HHO` (oxyhemoglobin tetramer) and `3IHJ` (human ALT1 enzyme complex). | [RCSB PDB policies](https://www.rcsb.org/pages/policies); CC0 / public domain archive. |
| AlphaFold Protein Structure Database | Fetches predicted GPT1/ALT (`P24298`) and hemoglobin beta (`P68871`) coordinates. | [Database license](https://alphafold.ebi.ac.uk/download): CC BY 4.0 for predictions outside the Kinome dataset. |
| Reactome Content Service | Fetches pathway summaries and SVG pathway diagrams (`R-HSA-71288`, `R-HSA-71291`, `R-HSA-70171`, `R-HSA-1480926`, `R-HSA-168249`, `R-HSA-76002`, `R-HSA-174824`). | [Reactome license](https://reactome.org/license): CC BY 4.0. |
| UniProt REST API | Fetches curated protein function summaries (`P12277`, `P29972`, `P24298`, `P11166`, `P68871`, `P05164`, `P08514`, `P04114`, `P02647`). | [UniProt license](https://www.uniprot.org/help/license): CC BY 4.0. |
| Wikipedia / Wikimedia REST API | Fetches concise encyclopedia context and open-licensed medical diagram thumbnails. | [Wikimedia terms](https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use): CC BY-SA 4.0 / open media licenses. |
| Google Gemini API (optional BYOK) | Optional user-supplied free-tier Google AI Studio API key enables live Google-Search-grounded Q&A (`gemini-2.5-flash`) filtered to trusted medical/scientific sources. | [Google AI Studio terms](https://ai.google.dev/gemini-api/terms); user-provided key stays in browser session memory only. |
