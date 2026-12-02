---
status: superseded by ADR-0013
date: 2026-11-30
decision-makers: J Garcia
---

# Hold the next turn until the agent reports it is done

## Context and Problem Statement

ADR-0005 says the message after a dispatch opens a new turn. ADR-0009 says a message that arrives while the agent is working is passed to it as a notification. A message that arrives during the agent's work is both, so the agent could act on it twice: once through the notification and once as the next turn.

## Considered Options

* The agent reports when it is done and which notified messages it handled; the next turn is held until then
* Late messages are notifications only and never form a turn
* Late messages form the next turn only and the agent is not notified
* The next turn runs as usual, in parallel with the agent's work

## Decision Outcome

Chosen option: "The agent reports when it is done and which notified messages it handled; the next turn is held until then".

* The agent is busy with a turn from its dispatch or prompt until it sends `agent_done`.
* While the agent is busy, each arriving message is notified to it and also joins a new turn.
* The intake does not dispatch, prompt or ask the complete judgement for that turn until `agent_done`. Its timers start at `agent_done`.
* `agent_done` may list notified messages the agent already handled. The intake removes them from the new turn, and ignores the turn if nothing addressed remains.

### Consequences

* Good, because no message is acted on twice and none is lost.
* Good, because the agent is never handed a second turn while working on the first.
* Bad, because the agent must send `agent_done`. This is the one thing NICE requires of an agent, and an agent that never sends it blocks the conversation.
* Bad, because the intake needs a way to recover from a missing `agent_done`, which the spec does not yet define.

## Pros and Cons of the Options

### Late messages are notifications only and never form a turn

* Good, because the intake needs no signal back from the agent.
* Bad, because a message the agent chooses not to fold in is lost.

### The next turn runs as usual, in parallel with the agent's work

* Good, because it needs no signal back from the agent.
* Bad, because the agent can be dispatched a correction while still answering the original.
