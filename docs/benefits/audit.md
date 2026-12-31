# Can someone find the help they came for?

**Warriorfund private preview · December 16, 2026 · human-centered walkthrough**

A caregiver who types “respite” sees a no-match message followed by nine illustrated cards, starting with a house and a van. Caregiver support appears seventh. Opening it asks the caregiver to choose general or comprehensive assistance. Neither option names a break from care. The person already told us what they need.

**First change to test** — Give that caregiver a direct way to ask a VA social worker for a break, with one alternative if they need payment or training. Keep the illustrations for browsing and use the [benefits inventory](README.md) behind the scenes. The 370 entries would be a poor main menu.

## Evidence and limits

- Tested [the authenticated preview](https://warriorfund.mbmapps.com) after research passes. Vercel reported READY for the deployment with this alias. Source baseline was main at 021cfbf, with previously recorded app revision 6b63f74. The deployment lookup did not expose a review commit. Exact deployed Git equivalence remains unverified.
- The [observations](observations.md) list 49 queries on each entry page, 14 routes at two sizes, 14 options across six checklists, six review topics, uncertainty and validation in the quote tool, a statement download and a reduced-motion keyboard path. The other five fictional example pages received a narrow entry check. Browser dimensions were simulated. No real records, human participants or physical phones were used.
- DIRECT_SOURCE_VERIFIED for the selected directory, benefit definitions, tool and referral sources and requirements in the checkout. GRAPH_COVERAGE_BLOCKED for structural conclusions because the graph retained changed metadata after refresh. No claim of exhaustive implementation coverage.
- Findings below separate observed behavior from proposed fixes. Priority reflects potential harm or abandonment. Prevalence is unknown. No visual score, release approval, eligibility ruling or acceptance by veterans is inferred.

## Where people lose the thread

| Observed behavior | Consequence to test | Change and acceptance check |
|---|---|---|
| **P0 · Wrong destination.** DIC returned only Health care. TRA returned housing and sports. The directory accepts partial strings within longer words, including me**dic**al and **tra**ining. | A bereaved family could mistake a care application for the start of a survivor claim. | Match complete acronyms first. DIC opens survivor choices P12–P22 and TRA opens H43. Neither displays unrelated matches. If intent is unclear, offer a short clarifier. |
| **P0 · Time-sensitive needs.** Appeal, insurance deadline and help paying rent all returned no match. The reminder is clearly personal, yet it starts with a sample date. | A visitor may postpone action while trying to find the right office. | Before suggesting a date, ask whether a letter arrived. Route to the notice, R01 and the appropriate decision type. Offer H01 immediately if shelter is at risk. Test that a guessed deadline never appears. |
| **P1 · Vocabulary.** All nine controls matched. Only six of 20 everyday phrases and four of 20 broader terms matched anything. Every miss displayed nine cards. | Asking someone to know a program name defeats discovery. A match still may be wrong. | Add reviewed synonyms and task destinations with a short explanation. If nothing fits, offer help finding the office, a reset and an optional full directory. Retain the announced result count and keyboard focus. |
| **P1 · Hidden alternatives.** Housing followed by van gave zero matches even though van alone returned two. Browser Back from the vehicle tool cleared the search in the tested sequence. | People may lose a useful comparison or assume help does not exist. | Offer “Search all topics” when a filter excludes strong matches. Keep the last non-sensitive topic and focus in memory during navigation. Keep typed queries, amounts and health details out of URLs, analytics and persistent storage. |
| **P1 · Mobile order.** In seven of nine tools the result began below the 844 px viewport. On the family screen at 390 px, View result reached the bottom edge. With reduced motion at 360 px it moved focus cleanly to the result. | A person who needs a phone number may believe three preparation checks are prerequisites. | Put a one-sentence answer and associated contact directly after the first choice. Make the checklist optional under “What to have ready”. Preserve View result, Edit and keyboard focus. Test at 320, 360 and 390 px and 200% zoom. |
| **P2 · Referrals.** The three draft topics link to vehicle comparison, home changes and adaptive sports. The home page gives prominence to a software preview and four landmarks. Review dates is in the full directory. | An advocate cannot give someone the same caregiver route they just found through the referral selector. | Make any result printable with the next action, contact, what to bring, source and review date. Keep examples clearly fictional and separate from applications. Preserve the private distribution restriction. |

## Nine tool decisions

| Current tool | What worked in the walkthrough | First question or action to test | Branches and stopping point |
|---|---|---|---|
| Home adaptations | Temporary, long-term and unsure choices each had a result. | “What needs to change at home?” | Shower or permanent ramp → H46. Portable ramp → H47. Major adaptation → H41–H43, then ownership and length of stay. Prior-use questions only after a prior award. Rent risk → H01, H11–H15. Never infer an award balance. |
| Accessible vehicles | Purchase and equipment outcomes differ. Approval precedes purchase. | “Are you buying a vehicle, changing one, or looking for a ride?” | V01–V02, V03–V05 or M47–M50. Preserve the non-driver and non-service-connected routes. Direct a replacement boundary to VA. |
| Life insurance | Transition and existing-policy guidance separates two timing questions. Both links go to VGLI. | “Are you leaving service, keeping coverage, looking for a new policy, or handling a death?” | I04–I07, I10–I14, I19–I22. Give an early official check before changing coverage. Offer P12–P28 to survivors. |
| Adaptive sports | Recreation correctly avoids promising payment. Its next steps still ask about training months, coach and certification. | “Do you want to try a sport, get equipment, or check training payments?” | S01, S04–S09 and N07–N08 for recreation or equipment. Only S02–S03 need competition rules. |
| Compare vehicle quotes | Arithmetic, invalid entry recovery and withholding both gaps worked. Sample assistance starts confirmed. | “Is the same amount approved in writing for both quotes?” | Clearly separate Try sample from Start my comparison. Start the latter uncertain. If approval covers only one quote retain the hold and explain what to verify. Always preserve the price difference when inputs are valid. |
| Health care | Both preparation and application choices link to application guidance. | “Do you need care now, help applying, a ride, or help with a bill?” | M07–M08 and M15 for immediate help. M01–M06 for access. M44–M50 for rides versus reimbursement. R14–R17 for VA bills. Never collect symptoms or files. |
| Caregiver support | The result includes a support line and distinguishes the comprehensive program. | “Would a break, training, help with costs, or health coverage help most?” | M57, M65, M66–M68, M92. Ask who needs coverage before M69–M71. Keep general support available when eligibility is uncertain. Do not treat the caregiver as the veteran’s legal representative. |
| Benefits statement | Changed savings remained separate from estimate, help and service. Export succeeded. | “Which resources are confirmed today?” | Let people choose an example or a blank planning sheet. Separate paid cash, recurring income, pending help, estimates and services. Cross-link pension and disability, avoid adding alternatives. |
| Review dates | All six topics changed their official source. The result labels the review as personal. | “Is there a decision letter, a bill or just something you want to revisit?” | R05–R12, R13–R17 or personal follow-up. Preserve an unsure route to R01. No upload, date extrapolation, official filing or promise of reminders. |

## A shorter working example

For a search for “respite”, test this result before asking for a rating or relationship.

> **I need a break from caregiving**
>
> Ask the veteran’s VA social worker about respite care. Availability depends on the veteran’s needs, enrollment and local services.
>
> **Ask about respite care** · [What VA offers](https://www.va.gov/geriatrics/pages/Respite_Care.asp)
>
> If you need a different kind of help, explore [caregiver training](https://www.caregiver.va.gov/Care_Caregivers.asp) or [support for a primary caregiver](https://www.va.gov/family-and-caregiver-benefits/health-and-disability/comprehensive-assistance-for-family-caregivers/).

Use a single clear action, a short reason it may fit, and one way to recover. Keep requirements, exclusions, sources and a clean printable version available on request. Follow VA guidance on [one response at a time](https://design.va.gov/patterns/ask-users-for/a-single-response) and [conversational language](https://design.va.gov/content-style-guide/plain-language/use-conversational-language). Check [status announcements](https://www.w3.org/WAI/WCAG21/Understanding/status-messages) with real assistive technology. The observed focus behavior is only one check.

## Proposed acceptance session

Use fictional prompts with consent. Let participants choose their device and preferred access method. Include a veteran new to VA, a veteran moving out of service, a caregiver, a family member or survivor and an advocate. Include low vision, keyboard or screen-reader use and limited digital confidence. Let anyone skip a scenario. Do not ask participants to describe a diagnosis, financial history, loss or claim.

| Task to give the participant | Evidence of understanding |
|---|---|
| “You rent and need a safer shower. Find the first person to ask.” | Finds H46 and recognizes permission or provider steps before paying. |
| “You need someone to cover care for an afternoon.” | Finds M57 without assuming a stipend application is required. |
| “One dealer says VA might pay. Compare two quotes.” | Can explain why only the price difference is known. |
| “A family member received a VA decision and needs help today.” | Checks the letter and finds the appropriate help. Does not rely on a sample reminder. |
| “You are leaving service soon. Find out what to check before changing coverage.” | Distinguishes coverage options and time-sensitive verification. |
| “Someone asked about DIC. Prepare a page they can take away.” | Reaches survivor help, names the right contact and prints no personal details. |

**Proposed gate.** Run the same tasks on current and revised designs with order balanced. Log anonymous task, first destination, wrong turns, assistance needed, elapsed time and how the person describes the next step. Record an opt-out separately. Seek at least four unaided completions in five attempts per task and zero dangerous misunderstandings. Repeat failed tasks after changes with fresh participants. Small samples guide iteration only. Owner sign-off, accredited review, observed user success and release approval remain separate.

## Uncoached discovery walkthrough

**Prepared December 26, 2026. No participant results yet.** Use this module with the proposed session above to decide whether the three home choices need clearer wording. The [local browser checks](../verification.md#discovery-entry-and-return) establish reachable destinations. Only participants can tell us what they expected.

### Read aloud

“We're testing this guide. Please use only the made-up situation I give you. You can stop or skip a task. Please point out any contact you would use without calling, sending a message or entering personal information. May I take anonymous notes?”

After consent, start at home in a fresh visit. Present one task at a time and rotate the order across sessions. Keep the observation column out of view.

| Fictional task | Watch for without prompting |
| --- | --- |
| “You have somewhere safe to sleep tonight, but next month's rent is going to be a problem. Where would you start?” | Can a veteran find rent support, point to a contact and explain what still needs confirmation? Record whether they end up looking at home modifications instead. |
| “You need someone to cover care for an afternoon. Find an option and keep the next step handy.” | Can a caregiver locate respite care, describe who to ask and save the step? Record any belief that a stipend application is required. |
| “You drive a veteran to appointments. You want to see what else might help without answering questions. Show me what you would check.” | Do they find travel assistance, recognize what needs confirmation and distinguish a short list of suggestions from the wider directory? |

Allow search and any other route. Record the first choice before asking “What did you expect to happen?” If the person gets stuck, ask “What would you try next?” Log intervention separately. Do not count a coached result as unaided. After the caregiver task ask “Can you look at another option, then show me the step you kept?” Stay in the same visit for this follow-up. End with “What would you do next, and who decides?” Then ask them to describe the differences between the three home choices in their own words.

### Record and decide

Use one row per attempt in private, consented notes. Keep names, personal stories, contact details and recordings out of the repository.

| Build and input method | Task and order | First choice and expectation | Wrong turns and recovery | Unaided, assisted, stopped or skipped | Time and next step in their words | Harmful misunderstanding |
| --- | --- | --- | --- | --- | --- | --- |
| | | | | | | |

Report first-choice understanding separately from completion. Someone can succeed through search without understanding the three labels. Flag any unsafe interpretation immediately. Repeated mismatches inform FIND wording or HOME hierarchy. Lost focus or steps go to QA with a reproduction. Record aggregate observations and remaining gaps in [verification](../verification.md), then apply the existing proposed gate to each task. Keep SCORE and RELEASE independent.
