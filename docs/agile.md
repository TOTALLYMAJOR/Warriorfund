# Local delivery workflow

Use the [existing backlog](../BACKLOG.md) and [verification history](verification.md). The daily working unit is one testable result for one existing task. For example, under FIND, a caregiver searching for respite should reach the relevant VA guidance without completing a checklist.

## Before the first iteration

From the inner Warriorfund checkout, with project dependencies and Git installed, run `npm run agile:install`. The installer copies the tracked [commit-msg template](../scripts/commit-msg) into the repository’s default hooks directory. It preserves an existing different file or custom hooks path and reports the conflict. In that case an owner can integrate the command into their existing hook. Run the installer on each new clone and after a template change. Git worktrees sharing the same hooks directory must all have the gate script. Run Git where Node and npm are on PATH.

## During each iteration

1. Pick the highest-impact ready task with verified dependencies, or extend a previously verified task. Identify who owns the change, the source and the expected result before implementation. Reproduce the current gap using synthetic data. Keep release work held.
2. Add a regression check, implement the smallest complete change and verify normal, unknown and recovery paths. For UI work inspect the rendered result, keyboard focus, narrow screens and the applicable browser journeys. Keep any missing human review explicit.
3. Add a fresh line to [verification](verification.md) for the actual scope tested. Use the date, one primary ID, an observable result and the evidence. For example, the following illustrates the format only.

   ```text
   2026-12-16 [FIND] PASS — Respite opens the reviewed caregiver guidance. Checked with mobile browser and keyboard tests.
   ```

4. Stage only related files, including the evidence. Keep unrelated work isolated. Run `npm run agile:check -- FIND` for a preflight. Use a commit subject such as `[FIND] Route respite searches to VA support`. The installed hook repeats the checks before Git accepts the commit.
5. Review the result against the task’s acceptance criteria. Record unresolved blockers or failed checks separately in the existing verification history. Never use PASS for an untested result. Reprioritize the next task based on the remaining user impact.

## Review and adaptation

The developer responsible for the primary ID keeps one iteration goal in the backlog, identifies the people doing content, implementation and review work and checks blockers at the start of each working day. Contributors may work in parallel on that goal. Keep a failing result open and record the reason. A local engineering pass requires the recorded checks and a successful gate.

At review, demonstrate the task from the user’s own words to the next action. Ask an independent reviewer to try a different phrase or use a narrow screen. Record what failed, adjust a test or a working agreement and carry any remaining gap forward under the same backlog ID. Record owner decisions and feedback from invited veterans and caregivers separately from engineering evidence. Deployment always requires separate authority.

## What the gate proves

The default suite tests the installer and runs the commit message validation directly in an isolated temporary repository. For the full Git integration test on Windows run `$env:WF_TEST_GIT_HOOK='1'` and `node --test tests/governance.test.mjs` in a PowerShell session with Git Bash available. A restricted shell may block Git Bash before a hook can start.

The primary ID must be ready or verified with verified dependencies both before and after the staged changes. A previously pending task must first be made ready through an eligible planning change. Existing source, acceptance and release checks run in the unit suite. The gate requires a fresh dated proof line, checks staged whitespace, rejects unstaged and non-ignored untracked work, runs `npm test` and `npm run check` in npm offline mode and checks the index again. Updates to the required test commands must include a corresponding review of [the gate](../scripts/governance.mjs).

A hook can check the evidence format and execute tests. It cannot validate the truth of a written claim, establish user or owner acceptance, approve policy changes, authorize a deployment or prevent a deliberate local bypass. There is no remote branch policy implied. Browser checks remain a required verification step for UI changes and run separately from the automatic local gate.
