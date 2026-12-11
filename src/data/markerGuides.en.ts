import type { MarkerGuide } from '../features/report/model';

export const markerGuides: Record<string, MarkerGuide> = {
  creatinine: {
    canonicalKey: 'creatinine', plainName: 'Creatinine', systemId: 'kidney',
    simpleExplanation: 'Creatinine is a waste product your body makes as muscles use energy. This test measures how much is in the sample.',
    moreContext: 'Blood creatinine is one piece of information a clinician may consider when looking at kidney filtering. The result can also vary with factors such as muscle amount, food, age, and activity. A value by itself does not explain the cause or tell the whole story.',
    sourceLabel: 'MedlinePlus · Creatinine Test', sourceUrl: 'https://medlineplus.gov/lab-tests/creatinine-test/',
  },
  egfr: {
    canonicalKey: 'egfr', plainName: 'Estimated glomerular filtration rate (eGFR)', systemId: 'kidney',
    simpleExplanation: 'eGFR estimates how much blood your kidneys filter in a minute. It is often calculated using a blood creatinine result and other information.',
    moreContext: 'eGFR is an estimate rather than a direct measurement. It can vary with factors such as age, body size, and health conditions, so a clinician may consider it with other kidney tests and your history.',
    sourceLabel: 'MedlinePlus · eGFR and GFR Tests', sourceUrl: 'https://medlineplus.gov/lab-tests/estimated-glomerular-filtration-rate-egfr-and-gfr-tests/',
  },
  alt: {
    canonicalKey: 'alt', plainName: 'ALT (alanine transaminase)', systemId: 'liver',
    simpleExplanation: 'ALT is an enzyme found mostly in the liver. The test measures how much ALT is in the blood sample.',
    moreContext: 'ALT is commonly read alongside other tests and the person’s health history. Many factors can affect a result, and a number outside a report’s interval does not identify a cause on its own.',
    sourceLabel: 'MedlinePlus · ALT Blood Test', sourceUrl: 'https://medlineplus.gov/lab-tests/alt-blood-test/',
  },
  glucose: {
    canonicalKey: 'glucose', plainName: 'Glucose', systemId: 'glucose',
    simpleExplanation: 'Glucose is a type of sugar in the blood. This test measures the amount in the sample.',
    moreContext: 'The type of glucose test and when the sample was taken can affect how a clinician reads the result. Check the report’s own interval and ask how the test timing matters for this result.',
    sourceLabel: 'MedlinePlus · Blood Glucose Test', sourceUrl: 'https://medlineplus.gov/lab-tests/blood-glucose-test/',
  },
  hba1c: {
    canonicalKey: 'hba1c', plainName: 'Hemoglobin A1C (HbA1c)', systemId: 'glucose',
    simpleExplanation: 'An A1C test measures the percentage of hemoglobin that has glucose attached to it.',
    moreContext: 'A1C can give a picture of average blood glucose over roughly the past three months. It is different from a single glucose reading; a clinician interprets it with the person’s history and other information.',
    sourceLabel: 'MedlinePlus · Hemoglobin A1C Test', sourceUrl: 'https://medlineplus.gov/lab-tests/hemoglobin-a1c-hba1c-test/',
  },
  hemoglobin: {
    canonicalKey: 'hemoglobin', plainName: 'Hemoglobin', systemId: 'blood',
    simpleExplanation: 'Hemoglobin is a protein in red blood cells that carries oxygen. This test measures how much is in the blood sample.',
    moreContext: 'Hemoglobin is commonly measured as part of a complete blood count. A result outside the report’s interval does not identify a cause by itself, and hemoglobin is different from Hemoglobin A1C.',
    sourceLabel: 'MedlinePlus · Hemoglobin Test', sourceUrl: 'https://medlineplus.gov/lab-tests/hemoglobin-test/',
  },
  wbc: {
    canonicalKey: 'wbc', plainName: 'White blood cell count (WBC)', systemId: 'blood',
    simpleExplanation: 'A WBC count measures the number of white blood cells in the blood sample. These cells help the body fight infections and other diseases.',
    moreContext: 'A complete blood count measures the total white cell count; a differential counts different types of white cells. A WBC result alone cannot confirm a diagnosis.',
    sourceLabel: 'MedlinePlus · White Blood Count (WBC)', sourceUrl: 'https://medlineplus.gov/lab-tests/white-blood-count-wbc/',
  },
  platelets: {
    canonicalKey: 'platelets', plainName: 'Platelet count', systemId: 'blood',
    simpleExplanation: 'A platelet count measures how many platelets are in the blood. Platelets help the blood clot.',
    moreContext: 'A platelet count measures the number of platelets. Platelet function tests are different: they look at how platelets work together to form clots. A clinician reads the count with other results and health information.',
    sourceLabel: 'MedlinePlus · Platelet Tests', sourceUrl: 'https://medlineplus.gov/lab-tests/platelet-tests/',
  },
  'total-cholesterol': {
    canonicalKey: 'total-cholesterol', plainName: 'Total cholesterol', systemId: 'circulation',
    simpleExplanation: 'Total cholesterol is a combined measure of cholesterol in the blood, including LDL and HDL.',
    moreContext: 'It is commonly measured with other blood fats in a lipid panel. A clinician considers the full panel and a person’s health history when interpreting it.',
    sourceLabel: 'MedlinePlus · Total Cholesterol', sourceUrl: 'https://medlineplus.gov/ency/article/007813.htm',
  },
  ldl: {
    canonicalKey: 'ldl', plainName: 'LDL cholesterol', systemId: 'circulation',
    simpleExplanation: 'LDL is a type of cholesterol-carrying particle in the blood. This test measures how much LDL is in the sample.',
    moreContext: 'LDL is often measured as part of a lipid panel. Its interpretation depends on other test results and personal health information; a number alone does not explain the cause of a result.',
    sourceLabel: 'MedlinePlus · LDL Test', sourceUrl: 'https://medlineplus.gov/ency/article/007811.htm',
  },
  hdl: {
    canonicalKey: 'hdl', plainName: 'HDL cholesterol', systemId: 'circulation',
    simpleExplanation: 'HDL is a type of cholesterol-carrying particle measured in the blood. It helps carry LDL toward the liver for processing.',
    moreContext: 'HDL is commonly measured with other blood fats in a lipid panel. A clinician interprets it with the other results and a person’s health history.',
    sourceLabel: 'MedlinePlus · HDL Test', sourceUrl: 'https://medlineplus.gov/ency/article/007810.htm',
  },
};

export const systemNames: Record<string, string> = {
  kidney: 'Kidney function', liver: 'Liver', glucose: 'Glucose regulation', blood: 'Blood', circulation: 'Circulation', other: 'Not mapped',
};
