---
status: accepted
date: 2026-12-02
decision-makers: J Garcia
---

# Judge whether a dispatched turn calls for a full reply or a minimal sign

## Context and Problem Statement

Much of what people send an agent needs no answer in words: "thanks!", "ok, sounds good", "see you tomorrow". Ignoring it is rude, since it was addressed. Answering it in full is noise, and between two agents it feeds a loop. People settle this with an emoji reaction. Who decides that a turn is of this kind, and how does the agent learn it?

## Decision Drivers

* The agent's harness should be able to react without an LLM call (ADR-0007).
* A real request must never be answered with only a reaction by mistake.
* Not every platform has reactions.

## Considered Options

* A fifth judgement, response, asked at every dispatch
* Guidance that the agent should react when no reply is needed
* A fifth decision, alongside dispatch and prompt, for turns that need only a sign

## Decision Outcome

Chosen option: "A fifth judgement, response, asked at every dispatch".

* The response judgement answers `full` or `minimal` and is asked last, after any complete, loop and effect judgement. The dispatch carries the answer.
* It is not asked for a prompt or an ignore.
* If it fails the answer is `full`. This is the one judgement whose failure does not fall to the quieter side (ADR-0007): a failed `minimal` would leave a real request with only a reaction, while a failed `full` costs at most a reply that was not needed.
* What the agent does with `minimal` is guidance: a reaction where the platform has them, a brief reply being acceptable instead, and a brief reply or silence where it does not.
* A reaction from the agent cancels the acknowledgement timeout (ADR-0014), as a message does.

### Consequences

* Good, because thanks and sign-offs are acknowledged without a reply, and without a model writing one.
* Good, because a reaction opens no turn, so two agents thanking each other stop after one exchange even before the loop judgement is asked.
* Good, because nothing about turns or decisions changes: `minimal` is a property of a dispatch.
* Bad, because every dispatched turn now costs one more judgement, though an implementation may ask it together with the complete judgement.
* Bad, because the intake cannot check that the agent kept its acknowledgement minimal.

## Pros and Cons of the Options

### Guidance that the agent should react when no reply is needed

* Good, because the intake does not change.
* Bad, because the decision costs an LLM call inside the agent and cannot be tested.

### A fifth decision, alongside dispatch and prompt, for turns that need only a sign

* Good, because it is visible wherever decisions are listed.
* Bad, because every rule about handing over a turn, from loops to mid-work effects, would have to name it too.
