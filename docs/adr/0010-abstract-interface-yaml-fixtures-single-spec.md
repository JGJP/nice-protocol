---
status: accepted
date: 2026-11-29
decision-makers: J Garcia
---

# Specify an abstract interface with schemas, YAML conformance fixtures and a single spec document

## Context and Problem Statement

The spec needs a form that implementations in any language, over any transport, can be tested against.

## Considered Options

* Abstract data model with JSON Schemas, YAML scenario fixtures in this repo, one spec file
* A normative transport binding (MCP, WebSocket or polling) in v1
* Test scenarios embedded in the spec text
* Fixtures in a separate repo

## Decision Outcome

Chosen option: "Abstract data model with JSON Schemas, YAML scenario fixtures in this repo, one spec file".

* The spec defines the intake's interface as a data model: events in; decisions, dispatched turns and notifications out. JSON Schemas describe it. No wire transport is mandated in v1.
* The spec is a single `spec/nice.md`, versioned with semantic versioning.
* Every normative statement has a stable ID of the form `NICE-<AREA>-NNN` and cites the ADR behind it.
* Conformance fixtures are YAML scenarios under `conformance/`. Each declares capabilities, timer settings, timed events, stubbed judgement answers, and the expected decisions with their times.
* A JSON Schema validates the fixture format.
* CI checks that every requirement ID is covered by at least one fixture.

### Consequences

* Good, because any implementation can run the suite on a virtual clock.
* Good, because requirements trace to ADRs one way and to tests the other.
* Bad, because two conforming intakes cannot be swapped without a shared transport binding.
* Bad, because spec and fixtures can drift, which the CI check only partly prevents.

## Pros and Cons of the Options

### A normative transport binding in v1

* Good, because implementations would interoperate on the wire.
* Bad, because it ties the first version to one transport before the behaviour is proven.

### Test scenarios embedded in the spec text

* Good, because spec and tests cannot drift.
* Bad, because timed multi-party scenarios are too long to read inline.
