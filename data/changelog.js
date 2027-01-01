/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
  {
    version: '0.12.0',
    date: '2027-01-01',
    title: 'Present mode: any topic as slides',
    items: [
      { type: 'feature', text: 'Tap Present on an ACIU/ER page or a medicine to show it as full-screen slides. Choose Short, Standard or Full on the first slide.', href: '#/protocols/agitated' },
      { type: 'feature', text: 'Present a whole group in one talk, such as all antipsychotics or all emergencies, and leave out the topics you do not need.', href: '#/present' },
      { type: 'feature', text: 'On a computer, a presenter window shows your notes, the next slide and a clock. You can also save the slides as a PowerPoint file.', href: '#/present' },
      { type: 'update', text: '“To confirm” points stay on the slides at every length, and each slide says where its text comes from.' }
    ]
  },
  {
    version: '0.11.1',
    date: '2027-01-01',
    title: 'Restraint note and orders',
    items: [
      { type: 'content', text: 'New page with a progress note, doctor’s orders and a release note for restraints, ready to copy.', href: '#/protocols/restraints' },
      { type: 'update', text: 'The flupentixol entry has the memory aid from rounds.', href: '#/meds/lai-flupentixol' },
      { type: 'correction', text: 'The maximum stay in ACIU 2 is confirmed as 14 days, so its “To confirm” note is gone.', href: '#/protocols/wardrules' }
    ]
  },
  {
    version: '0.11.0',
    date: '2027-01-01',
    title: 'Notes from ACIU rounds, and fuller medicine entries',
    items: [
      { type: 'content', text: 'New in ACIU/ER: history, mental status examination, delusions with questions in Tagalog, suicide risk, bipolar or schizoaffective, ego functions, substance use, and ACIU 2 reminders.', href: '#/protocols' },
      { type: 'content', text: 'Medicine entries now have notes from rounds, plus dose ranges, side effects, monitoring and interactions from Kaplan and Stahl.', href: '#/meds' },
      { type: 'content', text: 'New medicine tables: maximum doses, long-acting injections, EPS and NMS, and blood tests.', href: '#/meds/limits' },
      { type: 'feature', text: 'ANC calculator for patients on clozapine.', href: '#/meds/clozapine' }
    ]
  },
  {
    version: '0.10.3',
    date: '2026-12-29',
    title: 'Medicine notes moved to Meds',
    items: [
      { type: 'update', text: 'Orders when starting lithium are now in the lithium entry, with a link to lithium toxicity.', href: '#/meds/lithium' },
      { type: 'update', text: 'Medicines to avoid in liver, kidney or thyroid problems are now at the top of Meds, not in Abnormal lab results.', href: '#/meds' },
      { type: 'update', text: 'When to adjust doses is now on the Meds page, not in Admission. The clozapine blood count reminder is in the clozapine entry.', href: '#/meds' },
      { type: 'update', text: 'When to draw a routine lithium level is now in the lithium entry, not in Lithium toxicity.', href: '#/meds/lithium' }
    ]
  },
  {
    version: '0.10.2',
    date: '2026-12-29',
    title: 'Home and More are back in the bottom menu',
    items: [
      { type: 'update', text: 'Bottom menu: it now has Home, ACIU, Meds, Referrals and More. Tap More for Scales, Legal, Discharge and everything else.' }
    ]
  },
  {
    version: '0.10.1',
    date: '2026-12-29',
    title: 'ACIU, Meds and Referrals in the bottom menu',
    items: [
      { type: 'update', text: 'Bottom menu: on phones and tablets it now opens ACIU, Meds and Referrals. For Scales, Legal, Discharge and everything else, tap the menu button at the top left. Tap the Ward Kit logo to go Home.' }
    ]
  },
  {
    version: '0.10.0',
    date: '2026-12-29',
    title: 'Referrals, endorsement and admitting orders',
    items: [
      { type: 'feature', text: 'Referral messages: fill in a short form and copy a message for the ACIU senior, the consultant, GMS, HACT, VHC, HFTU, MSW, IPCC or Dental. It lists what is still missing before you copy.', href: '#/refer' },
      { type: 'feature', text: 'Morning endorsement and reassessment scripts, in the order of the first-year guide.', href: '#/refer/endorse' },
      { type: 'feature', text: 'Admitting orders you can tick and edit, with reminders from the guide. No dose is suggested.', href: '#/refer/orders' },
      { type: 'feature', text: 'Abnormal lab results: tap a result to open a message with the unit and reason filled in. The Mentzer index goes into the GMS message.', href: '#/protocols/labs' },
      { type: 'feature', text: 'Continue in PsychInterview: turn a draft into a full case without typing it again.' },
      { type: 'update', text: 'Full patient names are allowed on the referral pages only. Those drafts are removed after 24 hours and are never in the backup file. Everywhere else, keep using code labels.' }
    ]
  },
  {
    version: '0.9.0',
    date: '2026-12-29',
    title: 'Save to Google Docs',
    items: [
      { type: 'feature', text: 'Save to Google Docs: put a scale result, a label’s saved results, the discharge checklist or an ACIU/ER page in your own Google Drive as an editable document. Ward Kit can only see the files it creates.', href: '#/how-to-use/gdocs' },
      { type: 'feature', text: 'Google account: sign in, change account or sign out from About.', href: '#/about' }
    ]
  },
  {
    version: '0.8.0',
    date: '2026-12-29',
    title: 'ACIU/ER guide and medicines',
    items: [
      { type: 'feature', text: 'ACIU/ER protocols: agitated patient, ER triage, admission, discharge and transfer orders, endorsement, abnormal labs and who to refer to, from a senior resident’s first-year guide. Order sets have a Copy button, and an Admission day by day page lists every deadline.', href: '#/protocols' },
      { type: 'feature', text: 'Meds: doses, formats and adverse effects for 28 medicines, with a chlorpromazine equivalents table. Everything is in search.', href: '#/meds' },
      { type: 'feature', text: 'Small calculators: reassessment date after a ward transfer, OPU follow-up date, and the Mentzer index. Nothing typed there is saved.', href: '#/protocols/transfer' },
      { type: 'content', text: 'Suggested additions, labelled as not in the senior’s guide: de-escalation steps, monitoring after tranquillisers, first steps for a fall, seizure, suicide or escape attempt, NMS and serotonin syndrome, acute dystonia, catatonia, alcohol withdrawal and lithium toxicity, with sources where there is one.', href: '#/protocols' },
      { type: 'content', text: 'This content is pending Dr. Navarro’s review. Items marked “To confirm” are blank, unclear or different from the drug label.' }
    ]
  },
  {
    version: '0.7.0',
    date: '2026-12-24',
    title: 'How to Use, with a guided tour',
    items: [
      { type: 'feature', text: 'New How to Use page in the menu: short guides to each part of the app. Tap Show me on a topic and the app points to the real buttons, one step at a time. New users are offered a short tour the first time they open the app.', href: '#/how-to-use' }
    ]
  },
  {
    version: '0.6.0',
    date: '2026-12-23',
    title: 'Full screen from the sidebar button',
    items: [
      { type: 'feature', text: 'On computers and iPad landscape, press the sidebar button once to hide the menu and again for full screen: the top bar, menu and bottom tabs disappear and the page fills the screen. On iPad portrait one press does it. The round button in the top-right corner, or Esc, brings everything back.' }
    ]
  },
  {
    version: '0.5.1',
    date: '2026-12-23',
    title: 'Clear top bar on iPhone',
    items: [
      { type: 'correction', text: 'On newer iPhones the top bar could look blurred when the app was opened from the Home Screen. It now stays clear of the blurred area.' }
    ]
  },
  {
    version: '0.5.0',
    date: '2026-12-17',
    title: 'Save the app for offline use',
    items: [
      { type: 'feature', text: 'New Offline copy panel at the bottom of every page, under Back up your data: see whether the whole app is saved on this device, how big it is and whether an update is waiting, then download it (or remove it) in one tap. Once saved, the app opens with no signal.' }
    ]
  },
  {
    version: '0.4.2',
    date: '2026-12-15',
    title: 'Menu fix',
    items: [
      { type: 'correction', text: 'The closed menu sheet no longer peeks above the tab bar while the phone’s browser bar resizes.' }
    ]
  },
  {
    version: '0.4.1',
    date: '2026-12-15',
    title: 'Easier navigation',
    items: [
      { type: 'update', text: 'Calmer top bar on phones: menu, back and forward, then Ward Kit, Search and Aa in one row. Search opens full screen.' },
      { type: 'update', text: 'Aa now opens a Display sheet with text size, light or dark mode and the colour themes in one place.' },
      { type: 'update', text: 'New tab bar: Home, Scales, Legal, Discharge and More (menu, What’s new, Display, backup).' },
      { type: 'feature', text: 'New home screen: search, a Resume card for your last unfinished scale or checklist, and tiles that show what each section holds.', href: '#/' },
      { type: 'update', text: 'Scale answers with short labels sit in a two-column grid, and every screen has a simple link back to its section.' }
    ]
  },
  {
    version: '0.4.0',
    date: '2026-12-15',
    title: 'Discharge and social needs',
    items: [
      { type: 'feature', text: 'Discharge checklist in three parts: Mental Health Act readiness (links to MHact review, capacity, rights, disclosure and forms), social needs (income and livelihood, housing and carer, follow-up access, return to school or work, each with where to refer: DSWD or LGU, PESO, RHU or OPU, PhilHealth) and handover.', href: '#/discharge' },
      { type: 'feature', text: 'Mark each item Done, N/A or Open, copy a one-line summary of what is still open, and save the checklist under a code label (no names). Saved checklists stay on this device and in backups.' },
      { type: 'update', text: 'Follow-up intervals, medicine supply and hospital forms will be added from MMWGH’s discharge protocol.' }
    ]
  },
  {
    version: '0.3.0',
    date: '2026-12-15',
    title: 'Colour themes',
    items: [
      { type: 'feature', text: "Colour themes: tap Aa to pick one of 12 colours for the app — App colour, Pocket LCD, 8-bit Red, Indigo, Pastel, Sepia, High contrast, OLED black, Ube, Mango, Jeepney and Manila Bay sunset. Each works in light and dark mode (Pocket LCD is light only, OLED black is dark only). Your choice is saved on this device and in backups, and is also in About › Settings." }
    ]
  },
  {
    version: '0.2.1',
    date: '2026-12-15',
    title: 'Scale corrections after source check',
    items: [
      { type: 'correction', text: 'YMRS is now a link only: the scale is copyright of the Royal College of Psychiatrists and no free-use grant was found.' },
      { type: 'correction', text: 'HAM-D item 7 keeps the inpatient rules (fewer than 3 hours of activities = 3; only ward chores = 4); item 16 weight thresholds in pounds as on the form; item 12 says “staff” encouragement.' },
      { type: 'correction', text: 'BPRS bands now cite the right paper (Leucht 2005, Br J Psychiatry). CIWA-Ar band sources and AIMS Schooler-Kane wording clarified; small wording fixes to PHQ-9, GAD-7 and CIWA-Ar.' }
    ]
  },
  {
    version: '0.2.0',
    date: '2026-12-15',
    title: 'Scales',
    items: [
      { type: 'feature', text: 'Free-to-use scales: BPRS, HAM-D 17, YMRS (since removed, see 0.2.1), PHQ-9, GAD-7, CIWA-Ar and AIMS, with live total, severity band and source.', href: '#/scales' },
      { type: 'feature', text: 'Red flags as you score: PHQ-9 item 9 and HAM-D item 3 (suicide), CIWA-Ar disorientation and hallucinations, AIMS Schooler-Kane threshold.' },
      { type: 'feature', text: 'Copy result: one line with total, band, item scores and flags, ready to paste into a note.' },
      { type: 'feature', text: 'Save results under a code label (never a name) and see the trend chart and table over follow-ups. Saved results stay on this device and are in the backup file.' },
      { type: 'content', text: 'Item wording and severity bands are marked “pending review” until Dr. Navarro signs them off. MoCA is a link only (licensed).' }
    ]
  },
  {
    version: '0.1.0',
    date: '2026-12-15',
    title: 'First release: app shell and Legal tab',
    items: [
      { type: 'feature', text: 'Legal tab: 12 common ward situations (restraint, capacity, refusal of admission, family asking for information, discharge with limited support and more), each sending you to the right MHact tool.', href: '#/legal' },
      { type: 'feature', text: 'MHact pocket cards shown inline, read live from MHact so corrections there appear here. Law and Practice lines are tagged separately.' },
      { type: 'feature', text: 'Filter legal situations by post: MW, FW, GND, ACIU 1 and 2, ER triage, OPU.' },
      { type: 'feature', text: 'App shell: home, search, What’s new, About, text size, light and dark theme, and backup of anything saved on this device. Scales, Meds, ACIU/ER protocols, By post and Discharge tabs are placeholders for now.' }
    ]
  }
];
