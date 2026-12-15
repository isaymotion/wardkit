/* Discharge and social needs checklist (v0.4.0).
   Non-clinical items only, agreed with Dr. Navarro on 2026-12-15. Follow-up intervals, medicine supply,
   doses and MMWGH form numbers are added from MMWGH's own discharge protocol (expected January 2027).
   No law text here: `mh` = MHact tab keys (see data/legal.js MHACT_TABS); `cards` = MHact pocket card ids.
   `refer` = where to turn for help. Item ids are stored in saved checklists, so never rename one. */
window.DISCHARGE = {
  pending: 'MMWGH discharge protocol items (follow-up interval, medicine supply, hospital forms) will be added once the protocol is in hand.',
  sections: [
    {
      id: 'legal', title: 'Mental Health Act readiness',
      intro: 'Check the patient can be discharged under their current status, and that rights, consent and confidentiality were handled. The law itself is in MHact.',
      items: [
        { id: 'status', text: 'Admission status reviewed: discharge is allowed under it, or the needed review is done', mh: ['review', 'sec13'] },
        { id: 'capacity', text: 'Patient agrees to the discharge plan, or capacity was assessed and documented if they refuse', mh: ['capacity'], cards: ['cap'] },
        { id: 'rights', text: 'Patient told of the plan and of their rights on discharge', mh: ['rights'], cards: ['rights'] },
        { id: 'disclose', text: 'Information shared with family only with consent, or as the Act allows', mh: ['disclose'], cards: ['conf'] },
        { id: 'forms', text: 'Mental Health Act forms for this discharge completed', mh: ['forms'] }
      ]
    },
    {
      id: 'social', title: 'Social needs',
      intro: 'Screen each area before the discharge date, so referrals are made while the patient is still on the ward.',
      items: [
        { id: 'income', text: 'Income, debt and livelihood checked', refer: 'DSWD or the LGU social welfare office for assistance; PESO for jobs and livelihood programs.', mh: ['screen', 'lib'], cards: ['soc'] },
        { id: 'housing', text: 'Where they will stay and who will support them confirmed', refer: 'Family meeting with the carer; LGU or DSWD if there is no safe place to stay or no carer.', mh: ['screen', 'lib'] },
        { id: 'access', text: 'Follow-up access: nearest RHU or OPU, transport and PhilHealth checked', refer: 'RHU or OPU nearest home; check PhilHealth membership and how they will get there.', mh: ['screen', 'lib'] },
        { id: 'return', text: 'Return to school or work planned', refer: 'Fitness-for-work or school letter if needed; PESO for job seekers.', mh: ['screen', 'lib'] }
      ]
    },
    {
      id: 'handover', title: 'Handover',
      intro: 'General steps. Timings and medicine details follow MMWGH’s protocol and your consultant.',
      items: [
        { id: 'followup', text: 'Follow-up appointment booked and written on the discharge papers' },
        { id: 'meds', text: 'Medicines reconciled; patient and carer know what to take' },
        { id: 'carer', text: 'Family or carer briefed on warning signs and who to call' },
        { id: 'safety', text: 'Safety plan reviewed, where relevant', mh: [], cards: ['sui'] },
        { id: 'summary', text: 'Discharge summary done for the receiving clinician' }
      ]
    }
  ]
};
