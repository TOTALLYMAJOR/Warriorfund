# Private preview verification

## Public package completeness

2027-01-01 [BOUNDARY] PASS — Unlisted routes failed the source check, a successful retry superseded an older failure across pages, and simulated overlapping or stale releases could not promote. Checked with node --test tests/beta.test.mjs (five passed, one CI-only build skipped).

On 669eb5d the source filter accepted an unlinked internal page and the gate rejected a successful rerun. PR 10 review also confirmed recursive Git listing, two ignored projections created exclusively during assembly, and a hosted build command of `next build --webpack`. The existing GitHub build exercised the extracted package directly. The lock protects one checkout. No live promotion was performed for these tests.

2027-01-01 [BOUNDARY] PASS — A trial archive from 88cbe0c matched 142 expected files and served 20 linked pages and 53 byte-matched assets on loopback. Checked with the package assembler, Next production build and node scripts/beta-smoke.mjs on Windows.

The initial check found no package verification in the required job. The first attempt changed the workflow and npm scripts, which require separate control review. The final approach keeps both intact and uses the existing test discovery in GitHub Actions. Synthetic cases cover omitted and substituted files, an extra private route, stale projections, a duplicate upload entry and a mismatched or failing GitHub check. The local server simulated the approved HTTPS host, required noindex and no-store, and rejected an empty POST and the six excluded paths. This did not publish a release or verify hosted configuration.

## Return to an open benefit

2026-12-31 [FIND] PASS — A double-click opened one estimate and kept the filtered directory as the return destination. Returning from a guide reopened the guide and focused its heading. Checked with node tests/navigation.browser.mjs in Chrome on a local read-only build from a436eaf plus the navigation changes.

On the prior public build, a double-click changed the return address from / to /tools/housing. Returning from the HISA guide also closed it. The new tests check a single history entry, Housing and Service member filters, the expanded row and its focus, guide returns from browse and search, the related-program sequence, the separate Back to results action, and clearing visit state on reload. A first test run sent Enter before the search focus change settled. The test now waits for the results heading.

At 360 CSS pixels the keyboard and touch checks passed. A separate desktop check returned to the HISA guide and its expanded row. A related-program check initially returned to HISA instead of the housing grant selected next. The final test goes back from the estimate to the grant, from the grant to HISA, then to the original result. The public beta, next-step and flag browser checks passed on the same loopback build. The preview test checks that only main skips automated Git deployment. The 142-file production package differs from the previous package only in app/FederalDetail.tsx, app/FederalFinder.tsx and app/VisitEstimates.tsx. These are local checks. Physical devices, screen readers and user observation remain separate.

## Full-width flag

2026-12-29 [HOME] PASS — The flag filled the header at nine widths from 320 to 3840 CSS pixels and Urgent help opened during the wave by touch and keyboard. Checked with node tests/flag.browser.mjs in Chrome on a local read-only production build from 887748c plus the header changes.

The old live flag measured 45.625 pixels across at 390 pixels. The new flag covers all 390 pixels. Brand and help hit targets stayed in place, the single wave faded fully, Escape restored focus and all four phone and text destinations remained intact. Reduced motion and forced colors hid the flag.

An early Enter reached the button before the page finished loading and the dialog stayed closed. With page scripts disabled the first tap also failed. After adding native dialog commands, the no-script open and close check passed in Chrome. The existing JavaScript handles browsers without those commands once scripts load.

The public beta, next-step and navigation browser checks passed on the same loopback build. Only app/layout.tsx, app/visit.css and app/UrgentHelp.tsx changed in the 142-file public package. These checks do not establish physical-device, screen-reader or participant acceptance.

## Flag on page load

2026-12-29 [HOME] PASS — Urgent help opened by touch and keyboard during the wave and Escape returned focus to the button. Checked with node tests/flag.browser.mjs in Chrome on a local read-only production simulation from fa8c417 plus the header change.

The test first found zero flags on the existing deployment. The candidate played one wave, faded completely and left no running flag animations. At 390 and 1440 CSS pixels the flag measured about 46 and 66 pixels wide. Header heights stayed at 71 and 85 pixels. The controls stayed still, all four telephone and text links remained available, and the flag fit the gap at nine widths from 320 to 3840. Reduced motion and forced colors kept the plain header.

The initial server readiness check ran too early. The local demo also requested the excluded metrics route and timed out waiting for network idle. The read-only build disables that request. With the production host simulated over loopback, the public beta, suggested action and navigation checks passed unchanged. Only app/layout.tsx and app/visit.css differed in the 142-file public package. Browser emulation does not establish physical device, screen reader or participant acceptance.

## Suggested next step

2026-12-29 [FIND] PASS — Local Chrome showed one suggested call after Find shelter tonight, waited for teal to end and kept the link and heading in place. Checked with node tests/next-step.browser.mjs on an isolated production build from 87d7515 plus the proposed changes.

The preceding beta had the call link but no next-step label. The new test failed there at zero labels. At 390 CSS pixels in the local capture, the contact was at y=288 before and after the light, and the heading kept focus. The 360 × 240 test waited for scrolling. Scrolling back did not replay the effect. Reduced motion, forced colors and missing IntersectionObserver kept a still label. The guide and federal results both showed the selected shelter contact. Housing choices remained neutral. For H41, Yes revealed one suggested official link and Not sure removed the suggestion.

The urgent search preview remained neutral. Focused axe checks on the marker found no color contrast, link name, nested control or allowed ARIA attribute violations at 320, 1440 and 3840 CSS pixels. Print hid the label. Browser emulation does not establish participant comprehension, device or screen reader acceptance, release or deployment. GRAPH_COVERAGE_BLOCKED for graph-wide conclusions after metadata drift. DIRECT_SOURCE_VERIFIED for the scoped changes.

The local discovery suite timed out once waiting for the respite choice by keyboard. Its unchanged rerun passed all 49 search terms, guide actions and keyboard recovery. Three separate keyboard runs also reached the respite answer. The initial cause remains unknown. Navigation, federal, visit, benefit help and simulated public beta browser checks passed.

## Where I landed

2026-12-29 [FIND] PASS — In local Chrome, Back to results marked Find shelter tonight and kept the urgent contact available. Checked with node tests/navigation.browser.mjs on a production build from df4ca65 with the staged implementation, plus node tests/public-beta.browser.mjs against the separate simulated hosted build.

At 360 CSS pixels the prior touch return focused the right card without a visible marker. The new 900 ms glow ended with the card at the same vertical position and no active animation. Moving focus cleared the marker. Reduced motion and forced colors used a still cue. Tests also covered keyboard focus, the filtered tile, the open benefit and scroll position, all nine section menus, View result and Edit, print, reload privacy and widths through 5120 CSS pixels. A wrong target, blocked contact or a glow during ordinary tabbing would fail this change.

The benefit-help, federal, visit, discovery, housing, tools and outcomes browser suites passed on the local build before the glow edge refinement. Repeated navigation, capture and simulated public beta checks used the final styling. The hosted simulation checked keyboard urgent help, read-only requests and the corrections notice. GRAPH_COVERAGE_BLOCKED for graph-wide impact due to metadata drift. DIRECT_SOURCE_VERIFIED for scoped changes. Synthetic browser checks do not establish physical device or screen reader usability, participant acceptance, GitHub checks or deployment.

## Connected preview build

2026-12-28 [QA] PASS — A simulated Git preview generated the two expected public files and built the guide without the API, owner, checkout or support routes. Checked with node --test tests/preview.test.mjs tests/hosted.test.mjs, node scripts/preview.mjs and node tests/public-beta.browser.mjs on an isolated local copy from 1c925d7.

GitHub’s domain-laws check passed at 1c925d7. The Git-connected Vercel check failed loading next.config.mjs because the production settings were unavailable. The two generated files are also absent in Git. Separately, Vercel built the 140-file public archive with preview-only build settings. That build did not clear the failed Git check. Sourcery skipped this private repository.

The simulated build produced identical web projections to the reviewed public archive. The script restored the excluded sources after compilation. The Git preview command is deliberately excluded from the public archive. Verify the new commit on GitHub and the public hostname separately.

## Program help and sharing

2026-12-28 [FIND] PASS — The housing phone link stayed ahead of the call prompt, the housing and insurance tools explained their abbreviations and copying or sharing included only the public agency address. Checked with node tests/benefit-help.browser.mjs on the isolated local production build at 360 and 1440 CSS pixels.

- From 3440874, the same Chrome check reached the emergency housing step and timed out looking for Program help. On the candidate, keyboard and simulated touch opened the rows. Reduced motion removed the reveal. A saved plan and a synthetic URL fragment were absent from both outgoing payloads. Cancel, denied clipboard access and missing APIs were simulated. The manual fallback retained the exact link. No real messages, clipboard writes or recipient devices were used.
- The [VA housing grants](https://www.va.gov/housing-assistance/disability-housing-grants/), [home improvements](https://www.prosthetics.va.gov/psas/HISA2.asp), [caregiver](https://www.va.gov/family-and-caregiver-benefits/health-and-disability/comprehensive-assistance-for-family-caregivers/), [insurance](https://www.va.gov/life-insurance/options-eligibility/vgli/), [employment](https://www.va.gov/careers-employment/vocational-rehabilitation/), [Labor](https://www.dol.gov/agencies/whd/fact-sheets/28-fmla) and [agency directory](https://www.usa.gov/agency-index) references informed the short explanations. Questions do not decide eligibility or change the source register, deadlines or calculations.
- The initial build caught a program reference before a housing selection. The corrected step uses the chosen program. Both builds passed. The isolated beta omitted the owner, API, support and checkout routes. The beta test simulated the HTTPS host on loopback and checked the notice, urgent number order, search and keyboard return. QA retains physical-device and screen reader checks, SCORE retains human observation and RELEASE retains general availability. Deployment remains separate.
- Local browser regressions passed for federal, visit, navigation, tools, housing, discovery and site. The site sweep covered 22 routes. Checked all 258 primary catalog URLs against the HTTPS .gov or .mil host restriction. This checks destinations only. Page availability and policy review remain separate.

## Free beta release review

2026-12-27 [QA] PASS — A visitor could read the beta notice, reach urgent help by keyboard and find VA outreach for “where can I sleep” and “somewhere to sleep”. Checked with node tests/public-beta.browser.mjs against the isolated hosted build, node --test tests/federal-match.test.mjs and browser comparisons against 5afd554.

### What changed

- [GitHub snapshot](https://github.com/TOTALLYMAJOR/Warriorfund/pull/3) preserves the earlier beta at 5afd554. Its domain check passed. Its original footer paragraph measured 1.82:1 contrast on 25 Chrome scans. The candidate paragraph uses #d0dee2 on #102e43, approximately 10.19:1. A regression includes the notice, corrections destination, four visible mobile choices and Escape returning focus to Urgent help.
- Replayed three automated review concerns. The three reported phrases “a place to sleep”, “somewhere tonight” and “a place tonight” already showed a direct VA housing link. Two neighboring phrases failed on the live revision. The candidate handles all five, plus “I need somewhere for tonight” and “I need somewhere to stay”. Removing Housing in the guided finder already restored all 258 programs because only a valid topic ID reaches the matcher. The directory test now requires the exact service member option after removing a need and returning from the housing tool.
- The new artwork is static, optional and hidden from assistive technology. The initial tablet render obscured a face. Phone badges obscured the ramp. The first short-screen run clipped a choice at 320 × 568 and 760 × 800. After those widths passed, the desktop run showed the third choice ending at 821 pixels in a 1440 × 800 window. Adjusted the artwork, caption and spacing and reran the same checks.

Isolated Next builds used the full local package and a separate public allowlist. Chrome and Edge each checked 40 page and width combinations with axe-core on the latter. Both runs covered all nine tools and six tour details at 360 pixels and selected routes at 320, 768, 1440 and 3840. No flagged violations, horizontal overflow, script errors, failed resources, external requests or write requests appeared in these runs. The fixture routed the beta host to a loopback server. It did not test physical devices or production routing. npm audit --omit=dev reported zero known vulnerabilities for this lockfile.

For the hosted regression, run the isolated build with the [beta configuration](../README.md#read-only-public-beta) on 127.0.0.1 only, set BETA_PORT to its port, then run node tests/public-beta.browser.mjs from the checkout. The test simulates the HTTPS edge, never sends a correction and never calls a phone number.

### Decisions and open checks

| Scope | Evidence and next check |
| --- | --- |
| Branding and SCORE | The owner chose everyday help illustrations. A free, independent guide is identified before search. The notice states Warriorfund does not pay benefits or determine eligibility. Ask a consenting veteran or caregiver who makes the decision, where they would go next and whether they expect a direct payment. No participant, trademark clearance, endorsement or final approval is claimed. |
| Corrections | The owner confirmed flightcontrol@quietpilot.us is monitored for Warriorfund. The visible address and subject-only mail link support copying or drafting a correction without attaching answers. Verify receipt and handling with a nonpersonal test before general release. No email sent. The inbox operator should triage urgent errors first, privately remove personal details, verify the agency source, record the affected ID and fix or withhold misleading material, then retest. No response time is promised. |
| Privacy and scope | Test the public build with counters, checkout and orders off, owner and API paths excluded, no indexing or caching. The host can log requests. The privacy page explains browser state, copies and the sender details a voluntary email discloses. Hosting log retention, inbox retention and owner policy acceptance still require review. No new account, database or paid feature. |
| QA | Device widths, reduced motion and touch are simulated. Physical iOS and Android, assistive technology and an independent user walkthrough remain open. Check search, urgent help, tool switching, focus return, downloads and text resizing. A missing contact, hidden choice, incorrect audience or search text escaping the browser fails the review. |
| RELEASE | Owner permits a separate candidate review and only the read-only beta update after passing GitHub checks. No change to the original protected hostname. Before switching, confirm current alias and prior deployment dpl_DZX9KcdaX8ER1uPom8W4SRvXBh6R. After switching verify the same paths, header restrictions, artwork and urgent searches. Restore the prior beta if those checks regress. No database migration. General publication and commercial approvals remain held. |

### Guidance and policy scope

The [discovery register](benefits/federal/discovery/README.md) still flags 52 partial fields across 40 families plus four separate cautions. These are screening and referral materials. No calculation, approval or denial rule changed.

- Rechecked [VA housing outreach](https://department.va.gov/homeless/nationalcallcenter/) and [crisis call, text and chat options](https://www.veteranscrisisline.net/get-help-now/call/). The immediate partial item M15 concerns failed connection review. The available alternative contacts do not establish a formal denial process.
- Compared the four [FY 2027 home adaptation limits](https://www.va.gov/housing-assistance/disability-housing-grants/) and the [vehicle allowance](https://www.va.gov/disability/compensation-rates/special-benefit-allowance-rates/) with the values in lib/financial.mjs. Keep the separate [vehicle approval](https://www.va.gov/disability/eligibility/special-claims/automobile-allowance-adaptive-equipment/), [training age](https://www.va.gov/education/other-va-education-benefits/vet-tec-2/) and [emergency notification](https://www.va.gov/resources/getting-emergency-care-at-non-va-facilities/) cautions. A payment limit is not an award. Notification is separate from a filing deadline.
- The next eight time-sensitive fields are review routes I02, I18, E29, W12, F19, F26 and F27, plus F26 documentation. [Family insurance](https://www.va.gov/life-insurance/options-eligibility/fsgli/), [SpouseWorks](https://www.militaryonesource.mil/benefits/spouseworks-scholarship/), [inTransition](https://dha.mil/inTransition), [Andersonville](https://www.nps.gov/ande/planyourvisit/anc_preplanning.htm) and [MilTax](https://www.militaryonesource.mil/financial-legal/taxes/miltax-military-tax-services/) were spot checked. A program contact alone does not resolve a review route. Retain agency warnings until a qualified reviewer verifies the open fields against the cited records.

## Delivery to a second hostname

2026-12-27 [BOUNDARY] PASS — The public beta accepts anonymous HTTPS reads only on financialcopilot.mbmapps.com with explicit beta configuration and disabled checkout. The existing private site still requires credentials. Checked with node --test tests/hosted.test.mjs and synthetic request headers.

On 0eded15 the new configuration ignored the site selection and returned 200 for the old address. With the change, the same request returns 403. Tests also cover an unknown configured host, missing authentication, origin mismatch, HTTP, owner access and writes. This records local request checks only. Hosted delivery, public release and device acceptance are separate.

With host selection alone the new site still returned 403 to anonymous visitors. After the owner approved public beta access, the explicit switch changed those reads to 200. Mixed preview credentials, the original hostname in beta mode and mock checkout still fail closed. Orders, support, metrics and the owner dashboard are outside the beta.

## Result navigation and wide displays

2026-12-27 [FIND] PASS — Visitors can remove one active filter, return to the same open benefit and navigate tool sections while the illustrated layout scales on large screens. Checked with npm run build and the navigation and browse Chrome suites against local build TBRCPnRsAThvO31mbWV2T.

The starting revision was 4fa0081. The first navigation test could not find an individual search filter removal button. Opening a filtered vehicle tool offered All tools and Switch tools, with no direct route to those results or section menu. On the initial implementation the expanded housing benefit returned at y=2056 after a departure at y=1774. Figures appeared after the page had scrolled. The menu also leaked into print. Reuse the current visit date on the first render and explicitly exclude the controls from print.

| Visitor task | Replayed locally with fictional inputs |
| --- | --- |
| Change one constraint | Removing search kept Vehicles. Removing Vehicles kept the search. Removing Housing left the audience selected. The emergency, crisis and housing numbers retained keyboard priority in the urgent search. |
| Return from a tool | The phone check focused the same tile and restored the open housing row, both selected filters, the estimate link and its scroll position. Reloading the tool removed the shortcut. A return to a blank list or a search in a request would fail the check. |
| Use In this tool | Keyboard activation moved focus to every listed section across nine tools, including inside the collapsed grant records. The menu closes after a selection. Print omits navigation. |
| Resize the window | Home, free tools and housing all started at a fixed 1160 px. At 1440, 1920, 2560, 3440, 3840 and 5120 CSS pixels, their shared frame measured 1160, 1392, 1701, 2127, 2320 and 2610 px respectively. The 3840 × 2160 housing round trip returned to y=2284. No sideways overflow at the measured sizes. |

To repeat the focused check, serve the build on loopback port 3187 and run `node tests/navigation.browser.mjs`. The return point lives in tab memory. It does not save calculator answers or replace the existing checklist exit warning. Chrome viewports do not establish physical monitor, screen reader or participant acceptance.

## Illustrated tools and filter return

2026-12-27 [FIND] PASS — From 4753c48, both directories and all nine tool introductions share the responsive panorama. A visitor can reach a different tool directly, return to search or focus the first filter without clearing results. Checked with npm run build and the tools, browse, reveal, visit, site, zoom, discovery, federal and housing Chrome suites on local build `lBLGol0At4pgOkC0aTd_w`.

| Journey | Before | Observed on the revised local build |
| --- | --- | --- |
| Find a tool on a 360 × 800 phone | Four complete cards, plain header | Four complete cards with the fourth ending at y=788. The heading clears the sky. |
| Choose another tool | Follow All tools, then choose from the list | Each switcher contained eight other destinations. Enter opened housing from vehicle comparison. Escape preserved the test value and returned focus to Switch tools. |
| Refine a long list | One return action focused the search field | Back to filters focused Filter by need and kept the 44 filtered results. Back to search focused the search input. Reset restored 258 programs. |
| Navigate with the landscape unavailable | No landscape on these routes | With landscape requests blocked, keyboard navigation from the directory to housing to life insurance worked. Print hid the artwork and switching controls. |

The initial regression failed on the vehicle comparison page of `4GBLC4qW9dN41dcZL-cA7` because it had no landscape. In `Jq89CsYgYEw3eJbmNuFJ5` the phone title crossed the bright sky and the desktop housing badge covered the sun. After repositioning, the lowest sampled contrast was 5.58:1 across the free tools and housing headers at 14 widths from 320 to 3840. The open switcher had no reported axe violations. One landscape was requested in the tested directory and tool views, including the 800 px file at 360 × 800 with 2× density and the 3840 px file at 3840 × 2160.

A hidden fourth card, focus at the wrong control, changed filter count or an input in a link would contradict the intended result. Switching pages can discard unsaved answers. These are local Chrome checks with synthetic inputs. Physical devices, screen readers, participant observation, visual approval and release remain open.

## Responsive ridgeline

2026-12-27 [HOME] PASS — From ca396a2, the sun, summit and lake fit beside search on a 4K display and below both entry actions on the phone. A cold phone visit loaded one small landscape and kept four complete situations in view. Checked with npm run build and the reveal, visit, site and zoom Chrome suites on local build `4GBLC4qW9dN41dcZL-cA7`.

The new responsive-image assertion failed on `OMmcQc0bV1r1PmeinEMxD` at 360 px. The former SVG transferred 1,559 encoded bytes at every size tested. At 3840 px the crop lost the summit and the sun. At 360 px the actions overlapped the peak. The new local WebPs cost more bytes for the illustrated detail.

| Cold Chrome visit | Landscape request | Encoded bytes | Observed result |
| --- | --- | ---: | --- |
| 360 × 800 at 2× | ridgeline-phone-800.webp | 77,004 | Summit below the buttons, four complete situations and map poster |
| 1440 × 900 at 1× | ridgeline-1920.webp | 186,800 | Lake, summit and cabin in view |
| 1920 × 1080 at 2× | ridgeline-3840.webp | 586,810 | 4K source, map poster |
| 3840 × 2160 at 1× | ridgeline-3840.webp | 586,810 | Hero grew from 391 to 672 px to keep the horizon and peaks. Map in view with WebGL |

The built-in image generator produced two 1983 × 793 panels. Chrome rendered the panels at natural size with a 126 px overlap to make a 3840 × 793 banner. Sharp encoded five panorama sizes and four sizes of a 1983 × 700 phone crop from the right edge. The shipped images contain no EXIF. The phone cutoff is 500 CSS pixels. The test projects three reference points through the cover crop. Check them again if the art changes.

On the first WebP build, the lowest subtitle contrast sample at 961 px was 4.49:1. Extending the darker overlay raised that sample to 6.12:1. With text hidden, the brightest backdrop pixel in each subtitle text rectangle gave a minimum ratio of 5.68:1 across 16 sampled widths on the final build. This is a spot check in Chrome.

An initial visit run on `L4mTYBqTu3Ghv0Uz1scRI` timed out at the “Monthly income” button. The unchanged visit suite passed alone on the same build and again on the final build. The cause is unconfirmed. Keep this sequence under QA.

At 320, 360, 500, 501, 760, 768, 1024, 1440, 1920 and 3840 CSS pixels Chrome requested one landscape without horizontal page overflow. With SVG, WebP and PNG requests blocked, the same keyboard sequence from search through the finder and back returned focus to its opener before and after this change at 360 and 3840 px. A missing landmark, an extra 4K request on the tested phone or lost focus would contradict this result. Local browser emulation leaves physical-device performance, assistive technology, participant review and visual acceptance open. No release.

## Needs-first home

2026-12-27 [HOME] PASS — From c37b3d9, a visitor can select a life change without opening a menu, see the first next step and return to the same visible action after closing the denial or loss guide. Checked with npm run build and the visit, site, discovery, reveal, zoom and federal Chrome suites on local build `OMmcQc0bV1r1PmeinEMxD`.

| Same task in local Chrome | Before | After |
| --- | --- | --- |
| Find “I received a denial” at 360 × 800 | Hidden. The closed control began at y=835. | The first of four complete situations starts at y=500. |
| Open the denial at 1440 × 900 | The review button started at y=952. | The button starts at y=700. |
| Close the decision or loss guide with Enter | Focus fell back to the page body. | The action that opened the guide has focus and fits on screen at 320, 360 and 1440 pixels. |
| Open the home page at 390 × 900 | The terrain was in the initial viewport. | The poster is present with zero observed WebGL draws. Scrolling to the map activates the renderer. |

The old visit test scrolled the choices into view itself. Its replacement checks for visible controls before a click or Tab could bring them onscreen. On the first revision the previous long answer collapsed and moved the selected row above the viewport. The check now switches through all eight rows. The first desktop loss-guide return also restored focus below the screen at y=939. A separate “Guide me” return with a long answer expanded landed at y=807 on a phone. The corrected return explicitly positions the action. At 360 × 800 the denial, loss and general guide returned to y=372, 479 and 377 respectively. A separate exercise at widths of 320, 360, 390, 768 and 1440 pixels covered all eight situations and those three returns.

The site check covers 22 routes and retains checks for four readable home actions, four usable map controls together after scrolling and four illustrated directory choices on a 360 × 800 screen. The first-screen check now targets situations in accordance with the owner's selection. The map check exercises keyboard, touch emulation, reduced motion, idle drawing, context loss, a missing WebGL context and links with JavaScript disabled. The visit check also covers urgent contacts, keyboard exits, plan download and navigation protection.

These are synthetic desktop Chrome checks with simulated viewports. QA retains physical-device and screen-reader checks. SCORE retains the [uncoached walkthrough](benefits/audit.md#uncoached-discovery-walkthrough). No participant was available. No measurement of battery savings, owner acceptance or release is implied.

## Discovery entry and return

2026-12-26 [FIND] PASS — From 45dee96, opening either home finder keeps urgent help, Close finder and the focused heading visible. Closing restores the initiating button. Checked with npm run build, tests/visit.browser.mjs, tests/site.browser.mjs, tests/browse.browser.mjs and tests/federal.browser.mjs in local Chrome on build `HNJCy_4p5KUnJF6_TU2sx`.

**What changed.** On build `SMVQhFpc4WJ2rXFno3g2w` the new visit check failed at 360 × 800 before any click could scroll the controls back into view. Guided entry aligned the heading to the top. Browsing separately scrolled back to the page header. Both paths returned focus to search. The revised behavior uses one opening sequence and remembers the home button for the visit.

| Local observation | Before | After |
| --- | --- | --- |
| Guided entry at 360 × 800, top edge of Urgent help and Close finder | −209 and −40 CSS pixels | 13 and 182 |
| Browsing at 360 × 800, same controls | 13 and 182 | 13 and 182 |
| Tab after closing guided help or browsing | Both went to Search | Explore all benefits or Benefits you might miss, respectively |
| Saved respite step after switching paths | Checked | Still checked. Reload removed the plan. |

Additional keyboard checks at 320, 360, 768 and 1440 verified both openings and the next Tab destination. Clearing an unmatched search restored the field. The guided housing path reached H11. A fictional caregiver chose Caregiving → Take a break → Not sure, checked a preparation item and added M57 to the plan. Filtering by Caregiving and prioritizing caregivers opened the same item through the full guide. Back returned to the expanded row. Visiting the M44 travel suggestion and closing it left the plan unchanged. No agency was contacted. Local phone captures are `output/playwright/paths-find.png`, `paths-guided-final.png` and `paths-browse-final.png`.

**Limits.** DIRECT_SOURCE_VERIFIED for Directory, its finder integration and the relevant tests. GRAPH_COVERAGE_BLOCKED for complete impact analysis after one refresh left metadata drift and exact-path verification could not confirm the full scope. The checks cover local Chrome with synthetic inputs. The [uncoached session](benefits/audit.md#uncoached-discovery-walkthrough) is prepared. No participant comprehension, physical-device test, independent score, hosted check or approval is claimed.

## Layout audit

2026-12-26 [HOME] PASS — From e8ece31, the four home actions fit the search column, keyboard focus returns after suggestions, and the examples reach rent guidance or both vehicle tools. Checked with npm run build and local Chrome on build `SMVQhFpc4WJ2rXFno3g2w` using tests/site.browser.mjs, tests/zoom.browser.mjs, tests/reveal.browser.mjs and tests/browse.browser.mjs.

The target is a usable first step whether someone can name a program or only describe a need. A collapsed link, a clipped example, a lost keyboard return or an unreachable urgent contact would disprove success. See the [design rationale](design.md#home--layout-review--december-26-2026).

| Check in CSS pixels | Baseline | Final local build |
| --- | --- | --- |
| Home at 1440 | “Explore free tools” wrapped vertically in a 34 × 417 link. The same collapse appeared at 768 and 1024. | 267 × 44 at 1440. The link is 44 high at all three widths. |
| Search at 320 | The example exceeded the input by about 46 on both pages. | About 54 spare on home and 82 on tools. “Rent help” opens “Help staying in your home”. “A van” returns Accessible vehicles and Compare vehicle quotes. |
| Tools at 768 | The example exceeded the field by about 75. | About 61 spare. The guide, categories and direct tool links remain available. |
| Phone at 360 × 800 | Four directory cards fit. The home topic controls extended below the fold, even by 10 after the first fix. | All four home topics and the first four directory cards fit on their respective pages. |

The page itself fit before and after. A local Playwright sweep found no horizontal page overflow across 22 routes at 320, 360, 768, 1024 and 1440, and no axe violations in their 360-wide starting states. Those checks missed the collapsed link. The added browser regression first failed on the original 320-wide search. It measures control bounds, label lines and text width at ten sizes, submits both examples and checks the keyboard sequence. Local captures and measurements are in `output/playwright/audit-{before,after}-*.png` and `audit-sweep-{before,after}.json`.

| Area | Decision and safeguard |
| --- | --- |
| HOME and FIND | Replace competing flex and spacing rules with one grid. Keep search first, a distinct life-change disclosure, the existing urgent entry and four keyboard and touch destinations. |
| Nine tools | Keep illustrated links and filters. Preserve the single question sequence for housing and the wide comparison with stacked mobile results. Separate examples, uncertain assistance and personal estimates. |
| Resources and privacy | Keep the topic next to the draft when space permits. Explain the local copy and leave private answers out of referrals. |
| Software and six previews, support and checkout | Retain secondary navigation, fictional records and test order labels. No live payments, attribution or provider work. |

The [domain checks](agile.md#domain-checks-for-base) cover typing, framework configuration, data boundaries and related tests. They cannot establish visual usability. DIRECT_SOURCE_VERIFIED covers the two entry pages, Directory, related styles and browser checks inspected here. GRAPH_COVERAGE_BLOCKED applies to complete impact analysis because the refreshed index still reported metadata drift and partial coverage for finish.css.

QA follow-up is physical-device and screen reader testing. For SCORE, observe a veteran or caregiver finding rent help and returning from suggestions without coaching. Check whether people distinguish guided help from browsing. No independent score, owner acceptance, hosted check or release is claimed.

## Urgent searches

2026-12-26 [FIND] PASS — From fc33637, personal safety and shelter searches surfaced the appropriate call links on the home and tools pages and before filters in the finder. Checked with node --test tests/backlog.test.mjs tests/discovery.test.mjs tests/event-language.test.mjs tests/federal-match.test.mjs, npm run build and local Chrome on build `lS87_iI9DBJ8inGxikUcl` using tests/discovery.browser.mjs, tests/federal.browser.mjs, tests/browse.browser.mjs, tests/visit.browser.mjs and tests/housing.browser.mjs.

The baseline missed “I can’t keep myself safe” and “I don’t have anywhere to stay”. With Check with agency enabled, “We need shelter” lost the housing link. A first fix left both finder links above the viewport after Enter. In 360 × 800 Chrome the top of each tested link moved from −134.5 to 187.5 CSS pixels. Tab now reaches emergency and crisis contacts or the housing call before Refine results. The browse view kept all three links even with zero matching programs. Clearing the search restored the 44 filtered rows. The complete list still showed 258 programs.

The phrase test covers twelve requests, six negative cases and a medical emergency taking priority over shelter. Compared the existing contacts with the [Veterans Crisis Line](https://www.veteranscrisisline.net/) and [VA housing center](https://department.va.gov/homeless/nationalcallcenter/). Inspected local captures in `output/playwright/find-final-*.png` and `output/playwright/browse-filtered-shelter.png`. No calls or messages were placed. New phrasing, physical devices, screen readers, owner acceptance and hosted checks remain outside this local evidence.

On the first candidate build the visit test timed out waiting for “My spouse”. The step succeeded in 16 focused trials and the unchanged whole-visit suite passed on the final build. Cause unconfirmed. The isolated Git hook test received empty output inside the sandbox. The Windows user run with WF_TEST_GIT_HOOK=1 passed all seven governance and domain tests.

GRAPH_COVERAGE_BLOCKED for graph freshness after one refresh. DIRECT_SOURCE_VERIFIED for the changed search, finder and test paths. The index exposed no indexed commit. Release stays held.

2026-12-17 [BASE] PASS — GitHub blocked [the TS-007 control](https://github.com/TOTALLYMAJOR/Warriorfund/pull/2) on a PR targeting private main at 06d92703. Checked with the GitHub REST and GraphQL APIs while both PRs were open, conflict-free and ready for review. On 940fca3d the [required job](https://github.com/TOTALLYMAJOR/Warriorfund/actions/runs/50694547435/job/156429225978) passed all 95 tests and type checking. On 62a3324d the only extra file was an inert .cts declaration outside the compiler inputs. The [same job](https://github.com/TOTALLYMAJOR/Warriorfund/actions/runs/50694646793/job/156429540222) failed with TS-007 and exit 1. GitHub returned isRequired=true and mergeStateStatus=BLOCKED. Closed the test PR without a merge attempt. At verification, the owner was the only collaborator with write access and there was no independent workflow approval rule. The [candidate](https://github.com/TOTALLYMAJOR/Warriorfund/pull/1) remains subject to owner review.

The follow-up passed 96 local tests and type checking with `npm run laws`. Checks cover .envrc, .ssh paths, common extensionless SSH key names and the actual counts in both owner responses. In isolated copies, replacing the JSON report or zeroing the HTML count passed before the new assertions and failed after them. Regenerating a stale tracked federal projection already failed the clean-worktree check. No production data, release or deployment was involved.

2026-12-17 [BASE] PASS — In a disposable Linux Git repository built from the staged changes on 06d9270, the installed commit hook rejected ten synthetic violations without advancing HEAD and accepted the restored change. Checked with npm run laws on Windows and an offline Linux replay of the workflow commands on Node 22.23.5, including 95 tests with zero skips and tsc --noEmit on each system.

The rejected changes disabled strict checking, disabled strict null checks, enabled noCheck, excluded proxy.ts, exposed a synthetic owner setting, ignored build errors, disabled React strict mode, removed the hosted test file, changed the generated federal guidance or allowed public caching of owner data. Each attempt included fresh fixture evidence. See the [local rule mapping](agile.md#domain-checks-for-base). This exercise did not run hosted CI, enable branch protection, establish legal compliance or grant release or owner acceptance.

2026-12-17 [FIND] PASS — From 5e9711e, screened the remaining 234 families and matched the [review](federal-value-review.md) to 135 source-linked entries. The LAN browser showed 258 unique families and 44 warnings. A simulated January 1 hid 25 calendar-year entries, leaving 110. Checked with npm test (92 passing), npm run check, npm run build and node tests/browse.browser.mjs --lan. Candidate browser checks also covered federal search, discovery, My estimates, keyboard access and axe. Inspected 320px pension, adoption, respite and broadband rows. This verifies presentation and cutoff behavior. Independent benefits adjudication, exhaustive rate coverage and user acceptance remain open.

2026-12-17 [FIND] PASS — From 0f27ee1, 24 browse rows showed published amounts. Inspected 320px housing, equipment, disability and insurance captures. Checked with npm run check, npm run build and node tests/browse.browser.mjs --lan. Synthetic checks covered labels, typography, source links, variable caregiver support and all 44 warnings. No new award calculations or hosted deployment.

## Continuous benefit directory · local

2026-12-17 [FIND] PASS — From a3e0a26, first verified V01, V03, H41 and M66 in an isolated four-family build, then expanded to 258 unique previews with 44 warnings. Checked with npm test, npm run check, npm run build, node tests/browse.browser.mjs --lan and federal and discovery browser suites.

The original mobile flow required 43 expansion actions to expose all rows. The new home action opens the whole directory. Synthetic Chrome covered first and last results, all outcome and HTTPS link presence, topic and warning filters, zero-result recovery, focus after full guide, touch, keyboard, reduced motion, width checks from 320 to 1280 and axe on the list. Presence checks do not revalidate all federal claims or live link destinations. No hosted deployment or user testing.

## Vehicle estimates · local

2026-12-17 [AUTO] PASS — From ed4a455, one keyboard timeout followed Back on the primary LAN build. After waiting for heading focus after Back, Start over and Continue, three consecutive mobile journeys passed. Checked with node tests/vehicle.browser.mjs --lan.

2026-12-17 [AUTO] PASS — From 30f3179, V01 and V03 use the housing engine with 21 summary families. Checked with npm test, npm run check, npm run build, node tests/vehicle.browser.mjs --lan and the federal, housing, tools and summary browser suites.

Two independent federal reviews agreed on the seller limit, exact anniversary hold, equipment and labor caps. Synthetic mobile Chrome at 360 × 800 showed the two choices, then separate $27,908.90 and $1,376 rows. Replacing the latter with $750 left two entries. Keyboard, axe on the equipment result, invalid price, reload and duplicate warning passed. Unit checks exercised every schedule entry and 441 ordered summary pairs. No live claims, veteran observation, owner acceptance or hosted deployment.

## Personal benefits comparison · local

2026-12-17 [FIND] PASS — From f7af384, verified explicit estimate snapshots and separate non-additive groups across the 19 calculator families. Checked with npm test (87 passed), npm run check, npm run build, node tests/summary.browser.mjs --lan and node tests/outcomes.browser.mjs --lan.

Two independent agents reviewed supplied rules. One ran 475 checks including 361 ordered pairs against the initial selection logic. The other reviewed [federal overlap rules](design.md). Their findings led to stale-day rejection and a pension expense warning. The repo suite checks all ordered pairs, zero, invalid values, supported overlaps and daily rollover. No totals or benefit elections are inferred.

The first localhost run passed but LAN navigation reloaded the document and lost five amounts. Inactive dialog controls also affected the read-only check. Scoped rendering and in-document discovery navigation resolved both without changing the gateway. A keyboard test raced heading focus, so the test now waits for the actual focus transition. Verified on primary build NEOo0t66OMdpkXhu1uB6n over password-free HTTPS with six synthetic estimates, four categories, update, removal, zero, clearing, print exclusion, separate checklist export, Back and Forward, housing round trip and reload. Inspected mobile and desktop captures, and ran scoped axe. All nine tool pages and read-only checks passed.

Graph coverage remained incomplete after refresh. Verification uses bounded direct source, automated cases and Chromium simulation. No real financial records, agency award, physical phone acceptance or hosted deployment.

## Education, SMC, retirement, burial and transportation · local

2026-12-17 [FIND] PASS — From 78ee0d9, added ten scoped calculators to the public disclosure workflow. Checked with npm test (84 passed), npm run check, npm run build, node tests/otherEstimates.browser.mjs and node tests/outcomes.browser.mjs --lan.

Three parallel reviewers independently derived [federal comparison cases](design.md) and checked supplied tables or formulas. The 12 education cells and 20 SMC entries matched. Tested prior tuition, unsupported routes, expiry, separate plot costs, VA payment confirmation, fiscal years, mileage waiver and sixth deduction. A conflicting fractional-service example in the DoD tables led to whole active years only. Added a separate hold for credit above 30 years. Reserve points retain the DoD rounding steps.

Build GoUJKqxGnzrufNxV-n1Qf served all nine tools over password-free LAN HTTPS. Replayed synthetic 360px keyboard and scoped axe tests on loopback and LAN. Outputs in dollars were E01 908.34, E03 1582.50, E04 253, E06 1281, D15 4794.74, T11 3000, T12 1578, B07 1002, B09 1032 and M44 13.60. The retirement checklist excluded entered pay and estimated results. Inspected mobile tuition, burial, mileage and retirement renders. Also ran federal, discovery, housing, visit, financial and monthly browser regressions during development.

The graph reported stale metadata and excluded generated data after a refresh. Direct source and runtime evidence cover the tested scope. No physical phone acceptance, individual award decision or hosted deployment.

## Monthly estimates and family coverage · local

2026-12-17 [FIND] PASS — From 7ba9d2f, extended disclosure to all 258 families and added five scoped monthly calculations. Checked with npm test (78 passed), npm run check, npm run build, node tests/monthly.browser.mjs, node tests/financial.browser.mjs and node tests/outcomes.browser.mjs --lan.

Build gCFSzUICwLwGLzBCau2WV served all nine tools on the password-free LAN. Ran financial, federal, discovery, visit and housing browser checks on loopback. Replayed the monthly suite through LAN HTTPS with a fixed December 17 clock at 360px. Inspected mobile results and verified keyboard, scoped axe checks, route resets and the caregiver plan export. The first federal check used a generic select locator that matched the new fields too. Scoped it to the route selector. An initial timed-out keyboard journey passed on rerun. All 44 guarded families and both 49-query runs passed.

Synthetic monthly outputs were $4,474.47 for 100% with spouse and one child, $2,119.84 for Chicago Level One, $1,005 and $510 for standard veteran and spouse pensions with $6,000 countable income and no dependents, and $2,570.52 for spouse DIC with confirmed eight-year and Aid and Attendance additions. Checked source table extraction for 58 OPM localities, grade 4 step 1. Table traversal tests check monotonicity and representative amounts, not independent adjudication of every award.

See [scope and sources](design.md). Family classification is complete for this snapshot. 232 descriptions carry no numeric schedule. Testing used synthetic inputs, not a physical phone or user acceptance. The hosted preview was unchanged.

## Published amounts and personal estimates · local

2026-12-17 [FIND] PASS — From f182802, verified separate published amounts and housing estimates. Checked with npm test (73 passed), npm run check, npm run build, node tests/financial.browser.mjs, node tests/housing.browser.mjs and node tests/outcomes.browser.mjs --lan. Local build hN-GBC2y7wKwhEI_q2hkd served all nine tools over password-free HTTPS. Also exercised federal, discovery and visit browser suites using loopback ports 3198 and 3196.

Inspected mobile SAH details, HISA result, grant entry and guarded vehicle guidance. Synthetic SAH inputs produced an $83,042 estimated upper limit and $11,958 minimum gap alongside the $133,042 FY 2027 maximum. The first guarded vehicle test exposed a displaced official guidance link. Restored its priority and reran all 44 guarded cases. The plan check waits for local date initialization before asserting the amount.

The catalog check covers 14 families with published figures and five with payment factors. No completeness claim for the remaining families. Date boundaries, tiers and holds tested with synthetic data. No agency determination, physical device review, user acceptance or hosted deployment.

## Housing decision engine · December 16, 2026 · local

2026-12-16 [HOUSE] PASS — From e51811c, replaced checklist-only guidance with conditional screening and project estimates. Checked with npm test, npm run check, npm run build, node tests/housing.browser.mjs, node tests/tools.browser.mjs and node tests/site.browser.mjs. Browser runs used dedicated loopback ports and synthetic inputs.

Two independent federal-source reviews tested the implemented engine. The grant reviewer reproduced 1,000 SAH cases plus SHA, temporary grants, calendar boundaries and ownership. The access reviewer checked 27 assertions including non-owner consent, changed lifetime limits, invalid dates and odd-cent rounding. Both retested after corrections. See [decision tests](../tests/housing.test.mjs) and [browser checks](../tests/housing.browser.mjs).

- [VA disability grants](https://www.va.gov/housing-assistance/disability-housing-grants/) and [FY 2027 adjustment](https://www.govinfo.gov/content/pkg/FR-2026-11-17/pdf/2026-23354.pdf) cover the annual limits. [38 CFR 36.4402](https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol2/pdf/CFR-2025-title38-vol2-sec36-4402.pdf) governs project ceilings. The remodel branch compares the work cost to the debt-inclusive calculation before rounding down once. A debt component is not cash for building.
- [VA grant manual](https://www.benefits.va.gov/WARMS/docs/admin26/m26_13/sah-2022-update-26-13.pdf) and [TRA extension §307](https://www.govinfo.gov/content/pkg/BILLS-119hr1520enr/html/BILLS-119hr1520enr.htm) inform temporary housing. Count a TRA use separately from dollars. Use only VA-reconciled prior charges because historical treatment varies. Never sum overlapping costs.
- [HISA](https://www.prosthetics.va.gov/psas/HISA2.asp), [lifetime limits](https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol1/pdf/CFR-2025-title38-vol1-sec17-3105.pdf), [owner authorization](https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol1/pdf/CFR-2025-title38-vol1-sec17-3120.pdf) and [payment procedure](https://www.govinfo.gov/content/pkg/CFR-2025-title38-vol1/pdf/CFR-2025-title38-vol1-sec17-3130.pdf) support the pre-approval ceiling and checklist. Removable equipment gets a referral only.

Owner, veteran, physical-phone and human assistive-technology acceptance remain open. The rule dates must be reviewed before October 2027. Other benefit families retain existing guidance.

## Guided discovery simulations · December 16, 2026 · local

2026-12-16 [QA] PASS — From 515db2f, two independent reviewers exceeded the separate 9.5/10 thresholds on candidate SBMzit_v8OyCr815fjsFx. Checked with npm test, npm run check, npm run build, node tests/visit.browser.mjs, node tests/federal.browser.mjs and node tests/discovery.browser.mjs on isolated loopback ports.

Each reviewer selected five situations and discovery targets before the baseline, then repeated them in Chrome at 390px. Find my benefits → Help me choose → four responses → first three suggestions → detail → back. Each case allowed 3 points for relevant early results, 1 for unexpected help, 2 for fit, and 1 each for reasons, next step, ease and recovery. Each score is the mean of that reviewer’s five cases. Search and life events were secondary probes.

| Reviewer and situation | Before | First revision | Final | First suggestions in order |
|---|---:|---:|---:|---|
| Veteran leaving without work | 7 | 10 | 10 | W20 T06 I04 |
| Rating change with family | 6 | 9 | 10 | E06 M69 M22 |
| Stairs and driving | 7.5 | 10 | 10 | H46 M47 M44 |
| Income loss | 9.5 | 10 | 10 | P01 C11 |
| Retraining with a disability | 6.5 | 10 | 10 | W01 E01 C06 |
| **Veteran mean** | **7.3** | **9.8** | **10** | |
| Exhausted spouse | 6.5 | 10 | 10 | M57 M66 M65 |
| Working adult daughter | 8 | 10 | 10 | C07 M57 M66 |
| Uninsured spouse | 5.5 | 9 | 10 | M69 E06 M32 |
| Bereaved spouse | 3.5 | 9.5 | 10 | P12 P02 B07 |
| Driving a parent to care | 6.5 | 10 | 10 | M44 M47 M57 |
| **Caregiver and family mean** | **6.0** | **9.7** | **10** | |

The first revision replaced generic pension and employment suggestions with situation-specific choices. The second carried relationships into editable routes and clarified family education, coverage and survivor steps. All ten original phrase searches and five extra veteran phrases found their targets after iteration. Three extra phrases informed fixes, so the last run is a regression check. The general health-change shortcut still requires a more specific interview or search for retraining.

The scores describe these ten scripted journeys, not all 258 families, a clinical or legal review, human acceptance or a hosted release. See the [ranking tests](../tests/federal-connections.test.mjs) and [browser journeys](../tests/visit.browser.mjs).

## Anonymous discovery and accessibility · December 16, 2026 · local

2026-12-16 [QA] PASS — From 6695c24, build YYaJk0A2WRIQ2v3nHXFSC. Checked with npm test, npm run check, npm run build, node tests/visit.browser.mjs, node tests/federal.browser.mjs and node tests/outcomes.browser.mjs --lan. Browser tests used the dedicated local ports.

- Starting at respite care, the catalog test traversed topic links to 258 distinct families, preserving 377 route IDs and 44 agency-confirmation flags. Every family also appears in a topic search. This checks navigation and coverage within the catalog. Related programs do not imply compatible awards.
- Verified all eight life situations, four optional questions, showing more, going back, skipping all questions, and three everyday searches. Checked the housing, vehicle, life insurance and adaptive sports bundles by opening a program, adding it to a plan and reloading to an empty plan. No account or persistent intake was added. A file a visitor exports stays on their device.
- The separate software demonstration is linked in the footer. Discovery stays focused on free federal assistance. Urgent contacts remain independent of the interview.
- NVDA object speech checks in an isolated Chrome window cover selected accessible names on 22 public routes and guided states. This is programmatic Windows UI Automation evidence. Manual browse mode, real-phone usability, owner and user acceptance and RELEASE remain open. No new quality score or hosted deployment.

## Whole visit review · December 16, 2026 · local

2026-12-16 [FIND] PASS — Two independent reviewers each scored optimized build ybdoRJdj9qKS1LNryVgup 9.625/10 against the private preview rubric. Checked with npm test, npm run check, npm run build, isolated loopback browser and boundary suites, Chrome on the primary build, and node tests/outcomes.browser.mjs --lan.

### Independent assessments of the final local preview

| Reviewer | Outcomes /30 | Accuracy /25 | Privacy /20 | Accessibility /15 | Visual /10 | Score /10 |
|---|---:|---:|---:|---:|---:|---:|
| A · client journeys | 30 | 25 | 20 | 11.25 | 10 | 9.625 |
| B · design plan and usability | 30 | 25 | 20 | 11.25 | 10 | 9.625 |

Both met the 9.5 target individually. Both used shared test results for unchanged areas and repeated the final changes independently. A confirmed 13 searches on each entry page, the seven journeys and the checked burial export. B inspected 22 narrow and 22 wide routes, verified the two-program caregiver export and rechecked seven phrases. Both verified a 320 px plan heading near 16 px from the top, two housing questions with one contact number, and agency links in the export. The word-based search still has limits. A phrase match neither establishes eligibility nor substitutes for agency advice.

The primary build changed six runtime files and four test files from the isolated candidate. Four follow-up phrases cover hospice, a reported diagnosis and college. Chrome verified the new wordings, priority, downloads, navigation and plan focus. The final host-side pinned HTTPS test opened the nine tools without credentials, required visible housing help in the results, exercised keyboard exits and found no writes or destination preloads on checkout, support or privacy. Mock checkout remains available only on loopback. The temporary build was stopped and the original port restored. A separate phone has not been verified.

Open acceptance items are a manual screen-reader walkthrough, owner review, observation with veterans and caregivers, and the existing release conditions. The 44 agency-verification safeguards remain in place. No clinical or legal sign-off, remote publication, real order or feedback collection is implied.

Two independent reviewers revisited the original [Medical App folder](https://drive.google.com/drive/folders/1q8GdTeAT6Dk7iUu_IztBDeQ3THA3C1oe) materials and the supplied Warriorfund design plan v2.0. Website authority came from the December 15 developer assignment, the seven-journey supplement and the owner's later federal-only and local-preview decisions. Journey Studio and gallery v05 informed examples. The previous [gallery mapping](benefits/federal/gallery.md) remains the reference for the 42 concepts. No execution of client software or new comparison of underlying ZIP code. The desktop build, licensing, actual purchases, public indexing and deployment remain outside this review.

| Requirement | Reproduced issue or risk | Evidence in this iteration |
|---|---|---|
| Immediate help and recent changes | People needed the right query to find crisis and housing support. | A single header control opens the US phone and text links with keyboard focus and a return action. The homepage offers four recent changes. Contacts checked against the [Veterans Crisis Line](https://www.veteranscrisisline.net/) and [VA housing line](https://www.va.gov/homeless/nationalcallcenter.asp). No calls placed. |
| Understand a match | Leave was mistaken for respite and a health change could miss everything. | Verified 49 existing phrases from home and directory. Added direct checks for the 12 outcome labels, hospice, reported diagnosis, time away from work, going back to school and negative examples. Retain 258 families, 377 routes, 214 guided and 44 agency checks. This is bounded language coverage. |
| Discover, compare and resolve | Related options were only text. People could not open a cited alternative. | Optional priority choices depend on actual matches. Keep urgent access, role reasoning, caution and timing. Open related records from selected groups including respite, PCAFC and work leave. Each has separate sources. Select a denial, bill or debt for distinct steps. No compatibility or benefit award inferred. |
| Prepare and act | Two copies of one step disagreed. Leaving lost the plan. | Respite and burial checks synchronize, preparation remains separate, and a user may open the destination separately. A private file includes dates, sources and completion marks. Print and download checks exclude the search canary. No durable account. |
| Seven client journeys | A medication list appeared only as a calendar line. | Verified accessible-vehicle comparison with the two funding gaps, claim evidence and one dated reminder, $120 medical discrepancy, property records, household assignment including a pet visit, storage recovery and three clean advocate drafts. The fictional visit example now links a medication list discrepancy to the clinic and report. |
| Commercial and owner boundaries | LAN visitors could see unavailable purchase and support controls. | Separate mock purchase and support, cancellation, retry and status recovery ran on loopback in an isolated copy. Protected counter test measured two views and one tab. Checked invalid owner, live and disabled refusal, origin and host, and marker exclusion. No external transaction. The phone preview permits reading only. |
| Presentation | Device fit, urgency and plan continuity needed independent checks. | Reviewed 22 public routes at narrow and wide sizes, keyboard, reduced motion, accessible names, axe, error and empty cases, 200% CSS zoom, terrain interaction, idle rendering and fallback. The smallest plan now places the heading near the top to show the first action. |

### Evidence and limits

- Baseline application at ca410e5 on loopback. Reviewer A scored 7.125 and B scored 8.625. A withheld untested checks, B also used named prior evidence for unchanged cases. These provisional scores exposed missing evidence and defects. No average was used.
- On 4798c5b plus the working changes, isolated optimized build `mrzri3UYU4r9Dt4EgZIHK` on 3198 had 120 matching application, test and configuration paths after the test port substitution. Chrome passed site, discovery, federal, visit, outcomes, tools, tour, commerce, zoom and reveal suites. The first visit check timed out on a cold start, then confused clearing text with closing the finder. The housing test initially selected a hidden duplicate in the urgent dialog. Kept the assertion for the visible main result. The gateway showed read-only copy but checkout and support preloaded destinations. These pages now use ordinary links.
- Reproduction uses the README loopback instructions and browser scripts. Run `node tests/boundary.mjs` without concurrent page requests. The test uses a temporary port with an ephemeral secret. The checkout ledger in the isolated validation copy is separate from the running preview. Local evidence under `output/playwright/visit-4798c5b/output/playwright` includes the original-width captures, PDFs and visit states. Local artifacts are ignored by Git.
- GRAPH_COVERAGE_BLOCKED for graph-wide claims. The CLI impact query saw 30 changed paths before this report, with all returned. Both path pages still showed stale or missing records after one repair. DIRECT_SOURCE_VERIFIED for scoped implementation and browser evidence. The graph exposes no matching HEAD proof.

2026-12-16 [BOUNDARY] PASS — From ca410e5, password-free HTTPS served all nine tools and illustrated outcomes on the host’s private LAN address. The pinned certificate check rejected untrusted origins and hosts, owner pages and API writes. Checked with node --test tests/lan-preview.test.mjs, ./scripts/lan-preview.ps1 -Address <private IPv4> -Verify and node tests/outcomes.browser.mjs --lan.

The temporary private firewall rule was verified against the listener executable, address, local /24 and port. This is a host-side check. A second phone and hosted deployment were outside this test.

## Illustrated outcomes and LAN preview · December 16, 2026 · local

2026-12-16 [FIND] PASS — From base 2b67dcc, verified three new groups of illustrated actions, nine saved steps in one private plan and authenticated HTTPS access from the host. Checked with npm test, npm run check, npm run build, ./scripts/lan-preview.ps1 -Address <private IPv4> -Verify and node tests/outcomes.browser.mjs --lan.

- Chrome reproduced the original gap with zero illustrated buttons in housing, survivor and VA letter results. A source reviewer checked the [federal routes](sources.md). The renderer supplied nine decoded 512 × 512 assets. The regenerated decision asset differed by 14 bytes. Inspected both sheets and used the regenerated set for all nine.
- Tested the actual HTTPS interface from the Windows host using the generated certificate and Chrome key pin. Successful sign-in, noindex, wrong password, no password, invalid host and origin, restricted owner paths and POST refusal verified. Two additional local unit tests cover path, verb and subnet restrictions. The Windows firewall rule was verified as dynamic, Private only, TCP 3197, on the selected Ethernet adapter and IPv4 address for the local /24. No permanent trust store change, external deployment or second device was involved.
- All nine tool pages opened through the LAN address. Exercised all nine new outcomes, including three letter procedures, urgent sorting, one combined housing call, independent removal, clear, additional housing assistance, a treatment appeal and an immediate shelter query. Verified local tab metrics were absent on the LAN. Confirmed all nine reference IDs and nine official URLs, one housing number and no synthetic query in the four-page print PDF. Print was simulated with Chromium.
- The first regression run caught the 2030 housing example opening the broad guide. Corrected routing and retested both suites. The loopback browser harness used port 3196 instead of 3187 for the federal, discovery, site and zoom scripts. Passed all 44 guarded journeys, the six earlier examples, 49 terms on both entry pages, 22 screens and six paths at 200% CSS zoom. The outcome suite covers axe, touch emulation, keyboard, widths from 320 to 1280 pixels and print. No live benefit application or payment occurred.
- Independent mobile design and visitor reviews initially scored 8.9 and 9.2. Fixed a split survivor label, focus styling, duplicated phone instructions and missing individual save confirmation. Both reviewers scored the revised captures 9.6/10. Scores apply to the new journeys. Screenshots and automated browser checks do not establish veteran, caregiver, legal or physical phone acceptance.
- Reproduce with the [phone testing instructions](../README.md#phone-testing-on-a-private-windows-lan). The LAN listener depends on the running host and current IP address. Its credentials and certificate rotate on restart. The hosted preview remains unchanged.

## Connected discovery and private planning · December 16, 2026 · local

2026-12-16 [FIND] PASS — Generated both projections from the reviewed federal data, preserved 258 families and 377 routes and matched the 214 guided and 44 verification-only records. All 57 local tests passed. Checked with npm test, npm run build and the focused Chrome journeys below on an isolated loopback port.

- Base revision `e602bbd`, with this FIND change applied. Regenerate the data with the build. Run the site on loopback and use `tests/federal.browser.mjs`. This run substituted port 3196 for 3187 in the test harness to preserve the existing local session. The local production build reports a parent lockfile warning and the Node experimental SQLite warning.
- Browser checks use synthetic queries and Chrome emulation. They cover the need grid, search and role changes, multiple actions, source selection, back and keyboard focus, urgent contacts, a guarded and a guided step in one plan, and all 44 individual cautions. A canary checks for query text in outbound requests, URLs and web storage. The canary covers the tested requests and browser storage only.
- Across the discovery, site and zoom checks, 49 terms ran on each entry page, the site sweep covered 22 screens and six paths ran at 200% CSS zoom. The finder check uses axe, reduced motion, normal motion, missing images and viewport widths from 320 to 1440 pixels. Automated checks do not establish screen reader or physical phone acceptance.
- The test exercised the print button with a stub, then tested print CSS separately in headless Chrome. It generated a local `output/playwright/federal-plan.pdf` with synthetic steps. The print state exposed a warning, both steps and both source URLs. No printer, hosted deployment, account, cross-visit storage or external agency transaction is involved.
- [Gallery review](benefits/federal/gallery.md) mapped 42 out of 42 reference concepts. The private inventory counts occurrences, including repeated elements. This count does not measure unique required inputs. The four supplied scripts were read as text. The six examples route to existing subjects. Unknown rules remain agency questions.
- Independent screenshot reviews initially scored visual design 9.1 and journey clarity 9.3. The refinement replaced cramped columns at 360 pixels, removed a competing recommendation, prioritized work leave for work-related caregiver questions and made saved actions easier to reach. Timing remains visible. Preparation expands on screen and remains available on paper.
- The same reviewers scored the revised caregiver captures 9.5 for mobile hierarchy and 9.6 for clarity of the journey. These scores apply only to the screenshots reviewed, before the final ordering and wording refinement. The renderer reproduced the three public images with matching SHA-256 hashes. Owner acceptance, user observation and a hosted release remain separate and open.
- The follow-up check in `tests/federal.browser.mjs` also exercises two saved choices at 390 pixels and verifies that a work-related question keeps leave ahead of respite at equal urgency. [VA respite care](https://www.va.gov/geriatrics/pages/Respite_Care.asp) and the [VA copay schedule](https://www.va.gov/health-care/copay-rates/) inform the plain-language question to ask VA. No individual remaining days are calculated.
- On the final local build, the finder browser suite passed, including the 390 px saved state, leave first at equal urgency, the corrected respite question and both the missing-image and normal-motion journeys. The two reviewers reopened the saved choices, plan and narrow detail. Visual hierarchy scored 9.6/10 and journey clarity scored 9.7/10 overall for these caregiver screens. These are independent reviewer assessments, not full-site scores or human acceptance.

## Federal adverse decisions and documentation · December 16, 2026 · local research

2026-12-16 [RULES] PASS — All 14 federal checks passed for the audit, discovery and [review](benefits/federal/discovery/README.md) exports. Matched each of 284 partial fields and 24 cautions from 7a3819c exactly once. Verified 1,886 documented fields of 1,938, 52 partials, four retained cautions, 258 families and 377 routes. Confirmed the saved JSON matched a fresh build and tested duplicate, missing, unsafe and mismatched evidence, urgent fallback, review exceptions and historical grade separation. Checked with node --test tests/federal-audit.test.mjs tests/federal-discovery.test.mjs tests/federal-review.test.mjs and node scripts/federal-review.mjs. This checks the local data and safeguards. Agency determinations, continuing URL availability, user acceptance and deployment remain outside this evidence.

## Federal discovery records · December 16, 2026 · local research

2026-12-16 [RULES] PASS — The export preserves 258 families and 377 distinct screening routes, handles unanswered questions, separates survivor pathways and redirects urgent or disputed cases to a safer first action. Checked with node --test tests/federal-audit.test.mjs tests/federal-discovery.test.mjs, a fresh comparison of the saved JSON with buildDiscovery() and a separate workbook read-back.

Starting at main 55f9431, [the enrichment](benefits/federal/discovery/README.md) raises documented screening fields from 969 to 1,654 of 1,938 applicable. The 126 exclusions are unchanged. Nine focused tests passed. Workbook checks compared the six-sheet export with the saved data, including 377 unique routes, 24 cautions and the original and revised grades. The resulting records are research guidance only. No validation of every legal interpretation, live link, native Excel behavior, medical recommendation or applicant case is implied.

DIRECT_SOURCE_VERIFIED for the local audit sources, enrichment, tests and scoped Git checks. GRAPH_COVERAGE_BLOCKED for graph-only completeness after one refresh returned metadata changes on the relevant paths. Graph generation 2026-12-16T19:19:45Z did not expose an equivalent Git revision. The original research index, web application and deployment remain outside this change. No owner or user acceptance was inferred.

## Federal inventory audit · December 16, 2026 · local research

2026-12-16 [RULES] PASS — All 370 source IDs have a disposition, all 258 family scores reconcile and each of the 81 agency comparisons has a recorded outcome. Checked with node --test tests/federal-audit.test.mjs, the documentation export and a separate recount of the workbook data.

The [federal audit](benefits/federal/README.md) starts at main 03e9b59. The initial index listed mortgage life insurance and clothing assistance twice and had no family identifiers. Six duplicate benefit records now map to a family in the research matrix. D05 also repeats procedure R05. R15 counts benefit debt only. R17 and medical repayment guidance map to M10. The original web index remains untouched.

The workbook cross-check compared the eight grades and exported formulas with the source rows, including 969 documented fields of 1,938 applicable. Formula totals, a changed grade, a blank and an inapplicable value, all 792 link targets, filters, frozen panes and rendered views were checked. Excel desktop behavior and continued availability of every URL remain unverified. The dated observations are research evidence, separate from policy approval, user acceptance or deployment.

Auditor tier. The MCP transport closed. The local graph CLI returned one exact main checkout among 83 projects, with no more pages. A bounded refresh produced the 18:57:25 UTC generation for C-Users-Administrator-Documents-Codex-warriorfund-Warriorfund-main. Revision equivalence was unavailable. GRAPH_COVERAGE_BLOCKED for structural claims because 14 selected source paths retained changed metadata and new audit files were outside the indexed snapshot. DIRECT_SOURCE_VERIFIED for the six research chapters, application index, task documents and the generated research records. Scope and path coverage responses had no additional pages.

## Needs-first discovery · December 16, 2026 · local engineering review

Based on main at 2907788 in the inner Warriorfund repository. The FIND implementer owned search, integration and review. Parallel contributors prepared the guided content, the Git gate and an independent phone-width challenge. The initial local DIC check failed to find a survivor answer. Before this iteration, the [search audit](benefits/observations.md) found 30 misses in 40 challenge phrases and two harmful substring matches.

2026-12-16 [FIND] PASS — All 49 benchmark phrases reached the expected first answer or tool from both the home page and the directory. Checked with the shared audit fixture, independent expected IDs and Chrome against the local optimized server at 127.0.0.1:3187.

2026-12-16 [FAMILY] PASS — A break from care, training, caregiver payments and both kinds of health coverage reached distinct guidance. Checked with all five caregiver choices, source assertions and a keyboard path to respite.

2026-12-16 [HOUSE] PASS — Rent help, urgent housing, portable equipment, permanent work and disability grants each had their own action. Checked with all six housing choices and a phone-width eviction notice search.

2026-12-16 [REVIEW] PASS — Seven kinds of letter or bill led to distinct next steps without calculating a filing date. Checked with the notice guide, treatment and copay queries, embedded return to the reminder tool and the personal date regression suite.

2026-12-16 [RULES] PASS — The index matched all 370 research rows and the 24 choices referenced their expected source IDs. Checked with the chapter projection and contact mapping tests. The 45 short answers include 21 additional search routes. Other matching titles provide reference links only.

2026-12-16 [QA] PASS — The guided paths and reset worked in local Chrome with synthetic inputs. Checked with all 24 branches, embedded links on family, housing and review, print media, keyboard, reduced motion, accessibility scans on selected states, filter recovery and the search canary.

**Review findings.** Independent testing found that bereavement masked a rent request, “bill from VA” missed the copay route and a treatment denial suggested a general appeal. Failure reproduction also separated an eviction notice from a benefits decision and funeral costs from cemetery scheduling. Added browser and unit regressions. The new cost choice uses the shared VA guidance in B07–B10. Emergency and crisis contacts take precedence over filters.

**Reproduction.** Build and start locally as in the [README](../README.md). Run `npm test`, `npm run check`, `npm run test:browser` and `npm run test:reveal`, then `node tests/boundary.mjs` with navigation idle. The separate 320 px touch run exercised 98 searches, 24 guided choices, three embedded shortcuts and four telephone targets without calling. At 360 px the standard discovery suite compared link destinations to the source index. The synthetic search marker did not appear in the inspected requests, URL or web storage. Captures in the ignored output/playwright directory include new-start, new-choose, new-answer, new-eviction, new-burial and new-recover.

**Governance.** Installed the local commit-msg hook. It rejected a missing task prefix in this checkout. The disposable Git integration tests exercised missing evidence, unstaged or untracked files, disabled test commands and installer conflict handling. See [local workflow](agile.md) for the enforcement boundary. Browser checks are separate. The [source register](sources.md) identifies the policy limits.

**Evidence limits.** GRAPH_COVERAGE_BLOCKED for structural claims. After the bounded refresh, the selected main graph still showed nine changed and thirteen untracked paths in the final scope check. Revision equivalence was unavailable. DIRECT_SOURCE_VERIFIED for the scoped changes. Synthetic browser checks establish routing and the rendered controls only. They cannot establish benefit eligibility, comprehension, real phone performance or continued availability of an external page. No private preview change, remote push, new visual score, owner sign-off or participant acceptance. Next review uses the [six fictional tasks](benefits/audit.md) and records wrong turns and harmful misunderstandings separately.

## Benefit discovery walkthrough · December 16, 2026

[RULES] [FIND] [QA] Research and diagnostic work only. The [inventory](benefits/README.md) maps the nine web tools to federal and selected supplemental pathways. The [flow audit](benefits/audit.md) records proposed improvements and human acceptance tasks. The [preview observations](benefits/observations.md) include synthetic search results and recovery checks against the hosted alias, compared with local main at 021cfbf. Nine familiar tool searches returned results. Thirty of forty challenge terms had no match. The DIC query led only to Health care. Existing task statuses remain historical. This did not change the app, approve a policy or establish user acceptance.

## Invited phone review · December 16, 2026

[Hosted guide](https://warriorfund.mbmapps.com/) · [Vercel deployment](https://vercel.com/mbmapps/warriorfund-private-preview/33gSqqD224KXDSAUzmPAhUmxc44E) · application revision 6b63f74. Uploaded the filtered archive described in the README. Existing DNS already pointed to Vercel. Only this hostname was added to the isolated project. No Git push, public release or tester invitations.

Local type check and 25 tests passed. Hosted HTTPS checks on 22 visitor routes returned 401 anonymously and 200 with the shared login, with noindex and no-store. Wrong password rejected. Both owner routes returned 404 for testers. A 390 × 844 touch-emulated Chrome session exercised vehicle selection, the nine-tool directory, a $4,200 statement, six example cards, household reassignment and disabled checkout. No app writes, third-party requests or page exceptions observed on the final run. Captures in output/playwright are hosted-home.png and hosted-statement.png.

Initial automation entered a value before the page settled. A retry confirmed the calculation and exposed canceled navigation transitions on 366ef7a. Moving the opt-in rule to the initial document fixed those errors in the final live check. Hosting request logs may still exist. Shared login does not identify individuals. Physical phone, owner and invited user acceptance remain open. See README for revocation and rotation.

## Mobile hierarchy and responsive usability · December 16, 2026 · baseline 8e1553b

The owner requires each reviewer to reach 9.5/10 independently. The same two reviewers returned to the MBMApps comparison and retained their earlier evidence for unchanged pages. Each overall score is the arithmetic mean of that reviewer's five ratings. No rounding or averaging between reviewers.

| Reviewer | Baseline | First pass | Hierarchy | Craft | Feedback | Responsive | Consistency | Final |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Studio | 9.52 | 9.54 | 9.6 | 9.5 | 9.6 | 9.5 | 9.6 | 9.56 |
| Mobile journey | 9.48 | 9.56 | 9.5 | 9.6 | 9.6 | 9.6 | 9.6 | 9.58 |

The baseline failed the new 768 × 1024 topic visibility check. Mobile review reproduced a clipped list marker, inconsistent statement alignment and lost invalid-field focus. The first revision exposed a regression in the existing 360 × 800 fourth-card test. Keep that test unchanged. With shorter card spacing and smaller artwork the fourth card ended at 762.77 CSS px. The tablet topic selector ended at about 994 px. Checked $999,999.99 and $1,000,000, invalid input recovery, 44 px controls and single-line topic labels. Final local build and Chrome tests passed for terrain, site (22 routes with axe checks), tools and zoom. Captures under output/playwright include studiomob3.png (baseline), studiophone0.png, studiophone1.png and studiolabels.png.

The visual review target is met. Small phones can require scrolling. One reviewer saw a brief initial card fade at 320 px. Chrome viewport emulation does not establish physical device, screen reader, owner or user acceptance. No deployment. GRAPH_COVERAGE_BLOCKED for complete impact after one refresh (generation 2026-12-16T09:00:34Z, revision equivalence unverified). DIRECT_SOURCE_VERIFIED for the scoped UI, tests and review records.

## Independent visual review · December 16, 2026 · baseline 54e14db

Two reviewers compared the private guide to live [MBMApps](https://mbmapps.com/) in Chrome. Each considered all 22 visitor pages, then revisited changed screens. Five equally weighted 10-point judgments cover hierarchy, craft, interaction feedback, responsive usability and consistency. A 9.5 requires only trivial visual issues remaining. Keep this judgment separate from the historical engineering checklist, benefits accuracy review and owner or user acceptance.

| Pass | Studio | Mobile journey | Main observation |
|---|---:|---:|---|
| Illustrated examples and shared hierarchy | 9.12 | 8.70 | Off-center mobile terrain, narrow targets and assignment change below fold |
| Centered terrain and result navigation | 9.52 | 9.30 | Initial SVG differs from the interactive island |
| Still from actual renderer | 9.40 | 9.40 | Cold captures caught transient marker and contrast errors |
| Isolated startup styles | 9.52 | 9.46 | Clarify the static invitation before controls work |
| Static topic navigation | 9.52 | 9.48 | Verified Vehicles without JavaScript, stable transition to interactive controls |

The two final ratings average 9.50. The mobile reviewer remained below the individual threshold. In rubric order the Studio ratings were 9.5, 9.5, 9.6, 9.5 and 9.5. The mobile journey ratings were 9.3, 9.6, 9.6, 9.4 and 9.5. These are judgments from two agents in Chrome, with earlier findings retained on unchanged screens.

Local checks passed. The integrated browser suite covered tool workflows, fictional examples, mock checkout, zoom and axe. After homepage-only changes, repeated the production build, 22-route site checks at 320/360/768/1440 and the reveal suite including navigation without JavaScript, keyboard, touch emulation, reduced motion, idle rendering and WebGL recovery. No axe violations reported in the tested states. No claim about exact first paint timing. See output/playwright/studiolinks.png for the final comparison.

The first mobile pass found 26 px arrows at 320 px. Rechecks measured 44 × 46 px. The first poster pass exposed overlapping coordinate systems while React mounted the scene. Static and live markers now use separate positioning states. Before hydration, four direct links replace the interactive picker and the hint describes the section. The static capture and live view are in output/playwright/terrain-before.png and terrain-after.png. Earlier review captures include studiorecheck.png and studioload2.png. See [the design brief](design.md) for the asset costs and decisions.

GRAPH_COVERAGE_BLOCKED for complete structural impact after index refresh. DIRECT_SOURCE_VERIFIED for the scoped presentation files, tests and documentation. Indexed revision equivalence unverified. No public deployment, real payments, user acceptance, physical phone or screen reader verification.

## Independent challenge · December 16, 2026 · baseline 58e1b7c

Final local evidence. Production build, type check, 24 unit checks, 22 route and axe checks, eight tour paths, tool and commerce journeys, zoom, terrain and fallback checks passed. Boundary checks passed on the first integrated build. A concurrent run timed out opening purchase comparison. The final sequential npm run test:browser and npm run test:reveal passed with unchanged navigation timeouts. At 390 × 844 the topic controls measured 724.1875–724.25 CSS px. A fixed December 16 browser clock verified the warning for a December 14 reminder. Captures in output/playwright include challenge-home.png, reminder-check.png and expanded.png.

Three reviewers worked independently against the private preview. The comparison used the A31 build directive and journey strategy in the shared medical app folder, the Journey Studio reference and live MBMApps in Chrome. The underlying ZIP bundles were not independently re-audited. The separate desktop candidate was out of scope.

| Evidence | Finding and correction | Recheck |
|---|---|---|
| Visual reviewer, MBMApps and Warriorfund at 390 × 844 and 1440 × 900 | Phone labels started at 845 px. Tightened the introduction, surfaced both entry paths and reserved two lines for the destination prompt. | Labels start at 724 px. A second pass caught a 20 px shift. Final regression permits less than 0.5 CSS px between topics. |
| FIND and REFER | Wheelchair returned housing alone. Added vehicle timing, quotes and sports, kept query context and removed unrelated promotions during search. Replaced internal referral instructions. | Four matches, two for wheelchair van, practical print guidance. |
| Six checklists | Switching away and back discarded checks. Keep each option separate for this visit. Reset clears all. | Keyboard round trip restores the original selection without transferring checks to a different option. |
| Purchase, statement, review | Ambiguous amount errors and past review dates. Added comma and limit messages, and a local-date warning. | Reviewer reproduced corrections. Past review dates remain usable for historical review. |
| Directive sections 2–3 and journeys 1–2 | Direct tools omitted free access and the distinction between policy applicability and a review date. Legal and grant examples were text only. | Reviewer verified disclosures, linked accident correspondence, legal and grant evidence, a dated task and one reminder. |
| Claims and linked follow-ups | A 2026 record could generate a 2019 reminder. Validate the task and lead time against the fictional December 8 review date. Preserve the last valid report during invalid edits. | New chronology unit regression, task creation and update tests. Past reminders relative to the device clock get a separate warning. |

The prior 9.625 is a weighted engineering checklist result. It missed scenario loss, invalid chronology and discovery failures. Do not present it as independent design acceptance or a verified whole-product rating. The independent visual review estimated 8/10 for polish and 7/10 for discovery initially, then 8.5/10 together before the final tap stability correction. The other reviewers did not provide numeric ratings. No new composite was inferred.

Open evidence includes physical-device and screen-reader walkthroughs, uncoached veteran, caregiver and advocate sessions, and owner review. The supplement's proposed persistent desktop Today view, actual storage, mobile pairing and production sale remain outside the temporary web examples. No new policy or rate approval. GRAPH_COVERAGE_BLOCKED for structural completeness after the Verify refresh at 08:05:42Z. DIRECT_SOURCE_VERIFIED for the affected files and browser behavior.

## QA and SCORE · December 16, 2026 · all nine tools

Local production build based on ec84529. First iteration exposed mobile jump links on wide panels and prematurely stacked quote fields. After adjusting the container rules, tests/site.browser.mjs verifies links only on stacked layouts and aligned quotes at 360 px. The tools suite checks all nine illustrations, both keyboard jumps, reduced motion, resets, invalid values and loss of confirmation.

PASS for npm run build, npm run check, npm test, npm run test:browser, npm run test:reveal and node tests/boundary.mjs. Chrome observed 200–320 ms animation durations across edits to nine tools, with zero remaining after completion. These durations do not measure device frame rate. Local output/playwright evidence includes nine.png, supportReview.png, states.png, narrowCompare.png, narrowHousing.png, polishedCompare.png and checklist.gif.

| Private rubric | Points | Basis |
|---|---:|---|
| User outcomes | 30/30 | Nine tools, tour journeys, referrals, downloads and simulated checkout recovery |
| Accuracy | 25/25 | Existing dated source review and policy holds, repeated arithmetic, date, uncertainty and mock-order checks. No new policy audit |
| Privacy | 20/20 | Canary, URL and storage checks, request restrictions, owner access and live refusal |
| Accessibility | 11.25/15 | Keyboard, axe on 20 routes, four widths, reduced motion and six zoom paths. Screen-reader walkthrough outstanding |
| Visual quality | 10/10 | Agent inspection of wide and narrow layouts, illustration continuity, unknown, invalid and completed states |
| Total | 96.25/100 | 9.625/10 private engineering assessment |

No physical device, owner or user acceptance, deployment or permission for live transactions inferred. Verify generation 2026-12-16T07:50:37Z showed stale metadata after repair. GRAPH_COVERAGE_BLOCKED for structural completeness. DIRECT_SOURCE_VERIFIED for the scoped UI and tests.


## FIND and HOME · WEB-05 and WEB-06 · December 16, 2026

Local preview based on bc1c0b1. In Chrome at 360 × 800 the first directory link moved from about 695 px to 387 px down the page. Four complete illustrated links fit before scrolling. Local output/playwright captures include navtools360.png, navtools1440.png, gallery.png and vehiclePair.png. Keyboard Enter on the cabin opened housing. Selecting Vehicles and tapping the calculator opened quote comparison.

PASS for production build, TypeScript, 23 unit tests, backlog and link validation, npm run test:browser and npm run test:reveal. The latter checks all nine links and sprite positions, four projected targets at each camera stop at 320, 390 and 1440 px, touch emulation, keyboard, drag, idle, reduced motion and graphics recovery. No physical phone, screen reader, owner or user acceptance inferred. Prior score not reassessed. No publication.

Verify graph generation 2026-12-16T07:39:33Z had metadata changes and a partial terrain parse. GRAPH_COVERAGE_BLOCKED for structural completeness. DIRECT_SOURCE_VERIFIED for scoped navigation, rendering, styles and checks.
## Scoring agreement

Owner selected evidence-based scoring with human acceptance separate. Proposed rubric below. Each row contains four checks of equal value within its weight. Award a check only with reproducible results tied to a revision or named artifact. Missing evidence earns zero. Report points divided by ten, without rounding up. Score remains unassessed until a preview exists.

| Area | Points | Four checks |
|---|---:|---|
| User outcomes | 30 | Nine tools usable • seven example journeys • clean free exports and referrals • error recovery and mock commerce |
| Accuracy | 25 | Verified cents and boundaries • unknowns never treated as confirmed • dated sources and policy holds • truthful product and commercial claims |
| Privacy | 20 | Network and storage inspection • isolated metrics and authenticated owner • live and remote refusal • no personal input in links or logs |
| Accessibility | 15 | Keyboard and focus • labels, announcements and contrast • zoom, motion and responsive layout • assistive technology walkthrough |
| Visual quality | 10 | Actual narrow and wide captures • readable hierarchy • consistent controls and art • inspected empty, error and completion states |

A privacy leak, incorrect benefit determination, real transaction, inaccessible critical path or broken primary journey blocks the target regardless of points. Record failures and repeat the affected checks after each correction. User observation, owner approval and public launch stay separate.

## Evidence log

2026-12-16 · [BASE] Inner Warriorfund Git root on unborn main with origin. Outer directory is a separate repository. AgentFlow command unavailable on PATH, saved PID inactive and default loopback port refused. No workers dispatched.

2026-12-16 · [RULES] Six topics linked to official guidance in sources.md. No policy rate approved. Private preview verification pending.

2026-12-16 · [BASE] Node 22.23.5 passed both backlog checks for the initial 28 tasks and relative documentation links. These checks validate structure only.

## 2026-12-16 · Private preview iteration 2 · b3785ca

Local Windows build using Node 22.23.5, Next.js 16.5.2 with webpack and installed Chrome. The tested app tree is in b3785ca. The final package script joins the browser checks and the manifest pins the already installed Lucide version range. No human sign-off or hosted result is inferred. No private inputs were needed.

- [HOME] [FIND] tests/site.browser.mjs exercises skip navigation, search and keyboard focus, category reset, van, rugby, no match, mobile Escape, direct links and noindex. Twenty page routes loaded. No horizontal overflow at 320, 360, 768 and 1440 CSS pixels. Replaced an unsupported popularity claim with Featured tools and increased contrast behind the heading.
- [QUOTE] [EXIT] tests/benefits.test.mjs and tests/tools.browser.mjs cover the twelve money fixtures, zero and unknown, gaps, summary contents, print action, reload, reset and private request/storage marker. Chrome PDF output was generated in tests/site.browser.mjs. No physical printer test.
- [HOUSE] [AUTO] [LIFE] [SPORT] [CARE] [FAMILY] reviewed six guided checklists against the source register. Changed paths, completed checks, exported summaries and reset in Chrome. Rates, eligibility, history reconciliation and official filing remain outside the tools. Source review dates are not effective dates for monetary rules.
- [STATEMENT] [REVIEW] [REFER] tests/tools.browser.mjs verifies distinct amounts and services, leap day handling and three topic-only referral downloads. No live referral, ID or endorsement.
- [PRIVACY] [TOUR] [CLAIM] [BILL] [ITEMS] [ASSIGN] tests/tour.browser.mjs verifies storage-loss examples, filtering and four downloads. A changed date across New Year leaves one reminder. Unmatched bills and possible credits are flagged. Proof status remains separate from $765 inventory cost. Assignment replaces the prior adult. First run lost hidden categories on cancellation. In-memory restoration passed the second run.
- [ORDER] [SUPPORT] tests/commerce.test.mjs and tests/commerce.browser.mjs cover server price, amount bounds, no preselection, duplicate prevention, failure, retry, pending reconciliation, cancellations, completion and separate business support. First run reset an edited $44,321 quote. Client-side navigation and transient state now preserve it on cancel and restore $48,500 on refresh. No payments or receipts.
- [OWNER] [BOUNDARY] tests/boundary.mjs verifies Basic access to HTML, bearer access to JSON, unauthorized denial, no-store, invalid origin and forwarded host rejection, live startup refusal, disabled orders, two unique events plus a duplicate yielding two views and one tab, and a rejected data marker absent from sampled server logs and SQLite. Metrics failure leaves free use available. Bind to loopback only. This is not a hosted security assessment.
- [QA] npm run check and 23 automated tests passed. Chrome checked 20 internal routes, axe reported zero violations in the default desktop states and six mobile tour main regions. Keyboard controls, focus restoration, accessible result snapshots and reduced motion were exercised. tests/zoom.browser.mjs exercised 200% CSS zoom on six routes with metrics offline. No native browser zoom, physical device, other browser engine or live screen-reader walkthrough claimed. Screenshot inspection included desktop and mobile home and comparison, tablet home, mobile medical, referral and commerce flows, unknown, invalid, no-match and completion states. Local captures include output/playwright/home1440.png, home360.png, purchase1440.png, purchase360.png, overview.png, complete.png and purchase.pdf. Supplementary inspection captures are local only.
- [SCORE] Evidence-based private self-assessment below. No critical failure observed in the tested flows. This estimates the scoped preview and excludes production readiness, visual acceptance, clinical advice, legal verification and conversion validation.

| Area | Checks credited | Points | Basis |
|---|---:|---:|---|
| User outcomes | 4/4 | 30 | Nine interactive tools, seven scenario paths, exports, error recovery and mock orders |
| Accuracy | 4/4 | 25 | Integer arithmetic, distinct uncertainty, guidance and holds, fictional and pending labels |
| Privacy | 4/4 | 20 | Canary checks, authenticated dashboard and deduplication, host and mode controls, network inspection |
| Accessibility | 3/4 | 11.25 | Keyboard, labels and result semantics, responsive and zoom checks. Screen-reader walkthrough open |
| Visual quality | 4/4 | 10 | Agent review of both widths, hierarchy, illustration, controls and edge states |
| Total | 19/20 | 96.25 | 9.625 out of 10 without rounding up |

[RELEASE] Held by owner authority. No remote staging, DNS, real checkout, policy estimates or publication. Final brand, correction channel, current rules, commercial and charitable terms, desktop/mobile readiness and release decisions remain external. A screen-reader walkthrough and observed veteran, caregiver and advocate sessions are recommended before wider use.

Graph note. The refreshed Verify index reported metadata_changed for the checked configuration paths. GRAPH_COVERAGE_BLOCKED for structural completeness. DIRECT_SOURCE_VERIFIED for the scoped authored files, Git revision and runnable behavior above.

## HOME and QA · December 16, 2026

Local changes based on 22722ac, identified by the WEB-03/04 captures in [the design brief](design.md). Compared the live MBMApps sculpture, keyboard and phone reveal in Chrome with the private guide. Fixed mobile menu focus, quote field alignment, a drag hint overlapping the compass, and broken words at 200% zoom. The zoom test now checks the collapsed menu and heading height as well as overflow.

PASS on the local production build. npm run check, npm test (23 including backlog), npm run test:browser (20 pages, 320/360/768/1440 widths, axe, tools, tour, simulated checkout and six zoom paths), npm run test:reveal and node tests/boundary.mjs. Chrome recorded zero additional WebGL draws over the sampled 350 ms idle intervals. Tested rapid keyboard changes, mouse drag, emulated touch taps, reduced motion, simulated context loss and recovery, and a vehicle link with WebGL unavailable. The two large additional scripts observed on / compared with /tools measured 143,568 encoded bytes combined in Chrome. This excludes other assets and does not predict real mobile performance.

Private rubric retained at 96.25/100 using the prior source review and the repeated workflow, visual, privacy and accessibility checks. Screen-reader testing remains unearned. No fresh benefits policy audit, physical phone test, owner approval, user acceptance, visual parity sign-off or deployment. GRAPH_COVERAGE_BLOCKED for graph-wide impact after stale metadata. DIRECT_SOURCE_VERIFIED for the scoped implementation and tests.
