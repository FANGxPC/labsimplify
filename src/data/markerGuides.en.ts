import type { MarkerGuide } from '../features/report/model';

export const markerGuides: Record<string, MarkerGuide> = {
  creatinine: {
    canonicalKey: 'creatinine', plainName: 'Creatinine', systemId: 'kidney',
    simpleExplanation: 'Creatinine is a waste product your body makes as muscles use energy. This test measures how much is in the sample.',
    moreContext: 'Blood creatinine is one piece of information a clinician may consider when looking at kidney filtering. The result can also vary with factors such as muscle amount, food, age, and activity. A value by itself does not explain the cause or tell the whole story.',
    sourceLabel: 'MedlinePlus · Creatinine Test', sourceUrl: 'https://medlineplus.gov/lab-tests/creatinine-test/',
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
};

export const systemNames: Record<string, string> = {
  kidney: 'Kidney function', liver: 'Liver', glucose: 'Glucose regulation', blood: 'Blood', circulation: 'Circulation', other: 'Not mapped',
};
