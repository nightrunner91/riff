---
description: Implement the next roadmap task in a fresh child context
agent: runner
subagent: true
---

You are implementing exactly one task for the Riff project.

If extra text was appended to this command, treat it as the task or a constraint instead of selecting one.

Otherwise pick the task yourself:

1. Read `AGENTS.md` and `ROADMAP.md` from the repository root.
2. Choose the first unchecked item (`- [ ]`) in the earliest phase.
3. In Todoist, open the `Riff` project and read the matching task description for its acceptance criteria. If ROADMAP and Todoist disagree, ROADMAP wins.

Then, for that single task:

1. State the task in one line before starting.
2. Implement it completely, meeting every acceptance criterion. Follow `AGENTS.md`: single `index.html`, no build step, no dependencies, update both READMEs when behaviour changes.
3. Verify the work with real evidence: run the page, the checks the task requires, or the test suite. Do not mark a criterion as met without proof.
4. Tick the checkbox in `ROADMAP.md` and complete the matching Todoist task.
5. Commit with a Conventional Commits message that names the task. Do not push.
6. Stop. Do not start the next task.

Final report, at most 8 lines:

- task implemented
- files changed
- how it was verified
- commit hash
- next unchecked task

If the backlog is empty, reply exactly: BACKLOG EMPTY
