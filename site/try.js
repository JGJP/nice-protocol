// The homepage playground: the reference intake (nice_engine.wasm) in the page, judged by Jev when
// the playground server answers and by simple coded rules when it does not. No model writes a reply;
// the page shows only what the intake decides and what it would hand the agent.
(() => {
  const root = document.getElementById("try");
  if (!root) return;
  const JUDGE = root.dataset.judge;
  const SEP = "\x1f";
  const SELF = "nice";
  const PEOPLE = { alice: "Alice", bob: "Bob", nice: "Nice" };
  const CONFIG = {
    kind: "group",
    self: SELF,
    capabilities: "typing,mentions,replies,edits,reactions,participant_kind",
    agents: "",
    typing_expiry: 5000,
    quiet_window: 2000,
    incomplete_turn_timeout: 8000,
    hard_cap: 20000,
    acknowledgement_timeout: 3000,
    history_limit: 50,
  };
  const JUDGEMENTS = ["addressed", "complete", "loop", "effect", "response"];
  const CODES = { effect: { separate: 0, change: 1, cancel: 2 }, response: { full: 0, minimal: 1 } };
  const NOTES = { quiet: "quiet window", typing: "waiting for typing to stop", incomplete: "looks unfinished, waiting for the rest" };

  const LEAD_IN = /^(hi|hey|hello|yo|ok(ay)?|so|one more thing|(quick )?question|(can|may|could) i ask( you)?( something| a question)?)[\s!.,?…]*$/;
  const TRAILING = /(\b(and|but|so|or|is|are|was|the|to|for|with|of|a|an|because|that|if|then)|[,:…]|\.\.\.)$/;
  const PLEASANTRY = /\b(thanks?|thank you|no problem|np|great|ok(ay)?|cheers|sounds good|got it|perfect|bye)\b|👍/;
  const RULES = {
    addressed: (m) => (/\bnice\b/.test(strip(m.text)) ? [true, "it names the agent"] : [false, "nothing points at the agent"]),
    complete(turn) {
      const texts = turn.map((m) => strip(m.text));
      if (texts.every((t) => LEAD_IN.test(t))) return [false, "only a greeting so far"];
      if (TRAILING.test(texts.at(-1))) return [false, "stops mid-sentence"];
      return [true, "reads as a full request"];
    },
    loop: () => [false, "carries something new"],
    effect: () => ["separate", "another matter"],
    response: (turn) =>
      turn.every((m) => PLEASANTRY.test(strip(m.text)) && !m.text.includes("?")) ? ["minimal", "only thanks"] : ["full", "needs an answer"],
  };

  const $ = (sel) => root.querySelector(sel);
  const strip = (text) => text.replace(/@\w+/g, "").trim().toLowerCase();
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  let engine, started, deadline, typingTimer;
  let clock = 0;
  let me = "alice";
  let typing = null;
  let messages = new Map();
  let order = [];
  let jev = false;
  let answers = new Map();
  let missing = null;
  let rehearsing = false;
  let queue = Promise.resolve();
  let generation = 0;
  let counter = 0;

  const now = () => (clock = Math.max(clock, Math.round(performance.now())));
  const live = (ids) => ids.map((id) => messages.get(id)).filter(Boolean);

  function judge(kind, payload) {
    const name = JUDGEMENTS[kind];
    const parts = payload.split(SEP);
    let answer, reason;
    if (jev) {
      const key = `${name}${SEP}${payload}`;
      if (!answers.has(key)) {
        missing ??= { name, parts, key };
        return -1;
      }
      [answer, reason] = answers.get(key);
    } else {
      const subject = name === "addressed" ? messages.get(parts[0]) : live(parts[0].split(",").filter(Boolean));
      [answer, reason] = RULES[name](subject);
    }
    if (!rehearsing) log("judgement", `${name}: ${answer === null ? "failed" : name in CODES ? answer : answer ? "yes" : "no"} · ${reason}`);
    if (answer === null) return -1;
    return name in CODES ? CODES[name][answer] : Number(answer);
  }

  const describe = (m) => ({ from: PEOPLE[m.sender], kind: m.sender === SELF ? "agent" : "human", text: m.text });

  async function askJev({ name, parts }) {
    const subject = name === "addressed" ? parts[0] : null;
    const turn = parts[subject ? 1 : 0].split(",").filter(Boolean);
    const start = Math.min(...[subject, ...turn].filter(Boolean).map((id) => order.indexOf(id)));
    const body = {
      judgement: name,
      conversation: "group",
      participants: Object.entries(PEOPLE).map(([id, n]) => ({ name: n, kind: id === SELF ? "agent" : "human" })),
      earlier: live(order.slice(0, start)).slice(-12).map(describe),
      working_on: [],
      turn: live(turn).map(describe),
      message: subject ? describe(messages.get(subject)) : null,
    };
    try {
      const response = await fetch(`${JUDGE}/judge`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { probability, choice, confidence } = await response.json();
      if (name === "effect") return [choice, `Jev ${confidence.toFixed(2)}`];
      if (name === "response") return [probability >= 0.7 ? "minimal" : "full", `Jev ${probability.toFixed(2)}`];
      return [probability >= 0.5, `Jev ${probability.toFixed(2)}`];
    } catch {
      return [null, "Jev unreachable"];
    }
  }

  // The intake judges synchronously and Jev is a network call, so each call is rehearsed on a
  // snapshot until every judgement it needs is known, then run for real.
  async function settle(operation, mine) {
    answers = new Map();
    for (;;) {
      missing = null;
      rehearsing = true;
      engine.snapshot();
      operation();
      engine.restore();
      rehearsing = false;
      if (!missing) return operation();
      const asked = missing;
      root.classList.add("asking");
      const answer = await askJev(asked);
      root.classList.remove("asking");
      if (mine !== generation) return null;
      answers.set(asked.key, answer);
    }
  }

  function enqueue(operation) {
    const mine = generation;
    queue = queue
      .then(async () => {
        if (mine !== generation) return;
        const outputs = await settle(operation, mine);
        if (!outputs) return;
        outputs.forEach(apply);
        schedule();
      })
      .catch((error) => log("event", `error: ${error.message}`));
  }

  function feed(fields) {
    const at = now();
    enqueue(() => [...engine.tick(at - 1), ...engine.handle(fields, at)]);
  }

  function schedule() {
    clearTimeout(deadline);
    const at = engine.nextDeadline();
    if (at === null) return;
    deadline = setTimeout(() => {
      clock = Math.max(now(), at);
      const time = clock;
      enqueue(() => engine.tick(time));
    }, Math.max(0, at - now()));
  }

  function log(kind, text) {
    const row = el("div");
    row.append(el("span", "t", `${((now() - started) / 1000).toFixed(1)}s`), el("span", `d ${kind}`, kind.toUpperCase()), el("span", "", text));
    $(".log").append(row);
    $(".log").scrollTop = $(".log").scrollHeight;
  }

  function apply(output) {
    if (output.kind === "notification") return;
    const handed = output.kind === "dispatch" || output.kind === "prompt";
    const waiting = output.kind === "wait" ? engine.waiting() : "none";
    const ids = live(output.ids);
    const text = handed
      ? `${ids.length} ${ids.length === 1 ? "message" : "messages"} handed over${output.response === "minimal" ? ", a reaction is enough" : ""}`
      : output.kind === "ignore"
        ? "turn closed, not for the agent"
        : NOTES[waiting] ?? "turn held open";
    log(output.kind, text);
    const last = ids.at(-1);
    if (last && output.kind !== "wait") {
      const tag = el("span", "tag");
      tag.append(el("span", `d ${output.kind}`, output.kind.toUpperCase()), document.createTextNode(handed ? "handed to the agent" : "not for the agent"));
      last.node.querySelector(".tag")?.remove();
      last.node.append(tag);
      $(".msgs").scrollTop = $(".msgs").scrollHeight;
    }
    if (handed) {
      showHandover(output);
      // No agent answers here, so its work is done the moment it is handed over.
      enqueue(() => engine.handle(["agent_done"], now()));
    }
  }

  function showHandover(output) {
    const entry = (m) => ({ sender: m.sender, ...(m.mentions.length && { mentions: m.mentions }), text: m.text });
    const history = live(output.history);
    const handover = {
      decision: output.kind,
      conversation: "ops",
      response: output.response ?? "full",
      ...(output.effect && { effect: output.effect }),
      turn: { incomplete: output.kind === "prompt", messages: live(output.ids).map(entry) },
      history: history.slice(-3).map(entry),
    };
    // One line per message, as in the hand-over shown under Context.
    let json = JSON.stringify(handover, null, 2).replace(/\{\n\s+"sender"[^}]*\}/g, (m) => JSON.stringify(JSON.parse(m)).replace(/,"/g, ', "').replace(/":/g, '": ').replace(/^\{/, "{ ").replace(/\}$/, " }"));
    if (history.length > 3) json = json.replace(`"history": [`, `"history": [ // ${history.length - 3} earlier trimmed`);
    const out = $(".out");
    out.textContent = json;
    out.classList.remove("empty", "flash");
    void out.offsetWidth;
    out.classList.add("flash");
  }

  function post(text) {
    const mentions = Object.keys(PEOPLE).filter((id) => new RegExp(`@${PEOPLE[id]}\\b`, "i").test(text));
    const id = `m${++counter}`;
    const node = el("div", `msg on${me === "bob" ? " b" : ""}`);
    node.append(el("div", "who", PEOPLE[me]), el("div", "bub", text));
    $(".msgs").append(node);
    $(".msgs").scrollTop = $(".msgs").scrollHeight;
    messages.set(id, { id, sender: me, text, mentions, node });
    order.push(id);
    clearTimeout(typingTimer);
    typing = null;
    feed(["message", id, me, mentions.join(","), ""]);
  }

  function stopTyping() {
    clearTimeout(typingTimer);
    if (!typing) return;
    const who = typing;
    typing = null;
    feed(["typing_stop", who]);
  }

  function onInput() {
    if (!$("input").value.trim()) return stopTyping();
    if (!typing) {
      typing = me;
      feed(["typing_start", me]);
    }
    clearTimeout(typingTimer);
    typingTimer = setTimeout(stopTyping, 4000);
  }

  function reset() {
    clearTimeout(deadline);
    clearTimeout(typingTimer);
    generation += 1;
    typing = null;
    messages = new Map();
    order = [];
    engine.reset(CONFIG);
    started = now();
    $(".msgs").replaceChildren();
    $(".log").replaceChildren();
    $(".out").textContent = "Nothing handed over yet. Address Nice, or ask the group something.";
    $(".out").classList.add("empty");
  }

  function frame() {
    const waiting = engine.waiting();
    const until = engine.waitingUntil();
    const length = waiting === "incomplete" ? CONFIG.incomplete_turn_timeout : CONFIG.quiet_window;
    const running = (waiting === "quiet" || waiting === "incomplete") && until !== null;
    $(".timer").classList.toggle("on", waiting !== "none");
    $(".timer .tl").textContent = NOTES[waiting] ?? "";
    $(".track i").style.width = running ? `${Math.min(100, Math.max(0, 100 * (1 - (until - now()) / length)))}%` : waiting === "typing" ? "100%" : "0";
    requestAnimationFrame(frame);
  }

  async function start() {
    jev = !!JUDGE && (await fetch(`${JUDGE}/health`).then((r) => r.json()).then((h) => h.jev === true).catch(() => false));
    $(".judged").textContent = jev ? "judged by Jev" : "judged by coded rules";
    try {
      engine = await loadEngine("nice_engine.wasm", judge);
    } catch (error) {
      $(".msgs").append(el("p", "small", `The intake could not be loaded (${error.message}).`));
      return;
    }
    $("form").addEventListener("submit", (event) => {
      event.preventDefault();
      const text = $("input").value.trim();
      if (!text) return;
      $("input").value = "";
      post(text);
    });
    $("input").addEventListener("input", onInput);
    for (const button of root.querySelectorAll("[data-as]")) {
      button.addEventListener("click", () => {
        stopTyping();
        me = button.dataset.as;
        root.querySelectorAll("[data-as]").forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
        $("input").focus();
      });
    }
    for (const chip of root.querySelectorAll("[data-say]")) {
      chip.addEventListener("click", () => {
        $("input").value = chip.dataset.say;
        $("input").focus();
        onInput();
      });
    }
    $(".reset").addEventListener("click", reset);
    reset();
    requestAnimationFrame(frame);
  }

  start();
})();
