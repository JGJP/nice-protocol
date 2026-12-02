# NICE: Natural Interaction in Chat Environments

Spec-first project: ADRs, then the spec, then conformance tests, then an implementation.

## ADRs

- ADRs are MADR 4.0 files in `docs/adr/NNNN-title-with-dashes.md`, started from `docs/adr/adr-template.md`.
- Add each new ADR to the table in `docs/adr/README.md`.
- Never edit an accepted ADR apart from its status. Write a new ADR that supersedes it.
- Any skill that writes ADRs must write them here in this format.

## Forges

- Issues and PRs live on GitHub only (ADR-0002).
- Every push goes to both the GitHub and Codeberg remotes.

## Research

- `docs/research/prior-art.md` lists existing work and the terminology to borrow. Read it before writing spec text.

## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues on `JGJP/nice-protocol`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels are used unchanged. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root and ADRs in `docs/adr/`. See `docs/agents/domain.md`.

## Spec and conformance

- The spec is `spec/nice.md`. Every normative statement has an ID `NICE-<AREA>-NNN` and cites its ADR. Never renumber or reuse an ID.
- Conformance scenarios are YAML files in `conformance/scenarios/`, validated by `conformance/scenario.schema.json`. Each lists the requirement IDs it covers.
- Use the terms in `GLOSSARY.md` in spec text, scenarios and ADRs.

## Reference intake

- `reference/` is a Rust crate with the reference intake (`src/lib.rs`) and a runner for the scenarios (`tests/conformance.rs`). Run `cargo test` there after any change to the spec, a scenario or the intake.
- When the intake and a scenario disagree, work out from the spec text which is wrong. If the spec does not say, fix the spec first.

## Playground

- `site/` is a static page with no build step apart from the engine. `site/engine/` wraps the reference intake for WebAssembly; `scripts/build_site.sh` builds it to `site/nice_engine.wasm`, which is not committed.
- The page must run the reference intake unchanged. Put behaviour in `reference/`, never in `site/engine/` or the JavaScript.
- The judgement rules and the agent's replies in `site/app.js` are stand-ins, not part of the protocol.
- `.github/workflows/pages.yml` deploys `site/` to GitHub Pages on every push to `main`.
