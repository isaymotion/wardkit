/* What's new. Newest entry FIRST. version = semver string (also the key for the unseen badge),
   date = ISO YYYY-MM-DD. Item type: feature | update | correction | content.
   Optional per item: href (an in-app '#/...' link) shown as "Open". Add an entry for every release,
   then bump APP_META.version, VERSION in sw.js, and "Latest version" in the footer / README. */
window.APP_CHANGELOG = [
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
