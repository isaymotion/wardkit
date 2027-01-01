/* First-year guide: ACIU/ER protocols and Meds tabs (v0.8.0).
   Source: the ACIU/ER/Triage "First Year Guide" written by a senior resident, given to Dr. Navarro on 2026-12-29.
   It is a residents' working guide, NOT an approved MMWGH protocol, so `verified` stays false until she signs it off.
   Rules for editing:
   - The wording follows the guide; only spelling was fixed. Do not add doses that are not in it.
   - `check` = something in the guide that is blank, unclear, out of date or different from the drug label. It shows
     on the page as "To confirm". Delete the line once it is settled.
   - Never add links to hospital Google Docs or Sheets here: this app and its repository are public.
   - `extra` = a suggested addition that is NOT in the senior's guide. It always shows its own label and sources.
     A page with extra:true is an addition from top to bottom (its sources are in `src`). No drug doses in additions
     on this page set. Textbook doses live in data/meds-more.js, where the page labels them as textbook ranges.
   Blocks: {h} heading, {p} text, {ul:[text | {t, sub:[]}]}, {order:{id, title, lines:[]}} copyable orders,
   {note}, {check}, {links:[[href, label]]} in-app links,
   {refer:{title, text, to:[[target or target/preset, label]]}} buttons that open js/refer.js,
   {extra:{title, blocks:[], src:[[url, label]]}}, {tool:'reassess'|'followup'|'mentzer'} small calculators (js/app.js). **bold** works in text. */
/* The admitting orders come from data/referrals.js, so the list is written only once */
var ADMIT_LINES = (function (O) {
  var only = { 'Lithium assay on Day 5': ' (if with lithium)', 'Pregnancy test': ' (if female of reproductive age)' };
  return ['Please admit patient to ' + O.unit.join(' / ') + ' with relatives', 'Secure consent for admission and management', 'Routine ward care', 'Diet: ' + O.diet.join(' / '), 'Monitor VS and I/O q4hrs then record', 'Diagnostics:']
    .concat(O.dx.map(function (x) { return '- ' + x + (only[x] || ''); }), ['Medications: ____', 'Strict ' + O.prec.slice(0, -1).join(', ').toUpperCase() + ' and ' + O.prec[O.prec.length - 1].toUpperCase() + ' precautions', 'Refer']);
})(window.REFERRALS.ORDERS);
window.GUIDE = {
  verified: false,
  source: 'First Year Guide (ACIU/ER/Triage), written by a senior resident. Added December 2026.',
  groups: [['now', 'Right now'], ['emerg', 'Emergencies to recognise'], ['orders', 'Orders'], ['daily', 'Daily work']],
  pages: [
    { id: 'agitated', group: 'now', icon: 'alert', title: 'Acutely agitated patient', sum: 'De-escalation, medicines available, 4-point restraint orders',
      blocks: [
        { note: 'Your safety comes first. If in doubt, refer to the ACIU senior, then the ward senior, then the consultant, in that order.' },
        { h: '1. Verbal de-escalation' },
        { p: 'Try this first.' },
        { extra: { title: 'How to do it', blocks: [
          { ul: ['One person talks. Introduce yourself, ask the patient’s name and say you are there to help.', 'Stay about two leg lengths away. Both of you should be able to reach an exit.', 'Hands visible, arms uncrossed, voice calm.', 'Use short sentences and repeat them. Ask what the patient needs.', 'Say back what you heard. Do not argue.', 'Set limits calmly: harm to self or others is not acceptable. Say it as a fact, not a threat.', 'Offer real choices, such as water, a blanket, or a tablet instead of an injection.', 'Afterwards, explain to the patient why it was done, and review it with the team.'] }
        ], src: [['https://www.thecarlatreport.com/the-carlat-hospital-psychiatry-report/principles-of-verbal-de-escalation', 'Carlat Report, principles of verbal de-escalation']] } },
        { h: '2. Chemical restraint (rapid tranquillisers)' },
        { ul: ['Olanzapine 10 mg ODT', 'Risperidone 2 mg ODT', 'Haloperidol 5 mg IM', 'Diphenhydramine 50 mg IM', 'Alprazolam 250 mcg or 500 mcg tablet', 'Clonazepam 2 mg tablet', 'Midazolam 5 mg/mL IM'] },
        { check: 'Midazolam is listed by strength (5 mg/mL) with no dose in mL. Confirm the dose and the ampoule size stocked.' },
        { h: 'Combinations and repeat doses' },
        { p: 'From the guide’s copy of the PPA schizophrenia guideline, Appendix III. The page it copied is marked “Final Draft”.' },
        { ul: [
          { t: '**Antipsychotic only**', sub: ['Olanzapine', 'Aripiprazole', 'Risperidone 2 mg ODT every 30 to 60 minutes'] },
          { t: '**Benzodiazepine only**', sub: ['Diazepam 5 to 10 mg PO, or alprazolam 250 to 500 mcg, repeated at 30 to 60 minute intervals to a maximum of 3 doses', 'or clonazepam 1 to 2 mg PO, one dose'] },
          { t: '**Antipsychotic and benzodiazepine**', sub: ['Haloperidol 2.5 to 5 mg IM and clonazepam 2 mg PO or IM, every 30 to 60 minutes to a maximum of three doses'] },
          { t: '**Antipsychotic and antihistamine**', sub: ['Haloperidol 2.5 to 5 mg IM and diphenhydramine 25 to 50 mg IM, one dose'] }
        ] },
        { check: 'Three doses of clonazepam 2 mg come to 6 mg, but the medication guide says 2 mg is the maximum. Confirm the limit with your senior before repeating. Risperidone has no maximum number of doses written.' },
        { extra: { title: 'After giving a rapid tranquilliser', blocks: [
          { ul: ['Monitor side effects, vital signs, hydration and level of consciousness **at least every hour** until there are no more concerns.', 'Write what was given, the dose, route and time, and the response, before repeating a dose.', 'Watch for slow breathing after a benzodiazepine, and for stiffness, a locked jaw or trouble swallowing after haloperidol.'] },
          { links: [['#/protocols/dystonia', 'Acute dystonia'], ['#/protocols/nms', 'NMS and serotonin syndrome']] }
        ], src: [['https://www.nice.org.uk/guidance/QS154/chapter/quality-statement-4-physical-health-after-rapid-tranquillisation', 'NICE QS154, statement 4 (hourly monitoring)']] } },
        { h: '3. Physical restraint' },
        { order: { id: 'restraint', title: 'Restraint orders', lines: ['Please place patient in 4-point restraints for 2 to 4 hours', 'Vital signs q30 minutes for the first hour, then q1hr thereafter', 'Strict aspiration precautions', 'Please assist with drinking, feeding and voiding while restrained', 'Strict suicide, homicide, escape and assault precautions'] } },
        { ul: ['Write side notes with the **indication** for physical restraint.', 'Order the **release** of the patient, with side notes of your assessment.'] },
        { links: [['#/legal/restraint', 'Legal steps for restraint'], ['#/meds', 'Medicines and doses']] }
      ] },
    { id: 'triage', group: 'now', icon: 'list', title: 'ER triage', sum: 'Where to send the patient, and what makes someone an ER case',
      blocks: [
        { p: 'As ER triage ROD you decide where each patient at triage goes:' },
        { ul: ['Emergency Room', 'Acute Crisis Intervention Unit (ACIU)', 'Outpatient (Monday, Tuesday, Wednesday and Friday, 8 to 5)'] },
        { h: 'Check for an ER patient' },
        { ul: [
          'Stable vital signs?', 'Medical comorbidities?',
          { t: 'Abnormal physical examination findings?', sub: ['Physical injuries', 'Neurologic deficits', 'Rashes? Allergic reaction to medicines?'] },
          { t: 'Special population?', sub: ['Elderly', 'Pregnant', 'Pediatric, first onset'] },
          { t: 'Intoxicated?', sub: ['What substance?', 'Last use or intake?', 'If alcohol, do CIWA-Ar monitoring'] },
          'Acute substance withdrawal?',
          { t: 'Overdose?', sub: ['Intentional or accidental?', 'What substance, and how much?'] },
          { t: 'Recently discharged from another institution?', sub: ['When were the last labs?', 'With discharge summary, labs or instructions (tagubilin)?'] },
          'New-onset acute behavioral changes?'
        ] },
        { links: [['#/scales/ciwa', 'Open CIWA-Ar'], ['#/legal/refuse', 'Patient refuses admission']] }
      ] },
    { id: 'urgent', group: 'now', icon: 'clock', title: 'Fall, seizure, suicide or escape attempt', sum: 'First steps while help is on the way',
      blocks: [
        { check: 'The senior’s guide has this heading but nothing under it. The steps below are general suggestions, not MMWGH’s procedure. Call your senior straight away in all four.' },
        { extra: { title: 'Fall', blocks: [
          { ul: ['Check the patient **before moving them**: airway, breathing, circulation, consciousness, neck or spine pain, limb movement, bleeding, deformity.', 'If nobody saw the fall, assume the head may have been hit. Start neurological observations and check for blood thinners.', 'If you suspect an injury, a doctor should examine the patient within 30 minutes.', 'Look for the cause: sedation, low blood pressure on standing, seizure, intoxication.', 'Refer to GMS or the ER for head injury, suspected fracture or a change in consciousness.'] }
        ], src: [['https://rcp.ac.uk/improving-care/national-clinical-audits/falls-and-fragility-fracture-audit-programme-fffap/national-audit-of-inpatient-falls-naif/post-fall-medical-examination-a-guide-for-inpatient-settings/explanatory-notes/', 'Royal College of Physicians, post-fall medical examination']] } },
        { extra: { title: 'Seizure', blocks: [
          { ul: ['Stay with the patient and **time the seizure**. Clear away anything that could injure them.', 'Turn them gently on their side. Do not hold them down and put nothing in the mouth.', 'Treat as an emergency if it lasts more than 5 minutes, repeats, is the first one, or if the patient is pregnant, injured, not breathing well or not waking up.', 'Afterwards, take vital signs and blood sugar, and look for the cause: alcohol or benzodiazepine withdrawal, clozapine, overdose, low sodium, head injury.'] },
          { links: [['#/protocols/withdrawal', 'Alcohol withdrawal'], ['#/meds/midazolam', 'Midazolam']] }
        ], src: [['https://www.cdc.gov/epilepsy/first-aid-for-seizures/index.html', 'CDC, first aid for seizures']] } },
        { extra: { title: 'Suicide attempt', blocks: [
          { ul: ['Make it safe: call for help and remove the means. After hanging, support the body, release the neck, and protect the neck and airway.', 'Check airway, breathing and circulation, and start CPR if needed.', 'For an overdose, find out what, how much and when, and keep the packaging.', 'Do not leave the patient alone. Keep constant one-to-one watch until reviewed.', 'Refer for medical clearance even if the patient looks well.', 'Then reassess suicide risk, update the precautions and tell the consultant and family as the Act allows.'] },
          { links: [['#/legal/suicide', 'Suicide risk: legal duties'], ['#/legal/family', 'What the family can be told']] }
        ], src: [] } },
        { extra: { title: 'Escape attempt', blocks: [
          { ul: ['Alert the nurses and guards at once. Do not chase or block a patient alone.', 'If the patient is still inside, use verbal de-escalation first.', 'If the patient has left, tell the senior and consultant, and follow the hospital’s procedure for informing the family and authorities.', 'On return: examine for injury and intoxication, search for hazards, reassess risk and review the precautions.', 'Write the times: last seen, noticed missing, who was told, returned.'] },
          { links: [['#/protocols/agitated', 'De-escalation and restraint']] }
        ], src: [] } },
        { check: 'Ask for MMWGH’s incident report form, emergency numbers and escape procedure, so they can replace the general steps.' }
      ] },
    { id: 'nms', group: 'emerg', extra: true, icon: 'alert', title: 'NMS and serotonin syndrome', sum: 'Fever, stiffness and confusion on psychiatric medicines',
      src: [['https://www.msdmanuals.com/professional/injuries-poisoning/heat-illness/neuroleptic-malignant-syndrome', 'MSD Manual, neuroleptic malignant syndrome'], ['https://www.msdmanuals.com/professional/injuries-poisoning/heat-illness/serotonin-syndrome', 'MSD Manual, serotonin syndrome']],
      blocks: [
        { note: 'Fever with rigidity or confusion in a patient on an antipsychotic is NMS until proven otherwise. Hold the medicine and call your senior now.' },
        { table: { head: ['', 'NMS', 'Serotonin syndrome'], rows: [
          ['Cause', 'Antipsychotic', 'SSRI or other serotonergic medicine'],
          ['Onset', 'Over days; most often in the first 2 weeks, but can be any time', 'Usually within 24 hours of a start or dose change'],
          ['Muscles', '“Lead pipe” rigidity', 'Clonus, tremor'],
          ['Reflexes', 'Decreased', 'Increased'],
          ['Temperature', 'Usually above 38°C, often above 40°C', 'Usually milder'],
          ['Both', 'Confusion, fast pulse, unstable blood pressure', 'Confusion, fast pulse, unstable blood pressure']
        ] } },
        { h: 'First steps' },
        { ul: ['**Stop** the antipsychotic or the serotonergic medicine.', 'Full vital signs with temperature. Start cooling if hot.', 'Refer urgently to GMS or the ER. NMS is usually treated in an ICU.', 'Expect to need CK, electrolytes, BUN, creatinine, glucose, calcium, magnesium and urine myoglobin.', 'Look for infection too, because it can look the same.'] }
      ] },
    { id: 'dystonia', group: 'emerg', extra: true, icon: 'alert', title: 'Acute dystonia', sum: 'Sudden spasm of the neck, eyes, jaw or throat after an antipsychotic',
      src: [['https://pmc.ncbi.nlm.nih.gov/articles/PMC11682720/', 'Haloperidol-induced laryngeal dystonia (case report and review)']],
      blocks: [
        { note: 'Hoarse voice, throat tightness, trouble swallowing, drooling or trouble breathing means the airway is at risk. Call for help and send to the ER now.' },
        { ul: ['Usually starts within hours to 5 days of a new antipsychotic or a higher dose.', 'Higher risk: young, male, haloperidol, or a past reaction.', 'Easy to mistake for agitation, anxiety or “acting out”. Look at the neck, eyes, jaw and tongue.'] },
        { h: 'First steps' },
        { ul: ['Check breathing and oxygen saturation.', 'Hold the antipsychotic.', 'Call your senior about an anticholinergic. The guide lists diphenhydramine and biperiden for EPS.', 'Write the reaction in the chart, so it is known next time.'] },
        { links: [['#/meds/diphenhydramine', 'Diphenhydramine'], ['#/meds/biperiden', 'Biperiden']] }
      ] },
    { id: 'catatonia', group: 'emerg', extra: true, icon: 'users', title: 'Catatonia', sum: 'Signs to look for, and what not to miss',
      src: [['https://pmc.ncbi.nlm.nih.gov/articles/PMC10101189/', 'BAP catatonia guideline, 2023']],
      blocks: [
        { p: 'Think of it when a patient is mute, not moving, not eating, or agitated for no clear reason. **Three or more** of these signs suggest catatonia:' },
        { ul: ['Stupor', 'Catalepsy', 'Waxy flexibility', 'Mutism', 'Negativism', 'Posturing', 'Mannerism', 'Stereotypy', 'Agitation not caused by surroundings', 'Grimacing', 'Echolalia', 'Echopraxia'] },
        { h: 'First steps' },
        { ul: ['Vital signs with temperature. Fever or an unstable pulse or blood pressure may be malignant catatonia or NMS, which are life-threatening.', 'Get the history from the family, and look for a medical or drug cause, even if this is not the first episode.', 'Check food, fluids, urine and pressure areas.', 'Ask your senior before giving more antipsychotic, and about a benzodiazepine (lorazepam) challenge.'] },
        { check: 'Lorazepam is not in the guide’s medicine list. Ask what MMWGH uses for the challenge.' },
        { links: [['#/protocols/nms', 'NMS and serotonin syndrome'], ['#/legal/capacity', 'Assessing capacity']] }
      ] },
    { id: 'withdrawal', group: 'emerg', extra: true, icon: 'clock', title: 'Alcohol withdrawal', sum: 'What to expect by hour, and when to send to the ER',
      src: [['https://www.msdmanuals.com/professional/special-subjects/illicit-drugs-and-intoxicants/alcohol-toxicity-and-withdrawal', 'MSD Manual, alcohol toxicity and withdrawal']],
      blocks: [
        { p: 'Ask every patient when the **last drink** was, then count from there.' },
        { table: { head: ['After last drink', 'What can appear'], rows: [
          ['About 6 hours', 'Tremor, sweating, headache, fast pulse'],
          ['6 to 48 hours', 'Seizures'],
          ['12 to 24 hours', 'Hallucinations, mostly visual, with a clear mind'],
          ['48 to 72 hours', 'Delirium tremens: confusion, sweating, fever, fast pulse']
        ] } },
        { h: 'First steps' },
        { ul: ['Score **CIWA-Ar** and repeat it. The guide asks for it in every alcohol-intoxicated patient.', 'Check vital signs and blood sugar, and look for head injury, infection and liver disease.', 'Ask your senior about a benzodiazepine and thiamine. The guide lists clonazepam and vitamin B complex.', '**Send to the ER** for a seizure, confusion, fever, or a pulse above 120. The risk of death in delirium tremens is high.'] },
        { links: [['#/scales/ciwa', 'Open CIWA-Ar'], ['#/meds/clonazepam', 'Clonazepam'], ['#/meds/vitb', 'Vitamin B complex']] }
      ] },
    { id: 'lithiumtox', group: 'emerg', extra: true, icon: 'pill', title: 'Lithium toxicity', sum: 'Early and late signs, and what raises the level',
      src: [['https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d20ed2aa-aa56-4709-9e7a-9243c71465c9', 'US lithium carbonate label']],
      blocks: [
        { ul: [
          { t: '**Early**', sub: ['Fine tremor, weakness, poor coordination, lightheadedness', 'Nausea, vomiting, diarrhea'] },
          { t: '**Moderate**', sub: ['Drowsiness, unsteady walking, slurred speech, blurred vision, muscle twitching'] },
          { t: '**Severe**', sub: ['Confusion, clonus, seizure, coma'] },
          { t: '**What raises the level**', sub: ['Dehydration, fever, vomiting or diarrhea', 'NSAIDs, diuretics, ACE inhibitors and ARBs', 'Kidney impairment, low sodium'] }
        ] },
        { h: 'First steps' },
        { ul: ['Hold lithium and call your senior.', 'Send a lithium level, creatinine and electrolytes. Treat the patient and not only the number.', 'Refer to GMS or the ER. Severe toxicity may need hemodialysis.'] },
        { links: [['#/meds/lithium', 'Lithium'], ['#/protocols/labs', 'Abnormal lab results']] }
      ] },
    { id: 'admission', group: 'orders', icon: 'door', title: 'Admission', sum: 'Who to call, and the admitting orders',
      blocks: [
        { ul: [
          'Refer every admission to the **ACIU senior first**, before the consultant.',
          'Send the history of all admitted patients to the ACIU senior **before 7 AM**, or before the endorsement.',
          'Allow about one hour for the history, whether the patient is new or old.',
          'Keep a safe distance when assessing. You may remove your ID and ballpens.',
          'If in doubt, always ask your seniors.'
        ] },
        { refer: { title: 'Refer this admission', text: 'Writes the message from a short form, and lists what is still missing.', to: [['senior', 'ACIU senior'], ['consultant', 'Consultant']] } },
        { order: { id: 'admit', title: 'Admitting orders', fill: '#/refer/orders', lines: ADMIT_LINES } },
        { check: 'The guide says ACIU 1 patients are admitted without relatives “temporarily”, with one watcher expected by June 2026. Confirm the current rule before writing “with relatives”.' },
        { extra: { title: 'Before you call the senior', blocks: [
          { ul: ['Why now: what changed, and who brought the patient', 'Risk to self and others, and access to means', 'Last drink or drug use, and any overdose', 'Current medicines, the last dose, and past reactions or allergies', 'Vital signs, physical findings and pregnancy status', 'Admission status and consent, and who the family contact is', 'Your diagnosis, plan and one clear question'] }
        ], src: [] } },
        { p: 'If the patient was admitted recently: CXR is recommended every 6 months, and hepatitis screening generally yearly.' },
        { links: [['#/legal/consent', 'Informed consent'], ['#/legal/rights', 'Rights within 24 hours'], ['#/protocols/endorsement', 'Endorse the admission'], ['#/meds', 'Adjusting doses']] }
      ] },
    { id: 'discharge', group: 'orders', icon: 'door', title: 'Discharge orders', sum: 'Papers to finish, orders and follow-up',
      blocks: [
        { p: 'Before the patient leaves, finish the **discharge summary**, the **progress notes**, the **doctor’s discharge orders** and the **clinical cover sheet** (first page).' },
        { order: { id: 'discharge', title: 'Discharge orders', lines: ['Reassessed: behaviorally manageable', 'May go home', 'Referred to Dr. ____ (if discharged from the wards or not discussed during endorsements)', 'Take home meds: ____', 'Refer to MSW for discharge planning (if discharged alone)', 'Follow-up at OPU: ____', 'Referred to ____ (mhGAP access site; only with the community referral form)'] } },
        { h: 'Follow-up at OPU' },
        { ul: ['In 2 weeks, usually if HAMA', '1 month after discharge otherwise. It must fall on a weekday, except Thursday.'] },
        { tool: 'followup' },
        { p: 'Ask your senior for the community referral form.' },
        { links: [['#/discharge', 'Discharge checklist'], ['#/legal/discharge', 'Discharge with limited support']] }
      ] },
    { id: 'transfer', group: 'orders', icon: 'map', title: 'Transfer to the ward', sum: 'Discharge-admit or transout, and which one to use',
      blocks: [
        { p: 'Preferably done if the patient is “may still be improved” on **Day 9 or more**. It is still case to case, especially if discussed during endorsement.' },
        { ul: ['**Relatives can come:** discharge-admit. For PhilHealth, they must sign consent for admission to the ward before the transfer.', '**Relatives cannot come:** regular transout.'] },
        { order: { id: 'dischargeadmit', title: 'Discharge-admit orders', lines: ['Please discharge patient from ACIU 1 / 2 and admit to Male Ward / Female Ward', 'Secure consent for admission and management to ward', 'Medications: ____', 'Reassess on ____', 'Strict suicide, homicide, escape and assault precautions', 'Refer'] } },
        { p: 'For discharge-admit, also do the **readmission history** and **admitting orders** in the ward, and update the **PhilHealth CF4** sheet. Ask your senior for the link.' },
        { order: { id: 'transout', title: 'Transout orders', lines: ['Reassessed: needs improvement / may still be improved', 'May transfer to Male Ward A / Male Ward B / Female Ward 1 / 2 / 3', 'Please refer to MSW to notify relatives regarding transfer to ward', 'Medications: ____', 'Reassess on ____', 'Strict suicide, homicide, escape and assault precautions', 'Refer'] } },
        { ul: ['**Male Ward A:** less behaviorally stable. **Male Ward B:** more behaviorally stable.', '**Reassessment date:** 3 days after transfer. If that is a Thursday or a weekend, use the nearest weekday.'] },
        { tool: 'reassess' },
        { links: [['#/legal/consent', 'Informed consent']] }
      ] },
    { id: 'timeline', group: 'daily', icon: 'calendar', title: 'Admission day by day', sum: 'Every deadline in the guide, in order',
      blocks: [
        { table: { head: ['When', 'What to do'], rows: [
          ['On admission', 'Refer to the ACIU senior first, then the consultant. Consent, orders and labs.'],
          ['Before 7 AM', 'Send the history of all admitted patients to the ACIU senior, or before the endorsement.'],
          ['Day 3', 'Usual first dose adjustment, then every other day if warranted. Antidepressants take longer.'],
          ['Day 5', 'Lithium assay, if on lithium.'],
          ['1 week after a clozapine change', 'Repeat CBC.'],
          ['Day 9 or more', 'Consider ward transfer if “may still be improved”.'],
          ['3 days after transfer', 'Reassess. Not on a Thursday or weekend.'],
          ['Before discharge', 'Repeat abnormal labs. Finish the papers.'],
          ['2 weeks after discharge', 'OPU follow-up, usually if HAMA.'],
          ['1 month after discharge', 'OPU follow-up. Weekday, not Thursday.']
        ] } },
        { links: [['#/protocols/admission', 'Admission'], ['#/protocols/transfer', 'Transfer'], ['#/protocols/discharge', 'Discharge orders']] }
      ] },
    { id: 'endorsement', group: 'daily', icon: 'users', title: 'Endorsement', sum: 'What to say for an admission or a reassessment',
      blocks: [
        { h: 'Admission' },
        { ul: [
          'Respectfully endorsing (name, age, sex, address, educational attainment, religion), brought yesterday with (relatives, barangay or social worker), who came in with a chief complaint of (verbatim)…',
          'For the history of present illness…', 'For the anamnesis…', 'For the past psychiatric history…', 'For the past medical history…', 'For the family medical and psychiatric history…', 'For the substance use…', 'For the MSE…',
          'Patient was assessed as a case of ____; for medications ____.'
        ] },
        { p: 'More advanced but highly encouraged: goals for management while the patient is at the ACIU.' },
        { h: 'Reassessment' },
        { ul: [
          'For patient (name), reassessed yesterday as (needs improvement / may still be improved / improving / manageable)…',
          '(Pertinent MSE findings)',
          'Adjustments were made with medications, or current doses were maintained…'
        ] },
        { refer: { title: 'Fill in the script', text: 'Writes the script from a short form. Full names are allowed there, and the draft is removed after 24 hours.', to: [['endorse', 'New admission'], ['reassess', 'Reassessment']] } }
      ] },
    { id: 'labs', group: 'daily', icon: 'gauge', title: 'Abnormal lab results', sum: 'What to repeat and what to refer',
      blocks: [
        { note: 'When referring to GMS-FM/IM, always write the abnormal result you want addressed in the side notes. Example: “Refer to GMS-IM/FM for further evaluation and management of eosinophilia.”' },
        { ul: [
          { t: '**Eosinophils**', sub: ['Mildly high: request fecalysis, and assess for rash, allergic reaction or asthma', 'Moderate to severe: refer to GMS'] },
          { t: '**Anemia**', sub: ['Compute the Mentzer index (MCV divided by RBC count)', 'Below 13: request a PBS and refer to GMS, because causes other than iron deficiency must be ruled out'] },
          { t: '**Raised liver enzymes**', sub: ['Less than twice the upper limit of normal: referral to GMS is generally not encouraged. May start UDCA based on weight, and repeat before discharge', 'Higher than that: refer to GMS'] },
          { t: '**Reactive hepatitis panel**', sub: ['Refer to VHC'] },
          { t: '**Reactive syphilis result, or known HIV**', sub: ['Refer to HACT'] },
          { t: '**Suspicious chest X-ray**', sub: ['Refer to HFTU', 'If in ACIU 2: move to a solo room if available while waiting, or consider transfer to ACIU 1', 'Refer to the consultant for further recommendations'] }
        ] },
        { refer: { title: 'Write the referral', text: 'Tap the abnormal result. The unit and reason are filled in for you.', to: [['gms/eosinophilia', 'Eosinophils'], ['gms/anemia', 'Anemia'], ['gms/transaminitis', 'Raised liver enzymes'], ['vhc/hepatitis', 'Reactive hepatitis panel'], ['hact/syphilis', 'Reactive syphilis, or HIV'], ['hftu/cxr', 'Suspicious chest X-ray'], ['update', 'Tell the consultant']] } },
        { tool: 'mentzer' },
        { p: 'As much as possible, repeat abnormal results before discharge.' },
        { links: [['#/protocols/referrals', 'Who to refer to'], ['#/meds', 'Medicines to avoid']] }
      ] },
    { id: 'referrals', group: 'daily', icon: 'users', title: 'Who to refer to', sum: 'MSW, HACT, VHC, HFTU, dental and IPCC',
      blocks: [
        { ul: [
          { t: '**MSW** (Medical Social Work)', sub: ['Discharge planning', 'Telephone calls with relatives', 'Home visits', 'Ward transfers'] },
          { t: '**HACT** (HIV/AIDS Core Team)', sub: ['HIV counseling for high-risk patients', 'HIV testing if the patient consents', 'They give verbal findings only and do not release results'] },
          { t: '**VHC** (viral hepatitis)', sub: ['Positive HBsAg'] },
          { t: '**HFTU**', sub: ['Suspicious densities on chest X-ray'] },
          { t: '**Dental Unit**', sub: ['Dental concerns'] },
          { t: '**IPCC**', sub: ['Ward placement for an infectious diagnosis, such as lice, PTB, cough, colds, pneumonia, conjunctivitis or hepatitis'] }
        ] },
        { refer: { title: 'Write the referral', to: [['gms', 'GMS (IM/FM)'], ['msw', 'MSW'], ['hact', 'HACT'], ['vhc', 'VHC'], ['hftu', 'HFTU'], ['dental', 'Dental'], ['ipcc', 'IPCC']] } },
        { check: 'The guide writes both HFTU and HFTB for the chest X-ray referral. Confirm the right name.' },
        { extra: { title: 'What to put in a referral', blocks: [
          { ul: ['Who and where: ward, age, sex and working diagnosis', 'The one question you want answered', 'The abnormal finding, with its value and date', 'Vital signs, current medicines and allergies', 'How urgent it is, and how to reach you'] }
        ], src: [] } }
      ] },
    { id: 'words', group: 'daily', extra: true, icon: 'book', title: 'Abbreviations', sum: 'Short forms used in the guide and on orders', src: [],
      blocks: [
        { table: { head: ['Short', 'Meaning'], rows: [
          ['ACIU', 'Acute Crisis Intervention Unit'], ['CIWA-Ar', 'Alcohol withdrawal scale'], ['DAT', 'Diet as tolerated'], ['EPS', 'Extrapyramidal symptoms'], ['HAMA', 'Home against medical advice'], ['HS', 'At bedtime'], ['IDD', 'Intellectual developmental disorder'], ['IM', 'Into the muscle'], ['I/O', 'Intake and output'], ['LAI', 'Long-acting injection'], ['MSE', 'Mental status examination'], ['MSW', 'Medical Social Work'], ['ODT', 'Orally disintegrating tablet'], ['OPU', 'Outpatient unit'], ['PBS', 'Peripheral blood smear'], ['PFS', 'Prefilled syringe'], ['PRN', 'As needed'], ['PTB', 'Pulmonary tuberculosis'], ['ROD', 'Resident on duty'], ['SJS', 'Stevens-Johnson syndrome'], ['UDCA', 'Ursodeoxycholic acid'], ['WOF', 'Watch out for']
        ] } },
        { check: 'GMS, HFTU and IPCC are left out because the guide does not spell them out. Tell Dr. Navarro the full names.' }
      ] }
  ],
  meds: {
    classes: [['ap', 'Antipsychotics'], ['ms', 'Mood stabilizers'], ['ad', 'Antidepressants'], ['lai', 'Long-acting injections'], ['bz', 'Benzodiazepines'], ['misc', 'Others']],
    /* problem, what the guide says, medicine id */
    avoid: [['Liver problem', 'refrain from giving valproic acid', 'valproate'], ['Kidney or thyroid problem', 'refrain from giving lithium', 'lithium']],
    adjust: ['For new admissions, dose changes usually start on the **3rd day**, then every other day if warranted. Antidepressants are the exception, because they take longer to work.', 'In adolescents and the elderly, start low and go slow.'],
    /* id, cls, name, dose[], forms[], notes[], ae[], check[], blocks[] : empty lists mean the guide left it blank; blocks (such as orders) show under the entry */
    list: [
      { id: 'aripiprazole', cls: 'ap', name: 'Aripiprazole', dose: ['10 to 30 mg/day'], forms: ['10 mg tab', '10 mg ODT'], notes: ['Partial D2 agonist', 'Off-label for ADHD'], ae: ['Akathisia'] },
      { id: 'amisulpride', cls: 'ap', name: 'Amisulpride', dose: ['Adjunct for negative symptoms: try ¼'], forms: ['200 mg tab', '400 mg tab'], notes: ['D2, serotonin'], ae: ['Hyperprolactinemia', 'Galactorrhea'], check: ['“¼” does not say of which tablet, and there is no main dose range.'] },
      { id: 'chlorpromazine', cls: 'ap', name: 'Chlorpromazine', dose: ['Max 800 mg/day'], forms: ['100 mg tab', '200 mg tab'], notes: [], ae: ['Sedation', 'EPS'] },
      { id: 'clozapine', cls: 'ap', name: 'Clozapine', dose: ['Max 400 mg/day', '450 mg “if you’re pushing it”'], forms: ['25 mg tab', '100 mg tab'], notes: ['Treatment-resistant schizophrenia', 'Repeat CBC one week after every dose adjustment, to monitor for agranulocytosis'], ae: ['Agranulocytosis', 'Metabolic effects', 'Sedation', 'Lowers seizure threshold'], check: ['The maximum here is a local ceiling; the US label allows up to 900 mg/day. The label also asks for blood counts every week for the first 6 months, every 2 weeks to 12 months, then every 4 weeks, not only after a dose change. Confirm what MMWGH follows.'] },
      { id: 'haloperidol', cls: 'ap', name: 'Haloperidol', dose: [], forms: ['5 mg tab', '5 mg/mL injection'], notes: ['First generation, D2'], ae: ['EPS'], check: ['No regular dose range is written in the guide.'] },
      { id: 'olanzapine', cls: 'ap', name: 'Olanzapine', dose: ['10 to 20 mg/day'], forms: ['10 mg tab', '10 mg ODT'], notes: [], ae: ['Metabolic side effects', 'Hepatotoxic'] },
      { id: 'quetiapine', cls: 'ap', name: 'Quetiapine', dose: ['Sleep: 25 mg tab, ½ to 1 tab HS PRN', 'Bipolar depression: 300 mg', 'Bipolar mania: 400 mg/day', 'Florid psychosis: 600 to 800 mg'], forms: ['25 mg tab', '100 mg tab', '200 mg tab', '300 mg tab'], notes: ['Preferred for pregnant patients with bipolar disorder'], ae: ['Sedation (initially)', 'Metabolic side effects', 'QT prolongation'], check: ['The guide writes “300 mg/tab” and “600-800 mg/tab” as doses. The largest tablet listed is 300 mg, so these look like daily doses. Confirm.'] },
      { id: 'risperidone', cls: 'ap', name: 'Risperidone', dose: ['2 to 6 mg/day'], forms: ['2 mg tab', '4 mg tab'], notes: ['Approved for behavioral symptoms in IDD'], ae: ['EPS', 'Nephrotoxic (as written in the guide)'], check: ['“Nephrotoxic” is unusual for risperidone. The usual caution is a lower dose in kidney impairment. Confirm what was meant.', 'The 2 mg ODT used for agitation is not in this list of formats.'] },
      { id: 'carbamazepine', cls: 'ms', name: 'Carbamazepine', dose: [], forms: [], notes: [], ae: [], check: ['Listed in the guide with no details.'] },
      { id: 'lamotrigine', cls: 'ms', name: 'Lamotrigine', dose: [], forms: ['50 mg tab', '100 mg tab'], notes: ['For bipolar depression only'], ae: ['Rashes', 'SJS'], check: ['No dose or titration is written in the guide.'] },
      { id: 'lithium', cls: 'ms', name: 'Lithium carbonate', dose: ['Adjust to serum level (guide: 0.5 to 1.5)'], forms: ['300 mg tab', '450 mg tab'], notes: ['Avoid in kidney or thyroid impairment'], ae: ['Toxicity: tremors, polydipsia, polyuria, diarrhea, decreased sensorium, muscle weakness', 'Hypothyroidism', 'Nephrotoxicity: interstitial nephritis', 'Teratogenic: Ebstein anomaly'], check: ['Do not aim for 1.5. The US label treats 1.5 mEq/L and above as toxic, with targets of 0.8 to 1.2 in acute mania and 0.8 to 1.0 in maintenance.'],
        blocks: [{ order: { id: 'lithium', title: 'Orders when starting lithium', lines: ['Ensure adequate hydration', 'WOF signs and symptoms of lithium toxicity', 'For lithium assay on Day 5'] } }, { extra: { title: 'Timing the lithium level', blocks: [{ p: 'For routine levels, draw the blood about **12 hours after the last dose**.' }], src: [['https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d20ed2aa-aa56-4709-9e7a-9243c71465c9', 'US lithium carbonate label']] } }, { links: [['#/protocols/lithiumtox', 'Lithium toxicity']] }] },
      { id: 'valproate', cls: 'ms', name: 'Valproic acid', dose: ['20 to 30 mg/kg/day'], forms: ['250 mg tab', '500 mg tab', '250 mg/5 mL syrup'], notes: ['Only second-line for bipolar depression', 'Avoid in liver problems'], ae: ['Hair loss', 'Tremors', 'SJS', 'Hyponatremia', 'Hepatotoxicity', 'Teratogenic: neural tube defects'] },
      { id: 'escitalopram', cls: 'ad', name: 'Escitalopram', dose: ['10 to 20 mg/day'], forms: ['10 mg tab'], notes: ['Lower risk of drug-drug interaction'], ae: ['QT prolongation', 'Sexual side effects'] },
      { id: 'fluoxetine', cls: 'ad', name: 'Fluoxetine', dose: ['20 to 80 mg/day'], forms: ['20 mg capsule'], notes: ['Activating', 'Write CAPSULE, not tablet'], ae: ['Long half-life, propensity for toxicity with overdose', 'Sexual side effects'] },
      { id: 'sertraline', cls: 'ad', name: 'Sertraline', dose: ['50 to 150 mg/day'], forms: ['50 mg tab'], notes: ['Anxiety, trauma', 'Safer for cardiac and elderly patients'], ae: ['Sexual side effects'] },
      { id: 'lai-aripiprazole', cls: 'lai', name: 'Aripiprazole LAI', dose: ['300 mg PFS, 1 PFS IM monthly', '400 mg PFS, 1 PFS IM monthly'], forms: ['300 mg PFS', '400 mg PFS'], notes: ['When starting, or if more than 5 weeks since the last injection: continue oral aripiprazole for 14 days, then stop', '2-injection start: 2 PFS, one in each deltoid'], ae: ['Akathisia'], check: ['For the 2-injection start, the US label also gives one 20 mg oral dose on day 1. The guide does not mention it.', 'On the label, the restart limit is 5 weeks if the 2nd or 3rd dose was missed, but 6 weeks from the 4th dose on.'] },
      { id: 'lai-fluphenazine', cls: 'lai', name: 'Fluphenazine decanoate', dose: ['0.5 to 1 mL IM, monthly up to every 2 weeks'], forms: ['25 mg/mL'], notes: [], ae: ['Hepatotoxic'] },
      { id: 'lai-flupentixol', cls: 'lai', name: 'Flupentixol decanoate', dose: ['0.5 to 1 mL IM, monthly up to every 2 weeks'], forms: ['20 mg/mL'], notes: ['Less EPS'], ae: ['Less hepatotoxic'] },
      { id: 'lai-paliperidone', cls: 'lai', name: 'Paliperidone LAI', dose: ['100 mg PFS, 1 PFS IM monthly'], forms: ['100 mg PFS'], notes: ['Only FDA-approved medicine for schizoaffective disorder', 'Metabolite of risperidone (9-hydroxyrisperidone)'], ae: [], check: ['No starting (loading) doses are written in the guide.'] },
      { id: 'alprazolam', cls: 'bz', name: 'Alprazolam', dose: [], forms: ['250 mcg tab', '500 mcg tab'], notes: ['Anxiety, sleep, agitation'], ae: ['Respiratory depression', 'Dependence'] },
      { id: 'clonazepam', cls: 'bz', name: 'Clonazepam', dose: ['2 mg max'], forms: ['2 mg tab'], notes: ['Sleep, agitation, alcohol withdrawal'], ae: ['Respiratory depression', 'Dependence'], check: ['The agitation table allows up to three 2 mg doses with haloperidol, which is above this maximum. Confirm.'] },
      { id: 'diazepam', cls: 'bz', name: 'Diazepam', dose: ['5 to 10 mg'], forms: ['5 mg/mL, 2 mL ampoule'], notes: ['Usually IV'], ae: ['Respiratory depression', 'Dependence'] },
      { id: 'midazolam', cls: 'bz', name: 'Midazolam', dose: ['5 mg'], forms: ['5 mg ampoule'], notes: ['Better absorption IM', 'Given for seizure attacks'], ae: ['Respiratory depression', 'Dependence'], check: ['Written as 5 mg/ampoule here and 5 mg/mL in the agitation list. Read the ampoule before drawing up.'] },
      { id: 'ascorbic', cls: 'misc', name: 'Ascorbic acid', dose: ['1 tab BID for 7 days'], forms: ['500 mg tab'], notes: ['To increase clearance of methamphetamine (acidification)'], ae: [] },
      { id: 'vitb', cls: 'misc', name: 'Vitamin B complex (B1+B6+B12)', dose: ['1 tab BID'], forms: ['100 mg/100 mg/1 mg tab'], notes: ['Alcohol use disorder'], ae: [] },
      { id: 'biperiden', cls: 'misc', name: 'Biperiden', dose: ['2 mg usual dose'], forms: ['2 mg tab'], notes: ['EPS'], ae: ['Risk of dependence', 'Anticholinergic effects'] },
      { id: 'diphenhydramine', cls: 'misc', name: 'Diphenhydramine', dose: ['50 mg cap'], forms: ['50 mg cap', '50 mg/mL injection'], notes: ['Poor sleep or EPS', 'Avoid in elderly'], ae: ['Anticholinergic effects', 'Sedation', 'Negative effects on cognition with long-term use'] },
      { id: 'propranolol', cls: 'misc', name: 'Propranolol', dose: ['40 mg'], forms: ['10 mg tab'], notes: ['Akathisia'], ae: ['Bradycardia'], check: ['The guide does not say if 40 mg is per dose or per day.'] }
    ],
    equiv: {
      title: 'Chlorpromazine equivalents', base: 'Approximate dose equal to chlorpromazine 100 mg.',
      groups: [
        ['First generation', [['Haloperidol', '1.5 to 2'], ['Fluphenazine', '2'], ['Pimozide', '2'], ['Trifluoperazine', '2 to 5'], ['Thiothixene', '3 to 4'], ['Perphenazine', '6 to 8'], ['Loxapine', '10'], ['Prochlorperazine', '15'], ['Thioridazine', '100']]],
        ['Second generation', [['Risperidone', '1 to 2'], ['Paliperidone', '1.5 to 2'], ['Iloperidone', '3 to 6'], ['Olanzapine', '4 to 5'], ['Asenapine', '4 to 5'], ['Aripiprazole', '6 to 8'], ['Lurasidone', '16 to 20'], ['Clozapine', '50 to 100'], ['Ziprasidone', '40 to 60'], ['Quetiapine', '75 to 150']]]
      ],
      check: 'The guide does not name the article this table was copied from. Equivalents are estimates, not switching doses.'
    }
  }
};
