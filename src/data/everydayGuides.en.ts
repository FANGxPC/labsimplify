export interface EverydayMarkerContent {
  nickname: string;
  bodyJob: string;
  aboveMeaning: string;
  belowMeaning: string;
  withinMeaning: string;
  commonTriggers: string[];
  helpfulHabits: string[];
  watchForSigns: string;
  doctorQuestions: [string, string, string];
}

export const everydayGuides: Record<string, EverydayMarkerContent> = {
  creatinine: {
    nickname: 'Muscle waste cleared by kidneys',
    bodyJob: 'Healthy muscles naturally create creatinine every day, and your kidneys filter it out into urine like a clean water strainer.',
    aboveMeaning: 'More creatinine is staying in your bloodstream. That can happen if kidney filtering slows down, or simply from dehydration, heavy workouts, or higher muscle mass.',
    belowMeaning: 'Less creatinine is in your blood. This is often harmless and commonly linked to lower muscle mass or low protein intake.',
    withinMeaning: 'Your kidneys appear to be clearing everyday muscle waste steadily inside your report’s reference band.',
    commonTriggers: [
      'Not drinking enough water before your blood test',
      'Hard weight training or intense exercise in the 24–48 hours before collection',
      'High-protein meals, meat, or creatine workout supplements',
      'Frequent use of NSAID pain relievers (such as ibuprofen or naproxen)',
      'Shifts in overall kidney filtering pace or blood pressure',
    ],
    helpfulHabits: [
      'Drink steady water on normal days and before routine blood draws',
      'Ask your doctor before taking daily ibuprofen, naproxen, or creatine supplements',
      'Keep blood pressure and blood sugar steady over time to protect kidney filters',
    ],
    watchForSigns: 'Mild shifts rarely cause symptoms. Let your doctor know sooner if you notice swelling in ankles or around eyes, foamy urine, or big changes in how often you urinate.',
    doctorQuestions: [
      'Could hydration, recent workouts, or supplements explain my creatinine number?',
      'How do my creatinine and eGFR look together compared with earlier visits?',
      'Should we check a simple urine test (like albumin) or adjust any pain medicines?',
    ],
  },
  egfr: {
    nickname: 'Estimated kidney filtering speed',
    bodyJob: 'eGFR estimates how many milliliters of blood your tiny kidney filters clean every minute, using creatinine, age, and basic formula factors.',
    aboveMeaning: 'Your estimated filtering speed is brisk relative to the printed cutoff.',
    belowMeaning: 'Your kidneys may be clearing waste a bit more slowly than usual. Because eGFR is calculated from creatinine, temporary dehydration or muscle factors can shift it too.',
    withinMeaning: 'Your estimated kidney filtration speed is comfortably inside this lab’s normal band.',
    commonTriggers: [
      'Whatever pushes creatinine up (dehydration, hard workouts, muscle mass)',
      'Blood pressure or long-term blood sugar levels affecting tiny kidney vessels',
      'Certain prescription medicines or frequent anti-inflammatory pain relievers',
      'Normal age-related shifts built into the lab calculation',
    ],
    helpfulHabits: [
      'Stay well hydrated (water first, avoiding sugary sodas)',
      'Watch salt intake and keep regular blood pressure checks',
      'Bring a full list of painkillers, prescriptions, and herbs to every visit',
    ],
    watchForSigns: 'Most people with mild eGFR drops feel completely normal. Mention unusual leg/ankle puffiness, persistent fatigue, or foamy urine at your checkup.',
    doctorQuestions: [
      'Has my eGFR stayed steady over time, or is this a new shift?',
      'Should we recheck this when I am well hydrated and rested?',
      'Are all of my current medicines and supplements kidney-safe for me?',
    ],
  },
  alt: {
    nickname: 'Liver cell enzyme check',
    bodyJob: 'ALT is a helper protein that normally works quietly inside liver cells to turn food proteins into usable energy. Very little floats in your blood when liver cells are calm.',
    aboveMeaning: 'More ALT enzyme has leaked out of liver cells into your bloodstream. Mildly raised numbers are common and often temporary from medicine, supplements, fatty liver buildup, or hard workouts.',
    belowMeaning: 'Very little ALT enzyme is floating in your blood, which is generally not a concern on its own.',
    withinMeaning: 'Liver cells appear calm, keeping almost all ALT inside the cells rather than leaking into your bloodstream.',
    commonTriggers: [
      'Prescription medicines, excess acetaminophen (Tylenol), or herbal/weight-loss supplements',
      'Extra fat stored in liver cells (often tied to diet, sugar, or weight shifts)',
      'Alcohol within recent days or weeks',
      'Strenuous weightlifting or muscle soreness 1–2 days before the test',
      'A recent viral illness or mild liver inflammation',
    ],
    helpfulHabits: [
      'Pause alcohol and review every vitamin, protein powder, or herbal tea with your doctor',
      'Cut back on sugary drinks and ultra-processed sweets (big drivers of liver fat)',
      'Eat balanced meals with vegetables, beans, whole grains, and steady daily walks',
      'Skip intense muscle workouts for 48 hours before repeating an ALT blood test',
    ],
    watchForSigns: 'Mildly raised ALT almost never causes pain or symptoms. Contact a clinician promptly if you ever see yellowing of eyes or skin, dark tea-colored urine, severe fatigue, or upper-right belly pain.',
    doctorQuestions: [
      'Could any daily medicine, pain reliever, or supplement be irritating my liver cells?',
      'Is this degree of elevation typically mild/temporary, and when should we recheck?',
      'Should we also check other liver markers (AST, bilirubin, alkaline phosphatase) or an ultrasound?',
    ],
  },
  glucose: {
    nickname: 'Blood sugar at the moment of your draw',
    bodyJob: 'Glucose is the main fuel circulating in your blood to power your brain, muscles, and organs throughout the day.',
    aboveMeaning: 'There was more sugar floating in your blood at the exact time the needle drew it. Eating recently, stress, poor sleep, or slower insulin action can push it up.',
    belowMeaning: 'Your blood sugar was lower than usual at test time — common after long fasting, skipped meals, or excess diabetes medicine.',
    withinMeaning: 'Your blood sugar at the time of this draw sits smoothly in the reference range.',
    commonTriggers: [
      'Whether you fasted 8–12 hours beforehand (sweet drinks, coffee creamer, or breakfast spike it)',
      'Higher stress, illness, or a rough night of sleep before the morning test',
      'Refined carbs or sugary snacks the night before / morning of the draw',
      'How smoothly your body responds to insulin',
    ],
    helpfulHabits: [
      'Take a gentle 10–15 minute walk after meals — muscles soak up blood sugar naturally',
      'Pair carbs (rice, bread, fruit) with protein, healthy fat, and fiber so sugar rises slower',
      'Confirm whether the lab wanted a strict fasting sample (plain water only)',
      'Prioritize steady sleep, since short sleep raises morning stress hormones and sugar',
    ],
    watchForSigns: 'Slightly high numbers usually have zero symptoms. Tell your doctor if you notice unusual thirst, frequent urination, blurry vision, or shakiness/sweating (for low sugar).',
    doctorQuestions: [
      'Was this test expected to be fasting, and how does timing explain this reading?',
      'Seeing Glucose together with HbA1c, where am I in the normal-vs-borderline range?',
      'What small meal or movement habit would give me the biggest win before my next test?',
    ],
  },
  hba1c: {
    nickname: 'Your 3-month average blood sugar score',
    bodyJob: 'As sugar travels in blood, tiny bits naturally stick to red blood cells. Since those cells live roughly 3 months, HbA1c shows your big-picture average sugar — it cannot be fooled by one good meal yesterday.',
    aboveMeaning: 'Over the past 2–3 months, average sugar levels ran higher than the reference cutoff, letting more glucose coat red blood cells.',
    belowMeaning: 'Very little sugar stuck to your red blood cells over recent months, usually reflecting lower average sugar (or faster blood cell turnover).',
    withinMeaning: 'Your 3-month average blood sugar picture falls comfortably inside your lab’s normal band.',
    commonTriggers: [
      'Day-to-day average blood sugar patterns across the last ~90 days',
      'Frequent sweet drinks, white bread/rice portions, or late-night snacking',
      'Low daily movement, chronic stress, poor sleep, or steroids',
      'Note: anemia or low iron can sometimes make HbA1c read slightly higher or differently',
    ],
    helpfulHabits: [
      'Swap sweetened drinks (soda, sweet tea, juice) for water, sparkling water, or unsweetened tea',
      'Fill half your plate with non-starchy veggies and include beans, eggs, fish, or nuts',
      'Aim for regular brisk walking or light strength activity most days of the week',
    ],
    watchForSigns: 'Borderline A1C changes rarely feel like anything day-to-day — catching them early gives you lots of time for easy lifestyle adjustments. Report extreme thirst or frequent bathroom trips.',
    doctorQuestions: [
      'Does my HbA1c fall in a borderline ("prediabetes") range or another target for my age?',
      'Could my hemoglobin/iron level affect how accurate this HbA1c percentage is?',
      'When should we recheck HbA1c after trying food and walking changes?',
    ],
  },
  hemoglobin: {
    nickname: 'Oxygen-delivery protein inside red cells',
    bodyJob: 'Hemoglobin acts like tiny oxygen backpacks inside every red blood cell, picking up fresh oxygen from your lungs and dropping it off at your muscles, heart, and brain.',
    aboveMeaning: 'Each drop of blood holds extra hemoglobin — sometimes simply from dehydration (thicker blood), high altitude, or smoking.',
    belowMeaning: 'Each drop of blood carries less oxygen than usual. When hemoglobin drops below range, everyday tasks can feel tiring faster because tissues receive slightly less oxygen.',
    withinMeaning: 'Your blood has plenty of oxygen-carrying hemoglobin to fuel your brain and muscles normally.',
    commonTriggers: [
      'Low iron stores (most common everyday reason), low Vitamin B12, or low folate',
      'Heavy menstrual cycles or unnoticed slow blood loss',
      'Recent illness, chronic inflammation, or extra body water diluting the blood sample',
      'Note: Hemoglobin (oxygen protein) is completely different from Hemoglobin A1C (sugar check)',
    ],
    helpfulHabits: [
      'Include iron-rich foods (lentils, beans, spinach, tofu, lean meat, pumpkin seeds) paired with Vitamin C (orange, lemon, bell peppers) to absorb iron better',
      'Avoid drinking tea or coffee right at the same time as iron-rich meals or pills, as they block iron absorption',
      'Check with your doctor *before* starting high-dose iron pills so they test iron stores (ferritin) first',
    ],
    watchForSigns: 'Mention ongoing tiredness, weakness, feeling winded climbing stairs, dizziness, headaches, cold hands/feet, or pale inner eyelids to your doctor. Seek prompt care for chest pain, fainting, or black/tarry stools.',
    doctorQuestions: [
      'Can we check my iron stores (ferritin), Vitamin B12, and red-cell size (MCV) to find why hemoglobin is low?',
      'Does my hemoglobin level explain why I have felt tired or low-energy?',
      'Should I adjust diet only, or do you recommend a specific supplement and dose?',
    ],
  },
  wbc: {
    nickname: 'Immune system patrol count',
    bodyJob: 'White blood cells are your body’s cleanup and defense crew. They travel through your bloodstream looking for germs, viruses, allergies, or tissue irritation.',
    aboveMeaning: 'Your immune system sent extra patrol cells into your bloodstream — commonly seen when fighting off a cold, infection, inflammation, physical stress, or steroid medicines.',
    belowMeaning: 'Fewer white blood cells were floating in the sample. Mild dips often follow recent viral bugs or certain medications.',
    withinMeaning: 'Your immune cell patrol count sits steadily inside your report’s normal range.',
    commonTriggers: [
      'A recent viral cold, sinus infection, tooth infection, or mild stomach bug',
      'Allergies, joint inflammation, intense exercise, or high physical stress on test day',
      'Medications (especially steroids like prednisone) or smoking',
      'Looking at the specific types of white cells ("WBC differential") gives the clearest clue',
    ],
    helpfulHabits: [
      'Prioritize rest, hydration, and recovery if you recently felt under the weather',
      'Tell your doctor if you had even a mild cold, allergy flare, or vaccine shortly before the draw',
      'Always share your full medication list before repeating a blood count',
    ],
    watchForSigns: 'Most mild bumps return to normal after recovery. Contact a doctor promptly if you have persistent fevers, chills, unexplained weight loss, night sweats, or infections that won’t clear.',
    doctorQuestions: [
      'Which specific white cell types (neutrophils, lymphocytes, etc.) changed in the differential?',
      'Could a recent cold, allergy, stress, or medicine explain this count?',
      'Should we repeat a simple CBC in a few weeks to see if it settles?',
    ],
  },
  platelets: {
    nickname: 'Tiny clotting helpers that seal leaks',
    bodyJob: 'Platelets are tiny blood fragments that rush to small cuts, scrapes, or bruised vessels and stick together like quick patches so bleeding stops smoothly.',
    aboveMeaning: 'Extra platelets are circulating in blood — often a harmless temporary reaction to inflammation, low iron, or recent recovery from illness.',
    belowMeaning: 'Fewer platelets are available in blood to seal small nicks, which at lower numbers can make bruising or bleeding last longer.',
    withinMeaning: 'You have a healthy reserve of clotting helpers ready if you ever get a cut or bruise.',
    commonTriggers: [
      'Temporary reactive jump during recovery from an infection, inflammation, or iron deficiency',
      'Occasional harmless "lab clumping" inside the blood tube that makes counts look artificially low',
      'Certain medicines, alcohol intake, or recent viral infections',
    ],
    helpfulHabits: [
      'Before any follow-up draw, ask if a previous low platelet count was checked for tube clumping',
      'Avoid starting aspirin or extra NSAIDs unnecessarily if platelets are already low unless a doctor recommends them',
    ],
    watchForSigns: 'Mild shifts rarely cause symptoms. Tell a doctor promptly if you notice easy heavy bruising, frequent nosebleeds/gum bleeding, tiny red/purple skin dots, or unexplained blood in urine/stool.',
    doctorQuestions: [
      'Is this change mild/reactive, or should we repeat the blood count on a fresh smear?',
      'Could iron levels or any current medication affect my platelet count?',
      'What signs around bruising or bleeding should make me contact your office sooner?',
    ],
  },
  'total-cholesterol': {
    nickname: 'Combined cholesterol in your bloodstream',
    bodyJob: 'Your body uses cholesterol to make hormones, Vitamin D, and strong cell walls. Total cholesterol simply adds together the cholesterol inside all carrying particles (both LDL and HDL).',
    aboveMeaning: 'More combined cholesterol is circulating overall. On its own, total cholesterol doesn’t tell the full story — check your LDL ("delivery") vs HDL ("cleanup") numbers right alongside it.',
    belowMeaning: 'Combined blood cholesterol is on the lower side across lipoproteins.',
    withinMeaning: 'Your overall circulating cholesterol total sits inside your report’s printed range.',
    commonTriggers: [
      'Whether LDL (extra delivery cholesterol) or high HDL (helpful cleanup cholesterol) pushed the sum up',
      'Foods high in saturated fats (butter, ghee, cheese, fatty cuts of meat, palm/coconut oil)',
      'Your body’s own inherited genetics — liver production matters just as much as diet!',
      'Thyroid health, exercise habits, and body weight trends',
    ],
    helpfulHabits: [
      'Cook more often with liquid plant oils (olive, canola, avocado) instead of butter or shortening',
      'Add oats, barley, beans, lentils, chia seeds, and berries daily — soluble fiber traps extra cholesterol in your gut',
      'Always read LDL, HDL, and triglycerides together rather than judging Total Cholesterol alone',
    ],
    watchForSigns: 'Cholesterol shifts NEVER cause physical symptoms you can feel — routine blood tests are the only way to spot them early and keep vessels clear long-term.',
    doctorQuestions: [
      'Looking at my LDL and HDL breakdown, which side pushed my Total Cholesterol?',
      'What overall heart-health target makes sense given my age, blood pressure, and family history?',
      'Can food swaps and movement improve this before considering any medication?',
    ],
  },
  ldl: {
    nickname: '"Delivery" cholesterol that can build up',
    bodyJob: 'Think of LDL like delivery trucks carrying cholesterol out from your liver to cells that need it. You need some LDL — just not so many trucks that extra cargo crowds along artery walls.',
    aboveMeaning: 'Extra cholesterol-loaded LDL particles are circulating in blood. Over years, excess LDL can slowly stick to artery linings if it stays high.',
    belowMeaning: 'Very few excess LDL cholesterol particles are circulating in your blood — generally favorable for artery linings.',
    withinMeaning: 'LDL cholesterol stays balanced enough to supply cells without crowding blood vessels.',
    commonTriggers: [
      'Eating frequent saturated fat (full-fat dairy, butter, fried food, processed meats)',
      'Low dietary fiber (not enough beans, oats, vegetables, nuts, seeds)',
      'Family genetics (inherited how fast your liver clears LDL out of blood)',
      'Sluggish thyroid levels or metabolic shifts',
    ],
    helpfulHabits: [
      'Make daily fiber swaps: oatmeal, beans/chickpeas, apples, flaxseed, and leafy greens directly help lower LDL',
      'Replace butter and fatty meats with olive oil, avocado, walnuts, almonds, and fatty fish',
      'Cut back on pastries, fried snacks, and processed meats (sausage, bacon)',
      'Add regular brisk movement — even 20–30 minutes daily helps lipid balance',
    ],
    watchForSigns: 'High LDL has zero warning symptoms day-to-day, which is why tracking it early protects your heart and blood vessels for decades. Seek immediate care for any chest pressure, jaw/arm pain, or sudden shortness of breath.',
    doctorQuestions: [
      'Given my overall health, blood pressure, and age, what personal LDL target do you recommend?',
      'How many months of targeted food and exercise changes should we try before rechecking LDL?',
      'Could triglycerides or genetics be playing a role in my cholesterol panel?',
    ],
  },
  hdl: {
    nickname: '"Cleanup" cholesterol that sweeps vessels clear',
    bodyJob: 'Think of HDL like tiny street-sweeper trucks: they roam your bloodstream picking up leftover cholesterol from artery walls and hauling it back to the liver to be cleared out.',
    aboveMeaning: 'You have plenty of helpful cleanup particles circulating to sweep excess cholesterol back to the liver.',
    belowMeaning: 'Fewer HDL cleanup helpers are circulating in blood, leaving fewer sweepers to help clear excess LDL cholesterol from vessel linings.',
    withinMeaning: 'You have a steady crew of cleanup HDL particles supporting reverse cholesterol clearing.',
    commonTriggers: [
      'Low daily aerobic physical activity (sitting for long stretches lowers HDL)',
      'Smoking or vaping (heavily suppresses HDL cleanup helpers)',
      'High triglycerides or diets high in refined sugars, white flour, and trans fats',
      'Inherited genetics also influence baseline HDL levels',
    ],
    helpfulHabits: [
      'Build up regular aerobic movement (brisk walking, cycling, dancing, swimming — even 150 minutes a week noticeably helps HDL)',
      'Focus on healthy fats like extra-virgin olive oil, avocados, chia/flax, walnuts, and salmon or sardines',
      'Cut out trans fats and trim refined sugar/white-flour snacks',
      'If you smoke or vape, quitting is one of the fastest ways to boost HDL',
    ],
    watchForSigns: 'Low HDL causes no symptoms you can feel; it works alongside LDL and blood pressure to guide long-term heart and vessel care.',
    doctorQuestions: [
      'How does my HDL balance look alongside my LDL and overall cholesterol picture?',
      'What practical daily movement or food habits will best support my HDL before the next check?',
      'Does my report show triglycerides too, or should we check them together next time?',
    ],
  },
};
