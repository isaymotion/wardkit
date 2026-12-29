/* Legal tab: links into MHact (Mental Health Act & SDoMH Trainer).
   ONE SOURCE OF TRUTH: no law text lives in Ward Kit. MHact has the LawPhil transcription audit and the
   reference tests; Ward Kit only says where to look. Pocket cards are read at runtime from MHact's own
   pocket.js (same origin), so any correction made in MHact shows here without touching Ward Kit.

   MHact routes by hash: https://isaymotion.github.io/MHact/#<key>. Keys verified against MHact app.js
   navGroups (service worker mh-trainer-v32, Dec 2026). Section-level deep links into The Act are NOT
   supported by MHact, so link to the tab only. */
window.MHACT = {
  base: 'https://isaymotion.github.io/MHact/',
  pocketPaths: ['/MHact/pocket.js', '/mhact/pocket.js'],   // same origin; tried in order
  name: 'MH Act & SDoMH Trainer'
};

/* Ward situations -> MHact tools. `keys` = MHact tab keys (first = main tool). `wk` = a Ward Kit screen
   that covers the clinical half (null until built). `posts` = MMWGH posts where this comes up most. */
window.LEGAL_SITUATIONS = [
  { id: 'restraint', title: 'Restraint or treatment without consent',
    when: 'Emergency sedation, physical or chemical restraint, or treating someone who lacks capacity for that decision.',
    keys: ['sec13', 'mhaPathways', 'review'], cards: ['s13', 'consent'],
    note: 'MHact’s Sec. 13 checklist covers the legal half and leaves observation frequency and doses to facility guidelines. The first-year guide’s medicines and restraint orders are in ACIU/ER › Acutely agitated patient.',
    posts: ['ACIU1', 'ACIU2', 'ER', 'MW', 'FW'] },
  { id: 'irb', title: '15-day review of involuntary treatment',
    when: 'Tracking review dates after treatment without consent starts.',
    keys: ['review', 'sec13'], cards: ['s13'], posts: ['ACIU1', 'ACIU2', 'MW', 'FW'] },
  { id: 'capacity', title: 'Assessing decision-making capacity',
    when: 'Refusal of admission, treatment or discharge plan; consent for a procedure.',
    keys: ['capacity', 'mhaPathways'], cards: ['cap', 'consent'], posts: ['ER', 'ACIU1', 'ACIU2', 'GND', 'MW', 'FW', 'OPU'] },
  { id: 'consent', title: 'Informed consent note',
    when: 'Starting a treatment plan, including medication changes and ECT referrals.',
    keys: ['sec13', 'capacity'], cards: ['consent'], posts: ['MW', 'FW', 'GND', 'ACIU1', 'ACIU2', 'OPU'] },
  { id: 'refuse', title: 'Patient refuses admission',
    when: 'At ER triage or OPU when admission is advised and the person declines.',
    keys: ['mhaPathways', 'capacity', 'rights'], cards: ['cap', 'rights'], posts: ['ER', 'OPU'] },
  { id: 'family', title: 'Family asks for information',
    when: 'Relatives, employers, police or media ask about a patient.',
    keys: ['disclose', 'mhaPathways'], cards: ['conf', 'pen'], posts: ['MW', 'FW', 'GND', 'ER', 'OPU'] },
  { id: 'rights', title: 'Rights within 24 hours and complaints',
    when: 'Explaining rights on admission; a patient or family wants to complain.',
    keys: ['rights'], cards: ['rights'], posts: ['ER', 'ACIU1', 'ACIU2', 'MW', 'FW'] },
  { id: 'directive', title: 'Advance directive, representative, supporters',
    when: 'Recording who decides or supports, and the patient’s stated wishes.',
    keys: ['forms'], cards: ['rep'], posts: ['MW', 'FW', 'GND', 'OPU'] },
  { id: 'discharge', title: 'Discharge with limited support',
    when: 'No family, unstable housing or income, or a gap in follow-up.',
    keys: ['mhaPathways', 'screen', 'lib'], cards: ['soc'], posts: ['MW', 'FW', 'GND', 'OPU'] },
  { id: 'social', title: 'Social risk screen and referrals',
    when: 'Screening social needs and finding LGU/DSWD, PESO or RHU help.',
    keys: ['screen', 'lib'], cards: ['soc'], posts: ['MW', 'FW', 'GND', 'OPU'] },
  { id: 'suicide', title: 'Suicide risk: legal duties in general practice',
    when: 'Documenting risk and what the Act expects of general services.',
    keys: ['pocket'], cards: ['sui'], posts: ['ER', 'ACIU1', 'ACIU2', 'OPU'] },
  { id: 'citing', title: 'Citing the Act or IRR in a chart note',
    when: 'The Act and the IRR number their sections differently.',
    keys: ['ref', 'law', 'irr'], cards: ['xwalk'], posts: [] }
];

/* MHact tabs Ward Kit links to (labels as in MHact's menu). */
window.MHACT_TABS = {
  sec13: { label: 'Sec. 13 checklist', group: 'Tools' },
  review: { label: '15-day IRB tracker', group: 'Tools' },
  capacity: { label: 'Capacity', group: 'Tools' },
  disclose: { label: 'Confidentiality', group: 'Tools' },
  rights: { label: 'Rights & complaints', group: 'Tools' },
  forms: { label: 'Forms', group: 'Tools' },
  screen: { label: 'Social screen', group: 'Tools' },
  lib: { label: 'Interventions', group: 'Tools' },
  mhaPathways: { label: 'Mental Health Act Pathways', group: 'Tools' },
  pocket: { label: 'Pocket cards', group: 'Tools' },
  ref: { label: 'Act reference map', group: 'Read' },
  law: { label: 'The Act', group: 'Read' },
  irr: { label: 'IRR (Rules)', group: 'Read' },
  glossary: { label: 'Glossary', group: 'Read' },
  quiz: { label: 'Quiz', group: 'Practise' },
  cards: { label: 'Flashcards', group: 'Practise' },
  osce: { label: 'OSCE stations', group: 'Practise' }
};
