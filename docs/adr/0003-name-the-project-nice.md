---
status: accepted
date: 2026-11-28
decision-makers: J Garcia
---

# Name the project NICE, Natural Interaction in Chat Environments

## Context and Problem Statement

The project started under the working name "Natural Messaging Protocol" (NMP). What should the spec and its repos be called?

## Considered Options

* NICE, Natural Interaction in Chat Environments
* NICE, Natural Interaction and Conversational Etiquette
* NMP, Natural Messaging Protocol

## Decision Outcome

Chosen option: "NICE, Natural Interaction in Chat Environments", because the acronym is memorable and the expansion names the scope, text chat platforms.

* The spec is referred to as "NICE" or "the NICE protocol".
* Repos are named `nice-protocol` on both forges.
* Requirement IDs in the spec use the `NICE-` prefix.

### Consequences

* Good, because the name describes how a conforming agent behaves.
* Bad, because the bare acronym is hard to search for and is shared with NICE Ltd, a contact-centre vendor that sells AI chat agents. The repo name `nice-protocol` and the phrase "NICE protocol" are used to stay distinct.
* Bad, because "Natural Interaction" is close to NLIP, Ecma's Natural Language Interaction Protocol.
