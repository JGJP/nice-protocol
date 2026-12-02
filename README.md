# NICE: Natural Interaction in Chat Environments

NICE is a protocol for how an AI agent takes part in text chat on platforms such as Slack, Telegram, WhatsApp and Discord. It defines when the agent waits for someone to finish, when it acts, when it stays silent, and how it tells that a message is meant for it and not for another person or agent in the room.

The behaviour is specified for an **intake**: a component between the messaging platform and the agent. The intake consumes platform events (messages, typing, edits) and reaches one of four decisions for each turn of conversation:

| Decision | Meaning |
|---|---|
| wait | More is expected, so hold the turn open. |
| dispatch | Hand the turn to the agent. |
| ignore | The turn is not addressed to this agent. |
| prompt | Waiting ran out on an unfinished turn, so the agent should ask what is missing. |

Most of this is rules and timers. A model is consulted only for three narrow judgements: whether an ambiguous message is addressed to the agent, whether a turn is complete enough to act on, and whether two agents are stuck in a loop.

## See it

![Ten short chat scenes showing each kind of interaction NICE defines, with the intake's decision under each.](docs/demos/overview.svg)

Each scene also appears in the [spec](spec/nice.md) beside the requirements it illustrates. The timings are examples.

## Try it

**[Open the playground](https://jgjp.github.io/nice-protocol/)**

The playground in [`site/`](site) runs the reference intake in your browser as WebAssembly. You chat as any participant, human or agent, and watch each decision, timer and judgement as it happens. The agent's replies are pre-written, and the three judgements are answered by simple coded rules that you can override.

To run it locally:

```sh
rustup target add wasm32-unknown-unknown   # once
scripts/build_site.sh
python3 -m http.server -d site 8000        # then open http://localhost:8000
```

## Status

Draft, version 0.1.0. The spec, the conformance scenarios and the reference intake agree with each other, but nothing has been run against a real platform yet.

## What is here

| Path | Contents |
|---|---|
| [`spec/nice.md`](spec/nice.md) | The spec. Every requirement has an ID such as `NICE-WAIT-007` and cites the decision behind it. |
| [`spec/schemas/`](spec/schemas) | JSON Schema for the intake's events, decisions and notifications. |
| [`conformance/`](conformance) | Language-neutral YAML scenarios: timed events in, expected decisions out. See its [README](conformance/README.md) for the rules a runner follows. |
| [`reference/`](reference) | A reference intake in Rust and a runner for the scenarios. |
| [`docs/adr/`](docs/adr) | The decisions behind the spec, as MADR records. |
| [`site/`](site) | The playground: a static page and a small crate that builds the reference intake to WebAssembly. |
| [`docs/demos/`](docs/demos) | Animated illustrations and the storyboards they are rendered from by `scripts/render_demo.py`. |
| [`GLOSSARY.md`](GLOSSARY.md) | The terms the spec uses. |
| [`docs/research/prior-art.md`](docs/research/prior-art.md) | Existing work and how it compares. |

## Checking it

```sh
uv run scripts/check_conformance.py   # scenarios are valid and every requirement is covered
cargo test --manifest-path reference/Cargo.toml   # the reference intake passes every scenario
```

## Testing your own intake

Write a runner that loads each file in `conformance/scenarios/`, feeds its events to your intake on a virtual clock, answers the judgements from the scenario's stubs, and compares the outputs with `expect`. [`reference/tests/conformance.rs`](reference/tests/conformance.rs) is a working example.

## Contributing

Issues and pull requests are on [GitHub](https://github.com/JGJP/nice-protocol). The repository is also pushed to [Codeberg](https://codeberg.org/setter/nice-protocol).

## Licence

Copyright 2026 J Garcia.

- Code, schemas and conformance scenarios (`reference/`, `site/`, `scripts/`, `conformance/`, `spec/schemas/`) are under either the [MIT licence](LICENSE-MIT) or the [Apache License 2.0](LICENSE-APACHE), at your option.
- The spec, the glossary and everything in `docs/` are under [Creative Commons Attribution 4.0](LICENSE-CC-BY).
