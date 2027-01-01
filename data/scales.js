/* Rating scales. Only scales that are free to use. Licensed scales (e.g. MoCA) are linked, never reproduced.
   Each scale: id, name, full, use, items[], bands[], bandsSource, verified (Dr. Navarro's sign-off on items and
   bands; false = show "pending review"), source, licence, flags[].
   Item: { n, title, hint?, opts: [[score, label], ...], total?: false (not counted in the total) }.
   Flags: { item: n, min: score, text } shown when that item scores >= min. Totals and bands describe severity;
   treatment thresholds and reassessment intervals come from MMWGH protocols, not from this file. */
(function () {
  var BPRS_OPTS = [[1, 'Not present'], [2, 'Very mild'], [3, 'Mild'], [4, 'Moderate'], [5, 'Moderately severe'], [6, 'Severe'], [7, 'Extremely severe']];
  var PHQ_OPTS = [[0, 'Not at all'], [1, 'Several days'], [2, 'More than half the days'], [3, 'Nearly every day']];
  var AIMS_OPTS = [[0, 'None'], [1, 'Minimal (may be extreme normal)'], [2, 'Mild'], [3, 'Moderate'], [4, 'Severe']];
  function bp(n, title, hint) { return { n: n, title: title, hint: hint, opts: BPRS_OPTS }; }
  function phq(n, title) { return { n: n, title: title, opts: PHQ_OPTS }; }
  function aims(n, title, hint) { return { n: n, title: title, hint: hint, opts: AIMS_OPTS }; }

  window.SCALES = [
    {
      id: 'bprs', name: 'BPRS', full: 'Brief Psychiatric Rating Scale (18 items)',
      use: 'Overall psychotic and general symptom severity; track over admission.',
      rater: 'Clinician', period: 'Interview plus observation; usually the past 2–3 days.',
      items: [
        bp(1, 'Somatic concern', 'Preoccupation with physical health, fear of physical illness, hypochondriasis.'),
        bp(2, 'Anxiety', 'Worry, fear, over-concern for present or future.'),
        bp(3, 'Emotional withdrawal', 'Lack of spontaneous interaction, isolation, deficient relating to others.'),
        bp(4, 'Conceptual disorganization', 'Thought processes confused, disconnected, disorganized, disrupted.'),
        bp(5, 'Guilt feelings', 'Self-blame, shame, remorse for past behaviour.'),
        bp(6, 'Tension', 'Physical and motor signs of nervousness, over-activation.'),
        bp(7, 'Mannerisms and posturing', 'Peculiar, bizarre, unnatural motor behaviour (not tic).'),
        bp(8, 'Grandiosity', 'Exaggerated self-opinion, arrogance, conviction of unusual power or abilities.'),
        bp(9, 'Depressive mood', 'Sorrow, sadness, despondency, pessimism.'),
        bp(10, 'Hostility', 'Animosity, contempt, belligerence, disdain for others.'),
        bp(11, 'Suspiciousness', 'Mistrust, belief others harbour malicious or discriminatory intent.'),
        bp(12, 'Hallucinatory behaviour', 'Perceptions without normal external stimulus correspondence.'),
        bp(13, 'Motor retardation', 'Slowed, weakened movements or speech, reduced body tone.'),
        bp(14, 'Uncooperativeness', 'Resistance, guardedness, rejection of authority.'),
        bp(15, 'Unusual thought content', 'Unusual, odd, strange, bizarre thought content.'),
        bp(16, 'Blunted affect', 'Reduced emotional tone, reduction in normal intensity of feelings, flatness.'),
        bp(17, 'Excitement', 'Heightened emotional tone, agitation, increased reactivity.'),
        bp(18, 'Disorientation', 'Confusion or lack of proper association for person, place or time.')
      ],
      bands: [
        { min: 18, max: 30, label: 'Below “mildly ill” range' },
        { min: 31, max: 40, label: '≈ Mildly ill (CGI-S 3)' },
        { min: 41, max: 52, label: '≈ Moderately ill (CGI-S 4)' },
        { min: 53, max: 126, label: '≈ Markedly ill or worse (CGI-S ≥ 5)' }
      ],
      bandsSource: 'Approximate CGI-S equivalents: Leucht S, et al. Clinical implications of Brief Psychiatric Rating Scale scores. Br J Psychiatry 2005;187:366-371 (BPRS 31 ≈ mildly, 41 ≈ moderately, 53 ≈ markedly ill). The paper gives these points; the ranges between them are Ward Kit’s interpolation.',
      change: 'Response is often defined as a ≥ 25–50% fall in (total − 18) from baseline; follow MMWGH or your consultant’s definition.',
      source: 'Overall JE, Gorham DR. The Brief Psychiatric Rating Scale. Psychol Rep 1962;10:799-812.',
      licence: 'Original 1962 18-item BPRS, widely reproduced for clinical use (no explicit public-domain statement found). The anchored BPRS-A and expanded 24-item versions are not reproduced here.',
      verified: false, flags: []
    },
    {
      id: 'hamd', name: 'HAM-D', full: 'Hamilton Rating Scale for Depression (17 items)',
      use: 'Clinician-rated depression severity; track response.',
      rater: 'Clinician', period: 'The past week.',
      items: [
        { n: 1, title: 'Depressed mood', hint: 'Sadness, hopeless, helpless, worthless.', opts: [[0, 'Absent'], [1, 'Indicated only on questioning'], [2, 'Spontaneously reported verbally'], [3, 'Communicated non-verbally (facial expression, posture, voice, tendency to weep)'], [4, 'Virtually only these feelings, in spontaneous verbal and non-verbal communication']] },
        { n: 2, title: 'Feelings of guilt', opts: [[0, 'Absent'], [1, 'Self-reproach, feels has let people down'], [2, 'Ideas of guilt or rumination over past errors or sinful deeds'], [3, 'Present illness is a punishment; delusions of guilt'], [4, 'Hears accusatory or denunciatory voices and/or threatening visual hallucinations']] },
        { n: 3, title: 'Suicide', opts: [[0, 'Absent'], [1, 'Feels life is not worth living'], [2, 'Wishes they were dead, or any thoughts of possible death to self'], [3, 'Suicidal ideas or gestures'], [4, 'Attempts at suicide (any serious attempt rates 4)']] },
        { n: 4, title: 'Insomnia: early in the night', opts: [[0, 'No difficulty falling asleep'], [1, 'Occasional difficulty falling asleep (more than ½ hour)'], [2, 'Nightly difficulty falling asleep']] },
        { n: 5, title: 'Insomnia: middle of the night', opts: [[0, 'No difficulty'], [1, 'Restless and disturbed during the night'], [2, 'Waking during the night; any getting out of bed rates 2 (except to void)']] },
        { n: 6, title: 'Insomnia: early hours of the morning', opts: [[0, 'No difficulty'], [1, 'Wakes in early hours but goes back to sleep'], [2, 'Unable to fall asleep again if gets out of bed']] },
        { n: 7, title: 'Work and activities', opts: [[0, 'No difficulty'], [1, 'Thoughts and feelings of incapacity, fatigue or weakness related to activities, work or hobbies'], [2, 'Loss of interest in activities, hobbies or work (directly reported, or listlessness, indecision, vacillation)'], [3, 'Decrease in actual time spent in activities or in productivity (in hospital: rate 3 if fewer than 3 hours a day in activities, excluding ward chores)'], [4, 'Stopped working because of present illness (in hospital: rate 4 if no activities except ward chores, or fails to do ward chores unassisted)']] },
        { n: 8, title: 'Retardation', hint: 'Slowness of thought and speech, impaired concentration, decreased motor activity.', opts: [[0, 'Normal speech and thought'], [1, 'Slight retardation during interview'], [2, 'Obvious retardation during interview'], [3, 'Interview difficult'], [4, 'Complete stupor']] },
        { n: 9, title: 'Agitation', opts: [[0, 'None'], [1, 'Fidgetiness'], [2, 'Playing with hands, hair, etc.'], [3, 'Moving about, cannot sit still'], [4, 'Hand wringing, nail biting, hair pulling, biting of lips']] },
        { n: 10, title: 'Anxiety: psychic', opts: [[0, 'No difficulty'], [1, 'Subjective tension and irritability'], [2, 'Worrying about minor matters'], [3, 'Apprehensive attitude apparent in face or speech'], [4, 'Fears expressed without questioning']] },
        { n: 11, title: 'Anxiety: somatic', hint: 'Physiological concomitants: dry mouth, indigestion, diarrhoea, cramps, belching, palpitations, headaches, hyperventilation, sighing, urinary frequency, sweating.', opts: [[0, 'Absent'], [1, 'Mild'], [2, 'Moderate'], [3, 'Severe'], [4, 'Incapacitating']] },
        { n: 12, title: 'Somatic symptoms: gastrointestinal', opts: [[0, 'None'], [1, 'Loss of appetite but eating without staff encouragement; heavy feelings in abdomen'], [2, 'Difficulty eating without staff urging; requests or needs laxatives or GI medication']] },
        { n: 13, title: 'Somatic symptoms: general', opts: [[0, 'None'], [1, 'Heaviness in limbs, back or head; backaches, headaches, muscle aches; loss of energy, fatigability'], [2, 'Any clear-cut symptom rates 2']] },
        { n: 14, title: 'Genital symptoms', hint: 'Loss of libido, menstrual disturbances.', opts: [[0, 'Absent'], [1, 'Mild'], [2, 'Severe']] },
        { n: 15, title: 'Hypochondriasis', opts: [[0, 'Not present'], [1, 'Self-absorption (bodily)'], [2, 'Preoccupation with health'], [3, 'Frequent complaints, requests for help, etc.'], [4, 'Hypochondriacal delusions']] },
        { n: 16, title: 'Loss of weight', hint: 'Rate by history; if weighed weekly on the ward: less than 1 lb (≈ 0.45 kg) loss in the week = 0, more than 1 lb = 1, more than 2 lb (≈ 0.9 kg) = 2.', opts: [[0, 'No weight loss'], [1, 'Probable weight loss associated with present illness'], [2, 'Definite weight loss (according to patient)']] },
        { n: 17, title: 'Insight', opts: [[0, 'Acknowledges being depressed and ill'], [1, 'Acknowledges illness but attributes cause to bad food, climate, overwork, virus, need for rest, etc.'], [2, 'Denies being ill at all']] }
      ],
      bands: [
        { min: 0, max: 7, label: 'No depression' },
        { min: 8, max: 16, label: 'Mild' },
        { min: 17, max: 23, label: 'Moderate' },
        { min: 24, max: 52, label: 'Severe' }
      ],
      bandsSource: 'Zimmerman M, et al. Severity classification on the HAM-D. J Affect Disord 2013;150:384-388. Remission is commonly ≤ 7.',
      change: 'Response is commonly a ≥ 50% fall from baseline.',
      source: 'Hamilton M. A rating scale for depression. J Neurol Neurosurg Psychiatry 1960;23:56-62.',
      licence: 'Described as public domain in university copies of the form (secondary source).',
      verified: false,
      flags: [{ item: 3, min: 1, text: 'Item 3 (suicide) is above 0: do a full suicide risk assessment now and document it.' }]
    },
    /* YMRS removed in v0.2.1: Br J Psychiatry 1978 article is copyright Royal College of Psychiatrists and no free-use grant was found. Link only (see SCALE_LINKS) unless permission is obtained. */
    {
      id: 'phq9', name: 'PHQ-9', full: 'Patient Health Questionnaire-9',
      use: 'Self-report depression screen and severity; OPU follow-ups.',
      rater: 'Patient (self-report); can be read aloud', period: 'Over the last 2 weeks, how often have you been bothered by any of the following problems?',
      items: [
        phq(1, 'Little interest or pleasure in doing things'),
        phq(2, 'Feeling down, depressed, or hopeless'),
        phq(3, 'Trouble falling or staying asleep, or sleeping too much'),
        phq(4, 'Feeling tired or having little energy'),
        phq(5, 'Poor appetite or overeating'),
        phq(6, 'Feeling bad about yourself — or that you are a failure or have let yourself or your family down'),
        phq(7, 'Trouble concentrating on things, such as reading the newspaper or watching television'),
        phq(8, 'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving around a lot more than usual'),
        phq(9, 'Thoughts that you would be better off dead or of hurting yourself in some way'),
        { n: 10, title: 'If you checked off any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?', opts: [[0, 'Not difficult at all'], [1, 'Somewhat difficult'], [2, 'Very difficult'], [3, 'Extremely difficult']], total: false }
      ],
      bands: [
        { min: 0, max: 4, label: 'Minimal' },
        { min: 5, max: 9, label: 'Mild' },
        { min: 10, max: 14, label: 'Moderate' },
        { min: 15, max: 19, label: 'Moderately severe' },
        { min: 20, max: 27, label: 'Severe' }
      ],
      bandsSource: 'Cut points 5, 10, 15, 20: Kroenke K, Spitzer RL, Williams JBW. J Gen Intern Med 2001;16:606-613. The “Minimal” label for 0–4 comes from scoring guidance.',
      source: 'Spitzer, Williams, Kroenke and colleagues, with an educational grant from Pfizer Inc.',
      licence: 'Copyright Pfizer Inc. Stated free to reproduce, translate, display or distribute without permission (phqscreeners.com); confirm the current terms.',
      verified: false,
      flags: [{ item: 9, min: 1, text: 'Item 9 is above 0: assess suicide risk now, whatever the total score.' }]
    },
    {
      id: 'gad7', name: 'GAD-7', full: 'Generalized Anxiety Disorder-7',
      use: 'Self-report anxiety screen and severity.',
      rater: 'Patient (self-report); can be read aloud', period: 'Over the last 2 weeks, how often have you been bothered by the following problems?',
      items: [
        phq(1, 'Feeling nervous, anxious, or on edge'),
        phq(2, 'Not being able to stop or control worrying'),
        phq(3, 'Worrying too much about different things'),
        phq(4, 'Trouble relaxing'),
        phq(5, 'Being so restless that it is hard to sit still'),
        phq(6, 'Becoming easily annoyed or irritable'),
        phq(7, 'Feeling afraid, as if something awful might happen'),
        { n: 8, title: 'If you checked any problems, how difficult have these problems made it for you to do your work, take care of things at home, or get along with other people?', opts: [[0, 'Not difficult at all'], [1, 'Somewhat difficult'], [2, 'Very difficult'], [3, 'Extremely difficult']], total: false }
      ],
      bands: [
        { min: 0, max: 4, label: 'Minimal' },
        { min: 5, max: 9, label: 'Mild' },
        { min: 10, max: 14, label: 'Moderate' },
        { min: 15, max: 21, label: 'Severe' }
      ],
      bandsSource: 'Spitzer RL, Kroenke K, Williams JBW, Löwe B. Arch Intern Med 2006;166:1092-1097. ≥ 10 is the usual cut-off for further evaluation.',
      source: 'Spitzer, Williams, Kroenke and colleagues, with an educational grant from Pfizer Inc.',
      licence: 'Copyright Pfizer Inc. Stated free to reproduce, translate, display or distribute without permission (phqscreeners.com); confirm the current terms.',
      verified: false, flags: []
    },
    {
      id: 'ciwa', name: 'CIWA-Ar', full: 'Clinical Institute Withdrawal Assessment for Alcohol, revised',
      use: 'Alcohol withdrawal severity. Dosing thresholds and how often to repeat follow MMWGH protocol.',
      rater: 'Clinician or nurse', period: 'Now. Pulse and BP are recorded but not scored.',
      items: [
        { n: 1, title: 'Nausea and vomiting', hint: 'Ask: “Do you feel sick to your stomach? Have you vomited?”', opts: [[0, 'No nausea and no vomiting'], [1, 'Mild nausea with no vomiting'], [2, ''], [3, ''], [4, 'Intermittent nausea with dry heaves'], [5, ''], [6, ''], [7, 'Constant nausea, frequent dry heaves and vomiting']] },
        { n: 2, title: 'Tremor', hint: 'Arms extended and fingers spread apart.', opts: [[0, 'No tremor'], [1, 'Not visible, but can be felt fingertip to fingertip'], [2, ''], [3, ''], [4, 'Moderate, with arms extended'], [5, ''], [6, ''], [7, 'Severe, even with arms not extended']] },
        { n: 3, title: 'Paroxysmal sweats', opts: [[0, 'No sweat visible'], [1, 'Barely perceptible sweating, palms moist'], [2, ''], [3, ''], [4, 'Beads of sweat obvious on forehead'], [5, ''], [6, ''], [7, 'Drenching sweats']] },
        { n: 4, title: 'Anxiety', hint: 'Ask: “Do you feel nervous?”', opts: [[0, 'No anxiety, at ease'], [1, 'Mildly anxious'], [2, ''], [3, ''], [4, 'Moderately anxious, or guarded, so anxiety is inferred'], [5, ''], [6, ''], [7, 'Equivalent to acute panic states, as seen in severe delirium or acute schizophrenic reactions']] },
        { n: 5, title: 'Agitation', opts: [[0, 'Normal activity'], [1, 'Somewhat more than normal activity'], [2, ''], [3, ''], [4, 'Moderately fidgety and restless'], [5, ''], [6, ''], [7, 'Paces back and forth during most of the interview, or constantly thrashes about']] },
        { n: 6, title: 'Tactile disturbances', hint: 'Ask: “Any itching, pins and needles, burning, numbness, or bugs crawling on or under your skin?”', opts: [[0, 'None'], [1, 'Very mild itching, pins and needles, burning or numbness'], [2, 'Mild itching, pins and needles, burning or numbness'], [3, 'Moderate itching, pins and needles, burning or numbness'], [4, 'Moderately severe hallucinations'], [5, 'Severe hallucinations'], [6, 'Extremely severe hallucinations'], [7, 'Continuous hallucinations']] },
        { n: 7, title: 'Auditory disturbances', hint: 'Ask: “Are you more aware of sounds? Are they harsh or frightening? Hearing things you know are not there?”', opts: [[0, 'Not present'], [1, 'Very mild harshness or ability to frighten'], [2, 'Mild harshness or ability to frighten'], [3, 'Moderate harshness or ability to frighten'], [4, 'Moderately severe hallucinations'], [5, 'Severe hallucinations'], [6, 'Extremely severe hallucinations'], [7, 'Continuous hallucinations']] },
        { n: 8, title: 'Visual disturbances', hint: 'Ask: “Does the light seem too bright or a different colour? Does it hurt your eyes? Seeing things you know are not there?”', opts: [[0, 'Not present'], [1, 'Very mild sensitivity'], [2, 'Mild sensitivity'], [3, 'Moderate sensitivity'], [4, 'Moderately severe hallucinations'], [5, 'Severe hallucinations'], [6, 'Extremely severe hallucinations'], [7, 'Continuous hallucinations']] },
        { n: 9, title: 'Headache, fullness in head', hint: 'Ask: “Does your head feel different? Like a band around it?” Do not rate dizziness or light-headedness.', opts: [[0, 'Not present'], [1, 'Very mild'], [2, 'Mild'], [3, 'Moderate'], [4, 'Moderately severe'], [5, 'Severe'], [6, 'Very severe'], [7, 'Extremely severe']] },
        { n: 10, title: 'Orientation and clouding of sensorium', hint: 'Ask: “What day is this? Where are you? Who am I?”', opts: [[0, 'Oriented and can do serial additions'], [1, 'Cannot do serial additions or is uncertain about date'], [2, 'Disoriented for date by no more than 2 calendar days'], [3, 'Disoriented for date by more than 2 calendar days'], [4, 'Disoriented for place and/or person']] }
      ],
      bands: [
        { min: 0, max: 8, label: 'Absent to minimal withdrawal' },
        { min: 9, max: 15, label: 'Moderate withdrawal' },
        { min: 16, max: 67, label: 'Severe withdrawal' }
      ],
      bandsSource: 'Sullivan 1989 does not define severity bands. Commonly cited bands vary at the edges (e.g. the VA uses about 8–10 as the upper end of minimal and 15 or more as severe). MMWGH protocol decides the bands and when to medicate.',
      source: 'Sullivan JT, Sykora K, Schneiderman J, Naranjo CA, Sellers EM. Br J Addict 1989;84:1353-1357.',
      licence: 'Not copyrighted; may be reproduced freely (VA and Stanford copies of the form).',
      verified: false,
      flags: [
        { item: 10, min: 2, text: 'Disorientation: think about delirium tremens, Wernicke encephalopathy and other medical causes. Escalate per protocol.' },
        { item: 6, min: 4, text: 'Hallucinations present: severe withdrawal features. Escalate per protocol.' },
        { item: 7, min: 4, text: 'Hallucinations present: severe withdrawal features. Escalate per protocol.' },
        { item: 8, min: 4, text: 'Hallucinations present: severe withdrawal features. Escalate per protocol.' }
      ]
    },
    {
      id: 'aims', name: 'AIMS', full: 'Abnormal Involuntary Movement Scale',
      use: 'Screen and monitor tardive dyskinesia in patients on antipsychotics.',
      rater: 'Clinician, with the standard examination procedure', period: 'Rate the highest severity observed. Rate movements seen on activation one point less than those seen spontaneously.',
      items: [
        aims(1, 'Muscles of facial expression', 'Movements of forehead, eyebrows, periorbital area, cheeks; frowning, blinking, smiling, grimacing.'),
        aims(2, 'Lips and perioral area', 'Puckering, pouting, smacking.'),
        aims(3, 'Jaw', 'Biting, clenching, chewing, mouth opening, lateral movement.'),
        aims(4, 'Tongue', 'Rate only increase in movement both in and out of mouth, not inability to sustain movement.'),
        aims(5, 'Upper extremities (arms, wrists, hands, fingers)', 'Choreic (rapid, objectively purposeless, irregular, spontaneous) and athetoid (slow, irregular, complex, serpentine) movements. Do not include tremor.'),
        aims(6, 'Lower extremities (legs, knees, ankles, toes)', 'Lateral knee movement, foot tapping, heel dropping, foot squirming, inversion and eversion of foot.'),
        aims(7, 'Neck, shoulders, hips', 'Rocking, twisting, squirming, pelvic gyrations.'),
        { n: 8, title: 'Severity of abnormal movements overall', opts: AIMS_OPTS.map(function (o) { return [o[0], o[0] === 1 ? 'Minimal' : o[1]]; }), total: false },
        { n: 9, title: 'Incapacitation due to abnormal movements', opts: [[0, 'None, normal'], [1, 'Minimal'], [2, 'Mild'], [3, 'Moderate'], [4, 'Severe']], total: false },
        { n: 10, title: 'Patient’s awareness of abnormal movements (rate only patient’s report)', opts: [[0, 'No awareness'], [1, 'Aware, no distress'], [2, 'Aware, mild distress'], [3, 'Aware, moderate distress'], [4, 'Aware, severe distress']], total: false },
        { n: 11, title: 'Current problems with teeth and/or dentures', opts: [[0, 'No'], [1, 'Yes']], total: false },
        { n: 12, title: 'Does the patient usually wear dentures?', opts: [[0, 'No'], [1, 'Yes']], total: false }
      ],
      bands: [],
      bandsSource: 'AIMS has no total-score cut-off. Total = items 1–7 (0–28). Probable tardive dyskinesia (Schooler-Kane 1982): at least 3 months of antipsychotic exposure and a rating of ≥ 2 (mild) in two or more body areas, or ≥ 3 (moderate) in one area, with no other condition explaining the movements.',
      source: 'Guy W. ECDEU Assessment Manual for Psychopharmacology. US DHEW, NIMH; 1976:534-537.',
      licence: 'NIMH form (US government work); no copyright notice on the published form.',
      verified: false,
      rule: 'schooler-kane',
      flags: []
    }
  ];

  /* Licensed scales: link only, never reproduce. */
  window.SCALE_LINKS = [
    { name: 'C-SSRS (Columbia-Suicide Severity Rating Scale)', href: 'https://cssrs.columbia.edu/wp-content/uploads/C-SSRS-Screener-with-triage-points-2026.pdf', note: 'Named on ACIU rounds. Use the official form and its exact questions.' },
    { name: 'MoCA (Montreal Cognitive Assessment)', href: 'https://mocacognition.com/', note: 'Licensed; training and certification required. Use the official form.' },
    { name: 'YMRS (Young Mania Rating Scale)', href: 'https://www.cambridge.org/core/journals/the-british-journal-of-psychiatry/article/rating-scale-for-mania-reliability-validity-and-sensitivity/34DE3C8ED1EB65C54E87970C87BC0528', note: 'Copyright Royal College of Psychiatrists (1978). Use your hospital’s licensed copy; Ward Kit can score it once permission is confirmed.' }
  ];
})();
