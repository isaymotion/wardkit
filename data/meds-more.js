/* Expansion of the Meds tab (v0.11.0). Load after guide.js and rounds.js. Two layers, kept apart on the page:
   ROUNDS = said on ACIU rounds, 1 January 2027.
   BOOKS  = condensed by hand from Kaplan Study (data/drugs/*.js) and Stahl Study Companion (data/db/drugs.js, monitoring.js).
            k / s = the drug's id in each app, for the links. Dose lines are textbook ranges, not MMWGH orders.
   When a drug entry is corrected in Kaplan Study or Stahl, check the same line here. */
(function (G) {
  'use strict';
  var M = G.meds, D = 'https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=';
  function med(id) { return M.list.filter(function (m) { return m.id === id; })[0]; }

  var ROUNDS = {
    aripiprazole: ['Maximum 30 mg a day'],
    olanzapine: ['10 mg ODT. If it does not work, give a different medicine.', 'Maximum 20 mg a day'],
    risperidone: ['Maximum 6 mg a day (8 mg was quoted for Caucasian patients)'],
    clozapine: ['Maximum 600 mg a day at MMWGH; 800 mg was quoted from the literature', 'Watch for agranulocytosis. Seizure threshold falls at higher doses.', 'CBC once a week for 6 months, then every 2 weeks for another 6 months. Follow the ANC.', 'ANC below 2,000: repeat the CBC, and consider another medicine', 'ANC 1,500: shift to another medicine'],
    haloperidol: ['Given with diphenhydramine as a “cocktail” at PGH', 'Watch for EPS, and for NMS after rapid doses'],
    lithium: ['Target level 0.6 to 1.2', 'Request a lithium assay after 5 days', 'Monitor kidney and thyroid', 'Hydration changes the level', 'Vomiting or LBM: **stop lithium at once** and request a lithium assay', 'Pregnancy: Ebstein anomaly'],
    valproate: ['Watch liver enzymes. At about **4 times** the upper limit, stop at once and shift to another medicine.', 'Not for pregnant patients: congenital malformations, neural tube defects'],
    'lai-aripiprazole': ['400 mg, for patients who do not take oral medicine reliably', 'First try oral aripiprazole for 2 weeks to check tolerance. Then give the injection, and continue the oral medicine for another 2 weeks.', 'Watch for akathisia and EPS', 'Price quoted: 8,800 pesos for each injection (January 2027)'],
    'lai-fluphenazine': ['25 mg/mL, once a month or every 2 weeks'],
    'lai-flupentixol': ['20 mg', 'Memory aid: flupentixol has the letter **X**, so it is the **20**. Fluphenazine has no X: it is the 25.'],
    'lai-paliperidone': ['Named on rounds as “not effective”. See “To confirm” below.'],
    biperiden: ['For EPS: 2 mg'],
    diphenhydramine: ['50 mg', 'Given with haloperidol as a “cocktail” at PGH']
  };
  var CHECKS = {
    clozapine: ['The maximum dose has four different numbers: 400 to 450 mg (first-year guide), 600 mg (rounds, for MMWGH), 800 mg (rounds, literature) and 900 mg (US label). Ask your consultant which one applies.', 'Rounds act earlier than the current US label, which treats an ANC of 1,500 or more as normal. Follow the stricter local rule unless your consultant says otherwise. The US label also continues monthly counts after the first year.'],
    lithium: ['The guide’s range of 0.5 to 1.5 is wider than the 0.6 to 1.2 given on rounds and in Kaplan.'],
    valproate: ['“4 times” is the number from rounds. NHS advice is stricter: stop valproate if liver function becomes abnormal, and check the prothrombin time. Ask your consultant which rule to use.'],
    risperidone: ['The US label studied 4 to 16 mg a day, but found doses above 6 mg (twice daily) no more effective, with more EPS. That supports the 6 mg limit.'],
    'lai-flupentixol': ['Read the ampoule before drawing up. MMWGH’s is 20 mg/mL in the guide, but this medicine also comes as 100 mg/mL in some countries.'],
    'lai-paliperidone': ['“Not effective” may describe local experience. In short trials, paliperidone palmitate improved symptoms more than placebo, and Kaplan and Stahl both list it for schizophrenia. Ask why it was said before you apply it.']
  };

  var BZ = 'Withdrawal can cause seizures and delirium. Taper slowly.';
  var BOOKS = {
    aripiprazole: { k: 'aripiprazole', s: 'aripiprazole', use: 'Schizophrenia, bipolar mania and maintenance, add-on in depression, irritability in autism',
      how: 'Partial D2 and 5HT1A agonist: it steadies dopamine instead of fully blocking it. Also blocks 5HT2A.',
      dose: ['Start 10 to 15 mg once a day; 5 mg if sensitive', 'Usual 10 to 30 mg. Wait 2 weeks before raising it.', 'Half-life about 75 hours, so changes show slowly'],
      se: ['Akathisia or restlessness, insomnia, nausea', 'Little weight gain or sedation'],
      mon: ['Weight, glucose, lipids', 'Ask about restlessness at each visit'],
      int: ['Carbamazepine lowers it', 'Fluoxetine and paroxetine raise it'],
      tip: ['It **lowers** prolactin, and can correct a high prolactin caused by another antipsychotic.', 'Before you raise the dose for agitation, check that it is not akathisia.'] },
    amisulpride: { s: 'amisulpride', use: 'Psychosis; low doses for negative symptoms and depression',
      how: 'Blocks D2 and D3, with weak 5HT7 action.', dose: [], se: ['QTc prolongation that rises with the dose'], mon: ['ECG if there is cardiac risk, or another QT-prolonging medicine'], int: ['Avoid with other QT-prolonging medicines'],
      tip: ['Low doses help negative symptoms. Higher doses are for positive symptoms.', 'Not covered in the Kaplan drug pages.'] },
    chlorpromazine: { k: 'chlorpromazine', s: 'chlorpromazine', use: 'Psychosis, agitation, nausea, hiccups that do not stop',
      how: 'Low-potency D2 blocker with strong H1, alpha-1 and muscarinic blockade.',
      dose: ['About 300 mg a day is usually effective', 'Maintenance 50 to 400 mg a day', 'More than 25 mg in one IM injection can drop the blood pressure sharply'],
      se: ['Sedation, low blood pressure on standing, dry mouth, constipation', 'Sunburn, blue-gray skin, lens deposits, jaundice in the first month', 'QT prolongation; lowers the seizure threshold'],
      mon: ['Lying and standing blood pressure', 'Bowel movements'], int: ['Avoid with QT-prolonging medicines', 'With clozapine or anticholinergics: risk of ileus'],
      tip: ['100 mg is the reference for dose equivalents.', 'Advise sun protection.'] },
    clozapine: { k: 'clozapine', s: 'clozapine', use: 'Treatment-resistant schizophrenia; suicidal patients with schizophrenia or schizoaffective disorder',
      how: 'Weak, loose D2 blockade with many other receptors, so it causes almost no EPS.',
      dose: ['Start 12.5 mg once or twice a day', 'Raise by 25 to 50 mg a day to 300 to 450 mg, as tolerated', 'Missed 2 days or more: restart at 12.5 mg'],
      se: ['Sedation, drooling, fast pulse, dizziness, weight gain', '**Constipation that can become ileus**', 'Seizures: about 4% above 600 mg a day', '**Myocarditis**, mostly in the first month'],
      mon: ['ANC: see the calculator', 'Weekly for the first 4 weeks: pulse, temperature, chest pain, breathlessness', 'Bowel movements at each visit', 'Weight, glucose, lipids'],
      int: ['**Never with carbamazepine** or other medicines that lower the blood count', 'Fluvoxamine, fluoxetine, paroxetine and risperidone raise it', 'Stopping smoking raises the level'],
      tip: ['Fever or sore throat: get a CBC the same day.', 'Chest pain, breathlessness or fever with a fast pulse: stop and refer at once.', 'The only antipsychotic shown to lower suicide in schizophrenia.', 'The US registry (REMS) ended in 2025, but ANC checks are still advised.'] },
    haloperidol: { k: 'haloperidol', s: 'haloperidol', use: 'Psychosis, acute agitation, Tourette disorder, delirium',
      how: 'High-potency D2 blocker.', dose: ['About 5 mg a day is usual; 1 mg may be enough in older adults', 'Acute 5 to 20 mg a day by mouth', 'Maintenance 1 to 10 mg a day'],
      se: ['EPS is common: dystonia, parkinsonism, akathisia', 'High prolactin', 'IV use: torsades and sudden death'], mon: ['Neck, eyes, jaw and gait after each dose', 'ECG if given IV or if there is QT risk'], int: ['Carbamazepine can halve the level', 'Fluvoxamine raises it'],
      tip: ['Little sedation by itself, which is why it is paired with diphenhydramine or a benzodiazepine.', 'Use less in older adults.'] },
    olanzapine: { k: 'olanzapine', s: 'olanzapine', use: 'Schizophrenia, mania, bipolar maintenance; IM for agitation; with fluoxetine for bipolar depression',
      how: 'Blocks 5HT2A, D2, H1 and muscarinic receptors.', dose: ['Start 5 to 10 mg once a day; 10 to 15 mg in mania', 'Usual 10 to 20 mg', 'The label maximum is also 20 mg'],
      se: ['**Weight gain and diabetes**, second only to clozapine', 'Sleepiness, dry mouth, constipation', 'Raised liver enzymes'], mon: ['Weight at 4, 8 and 12 weeks', 'Glucose, lipids and blood pressure at 12 weeks', 'Liver enzymes from time to time'],
      int: ['**Do not combine IM olanzapine with an IM benzodiazepine**', 'Carbamazepine lowers it; fluvoxamine raises it'], tip: ['The ODT helps patients who hide tablets in the cheek.', 'Taper when stopping, to avoid sweating and diarrhea.'] },
    quetiapine: { k: 'quetiapine', s: 'quetiapine', use: 'Schizophrenia, mania, bipolar depression, add-on in depression',
      how: 'It acts differently at each dose: mostly H1 at low doses, antidepressant action near 300 mg, and D2 blockade at high doses.', dose: ['Start 25 mg twice a day, and raise every 2 to 3 days', 'Psychosis 300 to 800 mg a day', 'Textbook maximum 800 mg a day; the 2026 US label stops at 750 mg in acute schizophrenia'],
      se: ['Sleepiness, dizziness on standing', 'Weight gain', 'Very little EPS or prolactin change'], mon: ['Lying and standing blood pressure while raising the dose', 'ECG at high doses or with QT risk', 'Weight, glucose, lipids'],
      int: ['Avoid with other QT-prolonging medicines', 'Phenytoin lowers it greatly'], tip: ['A good choice when EPS is a problem, or in Parkinson disease.', 'Low doses for sleep still carry metabolic risk.'] },
    risperidone: { k: 'risperidone', s: 'risperidone', use: 'Schizophrenia, mania, irritability in autism',
      how: 'Strong D2 and 5HT2A blocker. Its active form is paliperidone.', dose: ['Start 1 to 2 mg, then 2 mg on day 2 and 4 mg on day 3', 'Usual 2 to 6 mg once a day'],
      se: ['**High prolactin:** milk discharge, missed periods, sexual problems', 'EPS that rises with the dose', 'Weight gain, more in children'], mon: ['Ask about periods, milk discharge and sexual function', 'Weight, glucose, lipids'],
      int: ['Fluoxetine and paroxetine block its breakdown', 'Raises clozapine levels'], tip: ['If prolactin symptoms appear, ask about switching or adding aripiprazole.'] },
    carbamazepine: { k: 'carbamazepine', s: 'carbamazepine', use: 'Acute mania (second line), seizures, nerve pain',
      how: 'Blocks sodium channels.', dose: ['Mania: start 200 mg at night, up to about 1,200 mg a day', 'Level 4 to 12 µg/mL', 'It speeds up its own breakdown after 2 to 3 weeks, so recheck the level'],
      se: ['Dizziness, double vision, nausea', '**SJS/TEN**', 'Low blood counts, low sodium, hepatitis', 'Spina bifida'], mon: ['CBC with platelets, liver enzymes and sodium before, then monthly at first', '**HLA-B*15:02 before starting in patients of Asian ancestry**, including Filipinos'],
      int: ['Lowers many medicines: contraceptives, haloperidol, clozapine, lamotrigine, valproate, warfarin', '**Never with clozapine** or an MAOI'], tip: ['Avoid it in carriers of HLA-B*15:02, because the SJS risk is about 5%.', 'Fever, mouth sores or rash: stop and refer.'] },
    lamotrigine: { k: 'lamotrigine', s: 'lamotrigine', use: 'Prevents bipolar episodes, depression more than mania. Not for acute mania.',
      how: 'Blocks sodium channels and lowers glutamate release.', dose: ['Alone: 25 mg for 2 weeks, 50 mg for 2 weeks, 100 mg for 1 week, then 200 mg', 'With valproate: 25 mg every other day for 2 weeks, 25 mg daily for 2 weeks, 50 mg, then 100 mg'],
      se: ['Rash, rarely **SJS/TEN**', 'Dizziness, double vision, headache', 'Little weight gain or sedation'], mon: ['Ask about rash at every visit. No blood level is needed.'],
      int: ['**Valproate doubles it**', 'Carbamazepine and estrogen contraceptives lower it'], tip: ['Any rash: stop and get it seen the same day.', 'After more than 4 days off, start the titration again.'] },
    lithium: { k: 'lithium', s: 'lithium', use: 'Mania, maintenance, and preventing suicide in mood disorders',
      how: 'Not fully known. Cleared only by the kidneys.', dose: ['Start 300 mg three times a day; less in older adults', 'Mania 1,200 to 1,800 mg a day; maintenance 900 to 1,200 mg, by level', 'US label targets: 0.8 to 1.2 in acute mania, 0.8 to 1.0 in maintenance. A 2019 expert group uses 0.6 to 0.8 for maintenance.'],
      se: ['Thirst and frequent urination, fine tremor, nausea, weight gain', 'Low thyroid, kidney damage over years', '**Toxicity:** coarse tremor, slurred speech, unsteady walking, seizure'],
      mon: ['Before: creatinine, electrolytes, TSH, calcium, ECG, pregnancy test', 'Level 5 to 7 days after starting and after each dose change, then every 3 to 6 months', 'Creatinine, TSH and calcium every 6 months to 1 year'],
      int: ['**Raise it:** NSAIDs, thiazides, ACE inhibitors, dehydration, a low-salt diet', 'Caffeine lowers it'], tip: ['For fever, pain or colds, ask before giving mefenamic acid or ibuprofen: NSAIDs raise lithium.', 'Draw the level 12 hours after the last dose.', 'Keep salt and water intake steady.'] },
    valproate: { k: 'valproate', s: 'valproate', use: 'Acute mania, mixed or rapid-cycling bipolar disorder, seizures, migraine',
      how: 'May raise GABA and block sodium channels.', dose: ['Mania: 20 to 30 mg/kg a day as a loading dose, or start low and go up', 'Usual 1,200 to 1,500 mg a day', 'Level 50 to 125 µg/mL'],
      se: ['Nausea, sleepiness, tremor, weight gain, hair loss', '**Liver failure, pancreatitis, low platelets, high ammonia**', 'Polycystic ovaries'],
      mon: ['Before: liver enzymes, CBC with platelets, pregnancy test', 'Again at about 1 month, then every 6 to 12 months', 'Ammonia if confused, drowsy or vomiting'],
      int: ['**Doubles lamotrigine**', 'Carbamazepine lowers it; aspirin raises the free level'],
      tip: ['Mild enzyme rises, up to 3 times normal, are common and often harmless.', '**Symptoms matter more than the number:** weakness, poor appetite, vomiting, swelling, belly pain, jaundice or drowsiness means stop and refer, even with mild results.', 'Avoid in anyone who could become pregnant, unless nothing else works.'] },
    escitalopram: { k: 'escitalopram', s: 'escitalopram', use: 'Depression, generalized anxiety', how: 'The most selective SSRI.', dose: ['10 mg a day; may raise to 20 mg', '20 mg added no clear benefit in trials'],
      se: ['Nausea, insomnia, sexual problems', 'Low sodium, mild QTc effect'], mon: ['Suicidal ideas and restlessness in the first weeks', 'Sodium in older adults'], int: ['Never with an MAOI', 'Raises metoprolol and some tricyclics'], tip: ['Often the best tolerated SSRI.', 'In bipolar disorder, an antidepressant can trigger mania.'] },
    fluoxetine: { k: 'fluoxetine', s: 'fluoxetine', use: 'Depression, OCD, panic, bulimia, PMDD; with olanzapine for bipolar depression', how: 'SSRI that also blocks 5HT2C, which makes it activating.', dose: ['Start 10 to 20 mg in the morning', '20 mg is often enough; 60 mg for bulimia'],
      se: ['Restlessness and insomnia early', 'Headache, nausea, sexual problems', 'Bleeding with NSAIDs or warfarin'], mon: ['Suicidal ideas and restlessness in the first weeks'], int: ['Strong CYP2D6 blocker: raises tricyclics, risperidone and aripiprazole', 'Wait **5 weeks** after stopping before an MAOI'], tip: ['The long half-life means few withdrawal symptoms, but a slow washout.'] },
    sertraline: { k: 'sertraline', s: 'sertraline', use: 'Depression, OCD, panic, PTSD, social anxiety, PMDD', how: 'SSRI with weak dopamine reuptake blockade.', dose: ['Start 50 mg; 25 mg for panic or an upset stomach', 'Raise by 50 mg a week', 'Textbook maximum 200 mg; the guide’s range stops at 150 mg'],
      se: ['Loose stools and nausea', 'Sexual problems, low sodium'], mon: ['Suicidal ideas and restlessness in the first weeks', 'Prothrombin time with warfarin'], int: ['Never with an MAOI', 'Few others'], tip: ['Low levels in breast milk.', 'Can give a false positive urine test for benzodiazepines.'] },
    'lai-aripiprazole': { k: 'aripiprazole', s: 'aripiprazole', use: 'Maintenance in schizophrenia and bipolar I', how: 'The same partial D2 agonist, released over a month.', dose: ['Label: 400 mg monthly, at least 26 days apart; 300 mg if side effects appear', 'One-injection start: 400 mg, with oral 10 to 20 mg for 14 days', 'Two-injection start: two 400 mg injections in different muscles, with one oral 20 mg dose'],
      se: ['Akathisia, weight gain, injection site pain'], mon: ['Restlessness at each injection'], int: ['Strong CYP2D6 or 3A4 blockers need a lower dose; avoid carbamazepine'], tip: ['The label also allows up to 2 weeks to judge oral tolerance, the same as rounds.', 'Write the next injection date on the discharge papers.'] },
    'lai-fluphenazine': { k: 'fluphenazine', s: 'fluphenazine', use: 'Maintenance in psychosis', how: 'High-potency D2 blocker in oil.', dose: ['Kaplan: first dose 12.5 mg (0.5 mL)', 'Maintenance 12.5 to 50 mg every 1 to 2 weeks'],
      se: ['EPS; dystonia can come early', 'High prolactin', 'NMS is more dangerous with a depot'], mon: ['EPS and AIMS at each injection'], int: [], tip: ['Give at least one oral dose first, to check for severe EPS or allergy.'] },
    'lai-flupentixol': { s: 'flupenthixol', use: 'Maintenance in psychosis', how: 'D2 blocker in oil. Spelled flupenthixol in Stahl.', dose: ['UK label: start with a small test dose, such as 20 mg', 'Second injection after at least 1 week', 'Some patients stay on 20 to 40 mg every 2 to 4 weeks; others need more'],
      se: ['Parkinsonism, dystonia, akathisia', 'High prolactin'], mon: ['EPS and AIMS at each injection'], int: [], tip: ['Not in the Kaplan drug pages, because it is not sold in the US.'], src: [['https://www.medicines.org.uk/emc/product/995/smpc', 'UK label, flupentixol decanoate']] },
    'lai-paliperidone': { k: 'paliperidone', s: 'paliperidone', use: 'Schizophrenia; schizoaffective disorder', how: 'The active form of risperidone. Cleared mostly by the kidneys.', dose: ['The first **two** injections go in the deltoid, one week apart, to load the medicine', 'Then monthly, in the deltoid or gluteal muscle', 'Philippine and US strengths are labeled differently. Read the box.'],
      se: ['EPS, akathisia, high prolactin', 'Weight gain, fast pulse, QTc effect'], mon: ['Creatinine before starting', 'Prolactin symptoms'], int: ['Avoid with other QT-prolonging medicines'], tip: ['Starting without the two loading injections gives low levels at first, and can look like “no effect”.', 'Useful in liver disease. Lower the dose in kidney disease.'] },
    alprazolam: { k: 'alprazolam', s: 'alprazolam', use: 'Panic, short-term anxiety', how: 'Boosts GABA at the benzodiazepine site. Fast onset.', dose: ['Start 0.25 to 0.5 mg', 'Half-life 10 to 15 hours'], se: ['Drowsiness, falls, memory gaps', 'Slow breathing with alcohol or opioids'], mon: ['Breathing and level of consciousness'], int: ['Fluvoxamine raises it', 'Opioids and alcohol: dangerous'], tip: ['The hardest one to stop. ' + BZ] },
    clonazepam: { k: 'clonazepam', use: 'Panic, seizures, add-on in acute mania', how: 'Boosts GABA. Long acting.', dose: ['0.5 to 4 mg a day in Kaplan; the guide’s maximum is 2 mg', 'Half-life 30 hours or more, so it builds up'], se: ['Drowsiness, unsteady walking, falls'], mon: ['Sedation the next day, more in older adults'], int: ['Opioids and alcohol: dangerous', 'With lithium or antipsychotics: unsteady walking, slurred speech'], tip: ['About 0.25 mg equals diazepam 5 mg.', BZ] },
    diazepam: { k: 'diazepam', s: 'diazepam', use: 'Alcohol withdrawal, seizures, anxiety, muscle spasm', how: 'Boosts GABA. Fast in, long to clear.', dose: ['2.5 to 40 mg a day by mouth in Kaplan'], se: ['Drowsiness, falls, build-up in older adults', 'Slow breathing when given IV'], mon: ['Breathing and oxygen saturation if IV'], int: ['Cimetidine, isoniazid, fluvoxamine and valproate raise it'], tip: ['**Avoid IM:** absorption is erratic. Midazolam is absorbed better.', BZ] },
    midazolam: { k: 'midazolam', use: 'Procedure sedation, acute agitation, seizures', how: 'Boosts GABA. Very short acting.', dose: [], se: ['**Slow or stopped breathing**', 'Memory gaps'], mon: ['Breathing, oxygen saturation and consciousness after every dose'], int: ['Do not give IM with IM olanzapine', 'Opioids and alcohol: dangerous'], tip: ['Reliably absorbed IM.', 'Have airway equipment ready.'] },
    biperiden: { use: 'Dystonia and parkinsonism from antipsychotics', how: 'Blocks muscarinic receptors, which restores the balance with dopamine.', dose: [], se: ['Dry mouth, blurred vision, constipation, urinary retention', 'Confusion in older adults', 'Misuse for a “high”'], mon: ['Need for it: review after 4 to 8 weeks, then taper over 1 to 2 weeks'], int: ['Adds to clozapine, chlorpromazine and tricyclics: risk of ileus and confusion'], tip: ['Less useful for akathisia, where propranolol is tried first.', 'It does not treat tardive dyskinesia.', 'Kaplan covers this class under benztropine.'], src: [['https://isaymotion.github.io/KaplanStudy/#/c/ch21-10/guide/s2110-ac-dose', 'Kaplan Study: dosing anticholinergics']] },
    diphenhydramine: { k: 'diphenhydramine', s: 'diphenhydramine', use: 'Acute dystonia, parkinsonism, sleep, allergy', how: 'Blocks H1 and muscarinic receptors.', dose: ['Dystonia: 25 to 50 mg IM or IV', 'Sleep: 50 mg. 100 mg works no better.'], se: ['Sedation, dry mouth, urinary retention', 'Confusion or excitement'], mon: ['Falls and confusion in older adults'], int: ['Adds to alcohol, sedatives and other anticholinergics'], tip: ['If dystonia has not settled in 20 to 30 minutes, reassess and call your senior.', 'Can give a false positive urine test for PCP.'] },
    propranolol: { k: 'propranolol', use: 'Akathisia, lithium tremor, performance anxiety', how: 'Blocks beta-1 and beta-2 receptors, and enters the brain.', dose: ['Kaplan: start 10 mg three times a day, or 20 mg twice a day'], se: ['Slow pulse, low blood pressure, fatigue'], mon: ['Pulse and blood pressure before each dose. Hold if the pulse is below 50 or systolic is below 90.'], int: ['Avoid with verapamil or diltiazem'], tip: ['**Do not use in asthma.**', 'Hides the signs of low blood sugar.', 'Do not stop suddenly.'] }
  };

  Object.keys(ROUNDS).forEach(function (id) { med(id).rounds = ROUNDS[id]; });
  var c = med('clozapine'); c.check = CHECKS.clozapine; c.blocks = [{ tool: 'anc' }];   // replaces the older clozapine notes, which these cover
  Object.keys(CHECKS).forEach(function (id) { var m = med(id); if (m !== c) m.check = (m.check || []).concat(CHECKS[id]); });
  Object.keys(BOOKS).forEach(function (id) { med(id).books = BOOKS[id]; });
  var vp = med('valproate');
  vp.blocks = (vp.blocks || []).concat([{ extra: { tag: 'Source for the stricter liver rule', title: 'NHS monitoring advice', blocks: [{ p: 'Raised enzymes are often temporary at the start. Liver damage is most likely from week 2 to week 12.' }], src: [['https://www.sps.nhs.uk/medicines/valproic-acid-and-sodium-valproate/', 'NHS Specialist Pharmacy Service, valproate monitoring']] } }]);

  M.adjust[0] = M.adjust[0] + ' On rounds (1 January 2027), the advice was every **3 days**. Confirm which one to follow.';
  M.pages = [
    { id: 'limits', icon: 'gauge', title: 'Maximum doses', sum: 'Guide, rounds and US label side by side',
      blocks: [
        { note: 'Count every dose given in 24 hours, including PRN and IM doses. “None” means that no maximum was written.' },
        { table: { head: ['Medicine', 'Rounds', 'First-year guide', 'US label or Kaplan'], rows: [
          ['Aripiprazole', '30 mg', '30 mg', '30 mg'], ['Olanzapine', '20 mg', '20 mg', '20 mg'], ['Risperidone', '6 mg', '6 mg', '16 mg studied; above 6 mg not advised'],
          ['Clozapine', '600 mg at MMWGH; 800 mg in the literature', '400 to 450 mg', '900 mg'], ['Quetiapine', 'None', '800 mg', '800 mg (750 mg in acute schizophrenia)'], ['Chlorpromazine', 'None', '800 mg', 'None'],
          ['Haloperidol', 'None', 'None', 'None; 5 to 20 mg a day is the acute range'], ['Clonazepam', 'None', '2 mg', '4 mg'], ['Sertraline', 'None', '150 mg', '200 mg'], ['Fluoxetine', 'None', '80 mg', '80 mg'], ['Escitalopram', 'None', '20 mg', '20 mg']
        ] } },
        { check: 'Where the columns differ, follow the lower number until your consultant confirms. Older, medically ill and first-episode patients usually need less.' },
        { links: [['#/meds/equivalents', 'Chlorpromazine equivalents'], ['#/protocols/agitated', 'Acutely agitated patient']] }
      ], src: [[D + 'e92a97ef-0fe3-40b1-a938-373293a75255', 'US risperidone label'], [D + '61fe53d5-ed5c-4e45-9189-709d08d386cb', 'US clozapine label'], ['https://isaymotion.github.io/KaplanStudy/#/drugs', 'Kaplan Study: drugs']] },
    { id: 'lai', icon: 'calendar', title: 'Long-acting injections compared', sum: 'Who they suit, and how to start one',
      blocks: [
        { p: 'For patients who do not take oral medicines reliably.' },
        { h: 'Before the first injection' },
        { ul: ['Check that the patient tolerates the **oral form** first. An injection cannot be taken back.', 'Get consent, and explain the schedule and the cost to the family.', 'Ask about past dystonia, NMS and allergy.', 'Plan where the next dose will be given before discharge.'] },
        { table: { head: ['Injection', 'How often', 'Oral medicine at the start', 'Watch for'], rows: [
          ['Aripiprazole 400 mg', 'Monthly', '2 weeks before, 2 weeks after', 'Akathisia, EPS'],
          ['Fluphenazine decanoate 25 mg/mL', 'Monthly, or every 2 weeks', 'At least one oral dose before', 'EPS, early dystonia'],
          ['Flupentixol decanoate 20 mg/mL', 'Monthly, or every 2 weeks', 'Small test dose first', 'EPS'],
          ['Paliperidone palmitate', 'Monthly, after 2 loading doses', 'Check tolerance to oral risperidone or paliperidone', 'Prolactin, EPS, kidney function']
        ] } },
        { check: 'Rounds called paliperidone “not effective”. The textbooks list it as a standard choice. See its entry.' },
        { links: [['#/meds/lai-aripiprazole', 'Aripiprazole LAI'], ['#/meds/lai-fluphenazine', 'Fluphenazine'], ['#/meds/lai-flupentixol', 'Flupentixol'], ['#/meds/lai-paliperidone', 'Paliperidone LAI']] }
      ], src: [[D + 'ee49f3b1-1650-47ff-9fb1-ea53fe0b92b6', 'US Abilify Maintena label'], ['https://isaymotion.github.io/KaplanStudy/#/c/ch21-1/guide/s211-depot', 'Kaplan Study: depot injections'], ['https://link.springer.com/10.1038/s41398-022-02286-1', 'Paliperidone palmitate meta-analysis, 2022']] },
    { id: 'effects', icon: 'alert', title: 'EPS and NMS: what to do', sum: 'Tell them apart, and what is usually given',
      blocks: [
        { ul: ['From rounds, for EPS: **biperiden 2 mg**, or **diphenhydramine 50 mg**.', 'Watch every patient on an antipsychotic for EPS and NMS.'] },
        { table: { head: ['Problem', 'Looks like', 'When', 'Usual step'], rows: [
          ['Acute dystonia', 'Twisted neck, eyes rolled up, tight jaw or tongue', 'Hours to days; young men', 'Anticholinergic now. Throat or breathing trouble: ER.'],
          ['Akathisia', 'Cannot sit still, pacing, inner unrest', 'Days to weeks', 'Review the dose; propranolol is tried first'],
          ['Parkinsonism', 'Tremor, stiffness, slow movement, drooling', 'After 2 to 3 weeks; older adults', 'Lower or change the medicine; anticholinergic'],
          ['Tardive dyskinesia', 'Lip smacking, tongue and limb movements', 'Months to years', 'Score AIMS, tell the consultant. Anticholinergics do not help.'],
          ['NMS', 'Fever, “lead pipe” rigidity, confusion, high CK', 'Any time; builds over 1 to 3 days', '**Stop the antipsychotic. Emergency.**']
        ] } },
        { note: 'Akathisia can look like agitation, and it raises suicide risk. Ask “Is the restlessness in your body or in your mind?” before giving more antipsychotic.' },
        { links: [['#/protocols/nms', 'NMS: first steps'], ['#/protocols/dystonia', 'Acute dystonia'], ['#/scales/aims', 'Open AIMS'], ['#/meds/biperiden', 'Biperiden'], ['#/meds/diphenhydramine', 'Diphenhydramine'], ['#/meds/propranolol', 'Propranolol']] }
      ], src: [['https://isaymotion.github.io/KaplanStudy/#/c/ch21-10/guide/s2110-ac-ind', 'Kaplan Study: parkinsonism, dystonia and akathisia'], ['https://isaymotion.github.io/KaplanStudy/#/c/ch21-1/guide/s211-nms', 'Kaplan Study: NMS']] },
    { id: 'monitoring', icon: 'list', title: 'Blood tests and monitoring', sum: 'What to check before, early and later',
      blocks: [
        { table: { head: ['Medicine', 'Before', 'Early', 'Later'], rows: [
          ['Lithium', 'Creatinine, electrolytes, TSH, calcium, pregnancy test; ECG if over 40 or heart disease', 'Level 5 to 7 days after starting or a dose change', 'Level every 3 to 6 months; creatinine, TSH and calcium every 6 to 12 months'],
          ['Valproic acid', 'Liver enzymes, CBC with platelets, pregnancy test, weight', 'Liver enzymes and CBC at about 1 month', 'Every 6 to 12 months, and at once with symptoms'],
          ['Carbamazepine', 'HLA-B*15:02, CBC with platelets, liver enzymes, sodium', 'CBC, liver enzymes and sodium monthly', 'Every 6 to 12 months'],
          ['Clozapine', 'ANC, weight, glucose, lipids, ECG', 'ANC weekly for 6 months; heart symptoms weekly for 4 weeks', 'ANC every 2 weeks to month 12, then monthly'],
          ['Other antipsychotics', 'Weight, waist, blood pressure, glucose, lipids, AIMS', 'Weight at 4, 8 and 12 weeks; the rest at 12 weeks', 'Weight every 3 months; the rest yearly']
        ] } },
        { tool: 'anc' },
        { links: [['#/meds/lithium', 'Lithium'], ['#/meds/valproate', 'Valproic acid'], ['#/meds/clozapine', 'Clozapine']] }
      ], src: [['https://isaymotion.github.io/Stahl/#/monitoring', 'Stahl Study Companion: monitoring'], ['https://isaymotion.github.io/KaplanStudy/#/c/ch06/guide/s6-monitoring', 'Kaplan Study: safety monitoring']] }
  ];
})(window.GUIDE);
