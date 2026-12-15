# Biology Explorer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make each supported lab result demonstrable through a body-to-measurement journey and a relevant interactive 3D view while keeping the report itself local and the science clearly bounded.

**Architecture:** Add authored, marker-specific visual journeys for every supported guide; use public molecule/protein structures where a direct mapping is useful, and original local concept scenes for estimates, cell counts, and particles. PubChem PUG REST and AlphaFold DB data are fetched only after the user opens a structure view, cached in memory, and never receive report content or values.

**Tech Stack:** React 19, TypeScript, Three.js, Lucide React, PubChem PUG REST, AlphaFold Protein Structure Database.

**Spec:** `docs/PRODUCT_SPEC.md`

## Global Constraints

- The app remains free to use: no paid API, key, account, or subscription.
- Report files, extracted text, result values, ranges, and identifiers stay in the browser and are never sent to structure services.
- Structure requests use only fixed public compound IDs or UniProt accessions, and occur only when the user opens the molecular view.
- Visual journeys describe how tests measure biological material; they do not map a report flag to disease, damage, or cause.
- Predicted protein structures and single-molecule views are labeled as educational models, not images of the user's sample.
- Unsupported markers and unavailable or malformed API responses retain useful local explanations and visible recovery paths.
- Preserve the existing LabSimplify colors, typography, body-map behavior, source traceability, and mobile layouts.
- Do not add or run automated tests; use the production build and manual browser walkthroughs.

## Review Focus

- Offline or unavailable API: the local journey remains useful and the model panel explains how to recover.
- Invalid or truncated PDB/SDF content: do not render a blank, misleading, or crashing viewer.
- Markers without a unique molecule mapping: show the biology journey without suggesting a molecule is the whole test.
- Narrow viewport and reduced-motion preference: keep diagrams readable and motion optional.
- Source attribution and model caveats: disclose AlphaFold predictions, PubChem structure data, and that neither is patient-specific.

---

### Task 1: Add a marker-specific biology journey

**Files:**
- Create: `src/data/biologyJourneys.en.ts`
- Create: `src/features/biology/BiologyJourney.tsx`
- Create: `src/features/biology/biology.css`
- Modify: `src/app/App.tsx`

**Interfaces:**
- `biologyJourneys` maps each key already present in `markerGuides.en.ts` to a title and three authored stages: body source, what reaches the sample, and what the lab measures or estimates.
- `BiologyJourney` accepts `{ canonicalKey?: string }` and renders the matching explanation without interpreting the result's value, status, or report flag.

- [x] Write concise, source-grounded stage copy for creatinine, eGFR, ALT, glucose, HbA1c, hemoglobin, WBC, platelets, total cholesterol, LDL, and HDL.
- [x] Build one continuous, keyboard-operable body-to-sample-to-measurement diagram with an active stage and a readable text explanation.
- [x] Place the journey inside the selected result guide after its report-specific range and unit/flag help, before the source quote.
- [x] Manually confirm kidney, liver, glucose, blood-cell, and lipid journeys; unknown markers retain the app's existing no-guide behavior.

### Task 2: Add an optional 3D molecule explorer

**Files:**
- Create: `src/features/biology/moleculeCatalog.ts`
- Create: `src/features/biology/structureData.ts`
- Create: `src/features/biology/MoleculeExplorer.tsx`
- Create: `src/features/biology/StructureCanvas.tsx`
- Modify: `src/features/biology/biology.css`

**Interfaces:**
- `MoleculeSpec` is a discriminated union for a PubChem compound, an AlphaFold UniProt accession, or a local concept scene, plus its display name, model caveat, and source link where applicable.
- `moleculeCatalog` maps defensible public structure relationships or local concept models; unsupported markers show no model.
- `StructureCanvas` accepts validated public atom coordinates, optional confidence scores, or a local concept key; it does not receive or inspect a report value.

- [x] Map creatinine, glucose, and total cholesterol to PubChem compounds, and ALT, hemoglobin, and HbA1c to clearly scoped AlphaFold chains; add local 3D scenes for eGFR, WBC, platelets, LDL, and HDL.
- [x] Fetch a 3D SDF or PDB structure on user request, validate coordinate records, cache successful data in memory, and show loading, retry, unavailable, and malformed-data states.
- [x] Render compounds as atom-and-bond geometry, proteins as confidence-colored backbones, and local biology concepts in Three.js; include reset and keyboard-operable rotate controls.
- [x] Add plain-language attribution and in-view notes that reference structures are not images of the user's sample.
- [x] Manually confirm compound, protein, and concept views, offline retry, and the local journey remaining available when a public source cannot be reached.

### Task 3: Integrate, disclose, and review the experience

**Files:**
- Modify: `src/features/biology/biology.css`
- Modify: `src/app/theme.css`
- Modify: `docs/PRIVACY.md`
- Modify: `docs/PRODUCT_SPEC.md`
- Modify: `docs/HACKATHON_ALIGNMENT.md`
- Modify: `docs/ASSET_CREDITS.md`
- Modify: `docs/THIRD_PARTY_NOTICES.md`
- Modify: `README.md`
- Modify: `docs/BUILD_LOG.md`

- [x] Keep the optional 3D model beneath the report value, printed interval, and source evidence.
- [x] State that public molecule identifiers may be requested from PubChem or AlphaFold only after the user opens a structure view; document that no report fields are sent.
- [x] Document API names, endpoints, no-key status, attribution, licensing notes, and structural-model limitations.
- [x] Run `npm run build` and `git diff --check`.
- [x] Manually walk the fictional two-report demo at 1280px and 390px; check result selection, stage navigation, compound/protein/concept rendering, rotation controls, reduced motion, offline recovery, and no horizontal overflow.
- [x] Review the UI against the incumbent visual system and run the Impeccable detector once. It reported the existing Inter font choice; the established app typography is retained for this focused extension.
