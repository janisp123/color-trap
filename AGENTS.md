# Project protocol v1.0

For engineering and testing, apply the [shared evidence-first engineering rules](https://github.com/janisp123/ai-project-template-public/blob/main/docs/AGENT_PROTOCOL.md#evidence-first-engineering-owner-approved-2026-12-19) proportionately. Preserve stronger local approval, privacy, safety, testing and release requirements; do not activate automation or change access from this reference. Hold the affected action if mandatory rules cannot be read.

## Execution focus (Owner, 2026-12-15)

One explicit owner-selected objective per worker. Dot (`dt`), Chat (`chat`), Work (`cw`) and Codex (`codex`) are distinct workers. Owner STOP/PAUSE overrides old approvals and scheduled prompts. A wake is a notification, never task authority. Continue the authorized objective and its in-scope dependencies. If blocked, record the blocker and one next action, then pause only that objective. Under the root coordinator’s direction, separately authorized eligible work, including infrastructure work, may continue. A blocker never authorizes unrelated backlog work, new scheduling or resumption of an Owner-paused assignment. Backlog entries and historical evidence are navigation, not authorization. Read the compact current task/checkpoint first; verify exact PR and evidence. Preserve stronger project-specific security, privacy, independent review, CI and release gates.


Use remote `main:docs/TD_LIST.md` as the active task list. Use [the PR Conversation protocol](docs/AGENT_PROTOCOL.md) to coordinate chat (ChatGPT), cw (Work), and codex (Codex). Check the exact repo, branch, revision and pending handoffs before work. Keep meaningful evidence and next action in [WORK_CHECKPOINT](docs/WORK_CHECKPOINT.md). Keep this repo self-contained; never commit secrets. Follow [delivery policy](docs/DELIVERY_POLICY.md) and report **Your action now:** in every work/status update.

## Release lookup

Production: [Color Trap](https://colortrap.paegle.dev/). Use the [current checkpoint](docs/WORK_CHECKPOINT.md) to verify the correct target and build; generic release guidance is in the [public starter checklist](https://github.com/janisp123/ai-project-template-public/blob/main/docs/NEW_PROJECT_SETUP.md#choose-and-record-the-release-target). No change to approval or release gates.
