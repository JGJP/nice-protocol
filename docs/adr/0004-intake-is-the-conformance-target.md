---
status: accepted
date: 2026-11-29
decision-makers: J Garcia
---

# Make the intake the only conformance target and treat outbound etiquette as agent guidance

## Context and Problem Statement

NICE covers both how an agent decides when to act on incoming chat and how it should behave when replying. Which of that can an implementation claim conformance against?

## Considered Options

* The intake is the only conformance target; outbound etiquette is guidance for the agent
* One bidirectional layer that also delivers the agent's replies
* Separate intake and delivery conformance classes
* The agent as a whole, judged end to end
* Inbound only, with outbound left out of v1

## Decision Outcome

Chosen option: "The intake is the only conformance target; outbound etiquette is guidance for the agent".

* The intake consumes platform events and produces decisions. It sends nothing to the platform itself.
* v1 covers text chat only, in one-to-one and group conversations. Voice, email and agent-only channels are out of scope.
* Outbound etiquette (reply placement, splitting, pacing, typing indicators, reacting to late messages) is a separate part of the spec at SHOULD level. Nothing claims conformance against it in v1.
* The conformance suite covers the intake only.

### Consequences

* Good, because intake behaviour is deterministic and testable with timed events.
* Good, because the intake works in front of any agent.
* Bad, because outbound etiquette is unenforced, so two agents behind conforming intakes can still reply very differently.
* Bad, because the intake cannot cancel or reshape a reply. It can only tell the agent what has changed.

## Pros and Cons of the Options

### One bidirectional layer that also delivers the agent's replies

* Good, because outbound behaviour would be testable.
* Bad, because every agent would have to route replies through the layer.

### The agent as a whole, judged end to end

* Good, because it covers what users actually see.
* Bad, because it cannot be tested deterministically.
