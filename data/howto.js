/* How to Use: this app's own guide topics and tour steps. Shared topics (menu, Aa, backup, offline, install, updates) come from js/tour.js.
   Format and writing rules: app-howto-tour skill. Test after any change: python scripts/check_howto.py <app>.
   Patient safety: tours here only point. No step may rate an item, type a label, tick a checklist or press Save, Copy or Clear. */
window.HOWTO = {
  prefix: 'wardkit:v1:',
  quick: ['around', 'protocols', 'refer', 'scales', 'legal', 'discharge', 'display', 'backup'],
  topics: [
    {
      id: 'protocols', title: 'Look up orders and doses', summary: 'ACIU/ER guide, order sets and medicines',
      body: [
        { steps: ['Tap **ACIU/ER** on Home and choose what you are doing, for example an admission.', 'Tap **Copy** on an order set, paste it, then fill in the blanks and remove what does not apply.', 'For doses and formats, open **Meds**.'] },
        'Everything is also in search. Type a medicine, a lab result or a unit such as HACT.',
        'Boxes and pages marked as a **suggested addition** are not in the senior’s guide.',
        { note: 'This comes from a senior resident’s first-year guide and is not an approved protocol. Ask your senior about anything marked **To confirm**.' }
      ],
      tour: [
        { quick: true, at: '#/protocols', target: 'main a[href="#/protocols/admission"]', title: 'Orders and steps', text: 'Tap what you are doing on duty to see the steps and the orders to write.' },
        { at: '#/protocols/admission', target: '[data-copy-order="admit"]', title: 'Copy an order set', text: 'Copies the orders as text. Fill in the blanks and remove what does not apply.' },
        { at: '#/meds', target: 'main a[href="#/meds/aripiprazole"]', title: 'Check a medicine', text: 'Tap a medicine for its dose, formats and adverse effects.' }
      ]
    },
    {
      id: 'present', title: 'Present a topic as slides', summary: 'For a report or a teaching session',
      body: [
        { steps: ['Open an ACIU/ER page or a medicine and tap **Present**. For a whole group, open **Present** in the menu.', 'On the first slide, choose **Short**, **Standard** or **Full**.', 'Swipe or tap the arrows to move. On a computer, press [[Space]] for the next answer or slide.', 'Tap **Exit** to go back to the page.'] },
        'On a computer, **Presenter window** keeps your notes, the next slide and the clock on your laptop while the slides are on the projector.',
        '**Save as PowerPoint**, on the first slide, makes a file you can edit. It needs a connection the first time, or the offline copy of the app.',
        { note: 'The slides are not an approved protocol. Points marked **To confirm** stay on them, so settle those with your senior before you teach them.' }
      ],
      tour: [
        { at: '#/protocols/agitated', target: '.g-present a', title: 'Present a page', text: 'Turns this page into full-screen slides. Choose the length on the first slide.' },
        { at: '#/present', target: 'main a[href="#/present/c-ap"]', title: 'Present a whole group', text: 'One talk for a whole class of medicines or group of topics.' }
      ]
    },
    {
      id: 'refer', title: 'Refer or endorse a patient', summary: 'Messages, the morning script and orders',
      body: [
        { steps: ['Tap **Referrals** on Home and choose who the message is for.', 'Fill in what you know. The message is written as you type.', 'Check **Still missing**. Tap an item to go to its box.', 'Tap **Copy**, then paste it into Viber. Ward Kit does not send anything.'] },
        'The same details fill the senior and consultant messages, the endorsement and the admitting orders, so you type them once.',
        'For a referral from a lab result, open **Abnormal lab results** and tap the result.',
        'For the full history, tap **Open in PsychInterview**. On an iPhone or iPad, if the apps are on your Home Screen, use **Save a PsychInterview file** and restore it in PsychInterview under Records.',
        { note: 'Full names are allowed on these pages only. A draft is removed 24 hours after your last change and is never in the backup file. On a shared device, tap **Clear this draft** when you finish.' }
      ],
      tour: [
        { quick: true, at: '#/protocols/admission', target: 'main a[href="#/refer/senior"]', title: 'Write the referral', text: 'Fill in a short form and copy the message for the ACIU senior, then the consultant.' },
        { at: '#/protocols/admission', target: 'main a[href="#/refer/orders"]', title: 'Tick the orders', text: 'Choose the orders that apply, edit them, then copy the list.' },
        { at: '#/protocols/labs', target: 'main a[href="#/refer/gms/eosinophilia"]', title: 'Start from a lab result', text: 'Tap the abnormal result to open a message with the unit and reason filled in.' }
      ]
    },
    {
      id: 'scales', title: 'Score a rating scale', summary: 'Rate, copy the result and follow the trend',
      body: [
        { steps: ['Tap **Scales** and choose one.', 'Tap an answer for each item. The total adds up as you go.', 'Tap **Copy result** and paste it into your note.', 'To follow the patient over time, type a **code label** and tap **Save result**.'] },
        'If you are interrupted, your answers stay as a draft on this device and Home shows **Resume**.',
        { note: 'Code labels only, such as MW-B12. Never type a name, initials or hospital number.' },
        'A red box marked “Pending Dr. Navarro’s review” means the wording and severity bands of that scale are not signed off yet. Check them against the original form.'
      ],
      tour: [
        { quick: true, at: '#/scales', target: 'main a[href="#/scales/gad7"]', title: 'Pick a scale', text: 'Tap a scale to score it at the bedside.' },
        { quick: true, at: '#/scales/gad7', target: '#item-1', title: 'Tap an answer', text: 'Rate each item. The total adds up at the bottom of the screen while you work.' },
        { at: '#/scales/gad7', target: '#sc-result', title: 'Copy the result', text: 'When you finish, Copy result gives you a line to paste into your note.' },
        { quick: true, at: '#/scales/gad7', target: '#sc-label', title: 'Codes, never names', text: 'To see a patient’s trend, save under a code label such as **MW-B12**. No names, initials or hospital numbers.' }
      ]
    },
    {
      id: 'legal', title: 'Find the Mental Health Act steps', summary: 'What to do for common ward situations',
      body: [
        'Tap **Legal** and choose what is happening, for example a patient refusing admission or a family asking for information.',
        'Tap your post (MW, FW, ER and so on) to see only the situations common there.',
        'The full law text is in the MHact app. Links to it open in a new tab.',
        { note: 'This is a guide, not legal advice, and it does not replace hospital protocols or your consultant’s judgement.' }
      ],
      tour: [
        { quick: true, at: '#/legal', target: 'main a[href="#/legal/restraint"]', title: 'Start from the situation', text: 'Choose what is happening on the ward, and see the Mental Health Act steps for it.' },
        { at: '#/legal', target: 'main .filters', title: 'Show only your post', text: 'Tap your post to see the situations common there.' }
      ]
    },
    {
      id: 'discharge', title: 'Prepare a discharge', summary: 'Checklist for rights and social needs',
      body: [
        { steps: ['Tap **Discharge** and go through the items before the discharge date.', 'Mark each one, and follow the referral where one is suggested.', 'Tap **Copy summary** for your note.', 'Save it under a code label if you will finish it later.'] },
        { note: 'Hospital discharge protocol items are not in this checklist yet. Follow the MMWGH protocol for those.' }
      ],
      tour: [
        { quick: true, at: '#/discharge', target: 'main .dc__item', title: 'Work through the checklist', text: 'Mark each item as you check it. Suggested referrals are written on the item.' },
        { at: '#/discharge', target: '#dc-result', title: 'See what is still open', text: 'This shows what is left. Copy summary gives you text for your note.' }
      ]
    },
    {
      id: 'saved', title: 'Saved results', summary: 'Find them, and delete them after discharge',
      body: [
        'Open **Scales** and scroll to **Saved results**. Saved checklists are at the bottom of the Discharge page.',
        'Everything stays on this device unless you export a backup or save a copy to Google Docs.',
        { note: 'Delete a label when the patient goes home. A backup file also holds saved results, so keep it as carefully as a chart.' }
      ]
    },
    {
      id: 'gdocs', title: 'Save to Google Docs', summary: 'Put a result or guide page in your own Google Drive',
      body: [
        { steps: ['Tap **Save to Google Docs** on a scale, a saved label, the discharge checklist or an ACIU/ER page.', 'The first time, tap **Continue to Google** and choose your account. You come back to the same page.', 'Tap **Open in Google Docs**. The file is in the **Ward Kit** folder of your Drive.'] },
        'To sign in, change account or sign out, open **About** and find **Google account**. Google asks you to sign in again after about an hour.',
        { note: 'Use code labels only, never names. Deleting a label here does not delete its Google Doc. On a shared computer, sign out of Google when you finish.' }
      ]
    },
    {
      id: 'soon', title: 'What is not ready yet', summary: 'By post, and hospital emergency steps',
      body: ['**By post** is in the menu but still being built. The first steps for a fall, seizure, suicide attempt or escape attempt are general suggestions until the hospital’s own procedure is added.']
    }
  ]
};
