---
status: accepted
date: 2026-12-05
decision-makers: J Garcia
---

# Offer an optional extension that bundles related earlier messages with a handed-over turn

## Context and Problem Statement

ADR-0016 hands the agent the most recent messages as history, plus any message the turn replies to. A request that points at something older without a reply link is still lost: Bob reports a failed deploy in the morning, fifty messages of chatter follow, and in the afternoon Alice asks the agent "any news on the deploy?". ADR-0016 considered having a judgement pick the earlier messages a turn refers to, and rejected it for the core spec because it adds retrieval and a judgement to every hand-over. Some deployments want that retrieval anyway and are willing to pay for it. How can they get it without changing what a core intake does?

## Decision Drivers

* A core intake must behave exactly as before. The cost must fall only on intakes that opt in.
* Two intakes that both offer the retrieval should hand the agent the same material for the same answers, and that should be testable.
* The agent should be able to tell the bundled messages apart from the plain history, since they are the ones the request most likely points at.
* The intake should stay a carrier: it must not hand over anything that is not a real, current message of the conversation, whatever the judgement returns.

## Considered Options

* An optional extension with a related judgement whose chosen messages join the history and are listed separately
* Make the related judgement part of the core spec
* Leave retrieval to the agent, with guidance only

## Decision Outcome

Chosen option: "An optional extension with a related judgement whose chosen messages join the history and are listed separately", because it closes the gap ADR-0016 left open for those who want it, keeps the core unchanged, and stays testable with the same stubbed scenarios.

* NICE gains **extensions**: optional, named sets of requirements. An intake configured with an extension must meet its requirements. An intake configured without it must behave as if the extension did not exist.
* The first extension is `related`. It adds a sixth judgement, **related**, asked about a turn just before it is handed over, after every other judgement. It answers with the ids of the **related messages**, possibly none.
* The judgement chooses only among **candidates**: the most recent messages of the conversation that are not in the turn and not deleted, up to a configurable **related search limit**. The intake drops any id that is not a candidate, and keeps at most the **related limit** of the rest, preferring the most recent.
* The related messages join the history in their place in the conversation's order, as reply targets do under ADR-0016, and the hand-over also lists their ids as `related`. Like the history, they carry no addressing results.
* The judgement is not asked for a turn closed with `ignore`. It fails quiet: a failure hands the turn over with no related messages.

### Consequences

* Good, because a request that refers to something old without replying to it can still bring it along.
* Good, because a core intake, and every existing scenario, is untouched.
* Good, because the intake checks the answer, so a judgement that invents an id or picks a deleted message cannot put it in front of the agent.
* Bad, because every hand-over pays for one more judgement, which may be slow, and the intake must keep or fetch messages back to the related search limit.
* Bad, because the related messages are only as good as the judgement, and a wrong pick can mislead the agent. Listing them separately lets the agent weigh them as a hint.
* Neutral, because the related search limit still bounds how far back a reference can reach.

### Confirmation

Scenarios that need the extension list it under `extensions`. An intake that does not offer an extension skips the scenarios that list it, and every scenario that does not list it must pass with the extension off.

## Pros and Cons of the Options

### Make the related judgement part of the core spec

* Good, because every intake would bring old references along.
* Bad, because it adds a judgement and a long message store to every intake, which ADR-0016 rejected.

### Leave retrieval to the agent, with guidance only

* Good, because nothing changes in the intake.
* Bad, because the agent sees only the turn and the history, so it cannot find what it was never handed without its own access to the platform.
* Bad, because two agents behind the same intake would get different material.

## More Information

* Extends ADR-0016. Judgement rules follow ADR-0007. The conformance format follows ADR-0010.
* Spec: section 11, NICE-EXT-001 and NICE-REL-001 to NICE-REL-007.
