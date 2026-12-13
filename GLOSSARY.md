# NICE

The language of the NICE protocol, which defines how an AI agent takes part in text chat on human messaging platforms.

## Language

### Components

**Intake**:
The component between a messaging platform and an agent that turns platform events into decisions. It is the only thing a conformance test examines.
_Avoid_: Gateway, router, middleware, mediator

**Agent**:
The AI system that receives dispatched turns from the intake and writes replies. NICE gives it guidance but does not test it.
_Avoid_: Bot, assistant, model

**Capability**:
A kind of signal a platform may or may not provide to the intake, such as typing, mentions, reply-to, threads or edits. Message, sender, conversation and timestamp are always present and are not capabilities.
_Avoid_: Feature, platform profile

### Decisions

**Decision**:
One of the four outcomes the intake can reach for an open turn: wait, dispatch, ignore or prompt.
_Avoid_: Action, verdict, outcome

**Wait**:
The decision to hold a turn open because more is expected.
_Avoid_: Hold, defer, debounce

**Dispatch**:
The decision to hand a turn to the agent.
_Avoid_: Forward, deliver, trigger

**Ignore**:
The decision that a turn is not addressed to this agent.
_Avoid_: Drop, skip, silence

**Prompt**:
The decision, after waiting ran out, to hand the agent an incomplete turn so it can ask what is missing.
_Avoid_: Nudge, timeout reply

### Addressing

**Addressed**:
Said of a message that is meant for this agent. The intake judges it per message and keeps the result to itself.
_Avoid_: Targeted, directed, relevant, mentioned

**Addressed sender**:
A participant with at least one addressed message in the open turn.
_Avoid_: Requester, active user

**Judgement**:
A named question with a fixed input and answer that the intake asks when its rules and timers cannot settle something. There are five: addressed, complete, loop, effect and response, and a sixth, related, with the related extension. How an answer is computed is not part of NICE.
_Avoid_: Classification, LLM call, evaluation, decision model

**Agent-caused turn**:
A turn whose addressed messages all come from other agents.

**One-way turn**:
An agent-caused turn that arrives when this agent has sent no message in the conversation since the last agent-caused turn it was handed. It cannot be part of a loop.

**Loop**:
An exchange between agents that has stopped being productive, as answered by the loop judgement.
_Avoid_: Ping-pong, runaway

### Turns

**Turn**:
Everything said in one conversation, by any participant, since the previous turn closed. A turn closes on dispatch, ignore or prompt.
_Avoid_: Batch, burst, request, sequence

**History**:
The most recent messages outside a turn, from any participant and whether addressed or not, that are handed over alongside it. A message the turn replies to is added even when it is older.
_Avoid_: Context, backlog, transcript

**History limit**:
How many messages the history holds.

**Rescan request**:
An output asking the harness for a conversation's recent messages, answered with a backfill event.
_Avoid_: Sync, poll, catch-up

**Seen message**:
A message a message or backfill event has already carried to the intake. It is never processed as a message again.

**Related message**:
An earlier message that the related judgement says a turn relates to, bundled with the turn and added to its history. Only with the related extension.
_Avoid_: Context, retrieved message, reference

**Related search limit**:
How far back, in messages, the related judgement may look.

**Related limit**:
The most related messages a turn may carry.

**Extension**:
An optional, named set of requirements that applies only to an intake configured with it.
_Avoid_: Plugin, profile, feature flag

**Response**:
What a dispatched turn calls for from the agent: full, a reply in words, or minimal, no more than a sign that it was seen, as answered by the response judgement.
_Avoid_: Weight, priority, reaction-only

**Incomplete turn**:
A turn the judgement says is not yet actionable, such as "hey, quick question" with no question.
_Avoid_: Partial message, fragment

**Busy**:
Said of the agent from being handed a turn while it has nothing in progress until it reports that it is done.
_Avoid_: Running, in flight, processing

**Mid-work turn**:
A turn handed over while the agent is busy.
_Avoid_: Interjection, interruption, follow-up, held turn

**Effect**:
How a mid-work turn bears on the work in progress: separate, change or cancel, as answered by the effect judgement.
_Avoid_: Interrupt, steer, priority

**Notification**:
What the intake sends a busy agent outside a turn: that a message it was handed has been edited or deleted, or that it should acknowledge.
_Avoid_: Late message, steer, interrupt

**Acknowledge**:
The notification telling a busy agent that it has been silent too long and should say it has started. Not the same as the sign a minimal turn calls for.
_Avoid_: Nudge, ping, heartbeat

### Timers

**Typing hold**:
The wait that lasts while an addressed sender is typing.

**Quiet window**:
The wait after an addressed sender's last message before the judgement is consulted.
_Avoid_: Debounce, grace period

**Extended quiet window**:
The longer quiet window used on a platform that has no typing signal.

**Typing expiry**:
How long a typing signal counts when nothing follows it.

**Incomplete-turn timeout**:
How long the intake holds an incomplete turn with no new activity before it decides to prompt.
_Avoid_: Follow-up timeout

**Acknowledgement timeout**:
How long a busy agent may stay silent after being handed a turn before the intake tells it to acknowledge.
_Avoid_: Ack timer, response timeout

**Hard cap**:
The longest a turn with an addressed message may stay open, whatever else is happening.
_Avoid_: Max wait, deadline

**Rescan interval**:
How often the intake asks for a conversation's recent messages, to find any it missed. Only with the backfill capability.
_Avoid_: Poll interval, sync interval

**Backstop**:
An optional numeric limit on consecutive agent-caused dispatches.
_Avoid_: Loop limit, rate limit
