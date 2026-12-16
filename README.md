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

## Local preview

Use Node 22.23.5 (tested locally) or a compatible Node 24 installation. Built with Next.js 16.5, React 19, TypeScript and Tailwind CSS 3. The Next server handles the mock endpoints. No external database or provider credentials required.

1. Run `npm ci` in the inner checkout.
2. Run `npm run build`.
3. Run `npm start -- -p 3187` and visit http://127.0.0.1:3187. Use fictional data. Stop the foreground server with Ctrl+C before rebuilding.
4. For an owner walkthrough set OWNER_TOKEN in the server environment to a random secret of at least 32 characters before starting. Use the username `owner` and that secret at /owner in a private browser window. Without a configured secret the dashboard is disabled. Keep the token outside Git and close the private session afterward.

Use `npm run check` and `npm test` for types and unit checks. With Chrome installed and the optimized server at port 3187, run `npm run test:browser`. Run `node tests/boundary.mjs` after the browser checks, with no concurrent navigation. It starts temporary servers and verifies exact counter deltas. The tests create local mock orders and page counts. Screenshots and print previews are generated under output/playwright. The ignored .private/commerce.sqlite ledger holds only local event and mock order records. Counts include automation and use a rolling 30-day UTC window.

Checkout defaults to mock locally. CHECKOUT_MODE=disabled turns orders off. Other values refuse startup. Never tunnel or expose the local process.

## Invited review

The [private guide](https://warriorfund.mbmapps.com/) uses HTTPS and a shared browser login. Give the login only to invited testers using a private channel. Use fictional examples. Close the private browser window after testing. There is no feedback form. Ask testers what they tried, what they expected, and where they got stuck. Exclude personal and medical details.

The isolated Vercel project mbmapps/warriorfund-private-preview uses its production slot for the private hostname. Public release remains held. Deploy only a clean Git archive of app, lib, public, proxy.ts, next.config.mjs, package.json, package-lock.json, postcss.config.js, tailwind.config.js and tsconfig.json. Exclude app/api, app/owner and lib/commerce.ts. Never upload the checkout, local ledger, credentials or other files. No Git auto-deploy is configured.

Hosted mode requires WF_HOSTED=1 and CHECKOUT_MODE=disabled. WF_PREVIEW_DIGEST is the SHA-256 hex digest of the complete Basic authorization header. Keep the random password outside Git. To revoke access, detach only the Warriorfund hostname from this project. To rotate access, generate a fresh random password, replace the sensitive digest, redeploy and verify the old login fails. Avoid rollback to builds containing revoked credentials.

After each deployment check anonymous and wrong-password denial, authenticated phone navigation, noindex and no-store, blocked owner routes, and no application write requests. Keep payments and app metrics off. Any later stored-data feature needs separate review.
