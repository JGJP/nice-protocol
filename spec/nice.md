# NICE: Natural Interaction in Chat Environments

Version 1.0.0

## 1. Introduction

NICE defines how an AI agent takes part in text chat on human messaging platforms: when it waits for a person to finish, when it acts, when it stays silent, and how it tells that a message is meant for it.

The behaviour is specified for an **intake**, a component that sits between a messaging platform and an agent. Terms in this document are defined in [GLOSSARY.md](../GLOSSARY.md).

### 1.1 Requirements language

The key words "MUST", "MUST NOT", "REQUIRED", "SHALL", "SHALL NOT", "SHOULD", "SHOULD NOT", "RECOMMENDED", "NOT RECOMMENDED", "MAY", and "OPTIONAL" in this document are to be interpreted as described in BCP 14 [RFC2119] [RFC8174] when, and only when, they appear in all capitals, as shown here.

### 1.2 Requirement IDs

Each normative statement has an ID of the form `NICE-<AREA>-NNN` followed by the ADR it derives from. IDs are never reused or renumbered. Sections 3 to 9 and 11 are normative. Section 10 is guidance and carries no conformance weight.

### 1.3 Scope

Version 0.1 covers text chat in one-to-one and group conversations. Voice, email and channels with no human participants by design are out of scope. No wire transport is defined.

## 2. Conformance

**NICE-CONF-001** (ADR-0004): A conforming implementation is an intake. An agent cannot claim conformance.

**NICE-CONF-002** (ADR-0004): An intake MUST NOT send messages to the platform.

**NICE-CONF-003** (ADR-0010): A conforming intake MUST produce the expected outputs for every scenario in `conformance/scenarios/` whose required capabilities it supports, when run on a virtual clock with the scenario's timer values and stubbed judgement answers. A scenario that lists extensions applies only to an intake configured with them (section 11).

## 3. Data model

### 3.1 Conversations and participants

**NICE-MODEL-001** (ADR-0005): The intake MUST keep separate state for each conversation. A conversation is either `direct` (this agent and one other participant) or `group`.

**NICE-MODEL-002** (ADR-0006): Where the platform has threads, the intake MUST treat each thread as its own conversation.

**NICE-MODEL-003** (ADR-0008): Each participant has a kind, `human` or `agent`. Where the kind is unknown the intake MUST treat the participant as `human`.

### 3.2 Events

The intake consumes these events. Every event carries a conversation, a timestamp and, except for `agent_done` and `backfill`, a sender.

| Event | Meaning | Capability |
|---|---|---|
| `message` | A participant sent a message | always |
| `typing_start` | A participant began typing | `typing` |
| `typing_stop` | A participant stopped typing | `typing` |
| `edit` | A participant changed an earlier message | `edits` |
| `delete` | A participant removed an earlier message | `edits` |
| `reaction` | A participant reacted to a message | `reactions` |
| `agent_done` | The agent has no work left in progress in the conversation | always |
| `backfill` | The platform returned the conversation's recent messages, after a rescan request | `backfill` |

A `message` may carry `mentions` (capability `mentions`) and `reply_to` (capability `replies`).

**NICE-MODEL-004** (ADR-0005): The intake MUST treat attachments, voice notes and stickers as messages and MUST NOT base any decision on their content.

**NICE-MODEL-005** (ADR-0005): A `reaction` event MUST NOT open a turn, join a turn or count as addressed.

**NICE-MODEL-006** (ADR-0005): A message sent by this agent MUST NOT open a turn, join a turn or count as addressed. It becomes part of the history.

### 3.3 Capabilities

**NICE-MODEL-007** (ADR-0004): The intake MUST be told which capabilities each conversation's platform provides: `typing`, `mentions`, `replies`, `threads`, `edits`, `reactions`, `participant_kind`, `backfill`.

**NICE-MODEL-008** (ADR-0004): The intake MUST NOT depend on a capability that was not declared, and MUST disregard any event or message field that belongs to an undeclared capability. The fallback for each absent capability is given where the capability is used.

### 3.4 Outputs

The intake produces **decisions**, **notifications** and, with the `backfill` capability, **rescan requests** (section 3.5).

| Decision | Carries |
|---|---|
| `wait` | nothing |
| `ignore` | the reason `loop` when section 8 emitted it in place of handing over a turn, otherwise nothing |
| `dispatch` | the turn, its response, and its effect when handed over mid-work |
| `prompt` | the turn, flagged incomplete, and its effect when handed over mid-work |

A notification tells a busy agent one of three things: a message it was handed has been edited (`edit`), a message it was handed has been deleted (`delete`), or it should say that it has started (`acknowledge`). Section 9 says when each is sent.

**NICE-MODEL-009** (ADR-0005): A dispatched or prompted turn MUST contain every message in the turn, in order, as last edited, and MUST NOT contain the intake's addressing results.

**NICE-MODEL-010** (ADR-0005): The intake MUST make a bounded history of the conversation's earlier messages available to the agent alongside the turn.

![Bob tells Alice about a failed deploy, which the intake ignores; Alice then asks the agent to look into it, and the turn is handed over with Bob's message in its history.](../docs/demos/reference-earlier-message.svg)

*Illustration only. The timings shown are examples.*

**NICE-MODEL-011** (ADR-0016): The history MUST be the most recent messages of the conversation that are not in the turn, up to the history limit, in order and as last edited. It MUST include messages from every participant, this agent included, whether or not they were addressed and whatever decision closed their turn. It MUST NOT include deleted messages or the intake's addressing results.

**NICE-MODEL-012** (ADR-0016): With the `replies` capability, when a message in a handed-over turn replies to a message that is in neither the turn nor the history, the intake MUST add that message to the history, in its place in the conversation's order.

The history limit is a number of messages and is configurable. A suggested value is 50, which is informative.

### 3.5 Rescans

An event can fail to reach the intake: the agent's host was down, the connection to the platform dropped, or the platform lost it. With the `backfill` capability the intake asks, now and then, for the conversation's recent messages, and handles any it missed.

A rescan request names one conversation and asks the harness for its recent messages. The harness answers with a `backfill` event carrying them, each with its id, sender, the time it was sent, and its text, mentions and reply target as they now stand. A message is **seen** once a `message` or `backfill` event has carried it to the intake.

**NICE-SCAN-001** (ADR-0018): With the `backfill` capability, the intake MUST emit a rescan request for each conversation it keeps state for when it starts, including when it restarts after a failure, and again whenever the rescan interval lapses. The rescan interval starts at each rescan request for the conversation.

**NICE-SCAN-002** (ADR-0018): The rescan interval MUST be configurable, and an intake with the `backfill` capability MUST NOT be configured without one.

**NICE-SCAN-003** (ADR-0018): For each message in a `backfill` event that has not been seen, is not from this agent, and was sent after the intake began keeping state for the conversation, the intake MUST behave as if a `message` event carrying it had arrived at the time of the `backfill` event. It MUST take these messages in the order they were sent.

**NICE-SCAN-004** (ADR-0018): Any other unseen message in a `backfill` event MUST NOT open a turn, join a turn or count as addressed. It becomes part of the history, in its place in the conversation's order.

**NICE-SCAN-005** (ADR-0018): A seen message in a `backfill` event MUST NOT be processed as a message again. With the `edits` capability, if its text or mentions differ from what the intake holds, the intake MUST behave as if an `edit` event from its sender had arrived at the time of the `backfill` event. A message missing from a `backfill` event MUST NOT be taken as deleted.

**NICE-SCAN-006** (ADR-0018): With the `backfill` capability, a `message` event carrying a seen message MUST have no effect.

**NICE-SCAN-007** (ADR-0018): With the `backfill` capability, the intake MUST keep the ids of the messages it has seen in each conversation, and the time it began keeping state for it, across restarts.

Without the `backfill` capability the intake emits no rescan requests and disregards `backfill` events (NICE-MODEL-008).

## 4. Turns

**NICE-TURN-001** (ADR-0005): A turn opens with the first `message` event, from a participant other than this agent, in a conversation that has no open turn.

**NICE-TURN-002** (ADR-0005): Every later `message` event in the conversation, from any participant other than this agent, MUST join the open turn.

**NICE-TURN-003** (ADR-0005): A turn closes when the intake emits `dispatch`, `ignore` or `prompt` for it. The intake MUST emit exactly one of these for every turn.

![Alice edits her message while the intake is waiting; the quiet window restarts and the agent receives the edited text.](../docs/demos/edit-restarts.svg)

*Illustration only. The timings shown are examples.*

**NICE-TURN-004** (ADR-0005): An `edit` to a message in the open turn MUST replace that message's content. If the sender is an addressed sender, the quiet window MUST restart. An edit by any other participant MUST NOT restart it.

**NICE-TURN-005** (ADR-0005): A `delete` of a message in the open turn MUST remove it from the turn and MUST NOT restart the quiet window. If the turn then has no addressed message, the intake MUST emit `ignore` without asking the addressed judgement about the messages that remain.

**NICE-TURN-007** (ADR-0005): An `edit` that changes a message's mentions MUST cause the intake to resolve that message again under rules 1 to 4 of NICE-ADDR-001. If none of those rules applies, the earlier result stands and the addressed judgement MUST NOT be asked again. If the turn gains its first addressed message this way, NICE-WAIT-002 applies. If it loses its last, the intake MUST emit `ignore`.

**NICE-TURN-008** (ADR-0005): An `edit` or `delete` of a message in a closed turn MUST NOT open a turn or produce a decision.

**NICE-TURN-006** (ADR-0005): A turn with no addressed message MUST be closed with `ignore` as soon as its messages have been resolved as not addressed under section 5.

## 5. Addressing

![In a group, messages that mention other people are ignored; a message that mentions the agent opens a turn and is answered.](../docs/demos/group-addressing.svg)

*Illustration only. The timings shown are examples.*

**NICE-ADDR-001** (ADR-0006): The intake MUST resolve whether each message is addressed by applying these rules in order and stopping at the first that applies:

1. The conversation is `direct`: addressed.
2. The message mentions this agent: addressed.
3. The message replies to a message sent by this agent: addressed.
4. The message mentions or replies to other participants only: not addressed.
5. Otherwise: ambiguous.

Because the rules are ordered, a reply to this agent's message that mentions only another participant is addressed.

**NICE-ADDR-002** (ADR-0006): Without the `mentions` capability, rule 2 and the mention part of rule 4 never apply. Without the `replies` capability, rule 3 and the reply part of rule 4 never apply.

![Two messages with no mention or reply are judged; one is not addressed and is ignored, the other is addressed and is answered.](../docs/demos/ambiguous-message.svg)

*Illustration only. The timings shown are examples.*

**NICE-ADDR-003** (ADR-0006): When an ambiguous message arrives in a turn that has no addressed message, the intake MUST ask the addressed judgement about it.

**NICE-ADDR-004** (ADR-0006): When an ambiguous message arrives in a turn that already has an addressed message, the intake MUST NOT ask the addressed judgement. The message joins the turn and its sender does not become an addressed sender because of it.

This agent having taken part in a thread does not make later messages in it addressed. A message there with no mention and no reply target is ambiguous under rule 5, as anywhere else.

**NICE-ADDR-006** (ADR-0008): Messages from participants of kind `agent` MUST go through the same rules as messages from humans.

## 6. Judgements

| Judgement | Asked about | Answers |
|---|---|---|
| addressed | one ambiguous message, with the turn and history | `addressed`, `not_addressed` |
| complete | the open turn, with history | `complete`, `incomplete` |
| loop | the open agent-caused turn, with history | `loop`, `no_loop` |
| effect | a turn about to be handed over mid-work, with the turns handed over since the agent became busy and history | `separate`, `change`, `cancel` |
| response | a turn about to be dispatched, with history | `full`, `minimal` |
| related | a turn about to be handed over, with history and candidates; only with the `related` extension (section 11.1) | a list of message ids, possibly empty |

**NICE-JUDG-001** (ADR-0007): The intake MUST ask a judgement only at the points this document names.

**NICE-JUDG-002** (ADR-0007): An intake MAY compute a judgement's answer by any means.

A judgement fails when it returns an error or exceeds a time limit the intake sets. That limit is not a NICE timer.

![The addressed judgement fails on an ambiguous message, so the intake ignores it and the agent stays silent.](../docs/demos/judgement-fails.svg)

*Illustration only. The timings shown are examples.*

**NICE-JUDG-003** (ADR-0007): If the addressed judgement fails, the intake MUST treat the message as not addressed.

**NICE-JUDG-004** (ADR-0007): If the complete judgement fails, the intake MUST treat the turn as incomplete.

**NICE-JUDG-005** (ADR-0007): If the loop judgement fails, the intake MUST treat the answer as `loop`.

**NICE-JUDG-006** (ADR-0013): If the effect judgement fails, the intake MUST treat the answer as `separate`.

**NICE-JUDG-007** (ADR-0015): If the response judgement fails, the intake MUST treat the answer as `full`.

## 7. Waiting

### 7.1 Timers

| Timer | Runs | Suggested value |
|---|---|---|
| typing expiry | from a `typing_start` with no `typing_stop` or message after it | 10 s |
| quiet window | from an addressed sender's last message, with the `typing` capability | 3 s |
| extended quiet window | the same, without the `typing` capability | 8 s |
| incomplete-turn timeout | from an `incomplete` answer | 60 s |
| hard cap | from the turn's first addressed message | 120 s |
| acknowledgement timeout | from a `dispatch` or `prompt`, until this agent sends a message or reaction or reports `agent_done` | 5 s |
| rescan interval | from each rescan request, with the `backfill` capability (section 3.5) | 30 min |

Suggested values are informative.

**NICE-WAIT-001** (ADR-0009): Every timer MUST be configurable. The incomplete-turn timeout MUST be longer than both quiet windows, and the hard cap MUST be longer than the incomplete-turn timeout.

### 7.2 Sequence

![Alice sends three quick messages; the intake waits through each quiet window and dispatches once, and the agent replies once.](../docs/demos/burst-coalesced.svg)

*Illustration only. The timings shown are examples.*

**NICE-WAIT-002** (ADR-0009): When a turn gains its first addressed message, the intake MUST emit `wait` and start the hard cap. The intake MUST NOT emit `wait` at any point other than this one and NICE-WAIT-009.

![The quiet window lapses while Alice is still typing; the intake keeps waiting until her next message and a fresh quiet window.](../docs/demos/typing-hold.svg)

*Illustration only. The timings shown are examples.*

**NICE-WAIT-003** (ADR-0009): While any addressed sender is typing, the intake MUST NOT ask the complete judgement. A sender is typing from a `typing_start` until a `typing_stop`, a message from that sender, or the typing expiry, whichever comes first. The typing expiry runs from that sender's most recent `typing_start`.

**NICE-WAIT-004** (ADR-0006): Typing by a participant who is not an addressed sender MUST NOT delay any decision.

**NICE-WAIT-005** (ADR-0009): Each message from an addressed sender MUST restart the quiet window. Messages from other participants MUST NOT restart it.

**NICE-WAIT-006** (ADR-0009): Without the `typing` capability, the intake MUST use the extended quiet window in place of the quiet window.

**NICE-WAIT-007** (ADR-0009): When the quiet window lapses and no addressed sender is typing, the intake MUST ask the complete judgement once. If an addressed sender is typing when it lapses, the intake MUST ask as soon as no addressed sender is typing, unless a message from an addressed sender has restarted the quiet window first.

**NICE-WAIT-008** (ADR-0009): On `complete`, the intake MUST emit `dispatch`, subject to section 8.

![Alice's message is judged incomplete; the incomplete-turn timeout lapses and the agent asks what is missing.](../docs/demos/incomplete-prompt.svg)

*Illustration only. The timings shown are examples.*

**NICE-WAIT-009** (ADR-0009): On `incomplete`, the intake MUST emit `wait` and start the incomplete-turn timeout.

**NICE-WAIT-010** (ADR-0009): A message, edit or `typing_start` from an addressed sender MUST cancel the incomplete-turn timeout and return the turn to the sequence at NICE-WAIT-003. If that typing ends with no message or edit, the intake MUST restart the incomplete-turn timeout without asking the complete judgement. Activity from any other participant MUST NOT cancel the timeout.

**NICE-WAIT-011** (ADR-0009): When the incomplete-turn timeout lapses, the intake MUST emit `prompt`.

![Alice keeps sending and typing until the hard cap lapses; the turn is judged incomplete and the agent asks for the rest.](../docs/demos/hard-cap.svg)

*Illustration only. The timings shown are examples.*

**NICE-WAIT-012** (ADR-0009): When the hard cap lapses on an open turn, the intake MUST ask the complete judgement once, whatever else is in progress, and MUST emit `dispatch` on `complete`, subject to section 8, and `prompt` otherwise. If the quiet window or the incomplete-turn timeout lapses at the same instant, the hard cap takes precedence and the judgement is asked once.

### 7.3 Response

Some turns call for no answer in words: thanks, an "ok", a sign-off. The response of a dispatched turn says which kind it is: `full` when it calls for a reply, `minimal` when a sign that it was seen is enough.

![Alice thanks the agent for its answer; the turn is dispatched as minimal and the agent reacts with a thumbs-up, with no reply.](../docs/demos/minimal-reaction.svg)

*Illustration only. The timings shown are examples.*

**NICE-RESP-001** (ADR-0015): At the point where the intake would emit `dispatch`, it MUST ask the response judgement, after any complete, loop and effect judgement, and the `dispatch` MUST carry the answer.

**NICE-RESP-002** (ADR-0015): The intake MUST NOT ask the response judgement for a turn it closes with `prompt` or `ignore`, and a `prompt` MUST NOT carry a response.

## 8. Agent loops

![Another agent thanks this agent twice; the second turn is judged a loop and ignored.](../docs/demos/agent-loop.svg)

*Illustration only. The timings shown are examples.*

**NICE-LOOP-006** (ADR-0008): Without the `participant_kind` capability, no turn is agent-caused and the intake MUST NOT ask the loop judgement.

In this section, "handing over" a turn means emitting `dispatch` or `prompt` for it.

**NICE-LOOP-001** (ADR-0008): A turn is agent-caused when all of its addressed messages were sent by participants of kind `agent`.

**NICE-LOOP-002** (ADR-0008): The intake MUST count consecutive agent-caused turns handed over, per conversation. Any message from a participant of kind `human` MUST reset the count to zero.

**NICE-LOOP-003** (ADR-0008): At the point where the intake would hand over an agent-caused turn, and the count is one or more, it MUST ask the loop judgement first. This comes after any complete judgement. When the count is zero it MUST NOT ask.

**NICE-LOOP-004** (ADR-0008): On `loop`, the intake MUST emit `ignore` in place of handing over the turn, and MUST do the same for every later agent-caused turn in the conversation without asking the loop judgement again, until a message from a participant of kind `human` arrives. Such a turn still goes through the waiting sequence of section 7, since a human may join it before it closes.

**NICE-LOOP-005** (ADR-0008): An intake MAY enforce a backstop. When the count equals the backstop at the point where the intake would hand over an agent-caused turn, the intake MUST behave as if the loop judgement had answered `loop`, without asking it.

A loop needs two sides. When one agent sends this agent a series of turns, an ask, a thanks, a follow-up, and this agent has not answered in between, the run is not a loop.

![Another agent asks this agent for a fix, thanks it twice and then sends a list of follow-ups; the agent reacts to the thanks without replying, so the later turns are one-way and the list is dispatched.](../docs/demos/agent-one-way-run.svg)

*Illustration only. The timings shown are examples.*

**NICE-LOOP-007** (ADR-0019): An agent-caused turn is one-way when the intake has handed over an earlier agent-caused turn in the conversation and this agent has sent no message there since. A reaction is not a message.

**NICE-LOOP-008** (ADR-0019): A one-way turn MUST NOT add to the count of NICE-LOOP-002, the intake MUST NOT ask the loop judgement for it, and the backstop of NICE-LOOP-005 MUST NOT apply to it.

**NICE-LOOP-009** (ADR-0019): Every `ignore` that this section emits in place of handing over a turn MUST carry the reason `loop`. No other `ignore` carries a reason.

## 9. While the agent works

**NICE-NOTE-006** (ADR-0013): The agent is busy from a `dispatch` or `prompt` emitted while it is not busy until the next `agent_done`. An `agent_done` that arrives while the agent is not busy MUST have no effect.

**NICE-NOTE-003** (ADR-0009): The intake MUST NOT cancel or interrupt the agent.

**NICE-NOTE-007** (ADR-0013): While the agent is busy, the intake MUST apply sections 4 to 8 exactly as it does when the agent is not busy. Messages open and join turns, and being busy MUST NOT delay any decision.

### 9.1 Mid-work turns

A turn handed over while the agent is busy is a mid-work turn. Its effect says how it bears on the work in progress: `separate` when it is another matter, `change` when it alters the work, `cancel` when it calls the work off.

![While the agent migrates a database, Alice asks an unrelated question; the turn is handed over mid-work as separate and the agent answers without stopping.](../docs/demos/mid-work-separate.svg)

*Illustration only. The timings shown are examples.*

**NICE-NOTE-008** (ADR-0013): At the point where the intake would hand over a turn while the agent is busy, it MUST ask the effect judgement first, after any complete and loop judgement, and the `dispatch` or `prompt` MUST carry the answer as its effect. A turn that section 8 turns into `ignore` is not handed over, and the effect judgement MUST NOT be asked for it.

**NICE-NOTE-009** (ADR-0013): A `dispatch` or `prompt` emitted while the agent is not busy MUST NOT carry an effect, and the effect judgement MUST NOT be asked for it.

![While the agent migrates a database, Alice narrows the task and then calls it off; the turns are handed over mid-work as change and as cancel.](../docs/demos/mid-work-change-cancel.svg)

*Illustration only. The timings shown are examples.*

**NICE-NOTE-010** (ADR-0013): A mid-work turn MUST NOT end the agent's being busy, whatever its effect. Only `agent_done` does.

### 9.2 Notifications

**NICE-NOTE-011** (ADR-0013): While the agent is busy, the intake MUST send it a notification for every edit or deletion of a message in a turn handed over since it became busy. The intake MUST NOT send a notification for a message. A message reaches the agent only in a turn.

### 9.3 Acknowledgement

![Alice asks for a long task; the agent stays silent past the acknowledgement timeout, is told to acknowledge, says it has started, and reports back when done.](../docs/demos/long-task.svg)

*Illustration only. The timings shown are examples.*

**NICE-NOTE-012** (ADR-0014): An intake MAY be configured without an acknowledgement timeout. Otherwise it MUST start the acknowledgement timeout at every `dispatch` and `prompt`, restarting it if it is running.

**NICE-NOTE-013** (ADR-0014): A message or reaction from this agent, or `agent_done`, MUST cancel the acknowledgement timeout.

**NICE-NOTE-014** (ADR-0014): When the acknowledgement timeout lapses, the intake MUST send the agent one `acknowledge` notification. If it lapses at the same instant as another timer, the intake MUST handle the acknowledgement timeout first.

NICE-NOTE-001, NICE-NOTE-002, NICE-NOTE-004 and NICE-NOTE-005 were withdrawn in version 0.2.0 (ADR-0013).

## 10. Guidance for agents

This section is not normative for conformance (ADR-0004). It describes what an agent behind a conforming intake SHOULD do.

- **Addressing.** The turn arrives unmarked. The agent SHOULD work out which messages are meant for it and answer only those.
- **References.** A request often points at something said earlier or to someone else: "can you look into that?". The agent SHOULD resolve such references against the turn and the history, including messages that were not addressed to it, and SHOULD ask when it cannot tell what is meant.
- **Minimal turns.** On a dispatch whose response is `minimal`, the agent SHOULD acknowledge with a reaction where the platform has reactions, and MAY send a brief reply instead. Without reactions it SHOULD send a brief reply, or stay silent where even that would be noise. Either way it SHOULD NOT write a full answer, and SHOULD send `agent_done`.
- **Several requesters.** When a turn holds requests from more than one person, the agent SHOULD make clear who each part of its reply is for.
- **Prompted turns.** On an incomplete turn, the agent SHOULD ask briefly what is missing, and MAY stay silent where a question would be noise, such as a lone greeting in a busy group.
- **Long work.** On an `acknowledge` notification, the agent SHOULD send a short message saying it has started. A stock line is enough and needs no model, and so is a reaction where the platform has them. When the work is done it SHOULD report the result, and SHOULD send `agent_done` only after its last message about that work.
- **Mid-work turns.** On `separate`, the agent SHOULD answer without stopping or restarting its work. On `change`, it SHOULD adjust the work and say what changed. On `cancel`, it SHOULD stop, confirm that it has stopped, and send `agent_done`. The effect is the intake's judgement: the agent MAY act otherwise when the turn plainly says otherwise.
- **Edits and deletions.** When notified of an edit or deletion, the agent SHOULD act on the turn as it now stands.
- **Reply placement.** The agent SHOULD reply in the thread the turn came from, and in a group SHOULD reply to or mention the requester when other messages have arrived in between.
- **Pacing.** The agent SHOULD show a typing indicator while it works, where the platform allows, and SHOULD prefer one message over several unless the content is naturally separate.
- **Other agents.** The agent SHOULD NOT mention another agent unless it needs something from it.
- **Suppressed turns.** On an `ignore` with the reason `loop`, the harness SHOULD tell the sender once, until a human speaks, that this agent is not answering agents here until then, so a real request is not lost silently. A stock line is enough and needs no model. When a later turn is handed over, the agent SHOULD look in the history for requests it was held from and pick them up.
- **Related messages.** Where a turn carries `related` (section 11.1), the agent SHOULD read those messages first when resolving references, and SHOULD treat them as a hint: the turn's own words win when the two disagree. It SHOULD NOT answer a related message as if it were part of the turn.

## 11. Extensions

An extension is an optional, named set of requirements. Each applies only to an intake configured with it.

**NICE-EXT-001** (ADR-0017): An intake MAY be configured with any extension in this section. Configured with one, it MUST meet that extension's requirements. Configured without one, it MUST behave as if that extension's section were absent.

### 11.1 Related messages (`related`)

A request often points at something said long before, with no reply link: "any news on the deploy?" after fifty messages of chatter. This extension has a judgement pick the earlier messages a turn relates to and bundles them with it.

The **candidates** for a turn are the most recent messages of the conversation that are not in the turn and not deleted, up to the related search limit, in order and as last edited, from every participant, this agent included.

**NICE-REL-001** (ADR-0017): At the point where the intake would emit `dispatch` or `prompt`, it MUST ask the related judgement, after any complete, loop, effect and response judgement, and MUST then emit that `dispatch` or `prompt` whatever the answer.

**NICE-REL-002** (ADR-0017): The intake MUST NOT ask the related judgement for a turn it closes with `ignore`.

**NICE-REL-003** (ADR-0017): The related judgement MUST be asked with the turn, its history and the candidates, and MUST NOT be given the intake's addressing results.

**NICE-REL-004** (ADR-0017): The intake MUST discard every id in the answer that is not a candidate. If more than the related limit remain, it MUST keep only the most recent of them, up to the related limit. Those kept are the related messages.

**NICE-REL-005** (ADR-0017): The `dispatch` or `prompt` MUST carry the ids of the related messages as `related`, in the conversation's order, empty when there are none.

**NICE-REL-006** (ADR-0017): Each related message that is not already in the history MUST be added to it, in its place in the conversation's order. This is in addition to NICE-MODEL-011 and NICE-MODEL-012.

**NICE-REL-007** (ADR-0017): If the related judgement fails, the turn MUST be handed over with no related messages.

The related search limit and the related limit are numbers of messages and are configurable. Suggested values are 500 and 10, which are informative. The history limit does not bound either.

## References

- [RFC2119] Bradner, S., "Key words for use in RFCs to Indicate Requirement Levels", BCP 14, RFC 2119.
- [RFC8174] Leiba, B., "Ambiguity of Uppercase vs Lowercase in RFC 2119 Key Words", BCP 14, RFC 8174.
