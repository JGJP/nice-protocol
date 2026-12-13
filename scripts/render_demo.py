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
CHAR = 7.0
FADE = 0.6
PILL_CHAR = 7.5
INK, PAPER, LAYER, RULE, INK2, MUTE, FAINT = "#141414", "#FFFFFF", "#F3F3F1", "#E2E2DF", "#3A3A3A", "#6E6E6B", "#A9A9A5"
# Decisions differ by outline and fill, never by hue, like the .d classes on the site.
PILLS = {
    "idle": {"text": MUTE},
    "wait": {"text": INK, "stroke": INK, "dash": "3 2"},
    "dispatch": {"text": PAPER, "fill": INK, "stroke": INK},
    "ignore": {"text": MUTE, "stroke": RULE, "strike": True},
    "prompt": {"text": INK, "stroke": INK},
    "judgement": {"text": INK, "fill": LAYER, "stroke": INK, "dash": "1 2"},
    "notification": {"text": INK, "stroke": INK2, "width": 3},
}
SANS = "font-family:'IBM Plex Sans',system-ui,-apple-system,'Segoe UI',Helvetica,Arial,sans-serif"
MONO = "font-family:'IBM Plex Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace"
STYLE = (
    f"text{{{SANS}}}"
    f".title{{{MONO};font-size:12px;font-weight:500;letter-spacing:.1em;fill:{INK}}}"
    f".scene{{font-size:13px;font-weight:500;fill:{PAPER}}}.num{{{MONO};font-size:11px;letter-spacing:.08em;fill:{FAINT}}}"
    ".msg{font-size:14px}"
    f".name{{{MONO};font-size:10px;font-weight:500;letter-spacing:.06em;fill:{MUTE}}}"
    f".initial{{{MONO};font-size:12px;font-weight:500}}"
    f".caption{{{MONO};font-size:10px;font-weight:500;letter-spacing:.1em;fill:{MUTE}}}"
    f".pill{{{MONO};font-size:11px;font-weight:500;letter-spacing:.08em}}.note{{font-size:12px;fill:{INK2}}}"
    f".timer{{{MONO};font-size:9px;letter-spacing:.06em;fill:{MUTE}}}"
    f".edited{{{MONO};font-size:9px;letter-spacing:.06em;fill:{MUTE}}}.emoji{{font-size:13px}}"
    "@keyframes dot{0%,60%,100%{opacity:.2}30%{opacity:1}}"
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
    css = []
    local = None if frame is None else frame - t0

    def show(start, until, inner, slide=False):
        return shown(css, total, frame, t0 + start, t0 + until, inner, slide)

    def avatar(person, y):
        info = people[person]
        x = W - PAD - AVATAR if person == me else PAD
        if info["kind"] == "agent":
            box = f'<rect x="{x}" y="{y}" width="{AVATAR}" height="{AVATAR}" fill="{INK}"/>'
            label, ink = "AI", PAPER
        else:
            box = f'<rect x="{x + 0.5}" y="{y + 0.5}" width="{AVATAR - 1}" height="{AVATAR - 1}" fill="{PAPER}" stroke="{INK}"/>'
            label, ink = info["name"][:2].upper(), INK
        return box + f'<text x="{x + AVATAR / 2}" y="{y + 18}" class="initial" fill="{ink}" text-anchor="middle">{escape(label)}</text>'


    def bubble(person, y, width, height, inner):
        x = W - PAD - AVATAR - 8 - width if person == me else PAD + AVATAR + 8
        fill = INK if person == me else PAPER
        return x, f'<rect x="{x}" y="{y}" width="{width}" height="{height}" fill="{fill}"/>{inner(x)}'

    def heading(person, slot):
        info = people[person]
        label = f'{escape(info["name"].upper())} · {info["kind"].upper()}'
        if person == me:
            name = f'<text x="{W - PAD - AVATAR - 8}" y="{slot["label_y"] + 11}" class="name" text-anchor="end">{label}</text>'
        else:
            name = f'<text x="{PAD + AVATAR + 8}" y="{slot["label_y"] + 11}" class="name">{label}</text>'
        return name + avatar(person, slot["y"])

    strip_y = chat_bottom
    body = [
        f'<rect x="0" y="{HEADER}" width="{W}" height="{strip_y - HEADER}" fill="{LAYER}"/>'
        f'<rect x="0" y="0" width="{W}" height="{HEADER}" fill="{PAPER}"/><line x1="0" y1="{HEADER - 0.5}" x2="{W}" y2="{HEADER - 0.5}" stroke="{RULE}"/>'
        f'<text x="{PAD}" y="26" class="title">{escape(board["room"].upper())}</text>'
        + "".join(f'<rect x="{W - PAD - 25 + i * 7}" y="20" width="4" height="4" fill="{INK}" opacity="{o}"/>' for i, o in enumerate((1, .6, .35, .15)))
        + f'<rect x="0" y="{strip_y}" width="{W}" height="{STRIP}" fill="{PAPER}"/>'
        f'<line x1="0" y1="{strip_y + 0.5}" x2="{W}" y2="{strip_y + 0.5}" stroke="{RULE}"/>'
        f'<text x="{PAD}" y="{strip_y + 26}" class="caption">INTAKE</text>'
    ]

    for slot in slots:
        person = slot["step"]["message"]
        colour = PAPER if person == me else INK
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
                parts += f'<text x="{tag_x}" y="{slot["y"] + height - 8}" class="edited" text-anchor="{anchor}">EDITED</text>'
            body.append(show(version["at"], until, parts, slide=not i))
        if slot["first"]:
            body.append(show(slot["step"]["at"], end - FADE, heading(person, slot), slide=True))
        # A reaction hangs off the bottom edge of the bubble it is given to.
        for reaction in slot["reactions"]:
            x = W - PAD - AVATAR - 8 - 46 if person == me else PAD + AVATAR + 8 + 12
            y = slot["y"] + slot["height"] - 8
            chip = (
                f'<rect x="{x + 0.5}" y="{y + 0.5}" width="33" height="21" fill="{PAPER}" stroke="{RULE}"/>'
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
            fill = PAPER if person == me else INK
            return "".join(
                f'<rect class="dot d{i}" x="{x + 16 + i * 10}" y="{slot["y"] + 14.5}" width="5" height="5" fill="{fill}"/>' for i in range(3)
            )

        parts = bubble(person, slot["y"], 58, 34, dots)[1]
        if slot["first"] and slot["step"]["message"] == person:
            parts += heading(person, slot)
        body.append(show(step["at"], until, parts))

    # The strip under the chat shows what the intake is doing and which timer is running.
    states = [s for s in steps if "intake" in s]
    for i, step in enumerate(states):
        until = states[i + 1]["at"] if i + 1 < len(states) else end - FADE
        look = PILLS[step["intake"]]
        label = step["intake"].upper()
        text_w = len(label) * PILL_CHAR
        boxed = "stroke" in look or "fill" in look
        width = text_w + 16 if boxed else text_w
        sw = look.get("width", 1)
        parts = ""
        if boxed:
            dash = f' stroke-dasharray="{look["dash"]}"' if "dash" in look else ""
            parts += (
                f'<rect x="{76 + sw / 2}" y="{strip_y + 11 + sw / 2}" width="{width - sw}" height="{22 - sw}" '
                f'fill="{look.get("fill", "none")}" stroke="{look["stroke"]}" stroke-width="{sw}"{dash}/>'
            )
        parts += f'<text x="{76 + width / 2}" y="{strip_y + 26}" class="pill" fill="{look["text"]}" text-anchor="middle">{label}</text>'
        if look.get("strike"):
            parts += f'<line x1="{76 + width / 2 - text_w / 2}" y1="{strip_y + 22}" x2="{76 + width / 2 + text_w / 2 - 1}" y2="{strip_y + 22}" stroke="{look["text"]}"/>'
        parts += f'<text x="{76 + width + 10}" y="{strip_y + 26}" class="note">{escape(step.get("note", ""))}</text>'
        body.append(show(step["at"], until, parts))

    for step in steps:
        if "timer" not in step:
            continue
        start, until = step["at"], step["at"] + step["for"]
        bar_x = PAD + len(step["timer"]) * 5.95 + 10
        bar_w = W - bar_x - PAD
        track = (
            f'<rect x="{bar_x}" y="{strip_y + 46}" width="{bar_w}" height="2" fill="{RULE}"/>'
            f'<text x="{PAD}" y="{strip_y + 50}" class="timer">{escape(step["timer"].upper())}</text>'
        )
        if frame is not None:
            done = min(1, max(0, (local - start) / step["full"]))
            fill = f'<rect x="{bar_x}" y="{strip_y + 46}" width="{bar_w * done:.1f}" height="2" fill="{INK}"/>'
        else:
            k = next(ids)
            a, b = 100 * (t0 + start) / total, 100 * (t0 + until) / total
            reached = step["for"] / step["full"]
            css.append(
                f"@keyframes t{k}{{0%,{a:.3f}%{{transform:scaleX(0)}}{b:.3f}%,100%{{transform:scaleX({reached:.3f})}}}}"
                f".t{k}{{transform-origin:{bar_x}px 0;transform:scaleX(0);animation:t{k} {total}s linear infinite}}"
            )
            fill = f'<rect class="t{k}" x="{bar_x}" y="{strip_y + 46}" width="{bar_w}" height="2" fill="{INK}"/>'
        body.append(show(start, until, track + fill))

    return "".join(body), css


def document(title, inner, css, height):
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {height}" width="{W}" height="{height}" role="img">'
        f"<title>{escape(title)}</title><style>{STYLE}{''.join(css)}</style>"
        f'<rect width="{W}" height="{height}" fill="{PAPER}"/>{inner}'
        f'<rect x="0.5" y="0.5" width="{W - 1}" height="{height - 1}" fill="none" stroke="{RULE}"/></svg>\n'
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
    body = [f'<rect x="0" y="0" width="{W}" height="{BAND}" fill="{INK}"/>']
    t0 = 0
    for n, (board, (slots, _)) in enumerate(zip(boards, layouts), 1):
        inner, scene_css = render(board, t0, total, frame, slots, chat_bottom)
        css += scene_css
        scene = (
            f'<text x="{PAD}" y="19.5" class="num">{n:02d}/{len(boards):02d}</text>'
            f'<text x="{PAD + 52}" y="20" class="scene">{escape(board["title"])}</text>'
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
