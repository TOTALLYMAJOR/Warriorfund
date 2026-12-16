# Warriorfund development workflow

Use the inner Git root with origin. Confirm the checkout and working state before edits. Preserve unrelated work. Follow the owner's graph-first recovery protocol. Do not stage the enclosing repository, private source archives, credentials, customer data or local metrics.

1. Pick a ready BACKLOG.md item with satisfied dependencies. Record the task ID and expected observable result before implementation. Shared files require serialized edits. Keep one accountable implementer per change.
2. Check the source register and current rules. Use synthetic inputs. Record new decisions in the design brief. Obtain owner direction and technology selections before material design changes.
3. Reproduce the missing behavior or failure. Add a focused check, implement the smallest complete journey, and test normal, unknown, invalid and recovery states. Avoid storing or transmitting calculator inputs.
4. Run the backlog check, relevant regression suite and git diff --check. For UI changes verify a real browser, keyboard and narrow width. Inspect the rendered result. State which checks were simulated.
5. Update the matching task and verification evidence. Commit a scoped local checkpoint. Keep moving to independent work if blocked. Record the failed transition, evidence and unblock condition in the same task. Review the highest-impact remaining defect and repeat.
6. A local check demonstrates local behavior only. Keep owner acceptance, user observation and deployment separate. Never inflate the score to close a task.

Remote preview requires authentication, HTTPS and no indexing. Public release, provider connections, payment collection, attribution, domain purchase, external sharing and commercial terms require separate authorization. No production desktop changes. Do not start a second coordinator or dispatch work without an approved workflow and a clean committed base.
