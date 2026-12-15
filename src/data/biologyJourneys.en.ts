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
    summary: 'Follow how everyday muscle turnover leaves your body through the kidney filters.',
    stages: [
      { label: 'Body', title: 'Muscles use energy', detail: 'Every time muscles work, they create a harmless waste molecule called creatinine.' },
      { label: 'Sample', title: 'Measured in blood', detail: 'A blood draw measures how much creatinine is currently waiting to be cleared. Water intake and hard workouts affect it.' },
      { label: 'Filter', title: 'Cleared by kidneys', detail: 'Healthy kidneys filter creatinine into urine steadily, so doctors read this number alongside your eGFR estimate.' },
    ],
  },
  egfr: {
    visual: 'filter',
    summary: 'eGFR is a filtering speed score calculated from creatinine — not a direct molecule count.',
    stages: [
      { label: 'Input', title: 'Starts with creatinine', detail: 'The lab takes your blood creatinine reading as the main building block for this score.' },
      { label: 'Formula', title: 'Adjusts for age', detail: 'Standard equations combine creatinine and age so filtering estimates fit different bodies fairly.' },
      { label: 'Speed', title: 'Cleaning pace per minute', detail: 'Higher numbers mean faster kidney cleaning; doctors track eGFR over time alongside urine tests and blood pressure.' },
    ],
  },
  alt: {
    visual: 'enzyme',
    summary: 'ALT normally stays tucked inside liver cells — blood levels go up mainly when extra enzyme slips out.',
    stages: [
      { label: 'Inside cells', title: 'Works inside liver cells', detail: 'ALT helps liver cells turn protein into energy. Almost all of it stays peacefully inside cells.' },
      { label: 'Leakage', title: 'Spills when stressed', detail: 'If liver cells get irritated by medicines, supplements, stored fat, alcohol, or sore muscles, extra ALT leaks into blood.' },
      { label: 'Lab check', title: 'Activity measured in U/L', detail: 'The test counts enzyme activity in your tube — it flags irritation to look into, not a specific disease.' },
    ],
  },
  glucose: {
    visual: 'sugar',
    summary: 'Glucose is a snapshot of how much quick sugar fuel was in your bloodstream at test time.',
    stages: [
      { label: 'Fuel', title: 'Quick energy sugar', detail: 'Glucose travels in your bloodstream to feed muscles, brain cells, and organs.' },
      { label: 'Timing', title: 'Meals & sleep change it', detail: 'Eating shortly before the draw, poor sleep, or morning stress can push a single glucose reading up quickly.' },
      { label: 'Snapshot', title: 'One-minute reading', detail: 'Because blood sugar swings hour by hour, fasting instructions and your 3-month HbA1c complete the picture.' },
    ],
  },
  hba1c: {
    visual: 'glycation',
    summary: 'HbA1c is your ~3-month average blood sugar report card that cannot be fooled by one meal.',
    stages: [
      { label: 'Red cells', title: '90-day lifespans', detail: 'Red blood cells carry oxygen-holding hemoglobin through your blood for roughly 3 months.' },
      { label: 'Coating', title: 'Sugar sticks gradually', detail: 'Extra blood sugar gently attaches to hemoglobin over weeks, leaving a built-in historical record.' },
      { label: 'Average', title: 'Reported as a %', detail: 'The % shows how much hemoglobin carries attached sugar, reflecting everyday sugar patterns over ~3 months.' },
    ],
  },
  hemoglobin: {
    visual: 'oxygen',
    summary: 'Hemoglobin fills red blood cells so every breath of air reaches tissues across your body.',
    stages: [
      { label: 'In blood', title: 'Red blood cell backpacks', detail: 'Each red cell packs millions of iron-containing hemoglobin proteins inside it.' },
      { label: 'Cargo', title: 'Picks up lung oxygen', detail: 'As blood passes through your lungs, oxygen snaps onto hemoglobin so it can travel smoothly.' },
      { label: 'Delivery', title: 'Powers tissues & energy', detail: 'Enough hemoglobin keeps brain and muscles energized; low iron, B12, or folate can lower levels.' },
    ],
  },
  wbc: {
    visual: 'immune-cells',
    summary: 'White blood cells are your immune patrol crew — numbers shift up or down as they respond to life.',
    stages: [
      { label: 'Patrol', title: '5 immune cell types', detail: 'White blood cells include several specialized teams that clear viruses, bacteria, and allergies.' },
      { label: 'Response', title: 'Enter bloodstream on alert', detail: 'Colds, allergies, physical stress, or steroid medicines can bring extra patrol cells into blood temporarily.' },
      { label: 'Count', title: 'Total immune team size', detail: 'The lab reports your overall count, and clinicians check the breakdown ("differential") to see which team moved.' },
    ],
  },
  platelets: {
    visual: 'platelets',
    summary: 'Platelets are tiny fast-acting patches that seal small vessel nicks before bruises grow.',
    stages: [
      { label: 'Standby', title: 'Tiny vessel patches', detail: 'Thousands of tiny platelet fragments float smoothly along vessel walls waiting for a scrape.' },
      { label: 'Seal', title: 'Stick to breaks fast', detail: 'At a tiny nick, platelets link together to build a temporary plug so bleeding stops.' },
      { label: 'Reserve', title: 'Count per drop', detail: 'Labs count how many platelets are circulating; mild temporary shifts often follow illness or iron changes.' },
    ],
  },
  'total-cholesterol': {
    visual: 'lipoprotein',
    summary: 'Total cholesterol adds up all blood cholesterol — the LDL vs. HDL breakdown shows what is really happening.',
    stages: [
      { label: 'Packages', title: 'Travels inside fat carriers', detail: 'Because fat doesn’t mix in watery blood, cholesterol travels inside spherical carriers called lipoproteins.' },
      { label: 'Two jobs', title: 'Delivery + cleanup mixed', detail: 'Total cholesterol lumps outward delivery (LDL) and reverse cleanup (HDL) together into one number.' },
      { label: 'Context', title: 'Read the split next', detail: 'Look directly at LDL and HDL underneath Total Cholesterol to see whether extra delivery or high cleanup drove it.' },
    ],
  },
  ldl: {
    visual: 'lipoprotein',
    summary: 'LDL is "delivery" cholesterol — carrying fat fuel outward, where extra cargo can slowly coat vessels.',
    stages: [
      { label: 'Outward', title: 'Cholesterol delivery trucks', detail: 'LDL carries cholesterol from the liver out to cells that build membranes and hormones.' },
      { label: 'Traffic', title: 'Extra lingers on walls', detail: 'When more LDL circulates than cells need, spare particles can slowly stick to artery linings over years.' },
      { label: 'Balance', title: 'Food + liver genetics', detail: 'Eating soluble fiber and liquid plant oils helps clear extra LDL, while inherited genetics set baseline clearance.' },
    ],
  },
  hdl: {
    visual: 'lipoprotein',
    summary: 'HDL is "cleanup" cholesterol — collecting spare cholesterol from arteries and taking it back to your liver.',
    stages: [
      { label: 'Sweepers', title: 'Reverse cleanup crew', detail: 'HDL particles cruise along blood vessels gathering spare cholesterol off artery linings.' },
      { label: 'Return', title: 'Hauls back to liver', detail: 'Collected cholesterol rides inside HDL back to the liver to be processed or removed from the body.' },
      { label: 'Support', title: 'Boosted by movement', detail: 'Higher HDL generally helps arteries; aerobic exercise and healthy fats naturally support HDL helpers.' },
    ],
  },
};
