## Round-1 gate log absent from the checkout when G.2 resumed in answer mode
- **category:** silent-failure
- **evidence:** on the clarification resume, G.0 bound `<log>` to `devscene/test_run_logs/fixture_event_player_and_browser_mode_scenarios_300_card_bus/task_round_1.log` and dispatched `test-fix-plan-writer` in answer mode; its return reported "The round-1 gate log isn't in this checkout. The `devscene/test_run_logs/` folder holds only a README", and it wrote the plan from the failure lines already quoted in the committed round-1 index (`devscene/test_fix_plans/fixture_event_player_and_browser_mode_scenarios_300_card_bus_task_round_1.md`) instead. The `architecture-reviewer` gate was dispatched with the same missing path as `prompt_path:` and returned PASS.
- **cost this run:** the answer-mode test fix plan and its architecture gate were both produced without the log they are specified to read; round 2's gates passed, so no wrong fix landed.
- **hypothesis:** (guess) the gate log is machine-local and is not among the state restored into the resumed job's checkout.

## printenv HOME refused for test-fix-plan-writer's home-directory check
- **category:** tooling-gap
- **evidence:** `test-fix-plan-writer`'s return (G.2, round 1, answer mode): "I couldn't run `printenv HOME`; the permission mode refused it", after which it checked for the home folder named in the sandbox settings instead.
- **cost this run:** the agent's home-directory check ran against an inferred path rather than the environment's value.
