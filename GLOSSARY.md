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
A named question with a fixed input and answer that the intake asks when its rules and timers cannot settle something. There are three: addressed, complete and loop. How an answer is computed is not part of NICE.
_Avoid_: Classification, LLM call, evaluation, decision model

**Agent-caused turn**:
A turn whose addressed messages all come from other agents.

**Loop**:
An exchange between agents that has stopped being productive, as answered by the loop judgement.
_Avoid_: Ping-pong, runaway

### Turns

**Turn**:
Everything said in one conversation, by any participant, since the previous turn closed. A turn closes on dispatch, ignore or prompt.
_Avoid_: Batch, burst, request, sequence

**History**:
The bounded run of messages from before the open turn that the agent can read alongside it.
_Avoid_: Context, backlog, transcript

**Incomplete turn**:
A turn the judgement says is not yet actionable, such as "hey, quick question" with no question.
_Avoid_: Partial message, fragment

**Notification**:
What the intake sends the agent about a message, edit or deletion that arrives after the turn was dispatched.
_Avoid_: Late message, steer, interrupt

**Busy**:
Said of the agent between being handed a turn and reporting that it is done with it.
_Avoid_: Running, in flight, processing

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

**Hard cap**:
The longest a turn with an addressed message may stay open, whatever else is happening.
_Avoid_: Max wait, deadline

**Backstop**:
An optional numeric limit on consecutive agent-caused dispatches.
_Avoid_: Loop limit, rate limit
