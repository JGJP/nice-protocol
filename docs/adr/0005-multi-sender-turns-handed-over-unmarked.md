---
status: accepted
date: 2026-11-29
decision-makers: J Garcia
---

# Define a turn as everything said since the last decision, by any sender, and hand it over unmarked

## Context and Problem Statement

The intake hands the agent a unit of conversation to act on. In a group, messages for the agent are interleaved with messages between other people. What is that unit, and how much does the intake tell the agent about it?

## Considered Options

* Multi-sender turn, handed over as the conversation happened
* Single-sender turn, with other participants' messages as context
* Multi-sender turn with each message marked addressed or not
* No coalescing; every message passed through with a "more expected" flag

## Decision Outcome

Chosen option: "Multi-sender turn, handed over as the conversation happened", because the agent can work out who said what to whom from the conversation itself, and marking would duplicate that.

* A turn is everything said in one conversation, by any participant, since the previous turn closed.
* A turn closes on dispatch, ignore or prompt. The next message opens a new turn.
* The intake judges addressing per message for its own decisions and does not include that judgement in what the agent receives.
* Messages from before the open turn are available to the agent as bounded history.
* Edits and deletions, where the platform reports them, change the open turn: an edit replaces the message and restarts the quiet window, a deletion removes it.
* Attachments, voice notes and stickers are messages whose content the intake does not inspect. Reactions never open a turn and never count as addressed.

### Consequences

* Good, because the agent sees the room as a human would.
* Good, because ignored chatter does not pile up in later turns.
* Bad, because the agent repeats addressing work the intake already did and may reach a different conclusion.
* Bad, because one dispatch can carry requests from several people, which the agent must handle together.

## Pros and Cons of the Options

### Single-sender turn, with other participants' messages as context

* Good, because each turn has one requester.
* Bad, because it splits a conversation that people experience as one.

### Multi-sender turn with each message marked addressed or not

* Good, because the agent does not have to re-derive addressing.
* Bad, because it makes the intake's judgement part of the interface and the agent dependent on it.
