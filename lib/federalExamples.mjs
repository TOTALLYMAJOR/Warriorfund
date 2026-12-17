// Browse-only federal examples. The review cutoff is not a statutory end date.
// Group only identical conditions with the same source and review window.
export const reviewed='2026-12-17'
const entries=new Map()
function register(ids,kind,basis,value,note,through,source,reference=''){
  for(const id of ids.split(' ')){
    if(entries.has(id))throw Error('Duplicate financial example '+id)
    entries.set(id,{id,kind,basis,value,note,through,source,reference})
  }
}

register("B01", "fee", "VA national cemetery", "No charge for the site, opening, closing and care",
  "Eligibility and space required. Other funeral costs are separate.", "2027-03-16",
  "https://www.cem.va.gov/burial-memorial-benefits/")
register("B11", "fee", "VA-furnished memorial", "No charge for an approved headstone or marker",
  "Private cemetery installation can cost extra.", "2027-03-16",
  "https://www.cem.va.gov/burial-memorial-benefits/")
register("B12", "fee", "VA-furnished medallion", "No charge for an approved medallion",
  "Private installation charges may apply. Check restrictions on combining with a marker.", "2027-03-16",
  "https://www.cem.va.gov/burial-memorial-benefits/")
register("B13", "fee", "VA commemorative urn or plaque", "No charge for an approved item",
  "Choosing this can rule out a VA marker or VA national cemetery burial. Placing remains in an urn is a separate cost.", "2027-03-16",
  "https://uscode.house.gov/us/usc/119-118/t38/s2306/")
register("B14", "fee", "VA burial flag", "No charge for an approved flag",
  "Eligibility and recipient rules apply. Other funeral costs are separate.", "2027-03-16",
  "https://www.cem.va.gov/burial-memorial-benefits/")
register("B15", "fee", "Presidential Memorial Certificate", "No certificate fee",
  "For an eligible deceased veteran. Confirm service records before requesting.", "2027-03-16",
  "https://www.cem.va.gov/burial-memorial-benefits/")
register("B16", "fee", "Military funeral honors", "No ceremony fee",
  "For eligible veterans. Other funeral expenses are separate.", "2027-03-16",
  "https://www.militaryonesource.mil/military-funeral-honors/info-for-families/frequently-asked-questions-about-military-funeral-honors/")
register("C09", "fee", "SBA example · new centers in Alaska, Florida and Louisiana", "No counseling fee",
  "Confirm local opening dates and availability. Other providers may differ.", "2027-03-16",
  "https://legacy.sba.gov/article/2026/09/25/sba-announces-49m-grant-awards-expand-vboc-network")
register("C10", "amount", "Earnings record only · 1978–2001", "Up to $1,200 in yearly wage credits",
  "No direct payment. Adds $100 per $300 of qualifying basic pay to earnings history. Service length rules apply.", "2027-03-16",
  "https://www.ssa.gov/benefits/retirement/planner/military.html")
register("C11", "amount", "Lifeline broadband discount · one per household", "Up to $9.25/month",
  "Participating provider applies the discount. VA pension or survivors benefits may qualify. Voice-only and Tribal rates differ.", "2027-03-16",
  "https://www.govinfo.gov/content/pkg/CFR-2025-title47-vol3/xhtml/CFR-2025-title47-vol3-part54-subpartE.html")
register("C12", "amount", "2026 ELAP cost input only · livestock or feed transport", "$3.75 per mile per truckload, not a reimbursement rate",
  "This national average is an input, not a payment rate. Eligible miles, disaster and expense share determine assistance.", "2026-12-31",
  "https://www.fsa.usda.gov/Internet/FSA_Notice/elap_27.pdf#page=3")
register("C13", "amount", "Possible NAP service fee waiver", "$325 per crop",
  "Qualifying veteran producers file CCC-860. Standard fees are capped at $825 per administrative county and $1,950 overall. Premiums are separate.", "2027-03-16",
  "https://www.fsa.usda.gov/sites/default/files/2025-08/FSA_NAP_NoninsuredCropDisasterAssistance_Factsheet_508_25.pdf#page=2")
register("C16", "amount", "Possible dairy coverage fee waiver", "$100/year",
  "Veteran producer status must be verified. Higher coverage may still carry premiums.", "2027-03-16",
  "https://www.fsa.usda.gov/sites/default/files/2026-01/FSA_DMC_012026v2.pdf#page=1")
register("C17", "amount", "Possible catastrophic crop insurance fee waiver", "$655 per crop per county",
  "Standard CAT fee unless special provisions differ. Request a waiver under the policy’s veteran farmer or rancher definition.", "2027-03-16",
  "https://www.rma.usda.gov/sites/default/files/insurance-plans/Catastrophic-Risk-Protection-20-CAT.pdf#page=3")
register("C18", "amount", "USDA beginning farmer illustration · part of the contract", "$1,136.20 example advance",
  "Illustration only. USDA uses 40 acres at $56.81 per acre with a 50% advance. Qualifying veterans can request an advance. Return unused funds within 90 days.", "2027-03-16",
  "https://www.nrcs.usda.gov/resources/guides-and-instructions/eqip-advance-payment-option")
register("D06", "amount", "Approved individual unemployability · veteran alone", "$4,080.37/month",
  "Example at the 100% rate without dependents. Replaces the basic payment.", "2027-11-30",
  "https://www.va.gov/disability/compensation-rates/veteran-rates/", "https://www.va.gov/disability/eligibility/special-claims/unemployability/")
register("D08", "amount", "Temporary total recovery example · veteran alone", "$4,080.37/month",
  "Only during an approved temporary 100% period without dependents. Replaces the basic payment.", "2027-11-30",
  "https://www.va.gov/disability/compensation-rates/veteran-rates/", "https://www.va.gov/disability/eligibility/special-claims/temporary-increase-after-surgery-or-cast/")
register("D12", "amount", "Example · additional child under 18 at 30%", "$33/month",
  "For each additional qualifying child after the first at this rating. Other ratings differ.", "2027-11-30",
  "https://www.va.gov/disability/compensation-rates/veteran-rates/")
register("D15", "amount", "SMC-S example · veteran alone", "$4,567.24/month",
  "Includes basic compensation. The VA level and dependents affect the rate.", "2027-11-30",
  "https://www.va.gov/disability/compensation-rates/special-monthly-compensation-rates/")
register("D20", "amount", "Spina bifida · levels I–III", "$446 to $2,569/month",
  "For a qualifying child. VA determines the severity level.", "2027-11-30",
  "https://www.va.gov/disability/compensation-rates/birth-defect-rates/")
register("D21", "amount", "Other covered birth defects · levels I–IV", "$209 to $2,569/month",
  "For qualifying children of women who served in Vietnam. Severity sets the rate.", "2027-11-30",
  "https://www.va.gov/disability/compensation-rates/birth-defect-rates/")
register("E02", "amount", "Yellow Ribbon example · school contributes $2,000", "$2,000 example VA match",
  "Participating schools set limits. The match is restricted to remaining eligible costs and goes to the school.", "2027-03-16",
  "https://www.va.gov/resources/yellow-ribbon-program-faqs/")
register("E07", "amount", "Private college · net tuition and mandatory fees", "Up to $30,908.34 per academic year",
  "Paid to the school. Other training and public schools use different rules.", "2027-07-31",
  "https://www.va.gov/family-and-caregiver-benefits/education-and-careers/fry-scholarship/rates/")
register("E10", "amount", "Post-9/11 GI Bill · qualifying rural move", "$500 once",
  "County with six or fewer people per square mile. In-person attendance must require a move of at least 500 miles or flying when ground travel is unavailable.", "2027-07-31",
  "https://www.va.gov/education/benefit-rates/post-9-11-gi-bill-rates/")
register("E12", "limit", "MGIB Active Duty tuition gap", "Up to the remaining course cost",
  "Only the eligible balance after DoD tuition assistance. Uses education entitlement.", "2027-03-16",
  "https://www.va.gov/education/about-gi-bill-benefits/how-to-use-benefits/tuition-assistance-top-up/")
register("E13", "limit", "Accelerated tuition payment", "60% of eligible tuition and fees",
  "Replaces monthly benefits for approved high-cost programs. Excludes Post-9/11 GI Bill and DEA.", "2027-03-16",
  "https://www.va.gov/education/about-gi-bill-benefits/how-to-use-benefits/accelerated-payments/")
register("E15", "amount", "Work-study benchmark · higher state minimum applies", "$7.25/hour",
  "Higher of federal and state minimum wages for approved work-study hours. A school may supplement the rate.", "2027-03-16",
  "https://www.va.gov/education/about-gi-bill-benefits/how-to-use-benefits/work-study/", "https://www.dol.gov/general/topic/wages/minimumwage")
register("E16", "amount", "Post-9/11 GI Bill · approved license or certification test", "Up to $2,000 per test",
  "Actual eligible exam fees use entitlement. Preparation courses have separate rules.", "2027-07-31",
  "https://www.va.gov/education/benefit-rates/post-9-11-gi-bill-rates/")
register("E22", "amount", "Private school · net tuition and mandatory fees", "Up to $30,908.34 per academic year",
  "School payment for eligible training. Other settings have separate rules.", "2027-07-31",
  "https://www.va.gov/education/benefit-rates/vet-tec-2-rates/")
register("E24", "limit", "Public school tuition", "Possible difference between resident and nonresident rates",
  "Eligible students should verify residence and program requirements with their school.", "2027-03-16",
  "https://www.va.gov/resources/in-state-tuition-rates-under-the-veterans-choice-act/")
register("E25", "amount", "Montgomery GI Bill contribution refund", "Up to $1,200",
  "Prorated for unused entitlement. Requires exhausting Post-9/11 benefits with a housing allowance on the final day. Buy-Up excluded.", "2027-03-16",
  "https://www.va.gov/resources/montgomery-gi-bill-refunds/")
register("E29", "amount", "SpouseWorks scholarship ceiling", "Up to $4,000",
  "For eligible military spouses and approved credentials, associate degrees or qualifying continuing education.", "2027-03-16",
  "https://www.militaryonesource.mil/benefits/spouseworks-scholarship/")
register("E31", "limit", "VEAP · personal contributions only", "Refund limited to the unused balance",
  "A refund forfeits associated education benefits. Confirm the account before requesting it.", "2027-03-16",
  "https://www.vba.va.gov/pubs/forms/24-5281.pdf#page=1")
register("F02", "amount", "Outer burial receptacle · 2026 interment", "$387 once",
  "For a qualifying private purchase in place of a government liner in a VA national or eligible grant-funded cemetery. Interment year controls.", "2026-12-31",
  "https://www.govinfo.gov/content/pkg/FR-2026-02-11/pdf/2026-02776.pdf")
register("F03", "amount", "Chapter 35 · full-time special restorative training", "$1,621/month",
  "Only special restorative training. Uses the same entitlement as other Chapter 35 benefits.", "2027-09-30",
  "https://www.va.gov/education/benefit-rates/chapter-35-rates/")
register("F04", "fee", "Approved vocational plan for a qualifying child", "No participant cost for approved services",
  "Excludes a subsistence allowance and generally excludes room and board.", "2027-03-16",
  "https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol2/xhtml/CFR-2025-title38-vol2-part21-subpartM.html")
register("F06", "amount", "Repayable energy improvements loan increase", "Up to $6,000 financed",
  "Document improvement costs. For the higher tier, the lender must certify projected energy savings exceed added costs.", "2027-03-16",
  "https://news.va.gov/148268/ever-heard-vas-energy-efficient-mortgages/")
register("F07", "fee", "VA preventive tests and immunizations", "No copay",
  "Treatment during the same visit may have a charge.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("F08", "fee", "VA inpatient care · service-connected rating of 10% or more", "No inpatient copay",
  "Other services may have separate costs.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("F09", "amount", "VA medication copay ceiling", "$700 per calendar year",
  "Limits qualifying medication copays only. This is a spending cap, not a payment.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("F10", "fee", "Routine VA lab tests and X-rays", "No copay",
  "Specialized tests such as MRI can have different rules.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("F11", "fee", "Eligible outpatient mental health care", "No copay for first 3 visits per calendar year",
  "Shared across eligible visits with qualified providers at VA or in its community care network.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("F14", "fee", "VA health identification card", "No card fee",
  "For enrolled veterans. The card has no cash value.", "2027-03-16",
  "https://news.va.gov/wp-content/uploads/sites/3/2016/03/VHIC_Fact_Sheet_020215a.pdf")
register("F19", "fee", "inTransition mental health coaching", "No coaching fee",
  "Subsequent treatment costs are separate.", "2027-03-16",
  "https://www.health.mil/inTransition?type=Articles")
register("F20", "fee", "Arlington · eligible interment or inurnment", "No cemetery fee",
  "Vaults, preparation, transportation and caskets may cost extra.", "2027-03-16",
  "https://www.arlingtoncemetery.mil/Funerals/Scheduling/Costs")
register("F24", "limit", "Space-available flights", "Usually no airfare",
  "Seats are not guaranteed. Check terminal charges, route rules and backup transportation costs.", "2027-03-16",
  "https://www.militaryonesource.mil/benefits/space-a-travel/")
register("F25", "fee", "Andersonville · eligible burial", "No fee to open and close a grave",
  "Separate funeral arrangements can cost extra.", "2027-03-16",
  "https://www.nps.gov/ande/planyourvisit/anc_preplanning.htm")
register("F26", "amount", "National Park Service · grave liner installation", "Up to $500 per installation",
  "Actual eligible installation expenses only. Liner purchase is separate. Ask the superintendent before using a private alternative. Do not add the VA cemetery allowance.", "2027-03-16",
  "https://www.nps.gov/subjects/policy/upload/DO_61_1-12-2021.pdf#page=5")
register("F27", "fee", "MilTax software and consultations", "No service fee",
  "Eligible recent veterans within 365 days after separation or retirement. Taxes owed are separate.", "2027-03-16",
  "https://www.militaryonesource.mil/financial-legal/taxes/miltax-military-tax-services/")
register("H09 M51 M56 M57 M61", "fee", "Extended care · shared 21-day exemption", "No copay for first 21 days in 12 months",
  "The 21 days are shared across eligible extended care services. Later charges depend on finances and setting. Care limits still apply.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("H23", "limit", "VA-backed purchase · repayable financing", "No down payment in many cases",
  "Subject to lender, appraisal and entitlement requirements. The loan is repayable and closing costs may apply.", "2027-03-16",
  "https://www.va.gov/housing-assistance/home-loans/")
register("H25", "limit", "Native American Direct Loan · financing", "No down payment in most cases",
  "Loan limits and credit rules apply. Repayment, closing costs and a funding fee may still apply.", "2027-03-16",
  "https://www.va.gov/housing-assistance/home-loans/loan-types/native-american-direct-loan/")
register("H26", "limit", "Refinancing · potential savings", "Lower interest or monthly payments may be possible",
  "Compare fees, loan length and total interest. A lower payment can still increase total cost.", "2027-03-16",
  "https://www.va.gov/housing-assistance/home-loans/loan-types/interest-rate-reduction-loan/")
register("H30", "amount", "Example · possible VA funding fee avoided", "$2,850 fee on a $190,000 loan",
  "VA’s first-use purchase example with 5% down and a 1.5% fee. Only a confirmed exemption avoids that fee. Refund rules and other closing costs are separate.", "2027-03-16",
  "https://www.va.gov/housing-assistance/home-loans/funding-fee-and-closing-costs/")
register("H44", "limit", "Disaster assistance ceiling", "Lesser of uninsured repair costs or applicable grant limit",
  "VA determines reasonable repair or replacement costs after available insurance. Requires a previously adapted home and qualifying disaster.", "2027-03-16",
  "https://uscode.house.gov/us/usc/t38/s2109/")
register("I18", "amount", "Terminal illness · early insurance payment", "$5,000 increments, up to 50% of coverage",
  "Reduces the later death benefit. Confirm the eligible policy and medical certification.", "2027-03-16",
  "https://www.va.gov/life-insurance/totally-disabled-or-terminally-ill/")
register("I21", "fee", "Beneficiary counseling and online will preparation", "No service fee",
  "For recipients of a qualifying VA life insurance payment.", "2027-03-16",
  "https://www.va.gov/life-insurance/va-financial-counseling-and-online-will-preparation/")
register("I23", "amount", "Existing policy · base face value", "Up to $10,000",
  "Closed to new applicants. Verify the existing policy.", "2027-03-16",
  "https://www.benefits.va.gov/insurance/usgli.asp")
register("I24", "amount", "Existing policy · base face value", "Up to $10,000",
  "Closed to new applicants. Verify the existing policy. Paid-up additions may be separate.", "2027-03-16",
  "https://www.benefits.va.gov/insurance/nsli.asp")
register("I25", "amount", "Existing policy · base face value", "Up to $10,000",
  "Closed to new applicants. Verify the existing policy. Paid-up additions may be separate.", "2027-03-16",
  "https://www.benefits.va.gov/insurance/vsli.asp")
register("I26", "amount", "Existing policy · base face value", "Up to $10,000",
  "Closed to new applicants. Verify the existing policy. Paid-up additions may be separate.", "2027-03-16",
  "https://www.benefits.va.gov/insurance/vri.asp")
register("M01", "fee", "VA health care enrollment", "No monthly premium",
  "Some visits and prescriptions have copays.", "2027-03-16",
  "https://www.va.gov/HEALTHBENEFITS/resources/publications/10-185_HCBO_2026.pdf#page=8")
register("M06", "limit", "Approved care outside VA", "VA may pay the community provider",
  "Get VA approval before scheduling. Copays may apply and authorization is specific to the care.", "2027-03-16",
  "https://www.va.gov/resources/eligibility-for-community-care-outside-va/")
register("M07", "fee", "Approved urgent care · VA priority groups 1–5", "No copay for first 3 visits per calendar year",
  "Requires enrollment, VA care within 24 months and an approved provider. Later visits generally cost $30.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("M13", "fee", "VA care for a rated service-connected disability", "No copay for related care",
  "Unrelated treatment may have separate costs.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("M18", "fee", "VA care related to military sexual trauma", "No copay",
  "Applies to related counseling and treatment only.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("M19", "fee", "VA readjustment counseling", "No counseling copay",
  "Separate medical services may have costs.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("M20", "fee", "VA bereavement counseling", "No counseling fee",
  "For eligible survivors receiving covered services.", "2027-03-16",
  "https://www.va.gov/burials-memorials/bereavement-counseling/")
register("M21", "fee", "Vet Center alcohol and drug assessment", "No assessment fee",
  "For eligible combat veterans and families. Other treatment may have costs.", "2027-03-16",
  "https://www.va.gov/health-care/health-needs-conditions/mental-health/")
register("M22", "fee", "Class IV VA dental care · non-temporary 100% rating", "No charge for covered care",
  "Example for qualifying service-connected ratings only. Other eligibility classes differ.", "2027-03-16",
  "https://benefits.va.gov/BENEFITS/derivative_sc.asp", "https://www.va.gov/health-care/about-va-health-benefits/dental-care/")
register("M34", "limit", "Qualifying VA eyeglasses", "VA covers approved glasses",
  "Ask VA to verify the clinical or service criteria. Other purchases are separate.", "2027-03-16",
  "https://www.va.gov/health-care/about-va-health-benefits/vision-care/")
register("M35", "fee", "Blind rehabilitation · approved assistive devices", "No equipment charge",
  "Only VA-prescribed equipment for approved participants. Separate care can cost extra.", "2027-03-16",
  "https://rehab.va.gov/PROSTHETICS/blindrehab/About_Blind_Rehabilitation_Service.asp")
register("M37", "fee", "VA-fitted hearing aids", "No device charge",
  "Requires a VA audiologist’s recommendation and fitting. Visits are separate.", "2027-03-16",
  "https://rehab.va.gov/PROSTHETICS/psas/Hearing_Aids.asp")
register("M47", "fee", "Veterans Transportation Service", "No fare",
  "Only for eligible VA rides where available.", "2027-03-16",
  "https://www.ruralhealth.va.gov/RURALHEALTH/enterprise-wide-initiatives/Transportation/Veterans-Transportation-Service-VTS.asp")
register("M50", "fee", "Highly rural transportation", "No participation fee",
  "Only in served areas. Grants go to providers.", "2027-03-16",
  "https://news.va.gov/press-room/va-announces-7m-in-rural-veteran-transportation-services-grants/")
register("M58", "fee", "Standard VA telehealth · some home visits excluded", "No copay",
  "Additional in-home video visits can carry a copay.", "2027-03-16",
  "https://www.va.gov/GERIATRICS/pages/Telehealth.asp")
register("M60", "fee", "VA or VA-contracted hospice", "No hospice copay",
  "Only care arranged through VA under this benefit.", "2027-03-16",
  "https://www.va.gov/GERIATRICS/pages/Hospice_Care.asp")
register("M65", "fee", "Online VA caregiver modules", "No course fee",
  "Applies to these training modules only. No stipend is implied.", "2027-03-16",
  "https://caregiver.va.gov/CAREGIVER/support/Caregiver_Training.asp")
register("M66", "amount", "Chicago locality illustration only · 2026 primary caregiver", "Level 1 · $2,119.84/month or Level 2 · $3,391.75/month",
  "Illustration using Chicago GS-4 step 1 ($40,701 per year), divided by 12 and multiplied by 62.5% or 100%. VA determines the level and uses the veteran’s location.", "2026-12-31",
  "https://www.caregiver.va.gov/CAREGIVER/support/PCAFC-Stipend.asp", "https://www.opm.gov/policy-data-oversight/pay-leave/salaries-wages/salary-tables/26Tables/html/CHI.aspx")
register("M69", "amount", "CHAMPVA family cost-sharing ceiling", "$3,000 per calendar year",
  "Only covered allowable costs count. Above-allowable and noncovered charges can remain.", "2027-03-16",
  "https://www.va.gov/resources/champva-care")
register("M71", "fee", "CITI at participating VA facilities", "No cost share",
  "Only for eligible CHAMPVA members receiving covered care on site when space permits.", "2027-03-16",
  "https://www.va.gov/files/2026-03/CHAMPVA-Guidebook_3-2026.pdf#page=52")
register("M72 M73 M74", "fee", "Meds by Mail · covered maintenance prescriptions", "No out-of-pocket cost for eligible prescriptions",
  "For eligible members without other prescription coverage. Only routine, nonurgent medicines supplied by this program.", "2027-03-16",
  "https://www.va.gov/resources/meds-by-mail-for-champva-and-other-family-member-programs/")
register("M75", "fee", "Covered newborn care · birth plus seven days", "No copay",
  "Only covered inpatient and outpatient newborn care under the VA maternity benefit. Delivery charges differ.", "2026-12-31",
  "https://www.womenshealth.va.gov/WOMENSHEALTH/docs/2026-05-08_Copays_for_Maternity_Benefit_508.pdf#page=1")
register("M81", "amount", "Finalized adoption · eligible child under 18", "Up to $2,000 per child",
  "Combined annual limit of $5,000. VA requires documented expenses and qualifying service-connected infertility.", "2027-03-16",
  "https://www.va.gov/vaforms/medical/pdf/VA_Form_10-10152-Fill.pdf#page=4", "https://www.womenshealth.va.gov/topics/fertility-services.asp")
register("M82", "fee", "VA preventive screening only", "No copay",
  "Other testing or follow-up treatment may have costs.", "2026-12-31",
  "https://www.va.gov/health-care/copay-rates/")
register("M83", "fee", "VET-HOME telehealth evaluation", "No assessment fee",
  "For veterans in the US and its territories. Separate care may cost extra.", "2027-03-16",
  "https://www.publichealth.va.gov/MEEA/index.asp")
register("M84 M85 M86 M88 M89", "fee", "Eligible VA registry assessment", "No exam fee",
  "Only the qualifying exposure assessment. Separate treatment may have costs.", "2027-03-16",
  "https://www.publichealth.va.gov/exposures/publications/military-exposures/meyh-4/registry.asp")
register("M90", "fee", "Camp Lejeune · covered veteran care", "No copay",
  "Qualifying service and one of 15 covered conditions required. Family claims use different rules.", "2027-03-16",
  "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/camp-lejeune-water-contamination/")
register("M91", "limit", "Camp Lejeune family claims", "Eligible costs left after other insurance",
  "Only documented expenses for qualifying conditions. Confirm service, residence and claim dates.", "2027-03-16",
  "https://www.va.gov/disability/eligibility/hazardous-materials-exposure/camp-lejeune-water-contamination/")
register("P01", "amount", "Standard pension ceiling · veteran alone", "$18,069/year less countable income",
  "VA subtracts countable income. Household and care needs change the ceiling.", "2027-11-30",
  "https://www.va.gov/pension/veterans-pension-rates/")
register("P02", "amount", "Standard pension ceiling · spouse without dependents", "$12,121/year less countable income",
  "VA subtracts countable income. Household and care needs change the ceiling.", "2027-11-30",
  "https://www.va.gov/family-and-caregiver-benefits/survivor-compensation/survivors-pension/rates/")
register("P04", "amount", "Aid and Attendance ceiling · veteran alone", "$30,141/year less countable income",
  "VA subtracts countable income. This replaces the standard pension ceiling and cannot be added to Housebound.", "2027-11-30",
  "https://www.va.gov/pension/veterans-pension-rates/")
register("P05", "amount", "Housebound ceiling · veteran alone", "$22,081/year less countable income",
  "VA subtracts countable income. This replaces the standard ceiling and cannot be added to Aid and Attendance.", "2027-11-30",
  "https://www.va.gov/pension/veterans-pension-rates/")
register("P06 P07", "limit", "Protected pension", "Based on the historical award",
  "Income thresholds are eligibility limits. Ask VA to compare the effect on your protected award before changing programs.", "2027-03-16",
  "https://www.va.gov/pension/protected-pension-rates/")
register("P12", "amount", "DIC spouse base · death from Jan 1, 1993", "$1,760.53/month",
  "Earlier deaths and child or parent claims follow different schedules.", "2027-11-30",
  "https://www.va.gov/family-and-caregiver-benefits/survivor-compensation/dependency-indemnity-compensation/survivor-rates/")
register("P18", "amount", "Spouse DIC addition · eight-year rule", "$373.84/month",
  "Requires a total disability rating for the final eight full years and marriage throughout that period.", "2027-11-30",
  "https://www.va.gov/family-and-caregiver-benefits/survivor-compensation/dependency-indemnity-compensation/survivor-rates/")
register("P23", "limit", "Final illness and burial expense reimbursement", "Limited by unpaid benefits and documented expenses",
  "This route applies when there is no surviving spouse, dependent child or financially dependent parent. Keep provider bills and statements.", "2027-03-16",
  "https://www.va.gov/family-and-caregiver-benefits/survivor-compensation/accrued-benefits/")
register("R15", "limit", "VA debt waiver", "Some or all of an approved debt",
  "The amount depends on the decision. A payment plan alone does not reduce the balance.", "2027-03-16",
  "https://www.va.gov/resources/waivers-for-va-benefit-debt/")
register("R18", "fee", "Relative acting as VA fiduciary", "No VA-authorized fee",
  "Applies to a spouse, dependent or other relative. VA may allow certain unrelated fiduciaries to charge a fee.", "2027-03-16",
  "https://www.va.gov/resources/fiduciary-help/")
register("S02", "limit", "Athlete stipend · approved training only", "Based on the Chapter 31 subsistence rate",
  "VA confirms eligibility and the applicable rate. Funding is limited. The program budget is not an individual allowance.", "2027-03-16",
  "https://uscode.house.gov/us/usc/119-118/t38/s322/", "https://department.va.gov/veteran-sports/training-allowance/")
register("T01 T02", "amount", "2026 family cost cap · Group B retirees", "$4,635 per family",
  "Sponsor entered service from January 1, 2018. Only qualifying out-of-pocket costs count. One shared cap across the family. Group A differs.", "2026-12-31",
  "https://tricare.mil/-/media/Files/TRICARE/Publications/FactSheets/2026_Costs_Fees.pdf#page=5")
register("T03", "fee", "TRICARE For Life", "No enrollment fee",
  "Medicare Part B premiums still apply. Services outside joint coverage can cost extra.", "2027-03-16",
  "https://tricare.mil/FAQs/TFL/TFL_Costs")
register("T04", "amount", "2026 Young Adult family cost cap", "$1,324 or $4,635",
  "Lower cap for active-duty or Reserve Select sponsors. Higher cap for retired or Retired Reserve sponsors. Premiums excluded. One shared family cap.", "2026-12-31",
  "https://tricare.mil/-/media/Files/TRICARE/Publications/FactSheets/2026_Costs_Fees.pdf#page=7")
register("T05", "amount", "2026 Retired Reserve cost cap", "$4,635 per family",
  "Only eligible out-of-pocket costs count. Premiums excluded. Shared across the family.", "2026-12-31",
  "https://tricare.mil/-/media/Files/TRICARE/Publications/FactSheets/2026_Costs_Fees.pdf#page=6")
register("T06", "fee", "Qualifying transitional coverage", "No premiums for 180 days",
  "Only for eligible transitions after regular coverage ends. Other charges may apply.", "2027-03-16",
  "https://tricare.mil/TAMP?p=1")
register("T07", "amount", "2026 catastrophic cap · continued coverage", "$1,324 or $4,635",
  "Former active-duty or retired sponsor respectively. Only covered cost shares count. Premiums are separate.", "2026-12-31",
  "https://tricare.mil/FAQs/General/CHCBP_Premiums")
register("T08", "fee", "GEHA dental example · in-network Class A", "No cost share for covered services",
  "Standard and High plans within preventive and diagnostic limits. Premiums, other plans and out-of-network costs differ.", "2026-12-31",
  "https://www.opm.gov/healthcare-insurance/healthcare/plan-information/plans/pdf/2026/brochures/02AP-08.pdf#page=51")
register("T09", "fee", "TRICARE survivor dental coverage", "No monthly premium",
  "Eligible survivors of an active-duty death. Dental service cost shares may still apply.", "2027-03-16",
  "https://www.tricare.mil/CoveredServices/Dental/RetireeSurvivorBenefit")
register("T10", "fee", "Approved transitional condition only", "No copays or cost shares",
  "Only for the approved service-related condition for up to 180 days after DoD validation.", "2027-03-16",
  "https://tricare.mil/TCSRC")
register("T16", "amount", "Duty-related death within 120 days · all recipients combined", "$100,000 once",
  "VA must link the death to qualifying duty, training or direct travel. Confirm eligible recipients.", "2027-03-16",
  "https://uscode.house.gov/us/usc/119-120/t10/s1478/", "https://uscode.house.gov/us/usc/119-120/t10/s1476/")
register("T18", "amount", "Transitional compensation · spouse base", "$1,760.53/month",
  "Spouse or former spouse after a qualifying dependent-abuse separation. The statute uses the DIC rate. Child rates differ.", "2027-11-30",
  "https://www.va.gov/family-and-caregiver-benefits/survivor-compensation/dependency-indemnity-compensation/survivor-rates/", "https://uscode.house.gov/us/usc/119-124/t10/s1059/")
register("V07", "fee", "VA prosthetic socks · eligible reorders", "No charge for covered supplies",
  "Applies to eligible supplies issued through VA. Repairs and new devices have separate rules.", "2027-03-16",
  "https://www.va.gov/health-care/order-medical-supplies/")
register("V11", "limit", "VA-approved service dog", "Covered veterinary care and equipment",
  "Only medically approved dogs from qualifying accredited organizations. Confirm insurance coverage before paying.", "2027-03-16",
  "https://www.prosthetics.va.gov/PROSTHETICS/factsheet/PSAS-FactSheet-ServiceDogs.pdf")
register("W07", "amount", "Full-time institutional training · no dependents", "$837.23/month",
  "Chapter 31 subsistence example. Different tracks and allowances have different rates.", "2027-09-30",
  "https://www.benefits.va.gov/vocrehab/vrerates27.asp")
register("W10", "fee", "Chapter 36 education and career guidance", "No counseling fee",
  "For eligible veterans and dependents. Check separation and education benefit rules.", "2027-03-16",
  "https://www.va.gov/careers-employment/education-and-career-counseling/")
register("W12", "fee", "Online VA Benefits and Services training", "No course fee",
  "Only this online Transition Assistance Program course.", "2027-03-16",
  "https://news.va.gov/148390/level-up-your-transition-with-a-free-va-benefits-and-services-course/")
register("W13", "fee", "Military OneSource transition consultation", "No consultation fee",
  "From 12 months before separation or retirement through 365 days after service.", "2027-03-16",
  "https://www.militaryonesource.mil/benefits/transitioning-veterans/")
register("W15", "fee", "Boots to Business training", "No course fee",
  "Participating installations offer training for service members and military spouses.", "2027-03-16",
  "https://www.sba.gov/counseling/boots-to-business/")
register("W23", "limit", "Combat-related compensation", "Potential tax-free payment",
  "The service branch determines which disabilities qualify. Confirm retired pay offsets before comparing amounts.", "2027-03-16",
  "https://www.va.gov/resources/combat-related-special-compensation-crsc/")
register("W24", "amount", "Spouse illustration · 55% of a $1,000 covered base", "$550/month example",
  "Illustrates 55% of the elected base. Actual elections, eligibility and adjustments vary.", "2027-03-16",
  "https://uscode.house.gov/us/usc/119-120/t10/s1451/")
register("W27", "fee", "Military Lifetime Pass fee", "No charge for veterans and Gold Star families",
  "Covers qualifying entrance or day-use fees. Additional activities may cost extra.", "2027-03-16",
  "https://www.nps.gov/planyourvisit/passes.htm")

register("I12", "fee", "Existing basic S-DVI · total disability", "Possible premium waiver",
  "VA must approve the waiver. Supplemental premiums still apply. This policy is closed to new applicants.", "2027-03-16",
  "https://www.va.gov/life-insurance/options-eligibility/s-dvi/")
register("W26", "limit", "FY 2025 commissary comparison · worldwide", "25.2% historical savings across the program",
  "The Defense Commissary Agency compared a basket of goods with local competitors. Your prices depend on location and purchases. This figure excludes exchange and recreation access.", "2027-03-16",
  "https://corp.commissaries.com/sites/default/files/2025-12/AFR%20FY%202025%20Defense%20Commissary%20Agency--FINAL.pdf#page=37")

export const reviewedIds=[...entries.keys()]
export function exampleForFamily(id,day,route){
  const row=entries.get(id)
  if(!row||route&&route!==id)return
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||day<reviewed||day>row.through||
     !Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)return
  const date=({'2026-12-31':'2026','2027-07-31':'Aug 2026 – Jul 2027','2027-09-30':'FY 2027','2027-11-30':'Dec 2026 – Nov 2027'})[row.through]??'Checked Dec 2026'
  return {...row,date,values:[row.value]}
}
