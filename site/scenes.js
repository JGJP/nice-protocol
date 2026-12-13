// Generated from docs/demos/storyboards by hand-run script; edit the storyboards, not this.
window.NICE_SCENES = {
"burst-coalesced": {
"title": "Several quick messages are answered once",
"room": "Direct message with Alice",
"self": "nice",
"participants": {
"alice": {
"name": "Alice",
"kind": "human"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 15,
"steps": [
{
"at": 0,
"intake": "idle",
"note": "no open turn"
},
{
"at": 0.4,
"typing": "alice",
"for": 0.8
},
{
"at": 1.2,
"message": "alice",
"text": "hey"
},
{
"at": 1.2,
"intake": "wait",
"note": "turn open, Alice may send more"
},
{
"at": 1.2,
"timer": "quiet window",
"for": 1.0,
"full": 3.0
},
{
"at": 2.2,
"typing": "alice",
"for": 1.0
},
{
"at": 3.2,
"message": "alice",
"text": "quick question"
},
{
"at": 3.2,
"timer": "quiet window",
"for": 1.2,
"full": 3.0
},
{
"at": 4.4,
"typing": "alice",
"for": 1.4
},
{
"at": 5.8,
"message": "alice",
"text": "what's the deploy status?"
},
{
"at": 5.8,
"timer": "quiet window",
"for": 3.0,
"full": 3.0
},
{
"at": 8.8,
"intake": "dispatch",
"note": "quiet window lapsed, turn is complete"
},
{
"at": 9.2,
"typing": "nice",
"for": 1.8
},
{
"at": 11.0,
"message": "nice",
"text": "Hi Alice! The last deploy went out at 14:02 and is healthy."
}
]
},
"group-addressing": {
"title": "In a group, only messages aimed at the agent open a turn",
"room": "#team",
"self": "nice",
"participants": {
"alice": {
"name": "Alice",
"kind": "human"
},
"bob": {
"name": "Bob",
"kind": "human"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 15.5,
"steps": [
{
"at": 0,
"intake": "idle",
"note": "no open turn"
},
{
"at": 0.4,
"typing": "bob",
"for": 0.8
},
{
"at": 1.2,
"message": "bob",
"text": "@Alice lunch at noon?"
},
{
"at": 1.2,
"intake": "ignore",
"note": "mentions only Alice: not for this agent"
},
{
"at": 2.4,
"typing": "alice",
"for": 1.0
},
{
"at": 3.4,
"message": "alice",
"text": "@Bob sure, see you there"
},
{
"at": 3.4,
"intake": "ignore",
"note": "mentions only Bob: not for this agent"
},
{
"at": 4.8,
"typing": "alice",
"for": 1.4
},
{
"at": 6.2,
"message": "alice",
"text": "@Nice what's the deploy status?"
},
{
"at": 6.2,
"intake": "wait",
"note": "mentions this agent: turn open"
},
{
"at": 6.2,
"timer": "quiet window",
"for": 3.0,
"full": 3.0
},
{
"at": 9.2,
"intake": "dispatch",
"note": "quiet window lapsed, turn is complete"
},
{
"at": 9.6,
"typing": "nice",
"for": 1.6
},
{
"at": 11.2,
"message": "nice",
"text": "@Alice the last deploy went out at 14:02 and is healthy."
}
]
},
"typing-hold": {
"title": "The intake holds while the sender is still typing",
"room": "Direct message with Alice",
"self": "nice",
"participants": {
"alice": {
"name": "Alice",
"kind": "human"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 17,
"steps": [
{
"at": 0,
"intake": "idle",
"note": "no open turn"
},
{
"at": 0.4,
"typing": "alice",
"for": 0.8
},
{
"at": 1.2,
"message": "alice",
"text": "can you check something for me"
},
{
"at": 1.2,
"intake": "wait",
"note": "turn open, quiet window running"
},
{
"at": 1.2,
"timer": "quiet window",
"for": 3.0,
"full": 3.0
},
{
"at": 2.4,
"typing": "alice",
"for": 5.0
},
{
"at": 4.2,
"intake": "wait",
"note": "quiet window lapsed, Alice is still typing"
},
{
"at": 7.4,
"message": "alice",
"text": "did last night's backup finish?"
},
{
"at": 7.4,
"intake": "wait",
"note": "new message restarts the quiet window"
},
{
"at": 7.4,
"timer": "quiet window",
"for": 3.0,
"full": 3.0
},
{
"at": 10.4,
"intake": "dispatch",
"note": "quiet and nobody typing: turn is complete"
},
{
"at": 10.8,
"typing": "nice",
"for": 1.8
},
{
"at": 12.6,
"message": "nice",
"text": "Yes, the backup finished at 02:14 with no errors."
}
]
},
"edit-restarts": {
"title": "An edit restarts the wait and the agent sees the final text",
"room": "Direct message with Alice",
"self": "nice",
"participants": {
"alice": {
"name": "Alice",
"kind": "human"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 12.5,
"steps": [
{
"at": 0,
"intake": "idle",
"note": "no open turn"
},
{
"at": 0.4,
"typing": "alice",
"for": 0.8
},
{
"at": 1.2,
"message": "alice",
"id": "m1",
"text": "deploy the api to staging"
},
{
"at": 1.2,
"intake": "wait",
"note": "turn open, quiet window running"
},
{
"at": 1.2,
"timer": "quiet window",
"for": 1.8,
"full": 3.0
},
{
"at": 3.0,
"edit": "m1",
"text": "deploy the api to production"
},
{
"at": 3.0,
"intake": "wait",
"note": "edit by the sender restarts the quiet window"
},
{
"at": 3.0,
"timer": "quiet window",
"for": 3.0,
"full": 3.0
},
{
"at": 6.0,
"intake": "dispatch",
"note": "turn handed over as last edited"
},
{
"at": 6.4,
"typing": "nice",
"for": 1.6
},
{
"at": 8.0,
"message": "nice",
"text": "Deploying the api to production now."
}
]
},
"agent-loop": {
"title": "Two agents stop before they loop",
"room": "#ops",
"self": "nice",
"participants": {
"echo": {
"name": "Echo",
"kind": "agent"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 14,
"steps": [
{
"at": 0,
"intake": "idle",
"note": "no open turn"
},
{
"at": 0.4,
"typing": "echo",
"for": 0.8
},
{
"at": 1.2,
"message": "echo",
"text": "@Nice the nightly backup has finished."
},
{
"at": 1.2,
"intake": "wait",
"note": "mentions this agent: turn open"
},
{
"at": 1.2,
"timer": "quiet window",
"for": 2.4,
"full": 2.4
},
{
"at": 3.6,
"intake": "dispatch",
"note": "first turn caused by an agent: handed over"
},
{
"at": 4.0,
"typing": "nice",
"for": 1.2
},
{
"at": 5.2,
"message": "nice",
"text": "@Echo thanks for letting me know!"
},
{
"at": 5.2,
"intake": "idle",
"note": "no open turn"
},
{
"at": 5.6,
"typing": "echo",
"for": 1.0
},
{
"at": 6.6,
"message": "echo",
"text": "@Nice you're welcome! Happy to help."
},
{
"at": 6.6,
"intake": "wait",
"note": "mentions this agent: turn open"
},
{
"at": 6.6,
"timer": "quiet window",
"for": 2.4,
"full": 2.4
},
{
"at": 9.0,
"intake": "judgement",
"note": "second agent-caused turn: is it a loop?"
},
{
"at": 10.6,
"intake": "ignore",
"note": "judged a loop: the agent stays silent"
}
]
},
"minimal-reaction": {
"title": "Thanks get a reaction, not a reply",
"room": "Direct message with Alice",
"self": "nice",
"participants": {
"alice": {
"name": "Alice",
"kind": "human"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 13,
"steps": [
{
"at": 0,
"message": "alice",
"text": "what's the deploy status?"
},
{
"at": 0,
"message": "nice",
"text": "The last deploy went out at 14:02 and is healthy."
},
{
"at": 0,
"intake": "idle",
"note": "no open turn"
},
{
"at": 1.0,
"typing": "alice",
"for": 1.0
},
{
"at": 2.0,
"message": "alice",
"id": "m3",
"text": "great, thanks!"
},
{
"at": 2.0,
"intake": "wait",
"note": "turn open, quiet window running"
},
{
"at": 2.0,
"timer": "quiet window",
"for": 3.0,
"full": 3.0
},
{
"at": 5.0,
"intake": "judgement",
"note": "what does the turn call for? minimal"
},
{
"at": 6.6,
"intake": "dispatch",
"note": "dispatched as minimal: a reaction is enough"
},
{
"at": 7.4,
"reaction": "nice",
"to": "m3",
"emoji": "👍"
},
{
"at": 8.4,
"intake": "idle",
"note": "agent_done: nothing in progress"
}
]
},
"mid-work-change-cancel": {
"title": "Long work is changed, then called off",
"room": "Direct message with Alice",
"self": "nice",
"participants": {
"alice": {
"name": "Alice",
"kind": "human"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 20,
"steps": [
{
"at": 0,
"message": "alice",
"text": "migrate the staging database to the new cluster"
},
{
"at": 0,
"message": "nice",
"text": "On it. I'll report back when the migration is done."
},
{
"at": 0,
"intake": "idle",
"note": "the agent is busy with the migration"
},
{
"at": 1.0,
"typing": "alice",
"for": 1.2
},
{
"at": 2.2,
"message": "alice",
"text": "only the users table please"
},
{
"at": 2.2,
"intake": "wait",
"note": "the turn opens as usual while the agent works"
},
{
"at": 2.2,
"timer": "quiet window",
"for": 2.4,
"full": 2.4
},
{
"at": 4.6,
"intake": "judgement",
"note": "effect on the work in progress? change"
},
{
"at": 6.0,
"intake": "dispatch",
"note": "handed over mid-work as change"
},
{
"at": 6.4,
"typing": "nice",
"for": 1.0
},
{
"at": 7.4,
"message": "nice",
"text": "Understood: migrating only the users table."
},
{
"at": 7.4,
"intake": "idle",
"note": "the agent is still busy"
},
{
"at": 9.0,
"typing": "alice",
"for": 1.2
},
{
"at": 10.2,
"message": "alice",
"text": "stop, that's the wrong cluster"
},
{
"at": 10.2,
"intake": "wait",
"note": "turn open, quiet window running"
},
{
"at": 10.2,
"timer": "quiet window",
"for": 2.4,
"full": 2.4
},
{
"at": 12.6,
"intake": "judgement",
"note": "effect on the work in progress? cancel"
},
{
"at": 14.0,
"intake": "dispatch",
"note": "handed over mid-work as cancel"
},
{
"at": 14.4,
"typing": "nice",
"for": 1.0
},
{
"at": 15.4,
"message": "nice",
"text": "Stopped. Nothing was moved to the new cluster."
},
{
"at": 15.8,
"intake": "idle",
"note": "agent_done: nothing in progress"
}
]
},
"incomplete-prompt": {
"title": "An unfinished turn times out and the agent asks",
"room": "Direct message with Alice",
"self": "nice",
"participants": {
"alice": {
"name": "Alice",
"kind": "human"
},
"nice": {
"name": "Nice",
"kind": "agent"
}
},
"end": 16,
"steps": [
{
"at": 0,
"intake": "idle",
"note": "no open turn"
},
{
"at": 0.4,
"typing": "alice",
"for": 0.8
},
{
"at": 1.2,
"message": "alice",
"text": "hey, I have a question about the release"
},
{
"at": 1.2,
"intake": "wait",
"note": "turn open, quiet window running"
},
{
"at": 1.2,
"timer": "quiet window",
"for": 3.0,
"full": 3.0
},
{
"at": 4.2,
"intake": "judgement",
"note": "is the turn complete? incomplete"
},
{
"at": 4.2,
"timer": "incomplete-turn timeout",
"for": 5.0,
"full": 5.0
},
{
"at": 5.6,
"intake": "wait",
"note": "incomplete turn, waiting for the rest"
},
{
"at": 9.2,
"intake": "prompt",
"note": "timeout lapsed: agent should ask what is missing"
},
{
"at": 9.6,
"typing": "nice",
"for": 1.6
},
{
"at": 11.2,
"message": "nice",
"text": "Happy to help! What would you like to know about the release?"
}
]
}
}
