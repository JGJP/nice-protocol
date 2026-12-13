---
status: accepted
date: 2026-12-13
decision-makers: J Garcia
---

# Exempt one-way agent turns from the loop count, and mark loop suppression on the ignore

## Context and Problem Statement

ADR-0008 counts every agent-caused turn handed over and, once the count is one or more, asks the loop judgement; a backstop turns the count into a hard stop. In a real group one agent sent another a series of messages with no human in between: an ask, a couple of thanks naming it, then a list of fixes still to make. The receiving agent answered the thanks with reactions and said nothing. Each turn was still counted, the backstop of 2 was reached, the intake latched to ignore, and the list of fixes was dropped. Neither agent knew until a human spoke again.

A loop needs two sides: each agent answers the other. When this agent has said nothing since the last agent-caused turn it was handed, the next one is not an answer to it and cannot be part of a loop. And when a loop is suppressed, the `ignore` looks like any other, so nothing can tell the sender its message went unread.

## Decision Drivers

* Two agents feeding each other must still stop, with a guaranteed stop where a backstop is set (ADR-0008).
* A run of messages from one agent that this agent has not answered is not a loop, and must not spend the loop budget.
* A suppressed request must not vanish without either side knowing.
* The intake still sends nothing to the platform (ADR-0004), so telling the sender is the harness's job.
* Deterministic, testable on a virtual clock, and no extra judgement (ADR-0010, ADR-0007).

## Considered Options

* Exempt one-way turns from the count, the loop judgement and the backstop, and give a loop `ignore` the reason `loop`
* Exclude turns dispatched with response `minimal` from the count
* Count only per sending agent instead of per conversation

## Decision Outcome

Chosen option: "Exempt one-way turns from the count, the loop judgement and the backstop, and give a loop `ignore` the reason `loop`".

* An agent-caused turn is **one-way** when the intake has handed over an earlier agent-caused turn in the conversation and this agent has sent no message there since. A reaction is not a message, so an agent that answers a thanks with a reaction leaves the next turn one-way.
* A one-way turn does not add to the count, the loop judgement is not asked for it, and the backstop does not apply to it.
* The suppression of NICE-LOOP-004 is unchanged: once a loop is judged, every later agent-caused turn is ignored until a human speaks. A turn judged a loop is never one-way, and nothing is handed over while the suppression lasts, so no later turn is one-way either. A real request that arrives then is still ignored, which is why the ignore says so.
* Every `ignore` that section 8 emits in place of handing over a turn carries the reason `loop`. No other `ignore` carries a reason.
* Guidance: on a loop `ignore`, the harness tells the sender once per suppression, with a stock line and no model, that this agent is not answering agents here until a human speaks. When the suppression ends, the agent looks in the history for requests it was held from; they are there already (NICE-MODEL-011).

### Consequences

* Good, because an agent can send another a series of asks, thanks and follow-ups without being cut off, as long as the other has not been answering back.
* Good, because a ping-pong still counts every turn and still reaches the backstop.
* Good, because a suppressed request is visible to the harness, and so to the sender, instead of vanishing.
* Neutral, because any message from this agent ends a one-way run, even one sent to someone else, which errs toward asking the loop judgement.
* Bad, because a one-way run from a misbehaving agent is bounded only by the waiting sequence and the agent's own minimal responses, not by the backstop.

## Pros and Cons of the Options

### Exclude turns dispatched with response `minimal` from the count

* Good, because thanks and sign-offs would never spend the budget.
* Bad, because two agents trading brief replies to each other's thanks would never reach the backstop, which removes the guaranteed stop.
* Bad, because the response judgement is asked after the loop judgement, so the count would depend on a later answer.

### Count only per sending agent instead of per conversation

* Good, because one agent's run would not be confused with another's.
* Bad, because a one-way run from a single agent is the failing case, and it is still counted.
