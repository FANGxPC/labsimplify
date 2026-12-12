export type BiologyVisual = 'filter' | 'enzyme' | 'sugar' | 'glycation' | 'oxygen' | 'immune-cells' | 'platelets' | 'lipoprotein';

export interface BiologyStage {
  label: string;
  title: string;
  detail: string;
}

export interface BiologyJourneyContent {
  visual: BiologyVisual;
  summary: string;
  stages: [BiologyStage, BiologyStage, BiologyStage];
}

export const biologyJourneys: Record<string, BiologyJourneyContent> = {
  creatinine: {
    visual: 'filter',
    summary: 'Follow one measurement from muscle energy use into a blood test and kidney context.',
    stages: [
      { label: 'Body', title: 'Muscle energy use', detail: 'Muscles make creatinine during normal energy turnover.' },
      { label: 'Sample', title: 'Creatinine in blood', detail: 'A blood sample is tested for creatinine. Food, activity, muscle amount, and other factors may matter to interpretation.' },
      { label: 'Context', title: 'Kidney filtering', detail: 'The kidneys filter creatinine from blood. This number alone cannot explain a cause or describe kidney function by itself.' },
    ],
  },
  egfr: {
    visual: 'filter',
    summary: 'eGFR is a calculated estimate based on blood-test information, not a directly counted molecule.',
    stages: [
      { label: 'Input', title: 'Creatinine result', detail: 'Many eGFR equations use a blood creatinine result as one of their inputs.' },
      { label: 'Context', title: 'Personal factors', detail: 'The calculation uses selected personal information. The exact equation can differ, so the report and clinician provide the relevant context.' },
      { label: 'Estimate', title: 'A filtering estimate', detail: 'eGFR estimates kidney filtering. It is not a direct measurement and is usually considered with other information.' },
    ],
  },
  alt: {
    visual: 'enzyme',
    summary: 'ALT is an enzyme measured in a blood sample; the result does not identify why it is present.',
    stages: [
      { label: 'Body', title: 'An enzyme in cells', detail: 'ALT is an enzyme found mostly in liver cells and also in some other tissues.' },
      { label: 'Sample', title: 'ALT in blood', detail: 'A blood sample is used to measure ALT activity. A report result does not show the enzyme’s source in an individual.' },
      { label: 'Measurement', title: 'Activity is reported', detail: 'The lab reports measured activity, commonly in U/L. A result by itself does not name a cause.' },
    ],
  },
  glucose: {
    visual: 'sugar',
    summary: 'A glucose result measures sugar in the blood sample at a particular time.',
    stages: [
      { label: 'Body', title: 'A usable sugar', detail: 'Glucose is a simple sugar that circulates in blood and can be used by cells for energy.' },
      { label: 'Sample', title: 'Timing matters', detail: 'Meals, fasting instructions, medicines, and collection time can affect how a clinician reads a glucose result.' },
      { label: 'Measurement', title: 'Amount in the sample', detail: 'The test measures glucose in the sample. It is a snapshot, not a complete picture of glucose over time.' },
    ],
  },
  hba1c: {
    visual: 'glycation',
    summary: 'HbA1c shows the share of hemoglobin with glucose attached; it differs from a one-time glucose result.',
    stages: [
      { label: 'Body', title: 'Hemoglobin in red cells', detail: 'Red blood cells contain hemoglobin, the protein that carries oxygen.' },
      { label: 'Over time', title: 'Glucose attaches', detail: 'Some glucose attaches to hemoglobin while red blood cells circulate. Their lifespan makes HbA1c reflect a longer window than one glucose reading.' },
      { label: 'Measurement', title: 'A percentage', detail: 'The lab reports the percentage of hemoglobin with glucose attached. Clinicians interpret it with health history and other information.' },
    ],
  },
  hemoglobin: {
    visual: 'oxygen',
    summary: 'A hemoglobin test measures an oxygen-carrying protein found inside red blood cells.',
    stages: [
      { label: 'Body', title: 'Inside red blood cells', detail: 'Hemoglobin is a protein inside red blood cells that carries oxygen.' },
      { label: 'Sample', title: 'Blood is collected', detail: 'A blood sample contains red blood cells and their hemoglobin.' },
      { label: 'Measurement', title: 'Hemoglobin amount', detail: 'The test measures how much hemoglobin is in the sample. Hemoglobin is different from Hemoglobin A1C.' },
    ],
  },
  wbc: {
    visual: 'immune-cells',
    summary: 'A WBC result counts white blood cells; it does not show every part of immune function.',
    stages: [
      { label: 'Body', title: 'Different white cells', detail: 'White blood cells include several types that take part in immune responses.' },
      { label: 'Sample', title: 'Cells in blood', detail: 'A blood sample contains circulating white cells. A differential test can count types separately.' },
      { label: 'Measurement', title: 'A cell count', detail: 'A WBC count reports the number of cells measured. It cannot confirm a diagnosis by itself.' },
    ],
  },
  platelets: {
    visual: 'platelets',
    summary: 'A platelet count measures how many platelets are in a sample, not how well they function.',
    stages: [
      { label: 'Body', title: 'Small blood components', detail: 'Platelets are small cell fragments circulating in blood. They take part in clot formation.' },
      { label: 'Sample', title: 'Platelets are counted', detail: 'The sample is analyzed to count platelets among its blood components.' },
      { label: 'Measurement', title: 'A number per volume', detail: 'A platelet count measures how many are present. It is different from tests of platelet function.' },
    ],
  },
  'total-cholesterol': {
    visual: 'lipoprotein',
    summary: 'Total cholesterol combines cholesterol carried in several lipoprotein types; it is not one particle count.',
    stages: [
      { label: 'Body', title: 'Cholesterol travels in particles', detail: 'Cholesterol is carried through blood by lipoproteins, including LDL and HDL.' },
      { label: 'Sample', title: 'Blood fats are measured', detail: 'A lipid panel measures cholesterol-related values in a blood sample.' },
      { label: 'Measurement', title: 'A combined value', detail: 'Total cholesterol combines cholesterol across lipoprotein fractions. It does not describe every particle or its function.' },
    ],
  },
  ldl: {
    visual: 'lipoprotein',
    summary: 'LDL-C commonly describes cholesterol carried by LDL particles; check the report label and method.',
    stages: [
      { label: 'Body', title: 'Cholesterol cargo', detail: 'LDL particles carry cholesterol through the bloodstream.' },
      { label: 'Sample', title: 'A blood measurement', detail: 'The report may show LDL cholesterol (LDL-C) or another LDL-related measure. The test name and method matter.' },
      { label: 'Measurement', title: 'Read the exact label', detail: 'A common LDL-C result measures cholesterol cargo, not necessarily the number of LDL particles.' },
    ],
  },
  hdl: {
    visual: 'lipoprotein',
    summary: 'HDL-C commonly describes cholesterol carried by HDL particles; it does not measure all particle functions.',
    stages: [
      { label: 'Body', title: 'Cholesterol cargo', detail: 'HDL particles carry cholesterol through the blood and toward the liver for processing.' },
      { label: 'Sample', title: 'A blood measurement', detail: 'The report may show HDL cholesterol (HDL-C) or another HDL-related measure. Check the exact test label.' },
      { label: 'Measurement', title: 'Read the exact label', detail: 'An HDL-C result measures cholesterol cargo. It does not describe every particle or its function.' },
    ],
  },
};
