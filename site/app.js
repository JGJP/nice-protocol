const SELF = "nice";
const PEOPLE = {
  alice: { name: "Alice", kind: "human", colour: "#d97706" },
  bob: { name: "Bob", kind: "human", colour: "#059669" },
  echo: { name: "Echo", kind: "agent" },
  nice: { name: "Nice", kind: "agent" },
};
const PRESETS = {
  suggested: { typing_expiry: 10, quiet_window: 3, extended_quiet_window: 8, incomplete_turn_timeout: 60, hard_cap: 120 },
  fast: { typing_expiry: 5, quiet_window: 2, extended_quiet_window: 4, incomplete_turn_timeout: 8, hard_cap: 20 },
};
const NOTES = {
  none: "no open turn",
  agent: "new turn held until the agent is done",
  quiet: "quiet window running",
  typing: "waiting for typing to end",
  incomplete: "incomplete turn, waiting for more",
};
const DECISIONS = {
  wait: "more is expected, turn held open",
  ignore: "turn closed, not for this agent",
};
const ANSWERS = {
  addressed: ["addressed", "not addressed"],
  complete: ["complete", "incomplete"],
  loop: ["loop", "no loop"],
};

// Pre-written replies, picked by keyword. Nothing here is generated.
const REPLIES = [
  [/deploy|release|ship/, "The last deploy went out at 14:02 and is healthy."],
  [/backup/, "The nightly backup finished at 02:14 with no errors."],
  [/incident|outage|down/, "Checkout was down for 12 minutes yesterday. About 300 orders failed and have been retried."],
  [/thank/, "You're welcome!"],
  [/\b(hi|hey|hello)\b/, "Hello! What can I do for you?"],
  [/\?/, "Yes, as far as I can tell."],
];
const DEFAULT_REPLY = "Done.";
const PROMPT_REPLY = "It looks like part of your message is missing. What would you like me to do?";

const LEAD_IN =
  /^(hi|hey|hello|yo|ok(ay)?|so|one more thing|(quick )?question|(can|may|could) i ask( you)?( something| a question)?|((hi|hey|hello)[, ]*)?(i have|i've got|got) a (quick )?question.*)[\s!.,?]*$/;
const TRAILING = /(\b(and|but|so|or|is|are|was|the|to|for|with|of|a|an|because|that|if|then)|[,:…]|\.\.\.)$/;
const PLEASANTRY = /\b(thanks?|thank you|welcome|no problem|np|you too|likewise|great|ok(ay)?|cheers|happy to help|glad to help|any ?time)\b|👍/;

const $ = (id) => document.getElementById(id);
const strip = (text) => text.replace(/@\w+/g, "").trim().toLowerCase();
const live = (ids) => ids.map((id) => messages.get(id)).filter((m) => m && !m.deleted);
const quote = (id) => `"${messages.get(id)?.text ?? id}"`;

let engine, config, identity, started;
let messages = new Map();
let order = [];
let busy = null;
let context = null;
let last = "idle";
let counter = 0;
let clock = 0;
let typingAs = null;
let typingStarted = 0;
let deadlineTimer, agentTimer, typingTimer;

// The stand-in judgements: each returns an answer and the reason for it.
const RULES = {
  addressed(payload) {
    const id = payload.split(SEP)[0];
    const message = messages.get(id);
    if (/\bnice\b/.test(strip(message.text))) return [true, "it names the agent"];
    if (busy && live(busy.ids).some((m) => m.sender === message.sender)) {
      return [true, "the agent is working on this sender's request"];
    }
    const before = live(order.slice(0, order.indexOf(id))).at(-1);
    if (before?.sender === SELF && before.mentions.includes(message.sender)) {
      return [true, "it follows the agent's reply to this sender"];
    }
    return [false, "nothing points at the agent"];
  },
  complete(payload) {
    const texts = live(payload.split(",")).map((m) => strip(m.text));
    if (texts.every((text) => LEAD_IN.test(text))) return [false, "only a greeting or lead-in so far"];
    if (TRAILING.test(texts.at(-1))) return [false, "the last message stops mid-sentence"];
    return [true, "reads as a full request"];
  },
  loop(payload) {
    const texts = live(payload.split(",")).map((m) => strip(m.text));
    return texts.every((text) => PLEASANTRY.test(text) && !text.includes("?"))
      ? [true, "only pleasantries"]
      : [false, "carries something new"];
  },
};

function judge(kind, payload) {
  const name = ["addressed", "complete", "loop"][kind];
  const mode = $(`judge-${name}`).value;
  const [answer, reason] =
    mode === "auto" ? RULES[name](payload) : mode === "fail" ? [null, "forced to fail"] : [mode === "yes", "forced"];
  const label = answer === null ? "failed" : ANSWERS[name][answer ? 0 : 1];
  log("judgement", `${name}: ${label} (${reason})`);
  return answer === null ? -1 : Number(answer);
}

function now() {
  clock = Math.max(clock, Math.round(performance.now()));
  return clock;
}

function log(kind, text) {
  const item = document.createElement("li");
  const time = document.createElement("time");
  time.textContent = ((now() - started) / 1000).toFixed(1);
  const pill = document.createElement("span");
  pill.className = `pill ${kind}`;
  pill.textContent = kind;
  const body = document.createElement("span");
  body.textContent = text;
  item.append(time, pill, body);
  $("log").append(item);
  $("log").scrollTop = $("log").scrollHeight;
}

function readConfig() {
  const capabilities = [...document.querySelectorAll("[data-capability]")].filter((box) => box.checked).map((box) => box.dataset.capability);
  const timers = Object.fromEntries([...document.querySelectorAll("[data-timer]")].map((input) => [input.dataset.timer, Number(input.value) * 1000]));
  return {
    kind: $("kind").value,
    self: SELF,
    capabilities: capabilities.join(","),
    agents: "echo",
    typing_expiry: timers.typing_expiry,
    quiet_window: capabilities.includes("typing") ? timers.quiet_window : timers.extended_quiet_window,
    incomplete_turn_timeout: timers.incomplete_turn_timeout,
    hard_cap: timers.hard_cap,
    backstop: $("backstop").value,
  };
}

function reset() {
  clearTimeout(deadlineTimer);
  clearTimeout(agentTimer);
  clearTimeout(typingTimer);
  messages = new Map();
  order = [];
  busy = null;
  typingAs = null;
  last = "idle";
  config = readConfig();
  engine.reset(config);
  started = now();
  $("log").replaceChildren();
  $("room").textContent = config.kind === "direct" ? `Direct message with ${PEOPLE[identity].name}` : "#team: Alice, Bob, Echo and Nice";
  $("text").value = "";
  setContext(null);
  render();
}

function feed(fields, text) {
  if (text) log("event", text);
  run(engine.handle(fields, now()));
}

function run(outputs) {
  outputs.forEach(apply);
  clearTimeout(deadlineTimer);
  const at = engine.nextDeadline();
  if (at !== null) {
    deadlineTimer = setTimeout(() => {
      clock = Math.max(now(), at);
      run(engine.tick(clock));
    }, Math.max(0, at - now()));
  }
  render();
}

function apply(output) {
  last = output.kind;
  if (output.kind === "notification") {
    busy?.notified.push(output.ids[0]);
    log("notification", `agent told about ${quote(output.ids[0])}`);
    return;
  }
  log(output.kind, output.ids.length ? `turn handed over: ${output.ids.map(quote).join(", ")}` : DECISIONS[output.kind]);
  if (output.ids.length) {
    busy = { kind: output.kind, ids: output.ids, notified: [] };
    agentTimer = setTimeout(finishAgent, Number($("agent-delay").value) * 1000);
  }
}

function post(sender, text, mentions, replyTo) {
  const message = { id: `m${++counter}`, sender, text, mentions, replyTo, reactions: 0 };
  messages.set(message.id, message);
  order.push(message.id);
  return message;
}

// The stand-in agent: waits, posts a pre-written reply, then reports agent_done.
function finishAgent() {
  const turn = live(busy.ids);
  const folded = $("fold").checked ? live([...new Set(busy.notified)].filter((id) => !busy.ids.includes(id))) : [];
  const requester = (turn.findLast((m) => m.mentions.includes(SELF)) ?? turn.at(-1))?.sender;
  const asked = [...turn, ...folded].map((m) => strip(m.text)).join(" ");
  let text = busy.kind === "prompt" ? PROMPT_REPLY : (REPLIES.find(([pattern]) => pattern.test(asked))?.[1] ?? DEFAULT_REPLY);
  if (folded.length) text += " I have taken your follow-up into account.";
  const mentions = config.kind === "group" && requester ? [requester] : [];
  if (mentions.length) text = `@${PEOPLE[requester].name} ${text}`;
  busy = null;
  const reply = post(SELF, text, mentions, "");
  feed(["message", reply.id, SELF, mentions.join(","), ""], "Nice replied");
  const handled = folded.map((m) => m.id);
  feed(["agent_done", handled.join(",")], handled.length ? `agent_done, already handled: ${handled.map(quote).join(", ")}` : "agent_done");
}

function stopTyping() {
  clearTimeout(typingTimer);
  if (typingAs === null) return;
  const who = typingAs;
  typingAs = null;
  feed(["typing_stop", who], `${PEOPLE[who].name} stopped typing`);
}

function onInput() {
  if (context?.edit) return;
  if ($("text").value.trim() === "") return stopTyping();
  // Platforms repeat the typing signal while someone keeps typing.
  if (typingAs === null || now() - typingStarted > 4000) {
    const first = typingAs === null;
    typingAs = identity;
    typingStarted = now();
    feed(["typing_start", identity], first ? `${PEOPLE[identity].name} is typing` : null);
  }
  clearTimeout(typingTimer);
  typingTimer = setTimeout(stopTyping, 5000);
}

function onSubmit(event) {
  event.preventDefault();
  const text = $("text").value.trim();
  if (!text) return;
  const mentions = Object.keys(PEOPLE).filter((id) => new RegExp(`@${PEOPLE[id].name}\\b`, "i").test(text));
  const editing = context?.edit;
  const replyTo = context?.reply ?? "";
  $("text").value = "";
  setContext(null);
  if (editing) {
    const message = messages.get(editing);
    Object.assign(message, { text, mentions, edited: true });
    feed(["edit", message.sender, message.id, mentions.join(",")], `${PEOPLE[message.sender].name} edited a message to "${text}"`);
  } else {
    clearTimeout(typingTimer);
    typingAs = null;
    const message = post(identity, text, mentions, replyTo);
    feed(["message", message.id, identity, mentions.join(","), replyTo], `${PEOPLE[identity].name}: "${text}"`);
  }
}

function setContext(next) {
  context = next;
  $("context").hidden = !next;
  if (next) $("context-text").textContent = next.edit ? `Editing ${quote(next.edit)}` : `Replying to ${quote(next.reply)}`;
}

function action(label, run) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", run);
  return button;
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function row(sender, content) {
  const person = PEOPLE[sender];
  const node = element("div", `message ${person.kind}${sender === SELF ? " self" : ""}`);
  const avatar = element("div", `avatar ${person.kind}`, person.kind === "agent" ? "AI" : person.name[0]);
  if (person.colour) avatar.style.background = person.colour;
  const body = element("div", "body");
  body.append(element("div", "name", `${person.name} · ${person.kind}`), ...content);
  node.append(avatar, body);
  return node;
}

function render() {
  const rows = order.map((id) => {
    const message = messages.get(id);
    if (message.deleted) {
      const node = row(message.sender, [element("div", "bubble", "message deleted")]);
      node.classList.add("deleted");
      return node;
    }
    const content = [];
    if (message.replyTo) content.push(element("div", "quote", `replying to ${quote(message.replyTo)}`));
    content.push(element("div", "bubble", message.text));
    const meta = element("div", "meta", [message.edited && "edited", message.reactions && `👍 ${message.reactions}`].filter(Boolean).join(" · "));
    meta.append(
      action("reply", () => {
        setContext({ reply: id });
        $("text").focus();
      }),
    );
    if (message.sender !== SELF) {
      meta.append(
        action("edit", () => {
          stopTyping();
          setContext({ edit: id });
          $("text").value = message.text;
          $("text").focus();
        }),
        action("delete", () => {
          message.deleted = true;
          feed(["delete", id], `${PEOPLE[message.sender].name} deleted ${quote(id)}`);
        }),
        action("👍", () => {
          message.reactions += 1;
          feed(["reaction", identity], `${PEOPLE[identity].name} reacted to ${quote(id)}`);
        }),
      );
    }
    content.push(meta);
    return row(message.sender, content);
  });
  if (busy) {
    const dots = element("div", "bubble dots");
    dots.append(element("span", ""), element("span", ""), element("span", ""));
    rows.push(row(SELF, [dots]));
  }
  $("messages").replaceChildren(...rows);
  $("messages").scrollTop = $("messages").scrollHeight;
}

function frame() {
  const time = now();
  const waiting = engine.waiting();
  const until = engine.waitingUntil();
  const cap = engine.hardCap();
  const left = (at, length) => `${Math.min(100, Math.max(0, 100 * (1 - (at - time) / length)))}%`;
  $("pill").className = `pill ${last}`;
  $("pill").textContent = last;
  $("note").textContent = busy && waiting === "none" ? "the agent is working" : NOTES[waiting];
  $("bar-quiet").style.width = waiting === "quiet" ? left(until, config.quiet_window) : "0";
  $("bar-incomplete").style.width = waiting === "incomplete" ? left(until, config.incomplete_turn_timeout) : "0";
  $("bar-cap").style.width = cap === null ? "0" : left(cap, config.hard_cap);
  requestAnimationFrame(frame);
}

function preset(name) {
  for (const input of document.querySelectorAll("[data-timer]")) input.value = PRESETS[name][input.dataset.timer];
}

async function start() {
  for (const [id, person] of Object.entries(PEOPLE)) {
    if (id !== SELF) $("identity").add(new Option(`${person.name} (${person.kind})`, id));
  }
  identity = $("identity").value;
  preset("suggested");
  engine = await loadEngine("nice_engine.wasm", judge);
  $("composer").addEventListener("submit", onSubmit);
  $("text").addEventListener("input", onInput);
  $("reset").addEventListener("click", reset);
  $("context-cancel").addEventListener("click", () => {
    if (context?.edit) $("text").value = "";
    setContext(null);
  });
  $("identity").addEventListener("change", () => {
    stopTyping();
    identity = $("identity").value;
    if (config.kind === "direct") reset();
  });
  $("settings").addEventListener("change", (event) => {
    if (!["agent-delay", "fold"].includes(event.target.id)) reset();
  });
  for (const button of document.querySelectorAll("[data-preset]")) {
    button.addEventListener("click", () => {
      preset(button.dataset.preset);
      reset();
    });
  }
  reset();
  requestAnimationFrame(frame);
}

start();
