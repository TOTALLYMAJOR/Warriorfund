# Private preview observations

Measured December 16, 2026 in authenticated Chrome on [Warriorfund](https://warriorfund.mbmapps.com). Synthetic inputs only. See [assessment and acceptance checks](audit.md). These results describe this run. No participant data or session replay was collected.

## Search benchmark

Run each literal query with no category filter on both / and /tools at 390 × 844. Wait for the result heading to echo the text. Read the tile destinations in order. When the heading says no matches, the app displays every tool. That fallback counts as zero matches. Confirm the URL is unchanged. Both pages agreed on all 49 probes. Each short destination name below follows /tools/. The final column is a proposed destination or clarifier, including official referrals for needs outside the private tools.

| Query | Observed matches | Proposed route in the [guide](README.md) |
|---|---|---|
| SAH | housing | H41–H42 |
| van | auto, purchase | V01–V05, vehicle comparison |
| VGLI | insurance | I04 |
| rugby | adaptive-sports | S01–S02 |
| vehicle quotes | purchase | Compare only confirmed assistance |
| health care | care, family | M01–M09 |
| caregiver | family | M57, M65–M68 |
| statement | statement | Separate confirmed and uncertain resources |
| review dates | review | R05–R12 if a notice exists, otherwise personal follow-up |
| ramp | housing, auto | H46–H47, V03 if vehicle |
| wheelchair ramp | housing, auto | H46–H47, V03 if vehicle |
| shower | None | H46 |
| portable ramp | None | H47 |
| living with family | None | H43 or H42 depending on permanence |
| adapt my van | None | V03–V05 |
| vehicle lift | auto | V03–V04 |
| second car | None | V02 |
| wheelchair rugby | adaptive-sports | S01–S02 |
| life insurance | insurance | I01–I34 |
| caregiver stipend | None | M66–M67 |
| respite | None | M57, M65 |
| mileage | None | M44–M46 |
| dental | None | M22–M32 |
| medical bill | None | R14–R17 for VA, identify other issuer first |
| apply for care | care | M01 |
| save a reminder | None | Personal review, no automatic alert |
| appeal | None | R01, R05–R12 |
| help paying rent | None | H01, H11–H14 |
| home loan | None | H23–H32 |
| HISA | None | H46 |
| TRA | housing, adaptive-sports | H43 only |
| SHA | housing | H42 |
| SGLI | insurance | I01, I04–I07 |
| VALife | None | I10–I11 |
| VMLI | None | I14 or H45 |
| CHAMPVA | None | M68–M71 |
| PCAFC | None | M66–M68, M92–M93 |
| SSVF | None | H11–H14 |
| HUD-VASH | None | H15–H16 |
| GI Bill | None | E01–E31 |
| VR&E | None | W01–W09 |
| DIC | care | P12–P22 |
| pension | None | P01–P08 |
| burial | None | B01–B22 |
| service dog | None | V11–V12 |
| clothing allowance | None | V13 or D07 |
| transportation | None | M47–M50 or V01–V05 |
| prosthetics | None | V06–V10, M38 |
| insurance deadline | None | I04, I06–I07 or R10 depending on notice |

The first nine are familiar tool terms, the next 20 are everyday phrases and the last 20 are program names or broader needs. Hits were 9, 6 and 4 respectively. “DIC” went only to care. “TRA” included sports. The test set deliberately contains hard cases. Match counts alone do not establish relevance, task completion or how often real users type these terms.

## Screen measurements

For each direct load, wait for network idle and a brief settling interval. Read the top of the first input or select and the result panel relative to the viewport. These are initial CSS pixel offsets, rounded to nearest pixel. A negative result or missing control is shown as a dash. The page width equalled its viewport width in each of these 28 loads.

| Route | First field on 390 × 844 | Result on 390 × 844 | Result on 1280 × 900 |
|---|---:|---:|---:|
| / | 263 | – | – |
| /tools | 181 | – | – |
| /tools/housing | 422 | 949 | 328 |
| /tools/auto | 445 | 971 | 308 |
| /tools/insurance | 417 | 918 | 308 |
| /tools/adaptive-sports | 440 | 967 | 308 |
| /tools/purchase | 531 | 994 | 353 |
| /tools/care | 390 | 917 | 296 |
| /tools/family | 414 | 915 | 308 |
| /tools/statement | 476 | 666 | 308 |
| /tools/review | 390 | 678 | 308 |
| /resources | 304 | – | – |
| /software | 392 | – | – |
| /software/claims | 525 | – | – |

## Choice and recovery checks

In a fresh preview session, check the first item of the initial option in each of the six checklist tools. Select each alternative. Its count began at zero, switching back restored the original check and Reset cleared it. Below is the observed first instruction for each option. Review used a date instead of a checklist. It changed the destination with the topic.

| Tool | Option | First instruction or result | External target |
|---|---|---|---|
| housing | My long-term home | Ask VA to compare Specially Adapted Housing (SAH) and Special Home Adaptation (SHA). Confirm ownership and the proposed changes. | [Source](https://www.va.gov/housing-assistance/disability-housing-grants/) |
| housing | A family member’s home temporarily | Ask about Temporary Residence Adaptation (TRA) and how it relates to SAH or SHA. Request a separate review of temporary housing history. | [Source](https://www.va.gov/housing-assistance/disability-housing-grants/) |
| housing | I’m unsure | Describe who owns the home and how long you expect to stay. Ask VA which housing program applies. | [Source](https://www.va.gov/housing-assistance/disability-housing-grants/) |
| auto | Vehicle purchase | Ask about the vehicle allowance and confirm how the seller will submit an itemized invoice. | [Source](https://www.va.gov/disability/eligibility/special-claims/automobile-allowance-adaptive-equipment/) |
| auto | Adaptive equipment | Ask which modifications and installation costs VA can authorize separately from the vehicle price. | [Source](https://www.va.gov/disability/eligibility/special-claims/automobile-allowance-adaptive-equipment/) |
| insurance | Transition from service | Ask about moving from Servicemembers’ Group Life Insurance (SGLI) to VGLI. Check the application window and health evidence period separately. | [Source](https://www.va.gov/life-insurance/options-eligibility/vgli/) |
| insurance | Existing VGLI policy | Check your current coverage, beneficiary information and payment notices directly with your insurer. | [Source](https://www.va.gov/life-insurance/options-eligibility/vgli/) |
| adaptive-sports | Paralympic training | Ask which training standards and competitions apply to the sport, including wheelchair rugby. | [Source](https://department.va.gov/veteran-sports/training-allowance/) |
| adaptive-sports | Olympic team participation | Ask who can verify team selection and the competition schedule. | [Source](https://department.va.gov/veteran-sports/training-allowance/) |
| adaptive-sports | Recreation or an invitation | Ask the program coordinator whether this activity is on a recognized training pathway. An invitation alone cannot confirm an allowance. | [Source](https://department.va.gov/veteran-sports/training-allowance/) |
| care | Prepare my documents | Use the VA preparation guide to identify which service and insurance information you need. Keep the documents with you. | [Source](https://www.va.gov/health-care/how-to-apply/) |
| care | Find the application | Open the official VA link below to start the health benefits application or compare phone, mail and in-person options. | [Source](https://www.va.gov/health-care/how-to-apply/) |
| family | Training and general support | Ask about the Program of General Caregiver Support Services for education, skills training and peer support. | [Source](https://caregiver.va.gov/) |
| family | Comprehensive assistance | Ask the local team about a separate application and assessment for the Program of Comprehensive Assistance for Family Caregivers. | [Source](https://caregiver.va.gov/) |
| review | Applying for VA health care | Review Applying for VA health care. Check for updates and confirm the next step with the agency. | [Source](https://www.va.gov/health-care/how-to-apply/) |
| review | Disability housing grants | Review Disability housing grants. Check for updates and confirm the next step with the agency. | [Source](https://www.va.gov/housing-assistance/disability-housing-grants/) |
| review | Vehicle purchases and equipment | Review Vehicle purchases and equipment. Check for updates and confirm the next step with the agency. | [Source](https://www.va.gov/disability/eligibility/special-claims/automobile-allowance-adaptive-equipment/) |
| review | VGLI eligibility and existing coverage | Review VGLI eligibility and existing coverage. Check for updates and confirm the next step with the agency. | [Source](https://www.va.gov/life-insurance/options-eligibility/vgli/) |
| review | Monthly training allowance | Review Monthly training allowance. Check for updates and confirm the next step with the agency. | [Source](https://department.va.gov/veteran-sports/training-allowance/) |
| review | Caregiver Support Program | Review Caregiver Support Program. Check for updates and confirm the next step with the agency. | [Source](https://caregiver.va.gov/) |

- Compare quotes at 48,500 and 52,750 with 8,500 cash and 18,000 assistance. Observed a 4,250 difference and gaps of 22,000 and 26,250. Uncheck confirmation and both gaps are withheld. Put abc in quote A and see the error state. Restore the amount and uncertainty remains. Reset restores the confirmed example.
- Change statement savings to 4,200. Result displays 4,200 separately from estimated cost 12,500, unconfirmed assistance and a service. Download produced statement-summary.txt of 660 bytes. Reload restored the example value of 8,500. No claim about every export format or device.
- At 360 × 800 with reduced motion, filter by Housing then search van. Observed all nine fallback cards. Clear restored search focus. Search van and press Enter, Tab, Tab, Enter. The keyboard reached Clear filters, then Accessible vehicles and opened /tools/auto. Browser Back restored the unfiltered list with an empty search box in this run.
- At that width, Comprehensive assistance then View result focused the result panel around 12 pixels below the top. Cycling through the three referral options linked to purchase, housing and adaptive sports. Medical, property, legal, grants and household examples opened at width 360 and displayed fictional context. Claims was among the 14 routes above. This checked entry points only. Full record workflows remain untested in this pass.
- On mobile, observed no cross-origin request, non-GET request, /api/ call or uncaught page error in the monitored scenarios. Network observation covered these scenarios only. No external application was submitted.
