---
status: accepted
date: 2026-11-29
decision-makers: J Garcia
---

# Define three named judgements, leave their computation open, and fail quiet

## Context and Problem Statement

Some questions cannot be settled by rules and timers: whether an ambiguous message is addressed, whether a turn is complete enough to act on, and whether agents are stuck in a loop. How does the spec involve a model without tying itself to one?

## Considered Options

* Several named judgements with fixed inputs and answers; computation left to the implementation
* One judgement answering dispatch, wait or ignore
* The spec mandates decision models for some questions and an LLM for the last
* Judgements return scores and the spec sets thresholds

## Decision Outcome

Chosen option: "Several named judgements with fixed inputs and answers; computation left to the implementation".

* The judgements are **addressed** (is this message meant for this agent?), **complete** (is this turn actionable yet?) and **loop** (has this agent-to-agent exchange stopped being productive?).
* The spec fixes when each is asked, what it is given and what it may answer. A decision model, an LLM or a heuristic may answer it.
* A judgement is asked only when rules and timers cannot settle the matter.
* When a judgement fails or times out the intake fails quiet: a failed addressed judgement means not addressed, a failed complete judgement means wait and then prompt, and a failed loop judgement means loop. The intake never dispatches a normal turn on a failed judgement.
* Conformance tests stub the judgements.

### Consequences

* Good, because the spec does not age with any model.
* Good, because an implementation can put small decision models on addressed and loop and keep an LLM for complete.
* Good, because a broken model makes the agent quieter, not noisier.
* Bad, because two conforming intakes can behave differently on the same conversation.
* Bad, because a judgement outage delays every reply by the incomplete-turn timeout.

## Pros and Cons of the Options

### One judgement answering dispatch, wait or ignore

* Good, because it is one call.
* Bad, because it cannot express loop detection, and it forces one model to do three different jobs.

### The spec mandates decision models for some questions and an LLM for the last

* Good, because implementations would be more alike.
* Bad, because it writes today's model landscape into a normative document.
