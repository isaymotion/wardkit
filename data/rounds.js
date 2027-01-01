/* Notes from ACIU rounds (1 January 2027), expanded from Kaplan Study and Stahl Study Companion (v0.11.0).
   Load after guide.js: it adds pages to window.GUIDE. Same rules and blocks as guide.js, plus:
   - `rounds: true` on a page = its main text comes from rounds, and the page says so.
   - {extra:{tag, title, blocks, src}} = something added to the rounds notes. `tag` says where it came from.
   - {check} = the rounds notes disagree with the first-year guide, the books or the drug label. Delete once settled.
   Never add patient details, staff names or hospital links here: this repository is public. */
(function (G) {
  'use strict';
  var K = 'https://isaymotion.github.io/KaplanStudy/#/c/', KN = 'Kaplan Study: ';
  function k(ch, sec, label) { return [K + ch + '/guide/' + sec, KN + label]; }
  function kap(title, blocks, src) { return { extra: { tag: 'Added from Kaplan', title: title, blocks: blocks, src: src } }; }
  function add(title, blocks, src) { return { extra: { tag: 'Suggested addition, not from rounds', title: title, blocks: blocks, src: src || [] } }; }

  G.roundsSource = 'ACIU rounds, 1 January 2027. Boxes marked “Added” are not from rounds.';
  G.groups.splice(2, 0, ['assess', 'Assessing the patient']);

  G.pages.push(
    { id: 'history', group: 'assess', rounds: true, icon: 'book', title: 'History and anamnesis', sum: 'What to ask for the HPI, past history and formulation',
      blocks: [
        { order: { id: 'hpi', title: 'History outline', lines: ['Identifying data: ____', 'Chief complaint (verbatim): ____', 'Onset, including the very first onset of illness: ____', 'Duration and course: ____', 'Triggers, stressors, precipitating factors: ____', 'Relieving factors: ____', 'Baseline personality and functioning: ____', 'Functioning now: ____', 'History of present admission (why now): ____', 'Past psychiatric history, including suicide attempts: ____', 'Old medicines and their effect on the patient: ____', 'Substance use, with last intake: ____', 'Medical history and allergies: ____'] } },
        { h: 'Rule out first' },
        { ul: ['A medical cause', 'A substance', 'Malingering', 'A medical illness on top of a psychiatric one'] },
        kap('Clues while you take the history', [{ ul: [
          '**Sudden onset** may mean a drug-induced disorder.',
          'For each old medicine, ask the dose, how long, the response, side effects and why it stopped. Was it a fair trial?',
          'For past attempts, ask the plan, the intent, how lethal it was and how the patient was found. Ask about cutting or burning separately.',
          '**Smelling odours** that are not there: think of temporal lobe epilepsy before a primary psychosis.',
          'Ask relatives too, and ask them to bring the actual medicines.'] }],
          [k('ch01', 's1-history', 'elements of the history'), k('ch01', 's1-mse-clues', 'clinical hints')]),
        kap('When to suspect malingering', [{ p: 'Look for a clear outside gain, a story that does not match the findings, and poor cooperation. It is a diagnosis to make last, after a full work-up.' }],
          [k('ch20', 's20-mal-dx', 'malingering'), k('ch20', 's20-mal-ddx', 'differential diagnosis')]),
        { h: 'Anamnesis' },
        { p: 'This is for the biopsychosocial formulation and for treatment planning.' },
        { ul: [
          { t: '**Psychological**', sub: ['Triggers', 'Coping mechanisms'] },
          { t: '**Social**', sub: ['Family dynamics', 'Work history', 'How the patient will be helped after discharge'] },
          { t: '**Spiritual**', sub: ['Not only religion: include moral values and belief in a higher being'] },
          { t: '**Relationships**', sub: ['Unstable relationships', 'Non-suicidal self-injury (NSSI), such as cutting'] }
        ] },
        add('The four Ps in one table', [{ table: { head: ['', 'Biological', 'Psychological', 'Social'], rows: [
          ['Predisposing', 'Family history, birth or head injury', 'Early loss or abuse, personality', 'Poverty, unstable home'],
          ['Precipitating', 'Stopped medicines, substance, illness', 'Recent loss or conflict', 'Job loss, separation'],
          ['Perpetuating', 'Ongoing use, side effects', 'Poor insight, poor coping', 'No support, cost of medicines'],
          ['Protective', 'Good past response, good health', 'Insight, skills, faith', 'Supportive family, work']
        ] } }, { p: 'The entries are examples. Replace them with your patient’s own facts.' }]),
        { order: { id: 'fourp', title: 'Formulation outline', lines: ['Predisposing: ____', 'Precipitating: ____', 'Perpetuating: ____', 'Protective: ____', 'Plan that follows from these: ____'] } },
        { links: [['#/protocols/mse', 'Mental status examination'], ['#/protocols/ego', 'Ego functions'], ['#/protocols/substance', 'Substance use'], ['#/refer/endorse', 'Write the endorsement']] }
      ] },

    { id: 'mse', group: 'assess', rounds: true, icon: 'list', title: 'Mental status examination', sum: 'Each part, what to look for, and a copyable outline',
      blocks: [
        { ul: [
          { t: '**Appearance**', sub: ['Grooming and clothing, including many layers worn at once', 'Smell: malodorous, or reeking of alcohol'] },
          { t: '**Behavior**', sub: ['Calm, cooperative, dismissive or argumentative?', 'Eye contact, and engagement with you'] },
          { t: '**Speech**', sub: ['Pressured?', 'Hyperproductive or hypoproductive?', 'Volume'] },
          { t: '**Mood**', sub: ['What the patient feels inside. Quote their words.'] },
          { t: '**Affect**', sub: ['What you see from outside: for example, restricted', 'Congruent or incongruent with the mood?'] },
          { t: '**Thought content**', sub: ['Delusions: fixed false beliefs', 'Thought broadcasting, insertion and withdrawal', 'Suicidal and homicidal ideas'] },
          { t: '**Perception**', sub: ['Auditory, visual, tactile or olfactory hallucinations', 'If not auditory, rule out a substance or neurologic cause'] }
        ] },
        { note: 'You must ask about delusions directly. Write “no delusions elicited” only after you have probed for them.' },
        { p: 'In bipolar mania, expect hyperproductive, pressured speech with racing thoughts.' },
        { links: [['#/protocols/delusions', 'Questions to probe delusions'], ['#/protocols/suicide', 'Suicide risk']] },
        { h: 'Cognition' },
        { table: { head: ['Test', 'How'], rows: [
          ['Concentration', 'Serial 7s, or spell MUNDO backward (ODNUM)'],
          ['Immediate memory', 'Repeat 3 objects'],
          ['Recent memory', 'Recall the 3 objects later; food eaten today'],
          ['Remote memory', 'Favorite teacher in elementary school'],
          ['Fund of knowledge', 'Past presidents'],
          ['Calculation', 'Simple addition, or “magkano ang sukli?”'],
          ['Abstract thinking', 'Meaning of a saying: abstract or concrete?']
        ] } },
        { h: 'Impulse control, judgment and insight' },
        { ul: ['**Impulse control:** past poor control, and whether the patient can sit still now.', '**Judgment:** a hypothetical situation related to the admission.', '**Insight:** awareness of the illness and of the need for medicines.'] },
        kap('Details that make the MSE stronger', [{ ul: [
          'Describe affect by quality, intensity, range, appropriateness and congruence with mood.',
          'Add **thought process**: linear, circumstantial (gets there in the end), tangential (never answers), flight of ideas (links you can follow), loose associations (links you cannot follow), or blocking.',
          'For voices, ask if they give **commands**, if they talk to each other, and if the patient acts on them.',
          '**Flat affect** has three common causes: the illness, parkinsonism from an antipsychotic, or depression.',
          'Disorientation is unusual in schizophrenia. Look for delirium or another medical cause.',
          'Judge cognition against schooling and culture. For judgment, real events in the patient’s life tell you more than made-up ones.',
          'Insight is none, partial or full. It does not show how severe the illness is.'] }],
          [k('ch01', 's1-mse', 'the mental status examination'), k('ch05', 's-mse', 'mood, thought and perception')]),
        { order: { id: 'mseout', title: 'MSE outline', lines: ['Appearance: ____', 'Behavior and eye contact: ____', 'Speech: ____', 'Mood (verbatim): ____', 'Affect: ____, (congruent / incongruent)', 'Thought process: ____', 'Thought content: delusions ____; suicidal ideas ____; homicidal ideas ____', 'Perception: ____', 'Orientation: ____', 'Concentration: ____', 'Memory (immediate / recent / remote): ____', 'Fund of knowledge and calculation: ____', 'Abstract thinking: ____', 'Impulse control: ____', 'Judgment: ____', 'Insight: ____'] } }
      ] },

    { id: 'delusions', group: 'assess', rounds: true, icon: 'help', title: 'Delusions and how to ask', sum: 'Each type, with a question in English and Tagalog',
      blocks: [
        { p: 'A delusion is a fixed false belief that the patient’s culture does not share. Rounds named the persecutory, grandiose, erotomanic, Capgras and Cotard types, and the three thought symptoms. The rest of the table was added.' },
        { table: { head: ['Type', 'Belief', 'You can ask'], rows: [
          ['Persecutory', 'Others want to harm them', 'Is anyone out to get you? “May gusto bang manakit sa iyo?”'],
          ['Grandiose', 'Special power, wealth or mission', 'Do you have special abilities? “May espesyal ka bang kakayahan o misyon?”'],
          ['Erotomanic', 'Someone, often of higher status, loves them', 'Is someone in love with you from afar? “May tao bang lihim na umiibig sa iyo?”'],
          ['Jealous', 'The partner is unfaithful', 'How do you know? “Paano mo nalaman na niloloko ka?”'],
          ['Somatic', 'Something is wrong in the body', 'Is anything strange happening in your body? “May kakaiba bang nangyayari sa katawan mo?”'],
          ['Reference', 'Messages are meant for them', 'Do the TV or posts talk about you? “May mensahe ba sa TV o Facebook na para lang sa iyo?”'],
          ['Control', 'An outside force moves them', 'Does anything control you? “May kumokontrol ba sa kilos o isip mo?”'],
          ['Capgras', 'A relative was replaced by an impostor', 'Is your family really your family? “May kapamilya ka bang pinalitan ng kamukha lang niya?”'],
          ['Cotard', 'They are dead, or their organs are gone', 'Do you feel you have died? “Pakiramdam mo ba ay patay ka na?”'],
          ['Thought broadcasting', 'Others can hear their thoughts', '“Naririnig ba ng iba ang iniisip mo?”'],
          ['Thought insertion', 'Thoughts are put in their mind', '“May naglalagay ba ng mga ideya sa isip mo na hindi sa iyo?”'],
          ['Thought withdrawal', 'Thoughts are taken away', '“May kumukuha ba ng mga iniisip mo?”']
        ] } },
        { check: 'The Tagalog questions are drafts. Change them to how you would really say them.' },
        kap('How to respond', [{ ul: [
          'Do not argue about the belief, and do not pretend to share it. Ask about the fear, poor sleep or low mood it causes.',
          'Note if it is **bizarre** (impossible) or **nonbizarre** (possible but untrue), and if it fits the mood.',
          'Ask what the patient plans to do about it. This is part of the risk assessment.',
          'Delusions also occur in mania: about 75% of manic patients have them.'] }],
          [k('ch05', 's-delusional', 'delusional disorder'), k('ch05', 's-mse', 'content of thought'), k('ch06', 's6-mania', 'the manic episode')]),
        add('Capgras and Cotard', [{ p: 'Look for a neurologic cause, such as dementia, head injury or epilepsy. In Capgras, ask about anger toward the “impostor”, because that relative may be at risk. Cotard often comes with severe depression, so check food, fluids and suicide risk.' }]),
        { links: [['#/protocols/mse', 'Mental status examination'], ['#/protocols/mooddx', 'Bipolar or schizoaffective']] }
      ] },

    { id: 'suicide', group: 'assess', rounds: true, icon: 'alert', title: 'Suicide risk', sum: 'Passive or active, the C-SSRS, and when to admit',
      blocks: [
        { ul: ['**Passive:** the patient wishes to be dead but has no active plan.', '**Scale to use:** the Columbia-Suicide Severity Rating Scale (C-SSRS).', 'Ask about harm to others in the same interview.'] },
        add('How the C-SSRS screener moves', [
          { table: { head: ['Ask about', 'Meaning'], rows: [
            ['1. Wish to be dead', 'Passive ideas'],
            ['2. Thoughts of killing oneself', 'Active ideas. If no, go straight to 6.'],
            ['3. Thinking about how', 'Active, with a method'],
            ['4. Some intention to act', 'Active, with intent'],
            ['5. Details worked out, and intent to carry them out', 'Active, with plan and intent'],
            ['6. Any past attempt or preparation', 'Ask if it was in the past 3 months']
          ] } },
          { p: 'This is only a summary. Use the official form and its exact questions when you score.' }
        ], [['https://cssrs.columbia.edu/wp-content/uploads/C-SSRS-Screener-with-triage-points-2026.pdf', 'C-SSRS screener with triage points (Columbia)']]),
        kap('Warning signs', [{ ul: [
          'A specific plan, and the means to do it',
          'A past attempt, or suicide in the family',
          'Hopelessness, impulsivity, a recent loss',
          '**Sudden calm** in a patient who was suicidal: they may have decided',
          'In bipolar disorder, risk is highest in the **depressed** phase',
          'Coming down from **MAP** can bring severe low mood and suicidal ideas'] },
          { p: 'A promise not to do it does not protect the patient. Make a safety plan: warning signs, ways to cope, people to call, and no access to means.' }],
          [k('ch25-3', 's253-suicide', 'potentially suicidal patients')]),
        { h: 'Admit or send home?' },
        { p: 'From rounds, for bipolar I: admit if there is risk of harm to self or others, or if the patient agrees to voluntary admission. Always decide with your senior or consultant.' },
        { links: [['#/legal/suicide', 'Suicide risk: legal duties'], ['#/legal/refuse', 'Patient refuses admission'], ['#/protocols/urgent', 'After a suicide attempt'], ['#/refer/senior', 'Refer to the senior']] }
      ] },

    { id: 'mooddx', group: 'assess', rounds: true, icon: 'gauge', title: 'Bipolar or schizoaffective', sum: 'The timeline question that separates them',
      blocks: [
        { note: 'Psychotic disorders and mood disorders are the two areas you are expected to master.' },
        { p: 'Ask which one is there most of the time: the mood symptoms or the psychosis?' },
        kap('Draw the timeline', [
          { table: { head: ['', 'Bipolar with psychosis', 'Schizoaffective', 'Schizophrenia'], rows: [
            ['Psychosis without a mood episode', 'No. Only during mania or depression', 'Yes, for at least 2 weeks', 'Yes, most of the time'],
            ['Mood episodes', 'Define the illness', 'Present for most of the illness', 'Absent, or brief compared with the psychosis'],
            ['Course', 'Often well between episodes', 'In between the other two', 'Usually worse']
          ] } },
          { ul: ['The key question: “When your mood was normal, did the voices or beliefs stay?”', 'Ask the family for dates. You need to know when the mood episode ended.', 'Elation that others catch, fast speech and high energy together favor **mania**.', 'Rule out substances, steroids, antidepressants, thyroid disease and delirium first.', 'In acute excitement, mania can look exactly like schizophrenia. Review the diagnosis later.'] }
        ], [k('ch05', 's-schizoaffective', 'schizoaffective disorder'), k('ch06', 's6-ddx', 'differential diagnosis of bipolar disorder')]),
        { h: 'Medicines named on rounds for bipolar I' },
        { ul: ['Risperidone', 'Olanzapine', 'Valproic acid: watch liver enzymes, and avoid in pregnancy', 'Lithium: watch kidney, thyroid, hydration and toxicity'] },
        kap('Choosing for acute mania', [{ ul: [
          'First line alone: lithium, divalproex (valproate), olanzapine, risperidone, quetiapine, aripiprazole or paliperidone ER, among others.',
          'First line together: lithium or divalproex **plus** risperidone, quetiapine, olanzapine, aripiprazole or asenapine.',
          'Lithium starts slowly, so an antipsychotic or benzodiazepine often covers the first days.',
          'Most patients respond within 2 weeks. If not, try another first-line choice.',
          'Lamotrigine is **not** for acute mania. An antidepressant can trigger mania.'] }],
          [k('ch06', 's6-mania-tx', 'treating acute mania')]),
        { links: [['#/meds/lithium', 'Lithium'], ['#/meds/valproate', 'Valproic acid'], ['#/meds/olanzapine', 'Olanzapine'], ['#/meds/risperidone', 'Risperidone'], ['#/protocols/suicide', 'Admit or send home']] }
      ] },

    { id: 'ego', group: 'assess', rounds: true, icon: 'users', title: 'Ego functions and supportive therapy', sum: 'For psychotic patients: what to support, and how',
      blocks: [
        { p: 'For psychotic patients, know **supportive psychotherapy**. Its aim is to strengthen ego functions.' },
        kap('The ego functions', [{ table: { head: ['Function', 'What it means'], rows: [
          ['Control of drives', 'Can delay an impulse'],
          ['Judgment', 'Can foresee the results of an action'],
          ['Reality testing', 'Can tell inner fantasy from the outside world. Its loss marks psychosis.'],
          ['Sense of reality', 'Knows where the self ends. Depersonalization is a problem here.'],
          ['Adaptation to reality', 'Uses past experience to handle change'],
          ['Object relationships', 'Can keep satisfying relationships'],
          ['Synthetic function', 'Pulls different parts of experience into one whole'],
          ['Autonomous functions', 'Perception, thinking, language, learning, movement'],
          ['Defenses', 'Protect against anxiety, mostly outside awareness']
        ] } }], [k('ch34-7', 's347-ego', 'functions of the ego'), k('ch34-7', 's347-egofx', 'synthetic and autonomous functions')]),
        kap('What supportive therapy does', [{ ul: [
          'It lowers anxiety and strengthens the defenses already there. It does not dig for insight.',
          'It suits acute crisis, fragile or poor ego functioning, and patients who cannot use deeper work.',
          'Tools: a warm and steady approach, advice on present problems, rest, enjoyable activities, less strain, medicine, and admission when needed.',
          'Meet some dependency needs, while moving toward independence.'] }],
          [k('ch23-1', 's231-supp', 'supportive psychotherapy'), k('ch23-1', 's231-supptech', 'techniques')]),
        add('What you can do at the bedside', [{ table: { head: ['Weak function', 'Support it by'], rows: [
          ['Reality testing', 'Saying calmly what you see, without arguing. Keeping the date, place and plan clear.'],
          ['Control of drives', 'Setting simple limits, a quiet space, early PRN review'],
          ['Judgment', 'Talking through the next step before the patient acts'],
          ['Relationships', 'The same staff, short visits, keeping promises'],
          ['Adaptation', 'A daily routine, and praise for small gains']
        ] } }]),
        { links: [['#/protocols/history', 'History and anamnesis'], ['#/protocols/delusions', 'Delusions and how to ask']] }
      ] },

    { id: 'substance', group: 'assess', rounds: true, icon: 'clock', title: 'Substance use', sum: 'Alcohol, MAP and cannabis: last intake, and what comes next',
      blocks: [
        { note: 'Always ask for the **last intake**, and about binges. The time since the last intake tells you what to expect.' },
        { h: 'Alcohol' },
        { ul: ['Use **CIWA-Ar**, and know when to use it.', 'First comes tremor, then sweating, then tactile hallucinations such as insects on the skin (formication).', '**Delirium tremens can kill.**', 'Monitor for 1 to 2 weeks.'] },
        kap('Alcohol: what not to miss', [{ ul: [
          'Tremor at 6 to 8 hours, false perceptions at 8 to 12 hours, seizures at 12 to 24 hours, and delirium tremens within 72 hours. Patients can skip stages.',
          'Delirium on about the **third hospital day** may be the first sign of hidden heavy drinking.',
          'Untreated delirium tremens has a mortality of about 20%.',
          'Benzodiazepines are the treatment of choice, with **thiamine**. Haloperidol may lower the seizure threshold.'] }],
          [k('ch04', 's4-alc-withdrawal', 'alcohol withdrawal'), k('ch04', 's4-alc-detox', 'detoxification')]),
        add('When to use CIWA-Ar', [{ p: 'Use it after recent heavy drinking, when the patient can answer questions. It cannot diagnose withdrawal by itself. A confused or feverish patient needs a medical assessment, not only a score.' }]),
        { h: 'MAP (methamphetamine) and THC (cannabis)' },
        { p: 'From rounds: the patient may be calm at first, then agitated during withdrawal, especially with cannabis.' },
        { check: 'Kaplan and the MSD Manual describe MAP withdrawal mostly as fatigue, low mood and long sleep, with some irritability. Strong agitation fits **intoxication** more. If a patient becomes agitated days later, look again for psychosis, another substance, akathisia or a medical cause.' },
        add('MAP and cannabis compared', [{ table: { head: ['', 'MAP', 'Cannabis'], rows: [
          ['Intoxication', 'Agitation, paranoia, fast pulse, high blood pressure, wide pupils', 'Red eyes, dry mouth, hunger, fast pulse, slow time, anxiety or panic'],
          ['Withdrawal starts', 'Within 24 hours', 'Within 1 to 2 weeks of stopping daily use'],
          ['Withdrawal', 'Exhaustion, long sleep, hunger, bad dreams, low mood', 'Irritability, poor sleep, vivid dreams, poor appetite, restlessness'],
          ['Watch for', '**Suicidal ideas** in the crash; fever and chest pain when intoxicated', 'Psychosis that continues after the substance clears']
        ] } }], [k('ch04', 's4-stim-dx', 'stimulant intoxication and withdrawal'), k('ch04', 's4-can-clinical', 'cannabis'), ['https://www.msdmanuals.com/professional/special-subjects/recreational-drugs-and-intoxicants/amphetamines', 'MSD Manual, amphetamines']]),
        kap('Reading a urine drug test (UDT)', [{ ul: ['It is a screening test. False positives happen, often from prescribed medicines.', 'It shows if a drug is present, not how much or how the patient should behave.', 'Amphetamine shows for about 2 to 3 days, and cannabis for about 2 to 7 days (longer in heavy users). A negative test does not rule out use.', 'Diphenhydramine can give a false positive for PCP, and sertraline for benzodiazepines.'] }], [k('ch01', 's1-tox', 'toxicology')]),
        { links: [['#/scales/ciwa', 'Open CIWA-Ar'], ['#/protocols/withdrawal', 'Alcohol withdrawal: first steps'], ['#/meds/ascorbic', 'Ascorbic acid'], ['#/meds/vitb', 'Vitamin B complex']] }
      ] },

    { id: 'restraints', group: 'now', rounds: true, icon: 'list', title: 'Restraints: note and orders', sum: 'Progress note and doctor’s orders (DOS) to copy',
      blocks: [
        { note: 'Fill in every blank from what you see. Delete what does not apply, and discuss the case with your senior or consultant.' },
        { order: { id: 'restraintnote', title: 'Progress note', lines: [
          'S: Referred due to aggressive behavior towards ____',
          'O: Seen adult ____ (female / male), ____ (agitated), ____ (cooperative / uncooperative), with ____ (good / poor) eye contact',
          'Affect: ____ (irritable)',
          'Shouting bouts: ____ (+ / -)',
          'Repeats words from staff: ____ (+ / -)',
          'Rest of MSE: ____ (findings, or unable to assess because ____)',
          'A: ____ (needs improvement)',
          'P: Please see DOS'] } },
        { order: { id: 'restraintdos', title: 'Doctor’s orders (DOS)', lines: [
          'Please place patient on 4-point restraints for up to 4 hours',
          'Monitor every 30 minutes for the first hour, then every hour',
          'Assist with eating, drinking and elimination',
          'Strict aspiration precautions',
          'Case discussed with Dr. ____'] } },
        { p: 'The first-year guide’s version also orders vital signs at each check, and strict suicide, homicide, escape and assault precautions. It is in Acutely agitated patient.' },
        add('Make the note complete', [
          { ul: ['The **indication**: what the patient did, and who was at risk', 'What was tried first, such as talking, a quiet room or oral medicine', 'Time the restraints started, and who was told', 'Medicine given, with dose, route and time', 'At each check: vital signs, breathing, level of consciousness, and the color and warmth of hands and feet', 'What the patient must be able to do before release'] },
          { p: '**Repeating words from staff** may be echolalia. With other signs, think of **catatonia** before giving more antipsychotic.' }]),
        kap('Safety during restraint', [{ ul: ['Use it only when the danger cannot be controlled another way.', 'Have a trained team, and tell the patient what is happening and why.', 'Avoid face-down positions, and pressure on the chest or neck.', 'US hospital rules limit one order to 4 hours for adults, 2 hours for ages 9 to 17, and 1 hour below 9. They do not allow PRN restraint orders. MMWGH rules may differ.'] }],
          [k('ch25-3', 's253-restraint', 'restraint')]),
        { order: { id: 'restraintrelease', title: 'Release note (suggested, not from rounds)', lines: ['S: ____', 'O: Seen ____ (calm), ____ (follows instructions). VS: ____. Hands and feet: ____ (color, warmth, skin)', 'A: ____ (no longer a risk to self or others because ____)', 'P: Release from restraints at ____ (time). Continue to monitor every ____', 'Case discussed with Dr. ____'] } },
        { links: [['#/protocols/agitated', 'Acutely agitated patient'], ['#/protocols/catatonia', 'Catatonia'], ['#/legal/restraint', 'Legal steps for restraint'], ['#/refer/senior', 'Refer to the senior']] }
      ] },

    { id: 'wardrules', group: 'daily', rounds: true, icon: 'home', title: 'ACIU 2 rounds reminders', sum: 'Limits, paperwork and who to ask',
      blocks: [
        { note: 'You are never alone in managing patients. Refer to your immediate senior or the consultant. It is better to ask.' },
        { h: 'Time limits' },
        { ul: ['Adjust medicines every **3 days**.', 'The maximum stay in ACIU 2 is **14 days**. The first-year guide suggests considering ward transfer from Day 9.'] },
        { check: 'The first-year guide says to adjust from the 3rd day, then every **other** day. Rounds said every 3 days. Ask which one the ACIU follows.' },
        { h: 'Charting' },
        { ul: ['Always write the **admission diagnosis**. If it is missing, the records section will return the chart to you as a deficiency.', 'On reassessment, check the **front sheet** for the number of admissions.', 'If the diagnosis changes later, update it in the **progress notes**, and say why.', 'The physical examination and substance history are very important. Do not skip them.'] },
        { links: [['#/protocols/timeline', 'Admission day by day'], ['#/protocols/admission', 'Admission'], ['#/protocols/transfer', 'Transfer to the ward'], ['#/refer/update', 'Update a senior or consultant']] }
      ] }
  );

  /* ---------- Additions to first-year guide pages ---------- */
  function page(id) { return G.pages.filter(function (p) { return p.id === id; })[0]; }
  function before(id, test, blocks) { var b = page(id).blocks, i = b.findIndex(test); b.splice.apply(b, [i < 0 ? b.length : i, 0].concat(blocks)); }
  var links = function (b) { return !!b.links; };
  before('labs', links, [
    { h: 'Why each test is sent' },
    { table: { head: ['Test', 'Looking for'], rows: [
      ['CBC', 'Infection, and anemia that can look like depression'],
      ['Thyroid tests', 'Thyroid disease showing up as a mood problem; baseline for lithium'],
      ['BUN, creatinine', 'Kidney clearance before medicines, especially lithium'],
      ['Liver enzymes', 'Baseline for valproic acid and other medicines'],
      ['Urine drug test (UDT)', 'Substance-induced symptoms'],
      ['Pregnancy test', 'Some medicines must be avoided, above all valproic acid']
    ] } },
    { p: 'This table is from ACIU rounds, 1 January 2027. Refer to GMS for medical management.' },
    { p: 'If liver enzymes are high and the patient takes valproic acid, open the valproic acid entry in Meds.' }
  ]);
  page('labs').blocks[page('labs').blocks.length - 1].links.push(['#/meds/valproate', 'Valproic acid'], ['#/protocols/substance', 'Reading a UDT']);
  before('agitated', function (b) { return b.h === 'Combinations and repeat doses'; }, [
    { note: 'From rounds: if olanzapine 10 mg ODT does not work, give a **different** medicine, and count the total for the day. The maximum is 20 mg for olanzapine and 6 mg for risperidone. Haloperidol with diphenhydramine is the usual “cocktail” at PGH.' },
    { extra: { tag: 'Suggested addition, not from rounds', title: 'Before the next dose', blocks: [{ ul: [
      'Do not give **IM olanzapine together with an IM benzodiazepine**. Deaths have been reported.',
      'After haloperidol, watch for **dystonia**, most often in young men.',
      'Restlessness after a dose may be **akathisia**. More antipsychotic makes it worse.'] }],
      src: [['https://isaymotion.github.io/KaplanStudy/#/drugs/lorazepam', KN + 'lorazepam'], k('ch25-3', 's253-pharm', 'emergency pharmacotherapy')] } }
  ]);
  page('agitated').blocks[page('agitated').blocks.length - 1].links.unshift(['#/protocols/restraints', 'Restraints: note and orders']);
  page('agitated').blocks[page('agitated').blocks.length - 1].links.push(['#/meds/limits', 'Maximum doses']);
  var t = page('timeline').blocks[0].table.rows;
  t.splice(t.findIndex(function (r) { return /^Day 5/.test(r[0]); }), 0, ['Every 3 days', 'Adjust medicines (from rounds; the guide says every other day).']);
  t.splice(t.findIndex(function (r) { return /^3 days after/.test(r[0]); }), 0, ['Day 14', 'Maximum stay in ACIU 2 (from rounds).']);
  before('lithiumtox', links, [{ note: 'From rounds: vomiting or loose bowel movement (LBM) on lithium is a warning. **Stop lithium at once and request a lithium assay.** Hydration changes the level.' }]);
  before('nms', function (b) { return b.h === 'First steps'; }, [{ extra: { tag: 'Added from Kaplan and the MSD Manual', title: 'Not the same as malignant hyperthermia', blocks: [{ ul: [
    'Both cause high fever and rigidity.',
    '**NMS** follows an antipsychotic, and builds over 1 to 3 days. Risk is higher after fast or high doses, injections and depots.',
    '**Malignant hyperthermia** follows anesthesia, usually succinylcholine or an inhaled gas, in someone with an inherited risk.'] }],
    src: [k('ch21-1', 's211-nms', 'neuroleptic malignant syndrome'), ['https://www.msdmanuals.com/professional/injuries-poisoning/heat-illness/malignant-hyperthermia', 'MSD Manual, malignant hyperthermia']] } }]);
  before('withdrawal', links, [{ p: 'Rounds advised monitoring for **1 to 2 weeks** after the last drink.' }]);
  page('withdrawal').blocks[page('withdrawal').blocks.length - 1].links.push(['#/protocols/substance', 'Substance use']);
  before('admission', links, [{ note: 'From rounds: always write the **admission diagnosis**. A missing one comes back to you as a deficiency.' }]);
  page('admission').blocks[page('admission').blocks.length - 1].links.push(['#/protocols/history', 'History outline'], ['#/protocols/mse', 'MSE outline']);
  var w = page('words').blocks[0].table.rows;
  w.push(['ANC', 'Absolute neutrophil count'], ['C-SSRS', 'Columbia-Suicide Severity Rating Scale'], ['d/c', 'Discontinue'], ['DOS', 'Doctor’s order sheet'], ['HPI', 'History of present illness'], ['LBM', 'Loose bowel movement'], ['MAP', 'Methamphetamine'], ['NMS', 'Neuroleptic malignant syndrome'], ['NSSI', 'Non-suicidal self-injury'], ['r/o', 'Rule out'], ['t/c', 'To consider'], ['THC', 'Cannabis'], ['UDT', 'Urine drug test'], ['ULN', 'Upper limit of normal'], ['VPA', 'Valproic acid']);
  w.sort(function (a, b) { return a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1; });
})(window.GUIDE);
