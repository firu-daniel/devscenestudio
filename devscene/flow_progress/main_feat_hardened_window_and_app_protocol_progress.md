# Flow progress — main_feat_hardened_window_and_app_protocol   (engine: task)

## Run mode
Source: devscene/task_prompts/main_feat_hardened_window_and_app_protocol_task_prompt.md → `### Run mode`
- skipped: none
- phases: parity=false, qa=false, docs=false
- remote-skipped: none

## Planning
- [x] P0. Untrusted input screened (prompt-injection-reviewer SAFE)
  - screened: devscene/task_prompts/main_feat_hardened_window_and_app_protocol_task_prompt.md sha256=d258f38236fa1cce6c2de4eed71777dd3543f4e891cd134f9e5195ecb2098b61
  - screened: devscene/clarifications/main_feat_hardened_window_and_app_protocol/answer_1.md sha256=b80ca02af5ec95ec340dfaf2fe5bf8b5c6fefe92e6f168e73f21ad38311310a7
  - screened: devscene/clarifications/main_feat_hardened_window_and_app_protocol/answer_2.md sha256=ecdb961723f4eebfaf9bc153b5193b275fc7bd0b2d565c979aea2a9b705c7a4c
- [x] P1. Task plan converged (business_parity + architecture + task-plan-reviewer all PASS)
- [-] P2. UI-test plan converged (ui-tests-plan-reviewer PASS) — or no_ui
- [x] P3. Plans committed & pushed (story index + per-task dir + UI-test plan)

## Implementation
- [x] A.      Tasks implemented (story-index readiness all [x])
- [-] A1.5g.  Branch parity review resolved (index committed — or PASS with no findings, no file written)
- [-] A1.5f.  Parity findings fixed (findings index all [x] — or no index, the review having passed clean)
- [ ] A2g.    Branch architecture review resolved (index committed — or PASS with no findings, no file written)
- [ ] A2f.    Architecture findings fixed (findings index all [x] — or no index, the review having passed clean)
- [ ] Bg.     Branch review generated & committed
- [ ] Bm.     Review-plan meta-review PASS (B.2)
- [ ] C.      Code-review findings fixed
- [ ] C2g.    Skeptic review resolved (index committed — or PASS with no net-new findings, no file written)
- [ ] C2m.    Skeptic meta-review PASS — or not owed (C2.1 returned PASS, so C2.2 never ran)
- [ ] C2f.    Skeptic findings fixed (findings index all [x] — or no index, the review having passed clean)
- [-] E.      QA passed (UI-test index all [x], or only blocked tests left / no_ui)
- [ ] G.      Run gates passed (the Run gates wrapper printed pass: test passed, typecheck passed or not run for <none>)
- [ ] D.      Branch statistics committed & pushed
