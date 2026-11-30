---
status: accepted
date: 2026-11-28
decision-makers: J Garcia
---

# Record decisions as MADR 4.0 files in docs/adr

## Context and Problem Statement

The spec is the main product of this project, and every normative requirement in it needs a traceable reason. How do we record the decisions behind the spec?

## Decision Drivers

* Each requirement in the spec must be able to cite the decision that produced it.
* Rejected options matter as much as chosen ones for a protocol spec.
* The record must live in the repo so it is mirrored with it and is not tied to one forge.

## Considered Options

* MADR 4.0 files in the repo
* Nygard-style ADRs
* Forge issues or discussions

## Decision Outcome

Chosen option: "MADR 4.0 files in the repo", because it is the only option that records the considered options and their trade-offs in a fixed structure.

* One decision per file, named `docs/adr/NNNN-title-with-dashes.md`, numbered in sequence.
* New ADRs start from `adr-template.md`. Optional sections may be dropped.
* An accepted ADR is not edited apart from its status. A change of mind is a new ADR that supersedes the old one.

### Consequences

* Good, because spec requirements can cite `ADR-NNNN`.
* Good, because the files need no tooling.
* Bad, because numbering is manual and can collide between branches.

### Confirmation

Review. A CI check on file naming and front matter can be added later.

## Pros and Cons of the Options

### MADR 4.0 files in the repo

* Good, because options and trade-offs have their own sections.
* Good, because it is plain Markdown that renders on both forges.
* Bad, because the full template is long for small decisions.

### Nygard-style ADRs

* Good, because it is short.
* Bad, because it has no place for the options that were rejected.

### Forge issues or discussions

* Good, because discussion is threaded.
* Bad, because issues are not mirrored between Codeberg and GitHub.

## More Information

* MADR 4.0.0: https://adr.github.io/madr/
