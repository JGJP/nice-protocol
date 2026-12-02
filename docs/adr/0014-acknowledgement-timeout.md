---
status: accepted
date: 2026-12-02
decision-makers: J Garcia
---

# Tell a silent busy agent to acknowledge when a timer lapses

## Context and Problem Statement

When an agent is asked for something that takes a long time, the person who asked should hear that work has started, and hear again when it is done. Silence for minutes reads as a broken agent. What makes the agent say it has started?

## Decision Drivers

* Code and timers decide where they can, and the model is asked as little as possible.
* The behaviour should be testable with scenarios, which only examine the intake (ADR-0004).
* A fast reply should never be preceded by a needless "working on it".

## Considered Options

* An acknowledgement timeout in the intake that tells the agent to acknowledge
* Guidance that the agent should acknowledge work it expects to take long

## Decision Outcome

Chosen option: "An acknowledgement timeout in the intake that tells the agent to acknowledge".

* A named timer, the acknowledgement timeout, starts at every dispatch and prompt. Its suggested value is 5 s and is informative, like the others (ADR-0009).
* A message from the agent, or `agent_done`, cancels it.
* When it lapses the intake sends the agent one `acknowledge` notification. The intake still sends nothing to the platform itself (ADR-0004).
* An intake may be configured without the timeout.
* What the agent says, and that it reports back when the work is done, is guidance in section 10.

### Consequences

* Good, because whether to acknowledge is decided by a timer and not by the agent guessing how long its work will take.
* Good, because the harness can answer `acknowledge` with a stock line and no model call.
* Good, because an agent that replies within the timeout is never told to acknowledge.
* Bad, because the acknowledgement comes a fixed time after the hand-over even when the agent could have known at once that the work would be long.
* Bad, because the intake cannot check that the agent did acknowledge, or that it reported back.

## Pros and Cons of the Options

### Guidance that the agent should acknowledge work it expects to take long

* Good, because the intake does not change.
* Bad, because it rests on the agent predicting its own duration, and nothing about it can be tested.
