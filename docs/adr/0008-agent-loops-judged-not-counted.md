---
status: accepted
date: 2026-11-29
decision-makers: J Garcia
---

# Detect agent-to-agent loops with a judgement, with an optional numeric backstop

## Context and Problem Statement

Agents sharing a room can trigger each other without end. They should also be able to hold a sensible conversation with each other. How does the intake stop the first without preventing the second?

## Considered Options

* Same addressing rules as humans, a loop judgement, and an optional numeric backstop
* A required limit on consecutive agent-caused dispatches
* Agent messages are addressed only by explicit mention or reply
* Agent messages are never addressed

## Decision Outcome

Chosen option: "Same addressing rules as humans, a loop judgement, and an optional numeric backstop", because a counter cannot tell a productive exchange from a pointless one.

* Messages from other agents go through the same addressing rules as messages from humans.
* A turn whose addressed messages all come from agents is an agent-caused turn.
* The loop judgement is asked from the second consecutive agent-caused turn onwards. A single handoff costs no model call.
* If the answer is loop, the intake ignores agent-caused turns until a human speaks.
* An intake MAY also enforce a numeric limit on consecutive agent-caused dispatches.
* All of this needs to know which participants are agents, which is a capability. Where it is unknown, senders are treated as human and none of it applies.

### Consequences

* Good, because agents can converse at length while the exchange stays productive.
* Bad, because sustained agent conversation costs a judgement per turn.
* Bad, because without the participant-kind capability there is no loop protection at all.

## Pros and Cons of the Options

### A required limit on consecutive agent-caused dispatches

* Good, because it is deterministic and guarantees a stop.
* Bad, because it cuts off useful agent conversations at an arbitrary point.

### Agent messages are addressed only by explicit mention or reply

* Good, because loops need both agents to keep mentioning each other.
* Bad, because agents cannot follow up with each other naturally.
