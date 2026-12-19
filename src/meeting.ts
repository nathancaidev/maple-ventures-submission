export const categories = ['Email', 'Reminder', 'Jira'] as const
export type Category = (typeof categories)[number]
export interface Note {
  title: string
  details: string
  blocker?: boolean
  actions: { type: Category; text: string; done?: boolean }[]
}

export const questions = [
  'Do we already have compliance guidance from Lakeshore CU? Can I ask Dana and Raj for their requirements, review process and reviewer, copying you and Priya?',
  'What concerns made you pause on lending? What would we need to know before discussing feasibility or pricing?',
  'Which pilot tasks depend on Raj’s sandbox API docs? What can continue if they arrive next week?',
  'Can we check the agreed scope for joint accounts? If they’re outside it, should we gather requirements and ask Dana which deliverables take priority?',
  'How do those dependencies affect our revised timeline? Where might client expectations differ from what we can deliver?',
  'Did Dana or Raj express any reactions, priorities or expectations that the notes missed?',
]

const notes: Note[] = [
  {
    title: 'Compliance review',
    blocker: true,
    details: 'Compliance must review before we use real member data. Raj didn’t name a reviewer.',
    actions: [
      { type: 'Email', text: 'Request compliance guidelines and reviewer contact' },
      { type: 'Jira', text: 'Track compliance approval before using real data' },
    ],
  },
  {
    title: 'Joint account support',
    details:
      'Dana wants the pilot to support joint accounts. It’s unclear whether they’re in scope.',
    actions: [
      { type: 'Reminder', text: 'Verify the original scope with Nelson' },
      { type: 'Jira', text: 'Assess requirements and effort for joint accounts' },
    ],
  },
  {
    title: 'Sandbox API documentation',
    details: 'Raj expects to share the core banking sandbox docs on Friday or possibly next week.',
    actions: [
      { type: 'Email', text: 'Ask Raj to confirm the delivery date' },
      { type: 'Reminder', text: 'Check on Friday whether the docs arrived' },
    ],
  },
  {
    title: 'Revised pilot timeline',
    details: 'We owe Lakeshore CU an updated timeline.',
    actions: [
      { type: 'Reminder', text: 'Review dependencies and timing with Nelson' },
      { type: 'Email', text: 'Share the revised timeline once approved' },
    ],
  },
  {
    title: 'Lending workflow',
    details:
      'Dana asked if lending could come next and what it would cost. Nelson agreed to consider it.',
    actions: [
      { type: 'Reminder', text: 'Discuss feasibility and pricing with Nelson' },
      { type: 'Jira', text: 'Investigate lending workflow requirements' },
    ],
  },
  {
    title: 'Next check-in',
    details: 'Possibly Thursday the 17th or the 18th. Dana will confirm.',
    actions: [
      { type: 'Email', text: 'Ask Dana to confirm the date and time' },
      { type: 'Reminder', text: 'Check for confirmation before scheduling' },
    ],
  },
  { title: 'Demo feedback', details: 'Dana was happy with the onboarding demo.', actions: [] },
  {
    title: 'Client correspondence',
    details: 'Dana’s assistant, Priya, should be copied on all client emails.',
    actions: [{ type: 'Reminder', text: 'Include Priya on all client correspondence' }],
  },
]

export const initialMeeting = {
  cc: 'Priya (Dana’s assistant)',
  questions,
  standalone: [] as Note['actions'],
  title: 'Lakeshore CU — Member Onboarding Pilot',
  day: 'Tuesday',
  attendees: 'Dana (COO), Raj (IT Lead), Nelson',
  raw: `call w/ Dana (COO) + Raj (IT lead), lakeshore CU, tues. went over member onboarding pilot. dana happy w demo but wants it to handle joint accounts too?? wasnt in original scope i think. raj needs to send API docs for their core banking sandbox, said fri or maybe next wk. we owe them revised timeline. dana asked if we can do lending workflow next + what it would cost. N said he'd think abt it. next check in thurs the 17th? or 18th, dana to confirm. raj mentioned compliance needs to review before anything touches real member data, didnt say who. dana's assistant is Priya, cc her on everything.`,
  notes,
}
