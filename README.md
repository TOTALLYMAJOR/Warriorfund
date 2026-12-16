# Warriorfund

Private web application for exploring veterans benefits and comparing plans. The name is provisional. Independent of VA. Only fictional examples belong in this preview.

## First outcome

Compare two accessible vehicle quotes, change confirmed assistance to unknown, and download a useful summary without an account or purchase. A second route shows a caregiver how to connect evidence to one reminder and an itemized report. Desktop engineering is outside this repository.

## Working agreements

- [Backlog and acceptance](BACKLOG.md) is the single task list.
- [Workflow](AGENTS.md) defines scope and evidence.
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

Checkout defaults to mock. CHECKOUT_MODE=disabled turns orders off. Other values refuse startup. Never tunnel or expose the local process. The future target is warriorfund.mbmapps.com. Vercel builds are explicitly blocked pending release review, a durable nonlocal data design, access controls and authorization. No DNS or hosting changes were made.
