export type ConceptModelKey = 'kidney-filter' | 'blood-cells' | 'platelet-plug' | 'lipoprotein';
export type MoleculeSpec = CompoundMoleculeSpec | ProteinMoleculeSpec | ConceptModelSpec;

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

export interface ConceptModelSpec {
  kind: 'concept';
  model: ConceptModelKey;
  label: string;
  explanation: string;
}

export const moleculeCatalog: Record<string, MoleculeSpec> = {
  egfr: {
    kind: 'concept', model: 'kidney-filter', label: 'Kidney filtration',
    explanation: 'A simplified view of blood passing through a kidney filter. eGFR is an estimate of filtering rate calculated from test information, not a direct image of a kidney or a single sample measurement.',
  },
  creatinine: {
    kind: 'compound', cid: 588, label: 'Creatinine molecule',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/588',
    explanation: 'One public 3D creatinine structure. The report measures creatinine in a sample; this is not a picture of the creatinine in your blood.',
  },
  glucose: {
    kind: 'compound', cid: 5793, label: 'Glucose molecule',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/5793',
    explanation: 'One public 3D glucose structure. Your report value measures glucose in a blood sample, not the shape of a molecule.',
  },
  'total-cholesterol': {
    kind: 'compound', cid: 5997, label: 'Cholesterol molecule',
    sourceUrl: 'https://pubchem.ncbi.nlm.nih.gov/compound/5997',
    explanation: 'One cholesterol molecule, not all cholesterol in the sample or a full lipoprotein particle.',
  },
  alt: {
    kind: 'protein', accession: 'P24298', label: 'GPT1 / ALT enzyme',
    sourceUrl: 'https://alphafold.ebi.ac.uk/entry/P24298',
    explanation: 'An AlphaFold prediction for the human GPT1 protein chain. ALT tests measure enzyme activity in blood; this predicted model is not from your sample and does not explain a result.',
  },
  hemoglobin: {
    kind: 'protein', accession: 'P68871', label: 'Hemoglobin beta chain',
    sourceUrl: 'https://alphafold.ebi.ac.uk/entry/P68871',
    explanation: 'An AlphaFold prediction for one human hemoglobin beta chain. Hemoglobin in red cells is a larger multi-chain protein; this view is one predicted chain, not the complete protein in your sample.',
  },
  hba1c: {
    kind: 'protein', accession: 'P68871', label: 'Hemoglobin beta chain',
    sourceUrl: 'https://alphafold.ebi.ac.uk/entry/P68871',
    explanation: 'An AlphaFold prediction for one human hemoglobin beta chain. It does not show glucose attached, the complete hemoglobin protein, or anything measured from your sample.',
  },
  wbc: {
    kind: 'concept', model: 'blood-cells', label: 'Blood cells',
    explanation: 'A simplified blood-cell field highlighting a white blood cell among red cells. A WBC result is a count in a sample; this model does not represent your cells or immune function.',
  },
  platelets: {
    kind: 'concept', model: 'platelet-plug', label: 'Platelet plug',
    explanation: 'A simplified vessel repair scene showing platelets gathering at a break. A platelet result is a count; it does not by itself measure clotting function.',
  },
  ldl: {
    kind: 'concept', model: 'lipoprotein', label: 'LDL particle',
    explanation: 'A simplified particle carrying cholesterol through blood. It is not reconstructed from a report and does not show particle concentration or the exact test method.',
  },
  hdl: {
    kind: 'concept', model: 'lipoprotein', label: 'HDL particle',
    explanation: 'A simplified particle carrying cholesterol through blood. It is not reconstructed from a report and does not show particle concentration or the exact test method.',
  },
};
