# Conformance scenarios

Each file in `scenarios/` is one scenario, validated by `scenario.schema.json`. A runner feeds the events to an intake on a virtual clock and compares its outputs with `expect`.

## Rules for runners and authors

- All times are milliseconds on the virtual clock, starting at 0.
- One scenario is one conversation. `self` is this agent's participant id and is not listed in `participants`.
- A participant with no `kind` is `human`. `kind` only has meaning when `participant_kind` is in `capabilities`.
- Judgements answer instantly: the clock does not advance while one is asked.
- `judgements` lists the stubbed answers in the order the intake asks. Asking a judgement that is not next in the list fails the scenario, and so does leaving answers unconsumed. `fail` means the judgement failed or timed out.
- `expect` lists every output in order. An output not listed, or listed and not produced, fails the scenario.
- A timer that starts at time `t` with value `v` lapses at `t + v`. An event at exactly the lapse time is processed before the lapse.
- The scenario ends when the events are exhausted and no timer is running. Every turn must be closed by then.
- `dispatch` and `prompt` list the turn's message ids in `turn`. A `notification` gives the id of the message that arrived, or of the message that was edited or deleted.
- The agent is busy from a `dispatch` or `prompt` until an `agent_done` event. A scenario that needs the agent to be free again must include `agent_done`.
- `covers` lists the requirement IDs the scenario exercises. Requirements that no scenario can exercise are listed in `untestable.yaml` with the reason.

## Naming

File name equals `id`, in lower-case words joined by hyphens, describing the situation and not the requirement.
