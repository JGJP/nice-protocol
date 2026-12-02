---
status: accepted
date: 2026-12-02
decision-makers: J Garcia
---

# Hand over turns while the agent is busy, with a judged effect on the work

## Context and Problem Statement

ADR-0011 holds the next turn until the agent reports `agent_done`, and ADR-0009 passes each message that arrives meanwhile to the agent as a raw notification. That suits work that takes seconds. When the agent is asked for something that takes minutes, a person who writes to it meanwhile gets no formed turn until the work ends: the agent sees unformed fragments, with none of the waiting, addressing or completeness that NICE exists to provide. People also need to be able to change or call off long work, and to ask something unrelated without derailing it. How should a message reach an agent that is busy?

## Decision Drivers

* A message sent mid-work deserves the same treatment as any other: wait for the sender to finish, settle addressing, judge completeness.
* The agent's harness should know what to do with a mid-work turn without an LLM call of its own, in keeping with ADR-0007.
* Work must not be disturbed by mistake.
* No message should reach the agent twice.

## Considered Options

* Hand over formed turns mid-work, with a fourth judgement that says how the turn bears on the work
* Hand over formed turns mid-work and leave it to the agent to decide what they mean for the work
* Keep ADR-0011 and add guidance on using notifications
* Hand over formed turns mid-work and keep the instant message notifications as well

## Decision Outcome

Chosen option: "Hand over formed turns mid-work, with a fourth judgement that says how the turn bears on the work". This supersedes ADR-0011, and the part of ADR-0009 that passes late messages to the agent as notifications.

* The agent is busy from a hand-over made while it is not busy until `agent_done`. `agent_done` means it has nothing left in progress and no longer lists handled messages.
* Being busy changes nothing about how turns open, wait and close. A turn that is ready while the agent is busy is handed over then, as a mid-work turn.
* Before a mid-work hand-over the intake asks the effect judgement, which answers `separate`, `change` or `cancel`. The dispatch or prompt carries the answer.
* If the effect judgement fails the answer is `separate`.
* A mid-work turn never ends the agent's being busy, even with effect `cancel`. The agent stops and reports `agent_done`.
* Messages are no longer notified. Edits and deletions of messages the agent has been handed still are.
* The intake still never cancels or interrupts the agent itself. It reports; the agent's harness acts.

### Consequences

* Good, because a busy agent can be asked, steered and stopped through properly formed turns.
* Good, because the harness learns from the hand-over whether to answer on the side, steer the running work or stop it.
* Good, because no message reaches the agent twice and nothing has to be de-duplicated through `agent_done`.
* Good, because the hold, its special timer start and the handled list all disappear from the intake.
* Bad, because a correction now reaches the agent after the quiet window and not at once. Work that finishes inside the quiet window will not see it, and it arrives as the next turn.
* Bad, because the agent must cope with more than one turn in progress.
* Bad, because a missing `agent_done` now makes every later turn look mid-work, and the spec still defines no recovery from that.

## Pros and Cons of the Options

### Hand over formed turns mid-work and leave it to the agent to decide what they mean for the work

* Good, because the intake needs no fourth judgement.
* Bad, because the decision then costs an LLM call inside the agent, on the path where speed matters most.

### Keep ADR-0011 and add guidance on using notifications

* Good, because the intake does not change.
* Bad, because the agent gets fragments with no waiting, addressing or completeness applied, and must redo the intake's job.

### Hand over formed turns mid-work and keep the instant message notifications as well

* Good, because a correction reaches the agent at once.
* Bad, because every mid-work message reaches the agent twice, which is the problem ADR-0011 was written to remove.
