---
status: accepted
date: 2026-11-29
decision-makers: J Garcia
---

# Fix the waiting sequence and timer names, and keep timer values informative

## Context and Problem Statement

The intake waits for people to finish before acting. How much of that waiting does the spec fix?

## Considered Options

* Named timers and a fixed sequence, with informative values
* Named timers with normative defaults and allowed ranges
* Timers that must adapt to each sender's rhythm

## Decision Outcome

Chosen option: "Named timers and a fixed sequence, with informative values", because the right durations depend on the platform and the deployment, while the order of steps does not.

For a turn that has an addressed message:

1. While an addressed sender is typing, wait (typing hold).
2. After an addressed sender's last message, wait for the quiet window.
3. When the quiet window lapses, ask the complete judgement. If it answers complete, dispatch.
4. Otherwise hold until new activity from an addressed sender, which returns to step 1, or until the incomplete-turn timeout, which leads to prompt.

* Where the platform has no typing signal, step 1 is skipped and a separate, longer quiet window with its own name applies.
* The hard cap overrides the sequence. When it is reached the intake asks the complete judgement once and dispatches if the answer is complete, and prompts otherwise.
* Prompt hands the unfinished turn to the agent flagged as incomplete. The agent asks what is missing in its own words.
* Messages, edits and deletions that arrive after a dispatch are passed to the agent as notifications. The intake does not cancel agent work.
* The spec gives suggested values for every timer. They are not requirements.
* Conformance tests set timer values explicitly and run on a virtual clock.

### Consequences

* Good, because the complete judgement is asked once per lapse of the quiet window, never per message.
* Good, because a busy room cannot starve the agent.
* Bad, because two conforming intakes can feel very different in practice.
* Bad, because adaptive timing is allowed but not described.

## Pros and Cons of the Options

### Named timers with normative defaults and allowed ranges

* Good, because implementations behave alike out of the box.
* Bad, because any range chosen now is a guess.

### Timers that must adapt to each sender's rhythm

* Good, because it is closer to how people wait for each other.
* Bad, because it is hard to specify and to test.
