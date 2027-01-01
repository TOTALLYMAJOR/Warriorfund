# Warriorfund

[Benefits field guide](docs/benefits/README.md) · [Web flow audit](docs/benefits/audit.md) · [Search and browser observations](docs/benefits/observations.md)

Private web application for exploring veterans benefits and comparing plans. The name is provisional. Independent of VA. Only fictional examples belong in this preview.

## Find a next step

On the home page or **Explore free tools**, choose **Guide me** or enter a short phrase such as “respite”, “a safer shower”, “my spouse died” or “VA denied my treatment”. Try a fictional situation only. A guide shows one next action, an official source and a print option. Search runs in the browser. Opening a source visits the provider’s website.

## First outcome

Compare two accessible vehicle quotes, change confirmed assistance to unknown, and download a useful summary without an account or purchase. A second route shows a caregiver how to connect evidence to one reminder and an itemized report. Desktop engineering is outside this repository.

## Working agreements

- [Backlog and acceptance](BACKLOG.md) is the single task list.
- [Workflow](AGENTS.md) defines scope and evidence.
- [Local agile workflow](docs/agile.md) explains the commit gate. Run `npm run agile:install` after installing dependencies in a fresh clone. Use a backlog ID in brackets at the start of the subject and stage a new dated verification result.
- [Design brief](docs/design.md) records decisions and first proof.
- [Source register](docs/sources.md) distinguishes reviewed guidance from approved calculations.
- [Verification](docs/verification.md) records the private preview score and outstanding evidence.

Run `node --test tests/backlog.test.mjs` with Node 22 or later to check the task list. Work inside the Git root containing this README. Its parent is a different repository.

## Phone testing on a private Windows LAN

During a local rebuild only, an empty file named `.private/lan-candidate-<listener PID>` switches the gateway to a separately verified loopback build on port 3198. Remove that one marker after port 3196 is ready again. The default is always 3196 on a fresh listener.

Use fictional examples on a trusted private network. This read-only preview requires Windows PowerShell Core 7.4 or later, Node 22, one private IPv4 address on a /24 subnet, and the existing local production build. No public tunnel or domain change is involved.

1. From the inner Git root, run `npm run build` after installing the project dependencies. Start the app with `npm start -- -p 3196` and leave that terminal running.
2. In another PowerShell terminal start `./scripts/lan-preview.ps1 -Address <private IPv4>`. The listener uses only that address on TCP 3197. The launcher creates a new certificate on every start. Private keys stay in memory.
3. On the host, open `.private/lan-access.txt` privately. On the same network open the listed HTTPS URL. The temporary certificate is self-signed. Verify its SHA-256 fingerprint against the file on this PC. No password is required. Every device on the permitted private subnet can view the preview. The certificate expires after 30 days.
4. Run `./scripts/lan-preview.ps1 -Address <private IPv4> -Verify` for host-side certificate, access and denial checks. Run `node tests/outcomes.browser.mjs --lan` to exercise the actual interface in Chrome with the preview key pinned. Confirm phone reachability separately. Client isolation, a changed address, sleep or a firewall can prevent access.
5. The only inbound exception used in this run was a Windows ActiveStore rule called `Warriorfund-Private-3197` for the listener executable, private adapter, exact IPv4 address, local /24 and TCP port. It is not a permanent firewall configuration. Stop both foreground processes with Ctrl+C. To end that specific exception early use `Remove-NetFirewallRule -PolicyStore ActiveStore -Name Warriorfund-Private-3197` in an elevated session. Recheck the current listener and network if restarting, particularly after changing Node versions or rebooting.

The password-free LAN front end allows only selected read-only pages and static assets, and strips request credentials and query strings before forwarding. Owner routes, counter submissions and order processing are unavailable. Use fictional data only. With steps in your plan, open other pages in a new tab to keep the plan open. Leaving or reloading the directory clears the plan. Choose **Print my plan** or **Download my plan** for a private copy, then protect or delete the copy on shared devices.

## Local preview

Use Node 22.23.5 (tested locally) or a compatible Node 24 installation. Built with Next.js 16.5, React 19, TypeScript and Tailwind CSS 3. The Next server handles the mock endpoints. No external database or provider credentials required.

1. Run `npm ci` in the inner checkout.
2. Run `npm run build`.
3. Run `npm start -- -p 3187` and visit http://127.0.0.1:3187. Use fictional data. Stop the foreground server with Ctrl+C before rebuilding.
4. For an owner walkthrough set OWNER_TOKEN in the server environment to a random secret of at least 32 characters before starting. Use the username `owner` and that secret at /owner in a private browser window. Without a configured secret the dashboard is disabled. Keep the token outside Git and close the private session afterward.

Use `npm run check` and `npm test` for types and unit checks. With Chrome installed and the optimized server at port 3187, run `npm run test:browser`. Run `node tests/boundary.mjs` after the browser checks, with no concurrent navigation. It starts temporary servers and verifies exact counter deltas. The tests create local mock orders and page counts. Screenshots and print previews are generated under output/playwright. The ignored .private/commerce.sqlite ledger holds only local event and mock order records. Counts include automation and use a rolling 30-day UTC window.

Checkout defaults to mock locally. CHECKOUT_MODE=disabled turns orders off. Other values refuse startup. Never tunnel or expose the local process.

## Read-only public beta

Use the connected build for branch previews. Vercel skips automatic Git deployments from `main` because the Git build rejects production. After the merged commit passes its checks, publish the approved read-only archive separately and verify the live domain against that commit.

### Check the public package

From a clean Warriorfund Git root with Node 22, npm dependencies, Git and tar installed, run `node scripts/beta.mjs`. GitHub Actions runs the same command through `tests/beta.test.mjs` in the required `domain-laws` job. The full build skips local commit hooks because the staged candidate is not yet in HEAD. The script regenerates the projections, checks the archive against Git and the reviewed source data, and builds a disposable copy. A loopback server checks linked pages, artwork, read-only responses and privacy headers. No Vercel credentials or public deployment are needed. Keep the required page and illustration lists current when intentionally retiring or replacing a feature.

For an authenticated Vercel file comparison, run `node scripts/beta.mjs --dry`. This checks the proposed upload without publishing. Resolve any missing, extra or changed files before proceeding.

### Publish only with separate owner approval

Use `node scripts/beta.mjs --publish <approved-full-commit-SHA>` from local `main` with authenticated GitHub and Vercel CLIs. The command checks GitHub main and the latest domain check, reports any unmerged branch tips, runs the native checks and repeats the package and upload comparisons. It stages the build without moving the public domain, then checks the revision, files and GitHub status again before promotion. Keep the previous deployment available for rollback.

Publish from one designated checkout. The lock at `output/playwright/beta-publish.lock` serializes staging and promotion there. After an interruption, confirm that no publication is active and check the current domain assignment before removing an abandoned empty lock directory. New public routes require explicit review of both the source list and the built route manifest.

Use this command instead of running Vercel directly. Direct CLI and dashboard deployments bypass the local check. Confirm the domain, revision and live behavior after publication. The local simulation cannot verify hosted settings or grant approval.

The connected Git preview runs `node scripts/preview.mjs` through `vercel.json`. It checks for this repository and the Vercel preview environment, regenerates the public catalog and temporarily sets aside the excluded routes in its disposable build directory. The hosted flags apply only to the build. A successful preview build does not authorize access or publication. Keep the preview protected. The public package omits both the preview command and its configuration.

The owner approved a public, read-only Warriorfund beta only on financialcopilot.mbmapps.com in the separate mbmapps/warriorfund-financialcopilot project. Use WF_SITE_HOST=financialcopilot.mbmapps.com, WF_PUBLIC_BETA=1, WF_HOSTED=1 and CHECKOUT_MODE=disabled for the production build and runtime. Do not configure a preview digest there. The original private deployment keeps its login and hostname. Never enable the beta flag there.

Regenerate the two reviewed lib/federal-*.generated.json projections from the clean commit with node scripts/federal-web.mjs and verify them with npm run laws. Include only those generated files alongside the archive described below, also excluding app/checkout and app/support. Omit research and scripts. Install with npm ci --ignore-scripts --no-audit --no-fund and build with next build --webpack.

Check unauthenticated HTTPS access, the guide and tools, the public beta notice, noindex, no-store, blocked writes and excluded routes. To withdraw the beta, detach only financialcopilot.mbmapps.com from its project. The general release stays held.

## Invited review

The [private guide](https://warriorfund.mbmapps.com/) uses HTTPS and a shared browser login. Give the login only to invited testers using a private channel. Use fictional examples. Close the private browser window after testing. There is no feedback form. Ask testers what they tried, what they expected, and where they got stuck. Exclude personal and medical details.

The isolated Vercel project mbmapps/warriorfund-private-preview uses its production slot for the private hostname. Public release remains held. Deploy only a clean Git archive of app, lib, public, proxy.ts, next.config.mjs, package.json, package-lock.json, postcss.config.js, tailwind.config.js and tsconfig.json. Exclude app/api, app/owner and lib/commerce.ts. Never upload the checkout, local ledger, credentials or other files. No Git auto-deploy is configured.

Hosted mode requires WF_HOSTED=1 and CHECKOUT_MODE=disabled. WF_PREVIEW_DIGEST is the SHA-256 hex digest of the complete Basic authorization header. Keep the random password outside Git. To revoke access, detach only the Warriorfund hostname from this project. To rotate access, generate a fresh random password, replace the sensitive digest, redeploy and verify the old login fails. Avoid rollback to builds containing revoked credentials.

After each deployment check anonymous and wrong-password denial, authenticated phone navigation, noindex and no-store, blocked owner routes, and no application write requests. Keep payments and app metrics off. Any later stored-data feature needs separate review.
