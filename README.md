# NICE: Natural Interaction in Chat Environments

NICE is a protocol for how an AI agent takes part in text chat on platforms such as Slack, Telegram, WhatsApp and Discord. It defines when the agent waits for someone to finish, when it acts, when it stays silent, and how it tells that a message is meant for it and not for another person or agent in the room.

The behaviour is specified for an **intake**: a component between the messaging platform and the agent. The intake consumes platform events (messages, typing, edits) and reaches one of four decisions for each turn of conversation:

| Decision | Meaning |
|---|---|
| wait | More is expected, so hold the turn open. |
| dispatch | Hand the turn to the agent. |
| ignore | The turn is not addressed to this agent. |
| prompt | Waiting ran out on an unfinished turn, so the agent should ask what is missing. |

Most of this is rules and timers. A model is consulted only for five narrow judgements: whether an ambiguous message is addressed to the agent, whether a turn is complete enough to act on, whether two agents are stuck in a loop, whether a message sent while the agent is working changes that work, cancels it or is a separate matter, and whether a turn calls for a reply or just an emoji reaction.

## See it

![Fourteen short chat scenes showing each kind of interaction NICE defines, with the intake's decision under each.](docs/demos/overview.svg)

Each scene also appears in the [spec](spec/nice.md) beside the requirements it illustrates. The timings are examples.

## Try it

**[Open the playground](https://playground-production-34040b7a.up.railway.app/)**

You chat as any participant, human or agent, and watch each decision, timer and judgement of the reference intake as it happens. The judgements are answered by Jev, a small decision model. The playground and the reference intake live in [nice-intake](https://github.com/JGJP/nice-intake).

## Status

Draft, version 0.2.0. Nothing has been run against a real platform yet. The reference intake names the commit of this repository it is tested against, so it can trail the spec.

## What is here

| Path | Contents |
|---|---|
| [`spec/nice.md`](spec/nice.md) | The spec. Every requirement has an ID such as `NICE-WAIT-007` and cites the decision behind it. |
| [`spec/schemas/`](spec/schemas) | JSON Schema for the intake's events, decisions and notifications. |
| [`conformance/`](conformance) | Language-neutral YAML scenarios: timed events in, expected decisions out. See its [README](conformance/README.md) for the rules a runner follows. |
| [`docs/adr/`](docs/adr) | The decisions behind the spec, as MADR records. |
| [`docs/demos/`](docs/demos) | Animated illustrations and the storyboards they are rendered from by `scripts/render_demo.py`. |
| [`GLOSSARY.md`](GLOSSARY.md) | The terms the spec uses. |
| [`docs/research/prior-art.md`](docs/research/prior-art.md) | Existing work and how it compares. |

## Checking it

```sh
uv run scripts/check_conformance.py   # scenarios are valid and every requirement is covered
```

The reference intake is checked against these scenarios in [nice-intake](https://github.com/JGJP/nice-intake).

## Testing your own intake

Write a runner that loads each file in `conformance/scenarios/`, feeds its events to your intake on a virtual clock, answers the judgements from the scenario's stubs, and compares the outputs with `expect`. [`tests/conformance.rs`](https://github.com/JGJP/nice-intake/blob/main/tests/conformance.rs) in nice-intake is a working example.

## Contributing

Issues and pull requests are on [GitHub](https://github.com/JGJP/nice-protocol). The repository is also pushed to [Codeberg](https://codeberg.org/setter/nice-protocol).

## Licence

Copyright 2026 J Garcia.

- Code, schemas and conformance scenarios (`scripts/`, `conformance/`, `spec/schemas/`) are under either the [MIT licence](LICENSE-MIT) or the [Apache License 2.0](LICENSE-APACHE), at your option.
- The spec, the glossary and everything in `docs/` are under [Creative Commons Attribution 4.0](LICENSE-CC-BY).
