export const topics = {
  claims: { label: 'Claims', title: 'Where is the reimbursement?', description: 'Link a receipt, check for a reply and set a follow-up.' },
  medical: { label: 'Medical bills', title: 'Why do these amounts differ?', description: 'Compare a bill with the insurer’s explanation of benefits or review the medication list from a clinic visit.' },
  property: { label: 'Property', title: 'Can I document what I own?', description: 'Check for missing proof and download a room inventory.' },
  legal: { label: 'Legal matters', title: 'Which documents are missing?', description: 'Organize a sample lease, log a letter and plan your next contact.' },
  grants: { label: 'VA grants', title: 'Where is my grant paperwork?', description: 'Link a project estimate, track correspondence and set a check-in.' },
  household: { label: 'Household', title: 'Who is responsible this week?', description: 'Assign a pet appointment and see the family calendar change.' }
}
export type Topic = keyof typeof topics
