# /// script
# dependencies = ["pyyaml"]
# ///
"""Render storyboards as looping animated SVGs of a chat window.

    uv run scripts/render_demo.py                                             # renders every storyboard and the overview
    uv run scripts/render_demo.py docs/demos/storyboards/NAME.yaml            # writes docs/demos/NAME.svg
    uv run scripts/render_demo.py docs/demos/storyboards/NAME.yaml --frame 5  # still frame at 5 s, to stdout

A file with a `scenes` list, such as docs/demos/overview.yaml, plays those storyboards one after another.
"""
import sys
import textwrap
from html import escape
from itertools import count
from pathlib import Path

import yaml

DEMOS = Path(__file__).parent.parent / "docs/demos"
W = 480
PAD = 16
AVATAR = 28
HEADER = 44
STRIP = 64
BAND = 30
LINE = 19
CHAR = 7.3
FADE = 0.6
HUMAN_COLOURS = ["#d97706", "#059669", "#db2777", "#7c3aed"]
PILLS = {
    "idle": ("#e5e7eb", "#4b5563"),
    "wait": ("#fde68a", "#78350f"),
    "dispatch": ("#bbf7d0", "#14532d"),
    "ignore": ("#e5e7eb", "#374151"),
    "prompt": ("#ddd6fe", "#4c1d95"),
    "judgement": ("#bae6fd", "#0c4a6e"),
    "notification": ("#fbcfe8", "#831843"),
}
STYLE = (
    "text{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif}"
    ".title{font-size:14px;font-weight:600;fill:#1f2328}.scene{font-size:13px;font-weight:600;fill:#fff}.msg{font-size:14px}"
    ".name{font-size:11px;fill:#6b7280}.initial{font-size:13px;font-weight:600;fill:#fff}"
    ".badge{font-size:11px;font-weight:700;fill:#fff}.caption{font-size:10px;font-weight:700;fill:#6b7280;letter-spacing:.08em}"
    ".pill{font-size:12px;font-weight:600}.note{font-size:12px;fill:#4b5563}.timer{font-size:9px;fill:#6b7280}"
    ".edited{font-size:10px;font-style:italic;fill:#6b7280}.emoji{font-size:13px}"
    "@keyframes dot{0%,60%,100%{opacity:.3}30%{opacity:1}}"
    ".dot{animation:dot 1.2s infinite}.d1{animation-delay:.2s}.d2{animation-delay:.4s}"
)
ids = count(1)


def shown(css, total, frame, start, end, inner, slide=False):
    """Wrap `inner` so it is visible from `start` to `end` seconds of a `total` second loop."""
    if frame is not None:
        return inner if start <= frame < end else ""
    k = next(ids)
    a, b = 100 * start / total, 100 * end / total
    rise = 100 * 0.25 / total
    move = "transform:translateY(6px);" if slide else ""
    if b < 99.9:
        hold, tail = f"{b:.3f}%", f"{b + 0.01:.3f}%,100%{{opacity:0}}"
    else:
        hold, tail = "100%", ""
    css.append(
        f"@keyframes k{k}{{0%,{a:.3f}%{{opacity:0;{move}}}"
        f"{a + rise:.3f}%,{hold}{{opacity:1;transform:none}}{tail}}}"
        f".k{k}{{opacity:0;animation:k{k} {total}s linear infinite}}"
    )
    return f'<g class="k{k}">{inner}</g>'


def layout(board):
    """Place the messages top to bottom. Returns the slots and the y where the chat ends."""
    steps = board["steps"]
    y = HEADER + 12
    slots = []
    previous = None
    for step in steps:
        if "message" not in step:
            continue
        person = step["message"]
        versions = [step] + [s for s in steps if "edit" in s and s["edit"] == step.get("id")]
        wrapped = [textwrap.wrap(v["text"], 38) for v in versions]
        first = person != previous
        y += 10 if first else 4
        label_y = y
        if first:
            y += 16
        height = max(len(lines) for lines in wrapped) * LINE + 16
        reactions = [s for s in steps if "reaction" in s and s["to"] == step.get("id")]
        slots.append({"step": step, "versions": list(zip(versions, wrapped)), "first": first, "label_y": label_y, "y": y, "height": height, "reactions": reactions})
        y += height + (14 if reactions else 0)
        previous = person
    return slots, y + 16


def render(board, t0, total, frame, slots, chat_bottom):
    """Draw one storyboard starting `t0` seconds into the loop. Returns the SVG body and its CSS."""
    people = board["participants"]
    me = board["self"]
    steps = board["steps"]
    end = board["end"]
    humans = [p for p, info in people.items() if info["kind"] == "human"]
    css = []
    local = None if frame is None else frame - t0

    def show(start, until, inner, slide=False):
        return shown(css, total, frame, t0 + start, t0 + until, inner, slide)

    def avatar(person, y):
        info = people[person]
        x = W - PAD - AVATAR if person == me else PAD
        if info["kind"] == "agent":
            return (
                f'<rect x="{x}" y="{y}" width="{AVATAR}" height="{AVATAR}" rx="7" fill="{"#1e3a8a" if person == me else "#475569"}"/>'
                f'<text x="{x + AVATAR / 2}" y="{y + 18}" class="badge" text-anchor="middle">AI</text>'
            )
        colour = HUMAN_COLOURS[humans.index(person) % len(HUMAN_COLOURS)]
        return (
            f'<circle cx="{x + AVATAR / 2}" cy="{y + AVATAR / 2}" r="{AVATAR / 2}" fill="{colour}"/>'
            f'<text x="{x + AVATAR / 2}" y="{y + 19}" class="initial" text-anchor="middle">{escape(info["name"][0])}</text>'
        )

    def bubble(person, y, width, height, inner):
        x = W - PAD - AVATAR - 8 - width if person == me else PAD + AVATAR + 8
        fill = "#2563eb" if person == me else "#e0e7ff" if people[person]["kind"] == "agent" else "#eef0f3"
        return x, f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="14" fill="{fill}"/>{inner(x)}'

    def heading(person, slot):
        info = people[person]
        label = f'{escape(info["name"])} · {info["kind"]}'
        if person == me:
            name = f'<text x="{W - PAD - AVATAR - 8}" y="{slot["label_y"] + 11}" class="name" text-anchor="end">{label}</text>'
        else:
            name = f'<text x="{PAD + AVATAR + 8}" y="{slot["label_y"] + 11}" class="name">{label}</text>'
        return name + avatar(person, slot["y"])

    strip_y = chat_bottom
    body = [
        f'<rect x="0" y="0" width="{W}" height="{HEADER}" fill="#f8fafc"/><line x1="0" y1="{HEADER}" x2="{W}" y2="{HEADER}" stroke="#e5e7eb"/>'
        f'<text x="{PAD}" y="27" class="title">{escape(board["room"])}</text>'
        f'<rect x="0" y="{strip_y}" width="{W}" height="{STRIP}" fill="#f8fafc"/>'
        f'<line x1="0" y1="{strip_y}" x2="{W}" y2="{strip_y}" stroke="#e5e7eb"/>'
        f'<text x="{PAD}" y="{strip_y + 26}" class="caption">INTAKE</text>'
    ]

    for slot in slots:
        person = slot["step"]["message"]
        colour = "#ffffff" if person == me else "#1f2328"
        versions = slot["versions"]
        for i, (version, lines) in enumerate(versions):
            until = versions[i + 1][0]["at"] if i + 1 < len(versions) else end - FADE
            width = max(len(line) for line in lines) * CHAR + 26
            height = len(lines) * LINE + 16
            text = lambda x: "".join(
                f'<text x="{x + 13}" y="{slot["y"] + 21 + n * LINE}" class="msg" fill="{colour}">{escape(line)}</text>'
                for n, line in enumerate(lines)
            )
            x, parts = bubble(person, slot["y"], width, height, text)
            if i:
                tag_x, anchor = (x - 6, "end") if person == me else (x + width + 6, "start")
                parts += f'<text x="{tag_x}" y="{slot["y"] + height - 8}" class="edited" text-anchor="{anchor}">edited</text>'
            body.append(show(version["at"], until, parts, slide=not i))
        if slot["first"]:
            body.append(show(slot["step"]["at"], end - FADE, heading(person, slot), slide=True))
        # A reaction hangs off the bottom edge of the bubble it is given to.
        for reaction in slot["reactions"]:
            x = W - PAD - AVATAR - 8 - 46 if person == me else PAD + AVATAR + 8 + 12
            y = slot["y"] + slot["height"] - 8
            chip = (
                f'<rect x="{x}" y="{y}" width="34" height="22" rx="11" fill="#ffffff" stroke="#d1d5db"/>'
                f'<text x="{x + 17}" y="{y + 16}" class="emoji" text-anchor="middle">{escape(reaction["emoji"])}</text>'
            )
            body.append(show(reaction["at"], end - FADE, chip, slide=True))

    # A typing indicator sits where that person's next message will appear, or failing that, where anyone's will.
    for step in steps:
        if "typing" not in step:
            continue
        person = step["typing"]
        until = step["at"] + step["for"]
        later = [s for s in slots if s["step"]["at"] >= until - 0.01]
        slot = next((s for s in later if s["step"]["message"] == person), later[0])

        def dots(x):
            fill = "#dbeafe" if person == me else "#6b7280"
            return "".join(
                f'<circle class="dot d{i}" cx="{x + 18 + i * 11}" cy="{slot["y"] + 17}" r="3.5" fill="{fill}"/>' for i in range(3)
            )

        parts = bubble(person, slot["y"], 58, 34, dots)[1]
        if slot["first"] and slot["step"]["message"] == person:
            parts += heading(person, slot)
        body.append(show(step["at"], until, parts))

    # The strip under the chat shows what the intake is doing and which timer is running.
    states = [s for s in steps if "intake" in s]
    for i, step in enumerate(states):
        until = states[i + 1]["at"] if i + 1 < len(states) else end - FADE
        fill, ink = PILLS[step["intake"]]
        width = len(step["intake"]) * 7.6 + 22
        parts = (
            f'<rect x="76" y="{strip_y + 10}" width="{width}" height="24" rx="12" fill="{fill}"/>'
            f'<text x="{76 + width / 2}" y="{strip_y + 26.5}" class="pill" fill="{ink}" text-anchor="middle">{step["intake"]}</text>'
            f'<text x="{76 + width + 10}" y="{strip_y + 26.5}" class="note">{escape(step.get("note", ""))}</text>'
        )
        body.append(show(step["at"], until, parts))

    for step in steps:
        if "timer" not in step:
            continue
        start, until = step["at"], step["at"] + step["for"]
        bar_x = PAD + len(step["timer"]) * 4.9 + 8
        bar_w = W - bar_x - PAD
        track = (
            f'<rect x="{bar_x}" y="{strip_y + 44}" width="{bar_w}" height="6" rx="3" fill="#e5e7eb"/>'
            f'<text x="{PAD}" y="{strip_y + 51}" class="timer">{escape(step["timer"])}</text>'
        )
        if frame is not None:
            done = min(1, max(0, (local - start) / step["full"]))
            fill = f'<rect x="{bar_x}" y="{strip_y + 44}" width="{bar_w * done:.1f}" height="6" rx="3" fill="#f59e0b"/>'
        else:
            k = next(ids)
            a, b = 100 * (t0 + start) / total, 100 * (t0 + until) / total
            reached = step["for"] / step["full"]
            css.append(
                f"@keyframes t{k}{{0%,{a:.3f}%{{transform:scaleX(0)}}{b:.3f}%,100%{{transform:scaleX({reached:.3f})}}}}"
                f".t{k}{{transform-origin:{bar_x}px 0;transform:scaleX(0);animation:t{k} {total}s linear infinite}}"
            )
            fill = f'<rect class="t{k}" x="{bar_x}" y="{strip_y + 44}" width="{bar_w}" height="6" rx="3" fill="#f59e0b"/>'
        body.append(show(start, until, track + fill))

    return "".join(body), css


def document(title, inner, css, height):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {height}" width="{W}" height="{height}" role="img">'
        f"<title>{escape(title)}</title><style>{STYLE}{''.join(css)}</style>"
        f'<rect x="0.5" y="0.5" width="{W - 1}" height="{height - 1}" rx="12" fill="#ffffff" stroke="#d1d5db"/>'
        f'<clipPath id="card"><rect width="{W}" height="{height}" rx="12"/></clipPath><g clip-path="url(#card)">'
        f"{inner}</g></svg>\n"
    )


def storyboard(board, frame):
    slots, chat_bottom = layout(board)
    inner, css = render(board, 0, board["end"], frame, slots, chat_bottom)
    return document(board["title"], inner, css, chat_bottom + STRIP)


def compilation(spec, frame):
    boards = [yaml.safe_load((DEMOS / "storyboards" / f"{name}.yaml").read_text()) for name in spec["scenes"]]
    layouts = [layout(board) for board in boards]
    chat_bottom = max(bottom for _, bottom in layouts)
    total = sum(board["end"] for board in boards)
    css = []
    body = [f'<rect x="0" y="0" width="{W}" height="{BAND}" fill="#1f2328"/>']
    t0 = 0
    for n, (board, (slots, _)) in enumerate(zip(boards, layouts), 1):
        inner, scene_css = render(board, t0, total, frame, slots, chat_bottom)
        css += scene_css
        scene = (
            f'<text x="{PAD}" y="20" class="scene">{n} / {len(boards)} · {escape(board["title"])}</text>'
            f'<g transform="translate(0,{BAND})">{inner}</g>'
        )
        body.append(shown(css, total, frame, t0, t0 + board["end"], scene))
        t0 += board["end"]
    return document(spec["title"], "".join(body), css, BAND + chat_bottom + STRIP)


args = sys.argv[1:]
frame = None
if "--frame" in args:
    at = args.index("--frame")
    frame = float(args[at + 1])
    del args[at : at + 2]
paths = [Path(a) for a in args] or [*sorted((DEMOS / "storyboards").glob("*.yaml")), DEMOS / "overview.yaml"]
for path in paths:
    spec = yaml.safe_load(path.read_text())
    svg = compilation(spec, frame) if "scenes" in spec else storyboard(spec, frame)
    if frame is not None:
        sys.stdout.write(svg)
    else:
        out = DEMOS / f"{path.stem}.svg"
        out.write_text(svg)
        print(out)
