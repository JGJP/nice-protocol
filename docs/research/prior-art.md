# Prior art

Searched 2026-11-28. Stars and activity are from the GitHub API on that date.

**No equivalent formal spec exists.** The pieces exist only as framework config options, hobby workflows and papers. Nothing combines a normative spec, conformance tests and a platform-agnostic intake layer. The search was run under the working name "natural messaging protocol"; the project is now NICE (ADR-0003). NLIP ("Natural Language Interaction Protocol", Ecma) is an unrelated agent-to-agent envelope with a similar name.

Not inspected (GitHub search was rate-limited): Botpress, Rasa, Botkit, Teams SDK, Letta. Typebot and Chatwoot only got a code search, with no inbound-debounce hit.

## Coverage

| Item | Debounce / turn-taking | Incomplete-wait + timeout | Deterministic + small model | Addressee |
|---|---|---|---|---|
| OpenClaw | Yes (fixed window) | No | Partial (`decisionModel`) | Mention/reply rules + LLM silence |
| Vercel Chat SDK | Yes | No | Deterministic only | Mention handlers |
| Hermes Agent | Yes (busy-only) | No | Deterministic | Mention rules |
| ElizaOS | No | No | Small LLM | LLM `shouldRespond` |
| cloudagent PR #8 | Yes (adaptive + typing) | Partial (20 s cap) | Heuristics | No |
| n8n end-of-turn template | Yes | Yes (LLM loop) | LLM-first | No |
| Stephanie2 | Wait/send | Partial | LLM | No (dyadic) |
| HUMA | Timing simulation | No | LLM router | Partial |
| XEP-0085 | Signal vocabulary only | No | n/a | No |

## Implementations

Verified in source or docs unless noted.

- **OpenClaw** — https://github.com/openclaw/openclaw (395k stars, MIT). The closest de facto prior art.
  - Debounce: `messages.inbound.debounceMs` batches same-sender text after a quiet window, per channel. Its docs call it "a heuristic, not a guarantee".
  - Mid-run messages: `queue.mode` is `steer | followup | collect | interrupt`, with a cap and drop policy.
  - Groups: `requireMention`, `mentionPatterns`, implicit mention via reply-to-bot, a `NO_REPLY` silence token, and "ambient room events".
  - A `decisionModel` role for small typed classifiers.
  - Missing: inbound typing awareness and incomplete-message waiting.
- **Vercel Chat SDK** — https://github.com/vercel/chat (2.5k stars, MIT). `concurrency` is `drop | queue | burst | debounce | concurrent`. Gating is by handler (`onNewMention`), with no semantic layer.
- **Hermes Agent** — https://github.com/NousResearch/hermes-agent (267k stars, MIT). A 0.35 s busy-text debounce merging same-sender bursts, `*_REQUIRE_MENTION`, free-response channels, and an inline-mention rule for bot-to-bot handoffs to prevent loops.
- **ElizaOS** — https://docs.elizaos.ai/plugin-registry/bootstrap/message-flow (MIT). A small-model `shouldRespond` returns RESPOND/IGNORE/STOP, bypassed in DMs. No debounce. Docs only, source not read.
- **Evolution API** — https://github.com/evolution-foundation/evolution-api (10k stars). `debounceTime` concatenates messages per chat on a timer.
- **n8n community** — a Redis-buffer debounce node (https://github.com/uaiautomacao/n8n-nodes-message-debounce) and a text end-of-turn template using an LLM classifier plus a wait loop (https://community.n8n.io/t/chat-based-turn-detection-for-less-interrupts-from-ai-agent-chat/136337).
- **dcancho/cloudagent PR #8** — https://github.com/dcancho/cloudagent/pull/8 (Apache-2.0). The closest design: adaptive wait from each sender's measured gap rhythm, message-shape heuristics (a trailing ellipsis or connective lengthens the wait, a complete question halves it), and typing holds the burst open with a 20 s cap. No addressee logic, no spec.
- **Claude Code channels** — https://code.claude.com/docs/en/channels. Sender allowlist only.
- **LangGraph double-texting** — https://docs.langchain.com/langsmith/double-texting. `enqueue | reject | interrupt | rollback`. From search results, not opened.

## Standards

- **XEP-0085 Chat State Notifications** — https://xmpp.org/extensions/xep-0085.html. Defines `active/composing/paused/inactive/gone`, with no reply-behaviour rules.
- **Matrix MSC3952 intentional mentions** — https://github.com/matrix-org/matrix-spec-proposals/pull/3952. Mention semantics only. From search results.
- **Telegram privacy mode** — https://core.telegram.org/bots/features. Platform-enforced addressing.
- **MCP, A2A, ACP, ANP, AG-UI, NLWeb, NLIP, IETF agentproto drafts** — transport and interop. None of the four areas appeared in the descriptions and abstracts read; the full specs were not read.

## Voice analogues

- **LiveKit turn detector** — https://docs.livekit.io/agents/build/turns/turn-detector/. The deprecated text detector (Qwen2.5-0.5B, LiveKit Model License) runs on transcripts and is the nearest transferable model.
- **Pipecat Smart Turn** — https://github.com/pipecat-ai/smart-turn (BSD-2). Audio only.
- **Text-native:** only `JamesGuima/bert-end-of-turn-pt` (pt-BR, MIT), https://huggingface.co/JamesGuima/bert-end-of-turn-pt. No general text-chat end-of-turn model was found.
- Not checked: Deepgram Flux, AssemblyAI, Krisp, OpenAI `semantic_vad`.

## Papers

- **Baron 2010, "utterance breaks" in IM** — https://scholarworks.iu.edu/journals/index.php/li/article/view/37586/40137 (search summary only).
- **Stephanie2 (EMNLP 2026)** — https://aclanthology.org/2026.emnlp-main.501.pdf. Per-step `wait` vs `response` decision.
- **HUMA** — https://arxiv.org/abs/2511.17315. A "Keep Silent" strategy and interrupt handling.
- **Time to Talk** — https://arxiv.org/abs/2506.05309. A scheduler separate from the generator.
- **PITCH** — https://arxiv.org/abs/2610.25896. Models speak too early when deciding live.
- **Addressee recognition** (search results only): Ouchi & Tsuboi 2016 (https://aclanthology.org/D16-1231.pdf), SI-RNN (https://arxiv.org/abs/1709.04005), MPC-BERT (https://github.com/JasonForJoy/MPC-BERT), "Multi-Party Hangover" (https://arxiv.org/abs/2409.18602).

## Gap this project fills

- A platform-neutral normative state machine: typing-aware hold, burst coalescing, and an incomplete-message timeout with a "something missing?" reply.
- A capability model for platforms without inbound typing signals (Telegram's Bot API has none).
- An addressee-resolution ladder for rooms with several humans and several agents.
- Conformance tests, with the LLM as last resort.

## Terminology to borrow

- Baron: "utterance break", "sequence".
- XEP-0085: the chat state names.
- OpenClaw: `steer/followup/collect/interrupt`, `requireMention`, "implicit mention", "ambient room event", `NO_REPLY`.
- Vercel: "burst" vs "debounce".
- LangGraph: "double texting".
- Ouchi & Tsuboi, MPC-BERT: "addressee recognition".
- Stephanie2: "active waiting".
- LiveKit, Pipecat: "end-of-turn", "incomplete turn".
