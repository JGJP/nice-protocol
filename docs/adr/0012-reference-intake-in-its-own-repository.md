---
status: accepted
date: 2026-12-02
decision-makers: J Garcia
---

# Keep the reference intake and the playground in their own repository

## Context and Problem Statement

The reference intake and the browser playground were built inside this repository, next to the spec. The playground is about to gain a server function that answers the judgements with a model, which brings hosting, secrets and dependencies that have nothing to do with the spec. Where should the implementation live?

## Decision Drivers

* The spec is the product. Its repository should hold only what an implementer of any intake needs.
* The implementation must still be checked against the scenarios.
* Which version of the spec an implementation is tested against should be explicit.

## Considered Options

* A separate repository that downloads the scenarios at a pinned commit when its tests run
* A separate repository with this one as a git submodule
* A separate repository with a copy of the scenarios
* One repository for everything

## Decision Outcome

Chosen option: "A separate repository that downloads the scenarios at a pinned commit when its tests run".

* The reference intake, its WebAssembly wrapper and the playground live in [nice-intake](https://github.com/JGJP/nice-intake).
* This repository keeps the spec, the schemas, the scenarios, the coverage check, the ADRs and the demos.
* nice-intake names one commit of this repository and fetches its scenarios for the test run.
* nice-intake follows ADR-0002: issues and PRs on GitHub, every push to Codeberg as well.

### Consequences

* Good, because the reference intake is in the same position as any third-party intake, which tests that the scenarios are usable from outside.
* Good, because hosting and model credentials stay out of the spec repository.
* Bad, because a change to the spec is no longer checked against the reference intake in the same commit. The pin in nice-intake must be bumped by hand, and a scenario the reference intake fails is found one step later.
* Bad, because the tests in nice-intake need the network the first time they run against a new pin.

## Pros and Cons of the Options

### A separate repository with this one as a git submodule

* Good, because tests run offline and the pin is a commit git already tracks.
* Bad, because every clone needs the submodule step, and it brings the whole spec repository along for one directory.

### A separate repository with a copy of the scenarios

* Good, because there is nothing to fetch.
* Bad, because the copies drift from the spec without anyone noticing.

### One repository for everything

* Good, because spec, scenarios and intake change in one commit.
* Bad, because the spec repository then carries a server, its hosting and its secrets.
