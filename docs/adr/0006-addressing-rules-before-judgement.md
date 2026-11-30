---
status: accepted
date: 2026-11-29
decision-makers: J Garcia
---

# Settle addressing with ordered rules and use a judgement only for the ambiguous rest

## Context and Problem Statement

In a group with several humans and several agents, the intake must decide whether a message is meant for this agent. Explicit signals are cheap and reliable but miss unmentioned follow-ups.

## Considered Options

* Ordered rules, then a judgement for ambiguous messages
* Rules only; ambiguous means not addressed
* Rules, with the fallback configurable per deployment
* Judgement for every message

## Decision Outcome

Chosen option: "Ordered rules, then a judgement for ambiguous messages". The rules, in order:

1. A message in a one-to-one conversation is addressed.
2. A message that explicitly mentions this agent is addressed.
3. A reply to one of this agent's messages is addressed.
4. A message whose mentions or reply target are only other participants is not addressed.
5. Anything else is ambiguous and goes to the addressed judgement.

* A turn with no addressed message gets ignore.
* Where the platform has threads, each thread is its own conversation with its own turn. An unmentioned message in a thread the agent has taken part in is ambiguous, not addressed by rule.
* Only addressed senders can hold a turn open, by typing or by sending more.

### Consequences

* Good, because mentions, replies and direct messages never cost a model call.
* Good, because the agent can follow an unmentioned follow-up without butting into side discussions.
* Bad, because behaviour on ambiguous messages depends on the quality of whatever answers the judgement.

## Pros and Cons of the Options

### Rules only; ambiguous means not addressed

* Good, because it is fully deterministic.
* Bad, because people must mention the agent in every message, which is not how they talk.

### Judgement for every message

* Good, because it is one mechanism.
* Bad, because it spends a model call on every message in every room.
