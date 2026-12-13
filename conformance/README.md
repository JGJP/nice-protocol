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
- `dispatch` and `prompt` list the turn's message ids in `turn`, and carry `effect` when handed over while the agent is busy. A `notification` is `edit` or `delete` with the `target` message id, or `acknowledge`.
- An `ignore` lists `reason: loop` exactly when section 8 emitted it in place of handing over a turn, and any other `ignore` has no `reason`.
- The `effect` judgement is stubbed with `separate`, `change` or `cancel`.
- The `response` judgement is the one exception to the stub rule: it is stubbed, with `full` or `minimal`, only in scenarios that are about it. When the intake asks it and the next stub is not a `response` stub, it answers `full` and no stub is consumed. A `dispatch` lists `response` only where it matters, and an unlisted response is `full`.
- A `dispatch` or `prompt` may list `history`, the ids of the earlier messages handed over with the turn. It is checked only where listed, and such a scenario sets `history_limit`.
- A scenario with no `acknowledgement_timeout` configures the intake without one.
- `extensions` lists the extensions the intake is configured with; with none listed it has none. An intake that does not offer a listed extension skips the scenario. Under `related`, the scenario sets `related_search_limit` and `related_limit`, a `related` stub answers with a list of message ids or `fail`, and every `dispatch` and `prompt` lists `related`.
- The agent is busy from a `dispatch` or `prompt` until an `agent_done` event. A scenario that needs the agent to be free again must include `agent_done`.
- A message whose `sender` is `self` is one this agent sent.
- With the `backfill` capability, the scenario sets `rescan_interval` and the intake starts at 0, so it emits `request: rescan` at 0 and at every lapse of the rescan interval. The rescan interval does not keep a scenario running. A `backfill` event lists the returned `messages`, each with `sent`, its send time; the intake began keeping state at 0. A message carried by an earlier event is seen.
- `covers` lists the requirement IDs the scenario exercises. Requirements that no scenario can exercise are listed in `untestable.yaml` with the reason.

## Naming

File name equals `id`, in lower-case words joined by hyphens, describing the situation and not the requirement.
