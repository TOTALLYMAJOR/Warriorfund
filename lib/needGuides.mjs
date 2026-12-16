// Source IDs refer to the reviewed entries in docs/benefits.
export const guides = {
  family: {
    question: 'What would help you as a caregiver or family member?',
    choices: [
      {
        id: 'respite', label: 'I need a break', title: 'Respite care',
        summary: 'Someone may be able to take over care for a few hours or longer. Options depend on the Veteran’s needs and local availability.',
        step: 'Ask the Veteran’s VA social worker about respite care for the dates you need.',
        source: 'M57', link: 'Explore VA respite care'
      },
      {
        id: 'training', label: 'Training or peer support', title: 'Caregiver training and support',
        summary: 'VA offers coaching, skills training and peer support. You can ask for general support without applying for a stipend.',
        step: 'Contact your local VA caregiver support team to arrange an intake with the Veteran’s consent.',
        source: 'M65', link: 'Find VA caregiver support', tool: 'family'
      },
      {
        id: 'stipend', label: 'Help with caregiving costs', title: 'Monthly caregiver stipend',
        summary: 'VA may pay a stipend to an approved primary family caregiver. VA assesses the Veteran’s ongoing need for personal care.',
        step: 'Check the joint application requirements with the Veteran before you apply.',
        source: 'M66', link: 'Check caregiver program requirements', tool: 'family'
      },
      {
        id: 'coverage', label: 'Coverage for a spouse or child', title: 'CHAMPVA for family members',
        summary: 'Some spouses, children and survivors can get help with health costs. Eligibility for TRICARE rules out this coverage.',
        step: 'Check the VA requirements for your relationship to the Veteran.',
        source: 'M69', link: 'Check family CHAMPVA eligibility'
      },
      {
        id: 'caregiverCoverage', label: 'Coverage for a caregiver', title: 'CHAMPVA for primary caregivers',
        summary: 'VA may offer health coverage to a designated primary family caregiver who doesn’t qualify for another health plan.',
        step: 'Ask your VA caregiver support team to check your designation and other coverage options.',
        source: 'M68', link: 'Review primary caregiver benefits'
      }
    ]
  },
  housing: {
    question: 'What do you need help with at home?',
    choices: [
      {
        id: 'shelter', label: 'A safe place tonight or an eviction notice', title: 'Housing help right now',
        summary: 'VA counselors are available around the clock. You can call for yourself or someone else without proving eligibility first.',
        step: 'Call the National Call Center for Homeless Veterans now for local help.',
        source: 'H01', link: 'Find VA housing help and chat', phone: '877-424-3838'
      },
      {
        id: 'rent', label: 'Help paying rent', title: 'Help staying in your home',
        summary: 'Local partners may help low-income Veteran households at risk of losing housing, including people staying with friends or relatives.',
        step: 'Ask a local Supportive Services for Veteran Families provider about preventing eviction.',
        source: 'H11', link: 'Find VA housing support services'
      },
      {
        id: 'shower', label: 'A safer shower or permanent ramp', title: 'Permanent home changes',
        summary: 'The Home Improvements and Structural Alterations (HISA) program may help with medically necessary changes. Renters need the owner’s notarized consent.',
        step: 'Ask your VA care team about a prescription for the change before starting work.',
        source: 'H46', link: 'Review the VA HISA application'
      },
      {
        id: 'portable', label: 'A portable ramp or lift', title: 'Removable access equipment',
        summary: 'VA reviews portable ramps, stair glides and some lifts separately from permanent home changes.',
        step: 'Ask your VA care team for a Prosthetics assessment before buying equipment.',
        source: 'H47', link: 'Explore VA equipment services'
      },
      {
        id: 'adaptation', label: 'Adapt a long-term home', title: 'Disability housing grants',
        summary: 'VA offers grants for buying, building or changing a home for certain service-connected disabilities. Ownership rules vary by grant.',
        step: 'Compare the VA grant requirements for your planned home and the changes you need.',
        source: 'H41', link: 'Compare VA housing grants', tool: 'housing'
      },
      {
        id: 'temporary', label: 'Stay with family temporarily', title: 'Temporary Residence Adaptation (TRA)',
        summary: 'A TRA grant may help adapt a family member’s home for a temporary stay if you meet VA disability housing grant requirements.',
        step: 'Ask VA about the temporary stay and who owns the home before planning construction.',
        source: 'H43', link: 'Check VA temporary housing grants', tool: 'housing'
      }
    ]
  },
  survivor: {
    question: 'After a death, what would you like help with first?',
    choices: [
      {
        id: 'burial', label: 'Arrange a burial', title: 'Burial in a VA national cemetery',
        summary: 'VA can check eligibility and available dates for burial of a casket or cremated remains.',
        step: 'Call the National Cemetery Scheduling Office. Ask for help if you can’t find the discharge papers.',
        source: 'B01', link: 'Review VA burial arrangements', phone: '800-535-1117'
      },
      {
        id: 'burialCosts', label: 'Help paying for a funeral', title: 'Burial and funeral expenses',
        summary: 'VA may help with some costs if you paid for a Veteran’s burial and another organization won’t reimburse you. Filing rules depend on the circumstances of the death.',
        step: 'Keep the bills and proof of payment. Check the filing instructions for your situation promptly.',
        source: 'B07', link: 'Check VA burial allowances'
      },
      {
        id: 'dic', label: 'Compensation for a survivor', title: 'Dependency and Indemnity Compensation (DIC)',
        summary: 'A surviving spouse, child or parent may qualify for monthly payments. VA considers the circumstances of the death and your relationship.',
        step: 'Choose the spouse, child or parent section in VA’s guide to find the right application.',
        source: 'P12', link: 'Check VA survivor compensation'
      },
      {
        id: 'survivorPension', label: 'A pension on a limited income', title: 'VA Survivors Pension',
        summary: 'A surviving spouse or dependent child of a wartime Veteran may qualify. VA considers service, family circumstances, income and assets.',
        step: 'Check VA’s wartime service and financial requirements for your family.',
        source: 'P02', link: 'Review the VA Survivors Pension'
      },
      {
        id: 'deathClaim', label: 'A life insurance claim', title: 'Claim life insurance after a death',
        summary: 'The claim form depends on whose life was insured and which policy covered them.',
        step: 'Find the policy name on the coverage record and follow VA’s instructions for that policy.',
        source: 'I19', link: 'Find the VA insurance claim form'
      },
      {
        id: 'pendingClaim', label: 'Continue an open claim or appeal', title: 'Take over a pending claim',
        summary: 'Some survivors may request to continue a claim or appeal after the claimant dies. VA calls this substitution.',
        step: 'Check the filing deadline promptly and review VA Form 21P-0847.',
        source: 'P26', link: 'Request substitution with VA'
      }
    ]
  },
  notice: {
    question: 'What did you receive from VA?',
    choices: [
      {
        id: 'appeal', label: 'A benefits decision or I’m unsure', title: 'Help understanding a decision',
        summary: 'Your letter explains which review options and deadlines apply. An accredited Veterans Service Organization representative can help for free.',
        step: 'Check the date on the letter and contact an accredited representative promptly.',
        source: 'R01', link: 'Find an accredited representative'
      },
      {
        id: 'contested', label: 'A contested claim', title: 'Someone else claims the same benefit',
        summary: 'A contested claim involves people seeking a benefit only one can receive. The Board appeal window is short.',
        step: 'Check the appeal instructions in your decision letter today.',
        source: 'R08', link: 'Check VA contested claim instructions'
      },
      {
        id: 'board', label: 'A Board decision', title: 'After a Board appeal',
        summary: 'A court appeal and a claim with new evidence follow different rules. A remand sends the case back for more work.',
        step: 'Review the Board’s instructions with qualified help promptly to protect your options.',
        source: 'R09', link: 'Review options after a Board decision'
      },
      {
        id: 'treatment', label: 'A treatment decision', title: 'Request a clinical review',
        summary: 'If you disagree with a VA treatment decision, other medical professionals can review it through a clinical appeal.',
        step: 'Ask your VA facility’s patient advocate how to submit a written appeal as soon as possible.',
        source: 'R11', link: 'Read VA clinical appeal instructions'
      },
      {
        id: 'caregiverDecision', label: 'A caregiver program decision', title: 'Caregiver application review',
        summary: 'Your review options depend on when VA issued the decision on comprehensive caregiver assistance.',
        step: 'Find the decision date and check the matching caregiver review instructions promptly.',
        source: 'R12', link: 'Check VA caregiver review options'
      },
      {
        id: 'debt', label: 'A benefit overpayment letter', title: 'Dispute a VA benefit debt',
        summary: 'You can challenge an incorrect overpayment in writing. A prompt dispute may prevent collection while VA reviews it.',
        step: 'Check the debt letter today for the deadline and where to send your explanation.',
        source: 'R13', link: 'Dispute an overpayment with VA'
      },
      {
        id: 'bill', label: 'A medical bill or copay', title: 'Question a VA copay',
        summary: 'If a VA copay looks wrong, you can dispute the charge in writing. Timing can affect fees and collections.',
        step: 'Check who sent the bill. For a VA copay, contact your VA billing office promptly.',
        source: 'R14', link: 'Check VA copay dispute instructions'
      }
    ]
  }
}
