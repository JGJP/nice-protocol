// Plays the spec's storyboards (scenes.js) as live chats with the intake's decisions underneath.
(() => {
  const LABEL = { idle: 'IDLE', wait: 'WAIT', dispatch: 'DISPATCH', ignore: 'IGNORE', prompt: 'PROMPT', judgement: 'JUDGE', notification: 'NOTIFY' }
  const PAUSE = 2.4
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || location.search.includes('still')
  const el = (tag, cls, text) => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text != null) e.textContent = text
    return e
  }
  // Text with each @mention wrapped so it can be highlighted.
  const said = text => {
    const f = document.createDocumentFragment()
    text.split(/(@[\w-]+)/).forEach((part, i) => f.append(i % 2 ? el('span', 'mention', part) : part))
    return f
  }
  const dots = () => { const d = el('span', 'dots'); for (let i = 0; i < 3; i++) d.append(el('i')); return d }

  function mount(fig) {
    // data-scenes lists the scenes to cycle through; the first is data-scene.
    const order = (fig.dataset.scenes || fig.dataset.scene).split(',')
    const withLog = fig.hasAttribute('data-log')
    const cap = fig.querySelector('figcaption .cap')
    let k = 0, board, people, steps
    function load(i) {
      k = i % order.length
      board = window.NICE_SCENES[order[k]]
      people = board.participants
      steps = board.steps.map((s, i) => ({ ...s, i })).sort((a, b) => a.at - b.at || a.i - b.i)
    }
    load(0)

    fig.classList.add('scene')
    const chat = el('div', 'chat')
    const head = el('div', 'room')
    head.append(el('span', null, board.room), el('span', 'clock', '0.0s'))
    const msgs = el('div', 'msgs')
    chat.append(head, msgs)
    const intake = el('div', 'intake')
    const now = el('div', 'now')
    const chip = el('span', 'd')
    const note = el('span', 'note')
    now.append(chip, note)
    const timer = el('div', 'timer')
    const tlabel = el('span', 'tl')
    const track = el('span', 'track')
    const bar = el('i')
    track.append(bar)
    timer.append(tlabel, track)
    intake.append(el('div', 'cap', 'Intake'), now, timer)
    const log = withLog ? el('div', 'log') : null
    if (log) intake.append(log)
    fig.prepend(chat, intake)

    let t0, next, raf, byId, typing, clock, running = false

    function reset() {
      msgs.replaceChildren(); log?.replaceChildren()
      chip.className = 'd'; chip.textContent = ''; note.textContent = ''
      timer.classList.remove('on')
      next = 0; byId = {}; typing = new Map(); clock = null
    }

    function who(id) {
      const p = people[id]
      const row = el('div', 'msg' + (id === board.self ? ' self' : '') + (p.kind === 'agent' ? ' agent' : ''))
      if (id !== board.self) row.append(el('div', 'who', p.name))
      return row
    }

    function apply(s, instant) {
      if ('message' in s) {
        typing.get(s.message)?.row.remove(); typing.delete(s.message)
        const row = who(s.message)
        const bub = el('div', 'bub')
        bub.append(said(s.text))
        row.append(bub)
        if (s.id) byId[s.id] = bub
        if (instant) row.classList.add('on')
        msgs.append(row)
        if (!instant) requestAnimationFrame(() => row.classList.add('on'))
      } else if ('typing' in s) {
        typing.get(s.typing)?.row.remove()
        const row = who(s.typing)
        const bub = el('div', 'bub typing'); bub.append(dots()); row.append(bub)
        row.classList.add('on')
        msgs.append(row)
        typing.set(s.typing, { row, until: s.at + s.for })
      } else if ('edit' in s) {
        const bub = byId[s.edit]
        if (bub) { bub.replaceChildren(said(s.text)); bub.append(el('span', 'edited', 'edited')); bub.classList.add('flash') }
      } else if ('reaction' in s) {
        const bub = byId[s.to]
        if (bub) bub.parentNode.append(el('span', 'react', s.emoji))
      } else if ('intake' in s) {
        chip.className = 'd ' + s.intake; chip.textContent = LABEL[s.intake] || s.intake.toUpperCase()
        note.textContent = s.note
        if (s.intake !== 'wait' && s.intake !== 'judgement') timer.classList.remove('on')
        if (log && s.intake !== 'idle') {
          const line = el('div')
          const d = el('span', 'd ' + s.intake, LABEL[s.intake])
          line.append(el('span', 't', s.at.toFixed(1) + 's'), d, el('span', null, s.note))
          log.append(line)
        }
      } else if ('timer' in s) {
        clock = { at: s.at, for: s.for, full: s.full }
        tlabel.textContent = s.timer
        timer.classList.add('on')
      }
    }

    function draw(t) {
      while (next < steps.length && steps[next].at <= t) apply(steps[next], steps[next++].at === 0)
      for (const [id, ty] of typing) if (t >= ty.until) { ty.row.remove(); typing.delete(id) }
      if (clock) {
        const left = Math.max(0, clock.at + clock.for - t)
        bar.style.width = (100 * left / clock.full) + '%'
        if (left === 0 && t > clock.at + clock.for + 0.6) { timer.classList.remove('on'); clock = null }
      }
      head.lastChild.textContent = Math.min(t, board.end).toFixed(1) + 's'
    }

    function frame(ms) {
      if (t0 == null) t0 = ms
      const t = (ms - t0) / 1000
      if (t > board.end + PAUSE) { if (order.length > 1) show(k + 1); reset(); t0 = ms; draw(0) } else draw(t)
      raf = requestAnimationFrame(frame)
    }

    function show(i) {
      load(i)
      head.firstChild.textContent = board.room
      if (cap) cap.textContent = 'Live · ' + board.title
      fig.setAttribute('aria-label', 'Example: ' + board.title)
    }

    function play() { if (running) return; running = true; reset(); t0 = null; raf = requestAnimationFrame(frame) }
    function stop() { running = false; cancelAnimationFrame(raf) }

    if (order.length > 1) show(0)
    reset()
    const at = new URLSearchParams(location.search).get('at')
    if (at) { draw(+at * board.end); return }
    if (still) { draw(board.end); return }
    draw(0)
    new IntersectionObserver(([e]) => e.isIntersecting ? play() : stop(), { threshold: 0.35 }).observe(fig)
    fig.querySelector('.replay')?.addEventListener('click', () => { stop(); play() })
  }

  document.querySelectorAll('[data-scene]').forEach(mount)
})()
