---
status: accepted
date: 2026-12-13
decision-makers: J Garcia
---

# Rescan each conversation's history on start and every rescan interval

## Context and Problem Statement

An intake only knows what its events tell it. When the intake, the agent's host or the platform connection is down, or an event is dropped on the way, a message can be sent and never reach the intake. Nothing then opens a turn, and the person who asked waits forever for an answer that is not coming. How does an intake find the messages it missed?

## Decision Drivers

* A request should not be lost because the agent was down or an event was dropped.
* Most platforms can return a conversation's recent messages on request, but not all, so this must be a capability.
* The intake still sends nothing to the platform (ADR-0004), so it can ask for a rescan but not perform one.
* A recovered message must go through the same rules as a live one, and must never be handled twice.
* The behaviour should be testable with scenarios on a virtual clock (ADR-0010).

## Considered Options

* A `backfill` capability, a rescan request on start and every rescan interval, and backfilled messages processed as if they had just arrived
* Guidance only: the harness should re-read history after downtime
* Rescan only on start, after a known failure

## Decision Outcome

Chosen option: "A `backfill` capability, a rescan request on start and every rescan interval, and backfilled messages processed as if they had just arrived".

* A new capability, `backfill`: the platform can return a conversation's recent messages on request.
* With it, the intake emits a rescan request for each conversation when it starts, which covers recovery after a failure or downtime, and again whenever a new timer, the rescan interval, lapses. Its suggested value is 30 minutes and is informative, like the others (ADR-0009). It is configurable but cannot be turned off: a dropped event leaves no trace, so the periodic rescan is the only thing that catches one when the intake never went down.
* The harness answers with a `backfill` event carrying the messages the platform returns. Each message the intake has not seen, from a participant other than this agent and sent since the intake began keeping state for the conversation, is processed as a `message` event at that moment, in the order sent. Other unseen messages only join the history.
* A message seen before is not processed again. One whose text has changed is handled as an edit, with the `edits` capability. A message missing from a backfill is not taken as deleted, since a backfill is bounded.
* The intake keeps the ids it has seen, and when it began keeping state, across restarts.

### Consequences

* Good, because a message sent while the agent was down, or dropped on the way, is answered within one rescan interval.
* Good, because a recovered message goes through addressing, waiting and judgements like any other, so a missed "thanks" is still not answered in words.
* Good, because remembering seen ids also stops a duplicated event from being handled twice.
* Good, because an intake on a platform without `backfill` is unaffected, so existing implementations still conform.
* Bad, because a recovered request is answered late, up to one rescan interval after it was sent.
* Bad, because the intake now needs state that survives a restart.
* Bad, because a message older than the intake's state is never answered, even if it was a request, so a new deployment does not answer the whole backlog.

### Confirmation

Conformance scenarios with the `backfill` capability cover the rescan requests and the handling of backfilled messages. Keeping state across restarts is listed in `conformance/untestable.yaml`.

## Pros and Cons of the Options

### Guidance only: the harness should re-read history after downtime

* Good, because the intake does not change.
* Bad, because deduplication against what the intake already handled can only be done by the intake.
* Bad, because nothing about it can be tested.

### Rescan only on start, after a known failure

* Good, because it costs no platform calls while all is well.
* Bad, because a dropped event or a silent disconnect is not a known failure, and its message would never be found.

## More Information

Spec section 3.5, NICE-SCAN-001 to NICE-SCAN-007. Builds on the history (ADR-0016) and the timers (ADR-0009).
