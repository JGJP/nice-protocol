---
status: accepted
date: 2026-12-02
decision-makers: J Garcia
---

# Specify what the history holds and make it testable

## Context and Problem Statement

A request to the agent often points at something that was not said to it: Bob tells Alice that the deploy failed, and Alice then asks the agent to "look into that". The turn holds only Alice's message, and Bob's was ignored. ADR-0005 has the intake make a bounded history available with the turn, but the spec did not say what the history holds, and no scenario could examine it. What must the history contain for the agent to pick up such references?

## Decision Drivers

* The agent needs the material a request refers to, whoever it was addressed to.
* A reply-to link is the most explicit reference there is and should never dangle.
* The intake should stay simple: it carries messages and does not interpret them.

## Considered Options

* Define the history as the most recent messages outside the turn, add reply targets, and let scenarios list it
* Have a judgement pick the earlier messages a turn refers to
* Leave the history to implementations and add guidance only

## Decision Outcome

Chosen option: "Define the history as the most recent messages outside the turn, add reply targets, and let scenarios list it".

* The history is the most recent messages not in the turn, up to a configurable history limit, from every participant including the agent, whether or not they were addressed and however their turn closed, as last edited and without deleted messages.
* With the replies capability, a message that the turn replies to is added even when it is older than the limit.
* The history, like the turn, carries no addressing results (ADR-0005).
* A scenario may list the history a dispatch or prompt carries, so this is now tested.
* Resolving a reference such as "that" is the agent's job, and is guidance.

### Consequences

* Good, because material that was ignored when it was said is there when the agent is asked about it.
* Good, because an explicit reply always brings its target along.
* Bad, because an intake must keep, or be able to fetch, messages older than the history limit in case one is replied to.
* Bad, because a reference with no reply link to something older than the limit is still lost.

## Pros and Cons of the Options

### Have a judgement pick the earlier messages a turn refers to

* Good, because it could reach back further than a fixed limit.
* Bad, because it puts retrieval inside the intake and adds a judgement to every hand-over, for something the agent does anyway when it reads the history.

### Leave the history to implementations and add guidance only

* Good, because nothing changes.
* Bad, because two conforming intakes could hand the agent different material for the same conversation.
