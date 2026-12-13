# Decisions

Architecture decision records in [MADR 4.0](https://adr.github.io/madr/) format. See [ADR-0001](0001-record-decisions-as-madr.md) for the rules.

| ADR | Title | Status |
|---|---|---|
| [0001](0001-record-decisions-as-madr.md) | Record decisions as MADR 4.0 files in docs/adr | accepted |
| [0002](0002-github-canonical-codeberg-mirror.md) | Host issues and PRs on GitHub and push git data to Codeberg as well | accepted |
| [0003](0003-name-the-project-nice.md) | Name the project NICE, Natural Interaction in Chat Environments | accepted |
| [0004](0004-intake-is-the-conformance-target.md) | Make the intake the only conformance target and treat outbound etiquette as agent guidance | accepted |
| [0005](0005-multi-sender-turns-handed-over-unmarked.md) | Define a turn as everything said since the last decision, by any sender, and hand it over unmarked | accepted |
| [0006](0006-addressing-rules-before-judgement.md) | Settle addressing with ordered rules and use a judgement only for the ambiguous rest | accepted |
| [0007](0007-named-judgements-fail-quiet.md) | Define three named judgements, leave their computation open, and fail quiet | accepted |
| [0008](0008-agent-loops-judged-not-counted.md) | Detect agent-to-agent loops with a judgement, with an optional numeric backstop | accepted |
| [0009](0009-named-timers-with-informative-values.md) | Fix the waiting sequence and timer names, and keep timer values informative | accepted |
| [0010](0010-abstract-interface-yaml-fixtures-single-spec.md) | Specify an abstract interface with schemas, YAML conformance fixtures and a single spec document | accepted |
| [0011](0011-hold-the-next-turn-until-the-agent-is-done.md) | Hold the next turn until the agent reports it is done | superseded by ADR-0013 |
| [0012](0012-reference-intake-in-its-own-repository.md) | Keep the reference intake and the playground in their own repository | accepted |
| [0013](0013-hand-over-turns-mid-work-with-an-effect.md) | Hand over turns while the agent is busy, with a judged effect on the work | accepted |
| [0014](0014-acknowledgement-timeout.md) | Tell a silent busy agent to acknowledge when a timer lapses | accepted |
| [0015](0015-response-judgement-for-minimal-turns.md) | Judge whether a dispatched turn calls for a full reply or a minimal sign | accepted |
| [0016](0016-history-is-specified-and-testable.md) | Specify what the history holds and make it testable | accepted |
| [0017](0017-related-messages-extension.md) | Offer an optional extension that bundles related earlier messages with a handed-over turn | accepted |
| [0018](0018-rescan-history-after-downtime.md) | Rescan each conversation's history on start and every rescan interval | accepted |
| [0019](0019-one-way-agent-turns-and-loop-suppression-reason.md) | Exempt one-way agent turns from the loop count, and mark loop suppression on the ignore | accepted |
