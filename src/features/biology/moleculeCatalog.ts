export type ConceptModelKey = 'kidney-filter' | 'blood-cells' | 'platelet-plug' | 'ldl-particle' | 'hdl-particle';
export type MoleculeSpec = CompoundMoleculeSpec | ProteinMoleculeSpec | PdbComplexSpec | ConceptModelSpec;

export interface CompoundMoleculeSpec {
  kind: 'compound';
  cid: number;
  label: string;
  sourceUrl: string;
  explanation: string;
}

export interface ProteinMoleculeSpec {
  kind: 'protein';
  accession: string;
  label: string;
  sourceUrl: string;
  explanation: string;
}

export interface PdbComplexSpec {
  kind: 'pdb';
  pdbId: string;
  label: string;
  sourceUrl: string;
  explanation: string;
}

export interface ConceptModelSpec {
  kind: 'concept';
  model: ConceptModelKey;
  label: string;
  explanation: string;
}

export const moleculeCatalog: Record<string, MoleculeSpec> = {
  egfr: {
    kind: 'concept',
    model: 'kidney-filter',
    label: 'Kidney filtration barrier',
    explanation: 'A simplified 3D view of blood passing through a kidney filter. eGFR is a calculated estimate of filtering rate, not a picture of your kidney.',
  },
  creatinine: {
    kind: 'compound',
    cid: 588,
    label: 'Creatinine molecule',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/588',
    explanation: 'Public 3D structure of creatinine from PubChem (CID 588). Your report measures creatinine concentration in blood, not this single molecule.',
  },
  glucose: {
    kind: 'compound',
    cid: 5793,
    label: 'Glucose molecule',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/5793',
    explanation: 'Public 3D structure of D-glucose from PubChem (CID 5793). Your report measures sugar in a blood sample at collection time.',
  },
  'total-cholesterol': {
    kind: 'compound',
    cid: 5997,
    label: 'Cholesterol molecule',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/5997',
    explanation: 'Public 3D cholesterol sterol structure (PubChem CID 5997). Total cholesterol combines cargo carried inside LDL, HDL, and other lipoproteins.',
  },
  alt: {
    kind: 'pdb',
    pdbId: '3IHJ',
    label: 'Human ALT1 enzyme complex',
    sourceUrl: 'https://www.rcsb.org/structure/3IHJ',
    explanation: 'Experimental 3D structure of human Alanine Aminotransferase 1 (RCSB PDB 3IHJ) with bound cofactors. ALT tests measure enzyme activity in blood.',
  },
  hemoglobin: {
    kind: 'pdb',
    pdbId: '1HHO',
    label: 'Hemoglobin 4-chain tetramer + heme',
    sourceUrl: 'https://www.rcsb.org/structure/1HHO',
    explanation: 'Experimental 3D structure of oxyhemoglobin (RCSB PDB 1HHO) showing all four globin chains and oxygen-binding heme groups.',
  },
  hba1c: {
    kind: 'pdb',
    pdbId: '1HHO',
    label: 'Hemoglobin tetramer (glycation target)',
    sourceUrl: 'https://www.rcsb.org/structure/1HHO',
    explanation: 'Experimental 4-chain hemoglobin structure (RCSB PDB 1HHO). HbA1c measures the percentage of hemoglobin carrying attached glucose.',
  },
  wbc: {
    kind: 'concept',
    model: 'blood-cells',
    label: 'White & red blood cells',
    explanation: 'A simplified 3D blood field highlighting a multi-lobed white blood cell among red blood cells. A WBC result counts cells per microliter.',
  },
  platelets: {
    kind: 'concept',
    model: 'platelet-plug',
    label: 'Platelet plug assembly',
    explanation: 'A simplified 3D vessel break showing platelets gathering to form a plug. Platelet count measures cell number rather than clotting speed.',
  },
  ldl: {
    kind: 'concept',
    model: 'ldl-particle',
    label: 'LDL particle (ApoB-100 carrier)',
    explanation: 'A simplified 3D low-density lipoprotein particle carrying cholesterol outward through blood. It is a conceptual model, not a scan of your sample.',
  },
  hdl: {
    kind: 'concept',
    model: 'hdl-particle',
    label: 'HDL particle (ApoA-I scavenger)',
    explanation: 'A simplified 3D high-density lipoprotein particle with ApoA-I protein belts that collect excess cholesterol back toward the liver.',
  },
};

export const alternateMoleculeCatalog: Record<string, MoleculeSpec> = {
  alt: {
    kind: 'protein',
    accession: 'P24298',
    label: 'AlphaFold GPT1 / ALT prediction',
    sourceUrl: 'https://alphafold.ebi.ac.uk/entry/P24298',
    explanation: 'AlphaFold predicted chain for human GPT1/ALT (UniProt P24298), colored by per-residue confidence.',
  },
  hemoglobin: {
    kind: 'protein',
    accession: 'P68871',
    label: 'AlphaFold Hemoglobin beta chain',
    sourceUrl: 'https://alphafold.ebi.ac.uk/entry/P68871',
    explanation: 'AlphaFold predicted single beta-globin chain (UniProt P68871), colored by model confidence.',
  },
  hba1c: {
    kind: 'protein',
    accession: 'P68871',
    label: 'AlphaFold Hemoglobin beta chain',
    sourceUrl: 'https://alphafold.ebi.ac.uk/entry/P68871',
    explanation: 'AlphaFold predicted beta-globin chain (UniProt P68871). Glucose attaches slowly to circulating hemoglobin over ~120 days.',
  },
};
