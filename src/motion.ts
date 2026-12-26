import { pairCount } from './team'
import gsap from 'gsap'
import { prepareText } from './typing'

type Point = { x: number; y: number }
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const smooth = (v: number) => {
  const t = clamp(v)
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, p: number) => a + (b - a) * p
function travel(from: Point, to: Point, p: number) {
  const t = smooth(p)
  return { x: mix(from.x, to.x, t), y: mix(from.y, to.y, t) }
}
export function counterAt(total: number, p: number) {
  return String(Math.max(1, Math.ceil(total * clamp(p)))).padStart(2, '0')
}
export function ringPoint(index: number, radius: number) {
  const angle = ((index + 0.5) * Math.PI) / pairCount - Math.PI / 2
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, angle }
}

// A staggered cluster above the return button. The offsets describe
// label centres, so long and short names share the same column spacing.
export function landingPoint(i: number, mobile: boolean) {
  const row = Math.floor(i / 3)
  const col = (i % 3) - 1
  return {
    x: col * (mobile ? 74 : 94) + [-6, 7, -8, 5][row],
    y:
      -(mobile ? 37 : 43) -
      (3 - row) * (mobile ? 24 : 29) +
      col * (row % 2 ? -3 : 3),
  }
}
function seedPoint(i: number, width: number, height: number) {
  const offset = ringPoint(i, 53)
  return { x: width / 2 + offset.x, y: height / 2 + offset.y }
}

// The first release drew one marquee across the word while the
// original warm highlight crossed the already revealed letters.
const sweep = gsap.parseEase('power2.inOut')
function intro() {
  const tl = gsap.timeline({ paused: true })
  tl.set('.shine', { opacity: 0.72 })
    .fromTo(
      '.headline',
      { clipPath: 'inset(0% 100% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        duration: 1,
        ease: 'power2.inOut',
        clearProps: 'clipPath',
      },
      0.38,
    )
    .fromTo(
      '#shine',
      { attr: { x1: '-1', x2: '0' } },
      { attr: { x1: '1', x2: '2' }, duration: 1.15, ease: 'sine.inOut' },
      0.75,
    )
    .set('.shine', { opacity: 0 })
  return tl
}
const outerAgent = pairCount - 1
const outerEnd = 1.45
const heroOrder = [
  0.14,
  0.41,
  0.55,
  0.79,
  outerEnd,
  1,
  0.65,
  0.84,
  1.03,
  1.35,
  1.52,
]
const assignments = [1, 2, 3, 4, outerAgent, 2, 0, 1, 3, 4, 5]
type Target = Point & { angle: number; active: boolean }

export function dragBox(
  origin: Point,
  width: number,
  height: number,
  progress: number,
) {
  const d = clamp(progress)
  return {
    x: origin.x,
    y: origin.y,
    width: width * d,
    height: height * d,
    tip: { x: origin.x + width * d, y: origin.y + height * d },
  }
}
function paint(
  frame: HTMLElement,
  box: ReturnType<typeof dragBox>,
  opacity: number,
) {
  const style = frame.style
  style.transform = `translate3d(${box.x}px,${box.y}px,0)`
  style.width = box.width + 'px'
  style.height = box.height + 'px'
  style.opacity = String(opacity)
}

// Independent phases and periods keep the paths from turning in unison.
export function drift(i: number, t: number, width: number, height: number) {
  const marginX = Math.min(62, width * 0.105)
  const marginY = Math.min(115, height * 0.18)
  const u = 0.5 + 0.5 * Math.sin(i * 2.4 + t * (0.103 + (i % 4) * 0.014))
  const v = 0.5 + 0.5 * Math.sin(i * 4.05 + 1.7 + t * (0.174 + (i % 5) * 0.019))
  return {
    x: mix(marginX, width - marginX, u),
    y: mix(marginY, height - marginY, v),
  }
}
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
export function glide(
  from: Point,
  to: Point,
  dt: number,
  rate: number,
  speed: number,
) {
  const p = Math.min(
    1 - Math.exp(-rate * dt),
    (speed * dt) / Math.max(0.01, distance(from, to)),
  )
  return { x: mix(from.x, to.x, p), y: mix(from.y, to.y, p) }
}
export function anticipation(top: number, height: number) {
  return smooth((1.42 - top / height) / 0.54)
}
function job(
  el: HTMLElement,
  frame: HTMLElement,
  now: number,
  hero: boolean,
  pair: number,
  positions: Point[],
) {
  const drawer = positions[pair],
    writer = positions[pair + pairCount]
  const strip = el.id === 'tool-strip'
  const photo = el.matches('.portrait,.art,.casual')
  const image = photo ? el.querySelector<HTMLElement>('img,.cover')! : null
  const text = strip
    ? null
    : prepareText(el, CSS.highlights?.get('pending') ?? null)
  const count = el.querySelector('b')
  const n = Number(count?.textContent)
  const icon = el.querySelector('svg')
  const iconBox = icon?.getBoundingClientRect()
  const root = el.getBoundingClientRect()
  const ix = (iconBox?.left ?? 0) - root.left + (iconBox?.width ?? 0) * 0.6
  const iy = (iconBox?.top ?? 0) - root.top + (iconBox?.height ?? 0) * 0.75
  const heading = el.matches('h1,h2')
  const draw = hero ? 0.37 : 0.52
  const start = hero
    ? 0.32 +
      0.36 * clamp(distance(drawer, root) / Math.max(innerWidth, innerHeight))
    : Math.min(
        1.15,
        0.39 +
          (distance(drawer, root) / Math.max(innerWidth, innerHeight)) * 0.94,
      )
  const handoff = start + draw + (hero ? 0.08 : 0.14)
  const duration = !text
    ? 0.95
    : photo
      ? 0.65
      : count
        ? n > 5
          ? 1.36
          : 0.87
        : heading
          ? hero
            ? 0.87
            : 1.09
          : Math.min(
              2.0,
              Math.max(hero ? 0.57 : 0.8, text.count * (hero ? 0.029 : 0.018)),
            )
  const total = handoff + duration + 0.15
  let drawerDone = false
  let opened = false
  function finish() {
    frame.style.opacity = '0'
    el.removeAttribute('data-wait')
    el.style.removeProperty('opacity')
    image?.style.removeProperty('translate')
    image?.style.removeProperty('scale')
    if (icon) {
      icon.style.removeProperty('opacity')
      icon.style.removeProperty('scale')
    }
    if (count) count.textContent = String(n).padStart(2, '0')
    text?.release()
    if (strip) el.style.removeProperty('clip-path')
  }
  return {
    el,
    pair,
    finish,
    step(
      time: number,
      r: DOMRect,
      move: (id: number, to: Point) => void,
      placeIcon: (point: Point, progress: number) => void,
    ) {
      const t = time - now
      const left = r.left - 5,
        top = r.top - 4,
        w = r.width + 10,
        h = r.height + 8
      if (r.bottom < 60 || r.top > innerHeight + 60) return true
      const d = smooth((t - start) / draw)
      const p = clamp((t - handoff) / duration)
      const ink = text?.advance(p) ?? {
        x: r.width * smooth(p),
        y: r.height * 0.55,
      }
      const box = dragBox({ x: left, y: top }, w, h, d)
      if (d > 0) paint(frame, box, clamp((total - t) / 0.22))
      if (!drawerDone) {
        move(pair, travel(drawer, box.tip, t / start))
        drawerDone = d === 1
      }
      if (icon && t >= handoff) {
        placeIcon({ x: r.left + ix, y: r.top + iy }, p / 0.5)
      }
      const pt = photo
        ? {
            x: left + w * (0.22 + 0.6 * smooth(p)),
            y: top + h * (0.19 + 0.52 * p),
          }
        : { x: r.left + ink.x, y: r.top + ink.y }
      move(pair + pairCount, travel(writer, pt, (t - 0.08) / (handoff - 0.08)))
      if (t >= handoff - 0.045) {
        if (!opened) {
          el.removeAttribute('data-wait')
          opened = true
        }
        if (strip)
          el.style.clipPath = 'inset(0 ' + (100 - 100 * smooth(p)) + '% 0 0)'
        if (image) {
          el.style.opacity = String(smooth(p * 1.36))
          if (el.matches('.portrait'))
            image.style.translate = '0 ' + (1 - smooth(p)) * 46 + 'px'
          else image.style.scale = String(0.94 + 0.06 * smooth(p))
        }
        if (icon) {
          const appear = smooth((p - 0.48) * 3.8)
          icon.style.opacity = String(appear)
          icon.style.scale = String(0.25 + 0.75 * appear)
        }
        if (count) {
          const next = counterAt(n, p)
          if (count.textContent !== next) count.textContent = next
        }
      }
      return t >= total
    },
  }
}

export function choreograph(layer: HTMLElement, playIntro: boolean) {
  const pointers = Array.from(layer.querySelectorAll<HTMLElement>('.pointer'))
  const frames = Array.from(
    layer.querySelectorAll<HTMLElement>('.selection:not(.title-frame)'),
  )
  const hero = document.getElementById('home')!
  const rally = document.querySelector<HTMLElement>('.rally')!
  const targets = Array.from(
    document.querySelectorAll<HTMLElement>('[data-build]'),
  )
  const queue = new Map<HTMLElement, number>()
  const jobs = new Map<number, ReturnType<typeof job>>()
  const hidden = typeof Highlight !== 'undefined' ? new Highlight() : null
  if (hidden) CSS.highlights.set('pending', hidden)
  const title = playIntro ? intro() : null
  const origin = performance.now()
  const elapsed = () => (performance.now() - origin) / 1000
  const headline = hero.querySelector<HTMLElement>('.headline')!
  const portrait = hero.querySelector<HTMLElement>('.portrait')!
  const staging = new Map<HTMLElement, number>()
  const icons = new Map<HTMLElement, { id: number; from: Point }>()
  const waiting = new Set<HTMLElement>()
  let dirty = true
  let lastScroll = 0
  let nearby: HTMLElement[] = []
  const labels = pointers.map((p) => p.querySelector('span')!)
  const labelWidths = labels.map((p) => p.offsetWidth)
  const labelHeights = labels.map((p) => p.offsetHeight)
  const obstacles = [
    ...document.querySelectorAll<HTMLElement>(
      '.intro > *, .metrics a, .base > *, .agent-dock, .section-head > *, .info, #engineering a, #engineering h3, .about-grid p, .about-grid h2, .practice-title, .practice li, .tools-head, #tool-strip, #experience h2, details, .contact-inner > :not(.rally),footer',
    ),
  ]
  type Area = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>
  const obstaclesInView: Area[] = []
  const rects = new Map<HTMLElement, DOMRect>()
  function bounds(el: HTMLElement) {
    let r = rects.get(el)
    if (!r) {
      r = el.getBoundingClientRect()
      rects.set(el, r)
    }
    return r
  }
  const offsets = pointers.map(() => ({
    dx: NaN,
    dy: NaN,
    angle: NaN,
    seed: NaN,
    slot: -1,
  }))
  const marquee = layer.querySelector<HTMLElement>('.title-frame')!
  const seeds = pointers.map((_, i) =>
    seedPoint(i, document.documentElement.clientWidth, innerHeight),
  )
  const locations: Point[] = seeds.map((seed, i) =>
    playIntro ? seed : drift(i, 0, innerWidth, innerHeight),
  )
  const arrivals = new Map<
    number,
    { start: number; from: Point; duration: number }
  >()
  let nextArrival = 0
  let raf = 0,
    last = origin,
    settled = false
  let previousWidth = innerWidth
  targets.forEach((el, i) => {
    if (hero.contains(el)) {
      if (!playIntro || !el.offsetWidth) return
      queue.set(el, heroOrder[i])
    } else if (el.getBoundingClientRect().bottom < 60) return
    else waiting.add(el)
    el.dataset.wait = ''
  })
  hero.classList.remove('preparing')
  layer.style.visibility = 'visible'
  function settle(el: HTMLElement) {
    waiting.delete(el)
    staging.delete(el)
    icons.delete(el)
    queue.delete(el)
    el.removeAttribute('data-wait')
    for (const [id, j] of jobs)
      if (j.el === el) {
        j.finish()
        jobs.delete(id)
      }
  }
  function focus(e: Event) {
    const node = e.target as HTMLElement
    const parent = node.closest<HTMLElement>('[data-build],.project')
    if (!parent) return
    settle(parent)
    parent.querySelectorAll<HTMLElement>('[data-build]').forEach(settle)
  }
  function wake() {
    dirty = true
    if (!raf) raf = requestAnimationFrame(tick)
  }
  function onScroll() {
    lastScroll = elapsed()
    wake()
  }
  function tick(stamp: number) {
    raf = 0
    // Use the display clock for both the timeline and the motion integrator.
    // Process every refresh, including 60, 90 and high-refresh panels.
    const t = Math.max(0, (stamp - origin) / 1000)
    if (title && title.progress() < 1) title.time(t)
    const dt = Math.max(0.001, Math.min(0.1, (stamp - last) / 1000))
    last = stamp
    const width = document.documentElement.clientWidth,
      height = innerHeight
    const mobile = width <= 760
    // Read geometry before drawing any frames. Static page bounds stay
    // valid until scrolling, resizing or expanding a section.
    if (dirty) {
      rects.clear()
      obstaclesInView.length = 0
      const face = bounds(portrait)
      obstaclesInView.push({
        left: face.left + face.width * 0.3,
        right: face.right - face.width * 0.3,
        top: face.top,
        bottom: face.top + face.height * 0.56,
      })
      for (const el of obstacles) {
        const r = bounds(el)
        if (r.width && r.bottom > 0 && r.top < height) obstaclesInView.push(r)
      }
      dirty = false
      nearby = []
      let stagger = 0
      for (const el of waiting) {
        const box = bounds(el)
        if (box.bottom < 60 || !box.width) {
          settle(el)
          continue
        }
        if (box.top <= height * 0.88) {
          if (!queue.has(el))
            queue.set(
              el,
              Math.max(playIntro && scrollY < 24 ? 2.85 : 0, t + 0.05) +
                Math.min(stagger++ * 0.13, 0.65),
            )
        } else {
          queue.delete(el)
          if (box.top < height * 1.42 && scrollY > 0) nearby.push(el)
          else staging.delete(el)
        }
      }
    }
    // The return control scales in and hovered cards may translate.
    const end = arrivals.size ? rally.getBoundingClientRect() : bounds(rally)
    for (const { el } of jobs.values())
      rects.set(el, el.getBoundingClientRect())
    const atContact = end.top > 60 && end.bottom < height - (mobile ? 85 : 70)
    rally.classList.toggle('ready', atContact)
    if (!atContact) {
      arrivals.clear()
      nextArrival = t
    }
    const destinations: Target[] = locations.map((pos, i) => {
      if (playIntro && t < 0.48) {
        const end = drift(i, 0, width, height)
        const p = clamp((t - 0.006 * (i % 6)) / 0.44)
        return {
          ...travel(seeds[i], end, 1 - (1 - p) ** 2),
          active: true,
          angle: 0.78,
        }
      }
      const goal = drift(i, t, width, height)
      // Keep some breathing room even where independent paths cross.
      for (const other of locations) {
        const separation = distance(pos, other)
        const radius = mobile ? 48 : 92
        if (separation > 0 && separation < radius) {
          const push = ((radius - separation) * 2) / separation
          goal.x += (pos.x - other.x) * push
          goal.y += (pos.y - other.y) * push
        }
      }
      goal.x = Math.max(24, Math.min(width - 24, goal.x))
      goal.y = Math.max(62, Math.min(height - 36, goal.y))
      const launch = playIntro && t < 1.25
      const point = glide(
        pos,
        goal,
        dt,
        launch ? 2.3 : 0.56,
        launch ? width * 0.65 : Math.min(105, Math.max(54, width * 0.078)),
      )
      return { ...point, angle: 0.78, active: false }
    })
    function aim(id: number, to: Point, angle = 0.78) {
      destinations[id] = { ...to, angle, active: true }
    }
    // The UI agent drags the full canvas first, then reuses its frame for
    // the second role line. Design draws the independent word marquee.
    const outer = title && t < outerEnd
    if (outer) {
      const pad = mobile ? 8 : 14
      const d = smooth((t - 0.42) / 0.87)
      const box = dragBox(
        { x: pad, y: pad },
        width - 2 * pad,
        height - 2 * pad,
        d,
      )
      const tip = travel(seeds[outerAgent], box.tip, t / 0.38)
      aim(outerAgent, tip, tip.y > height - 45 ? -2.36 : 0.78)
      paint(frames[outerAgent], box, d > 0 ? clamp((outerEnd - t) / 0.16) : 0)
    } else if (!jobs.has(outerAgent)) {
      frames[outerAgent].style.opacity = '0'
    }
    const drawing = title && t < 1.47
    if (drawing) {
      const r = bounds(headline)
      const d = sweep(clamp((t - 0.34) / 0.91))
      const box = dragBox(r, r.width, r.height, d)
      aim(0, travel(seeds[0], box.tip, 1 - Math.pow(1 - clamp(t / 0.34), 4)))
      paint(marquee, box, t < 0.34 ? 0 : clamp((1.47 - t) / 0.17))
    } else marquee.style.opacity = '0'

    const reservedPairs = new Set(staging.values())
    if (outer) reservedPairs.add(outerAgent)
    // Never borrow a pair that still owes the hero a second pass.
    for (const el of queue.keys()) {
      if (hero.contains(el)) reservedPairs.add(assignments[targets.indexOf(el)])
    }
    for (const icon of icons.values()) reservedPairs.add(icon.id)
    function closestPair(box: DOMRect) {
      let choice = -1,
        best = Infinity
      for (let i = 0; i < pairCount; i++) {
        if (jobs.has(i) || reservedPairs.has(i) || (i === 0 && drawing))
          continue
        const cost =
          distance(locations[i], box) +
          0.48 * distance(locations[i + pairCount], box)
        if (cost < best) {
          choice = i
          best = cost
        }
      }
      return choice
    }
    for (const [el, due] of queue) {
      if (due > t) continue
      const box = bounds(el)
      if (box.bottom < 60 || !box.width) {
        settle(el)
        continue
      }
      const first = hero.contains(el)
      if (box.top >= height) {
        if (first) settle(el)
        else dirty = true
        continue
      }
      const pair = first
        ? assignments[targets.indexOf(el)]
        : (staging.get(el) ?? closestPair(box))
      if (pair < 0 || jobs.has(pair) || (drawing && pair === 0)) continue
      staging.delete(el)
      waiting.delete(el)
      jobs.set(pair, job(el, frames[pair], t, first, pair, locations))
      queue.delete(el)
    }

    // Reserve the same pair all the way through the viewport threshold.
    // Only the nearest two elements anticipate, leaving the others free.
    if (!atContact) {
      // If the reader pauses halfway, gradually release the waiting agents
      // back into their paths without changing the assigned pair.
      const lead = 1 - smooth((t - lastScroll - 1.15) / 1.8)
      for (const el of nearby) {
        if (staging.size >= 2) break
        if (!waiting.has(el) || staging.has(el)) continue
        const pair = closestPair(bounds(el))
        if (pair < 0) break
        reservedPairs.add(pair)
        staging.set(el, pair)
      }
      for (const [el, id] of staging) {
        const r = bounds(el)
        const a = anticipation(r.top, height)
        const y = Math.min(height - 58, r.top - 4)
        for (const agent of [id, id + pairCount]) {
          const goal =
            agent === id
              ? { x: r.left - 5, y }
              : { x: r.left + Math.min(73, r.width * 0.38), y: y + 30 }
          const point = glide(
            locations[agent],
            goal,
            dt,
            1.3 + 2.5 * a,
            Math.max(width, height) * 0.46,
          )
          destinations[agent] = {
            ...travel(destinations[agent], point, lead * Math.sqrt(a)),
            active: false,
            angle: -0.78,
          }
        }
      }
    }
    const iconRequests: {
      el: HTMLElement
      pair: number
      point: Point
      progress: number
    }[] = []
    for (const [pair, j] of jobs) {
      if (
        j.step(
          t,
          bounds(j.el),
          (id, point) => {
            const side =
              point.x > width - labelWidths[id] - 24 ||
              (j.el.matches('.metrics a') && id < pairCount)
                ? -1
                : 1
            aim(id, point, Math.atan2(id < pairCount ? 0.86 : -0.86, side))
          },
          (point, progress) =>
            iconRequests.push({ el: j.el, pair, point, progress }),
        )
      ) {
        j.finish()
        jobs.delete(pair)
        icons.delete(j.el)
      }
    }
    for (const { el, pair, point, progress } of iconRequests) {
      if (!jobs.has(pair)) continue
      let icon = icons.get(el)
      if (!icon || destinations[icon.id].active) {
        let id = pair
        if (el.matches('.primary')) {
          let best = Infinity
          for (let i = 0; i < pairCount; i++) {
            if (
              i === pair ||
              destinations[i].active ||
              reservedPairs.has(i) ||
              jobs.get(i)?.el.querySelector('svg')
            )
              continue
            const cost = distance(locations[i], point)
            if (cost < best) {
              id = i
              best = cost
            }
          }
        }
        icon = { id, from: locations[id] }
        icons.set(el, icon)
      }
      aim(icon.id, travel(icon.from, point, progress))
    }
    // Free agents return first. Agents that are still framing, typing or
    // placing an icon finish their own work before joining the group.
    settled = atContact && !jobs.size && !queue.size
    if (atContact) {
      for (const [i, pt] of destinations.entries()) {
        if (
          pt.active ||
          (queue.size && !arrivals.has(i)) ||
          (staging.size && reservedPairs.has(i))
        ) {
          arrivals.delete(i)
          settled = false
          continue
        }
        const slot = landingPoint(i, mobile)
        const goal = {
          x:
            end.left +
            end.width / 2 +
            slot.x -
            labelWidths[i] / 2 -
            (mobile ? 10 : 14),
          y: end.top + end.height / 2 + slot.y - (mobile ? 12 : 16),
        }
        let arrival = arrivals.get(i)
        if (!arrival) {
          const start = Math.max(t, nextArrival)
          nextArrival = start + 0.072
          arrival = {
            start,
            from: locations[i],
            duration:
              0.78 +
              Math.min(
                0.62,
                (distance(locations[i], goal) / Math.max(width, height)) * 0.74,
              ),
          }
          arrivals.set(i, arrival)
        }
        const progress = clamp((t - arrival.start) / arrival.duration)
        if (progress < 1) settled = false
        const pos = travel(arrival.from, goal, progress)
        pos.y -= Math.sin(Math.PI * progress) * (mobile ? 16 : 32)
        aim(i, pos)
      }
    }
    const reserved = obstaclesInView.slice()
    if (!settled) {
      for (const pt of destinations)
        reserved.push({
          left: pt.x - 6,
          top: pt.y - 6,
          right: pt.x + 6,
          bottom: pt.y + 6,
        })
    }
    destinations.forEach(({ x, y, angle, active }, i) => {
      const ptr = pointers[i]
      const pos = (locations[i] = { x, y })
      const onContent =
        !active &&
        obstaclesInView.some(
          (r) => x > r.left && x < r.right && y > r.top && y < r.bottom,
        )
      const previous = offsets[i]
      const seed = playIntro ? 1 - smooth((t - 0.005 * (i % 6)) / 0.13) : 0
      if (seed !== previous.seed) {
        ptr.style.setProperty('--seed', String(seed))
        previous.seed = seed
      }
      ptr.style.opacity = onContent ? '0.28' : '1'
      ptr.classList.toggle('rest', !active)
      const sign = Math.cos(angle) > 0 ? 1 : -1
      const half = labelWidths[i] / 2
      let dx = sign * (half + (mobile ? 10 : 16))
      let dy = Math.sin(angle) * (mobile ? 22 : 30)
      let fits = true
      if (!active || (mobile && !arrivals.has(i))) {
        const off = mobile ? 10 : 16
        const vertical = labelHeights[i] / 2
        const dir = Math.sin(angle) > 0 ? 1 : -1
        const distance = mobile ? 15 : 22
        const candidates = [
          [dx, dy],
          [dx, 0],
          [dx, -dy],
          [-dx, dy],
          [-dx, 0],
          [-dx, -dy],
          [0, dir * (distance + vertical)],
          [0, -dir * (distance + vertical)],
          [dx, dir * (distance + vertical + 6)],
          [-dx, dir * (distance + vertical + 6)],
          [dx, -dir * (distance + vertical + 6)],
          [-dx, -dir * (distance + vertical + 6)],
          [sign * half, dir * (distance + vertical)],
          [-sign * half, dir * (distance + vertical)],
          [sign * (half + off * 2), 0],
          [-sign * (half + off * 2), 0],
        ]
        fits = false
        // Keep a clear label in its current position to avoid jitter
        // as two agents pass each other or a text boundary.
        const preferred = previous.slot
        for (let k = 0; k < candidates.length; k++) {
          const index =
            preferred < 0 ? k : k === 0 ? preferred : k <= preferred ? k - 1 : k
          const [cx, cy] = candidates[index]
          const left = x + cx - half,
            right = x + cx + half,
            top = y + cy - vertical,
            bottom = y + cy + vertical
          if (left < 2 || right > width - 2 || top < 0 || bottom > height)
            continue
          if (
            reserved.some(
              (r) =>
                left < r.right + 2 &&
                right > r.left - 2 &&
                top < r.bottom + 1 &&
                bottom > r.top - 1,
            )
          )
            continue
          reserved.push({ left, right, top, bottom })
          dx = cx
          dy = cy
          angle = Math.atan2(dy, dx)
          previous.slot = index
          fits = true
          break
        }
      }
      labels[i].style.visibility =
        fits || (outer && i === outerAgent) ? 'inherit' : 'hidden'
      if (arrivals.has(i)) {
        dx = half + (mobile ? 10 : 14)
        dy = mobile ? 12 : 16
        angle = 0.78
      }
      dx = Math.max(half + 2 - pos.x, Math.min(width - half - 2 - pos.x, dx))
      ptr.style.transform = 'translate3d(' + pos.x + 'px,' + pos.y + 'px,0)'
      // Most frames need just the compositor transform above.
      if (angle !== previous.angle) {
        ptr.style.setProperty('--turn', angle - Math.PI / 4 + 'rad')
        previous.angle = angle
      }
      if (dx !== previous.dx) {
        ptr.style.setProperty('--dx', dx + 'px')
        previous.dx = dx
      }
      if (dy !== previous.dy) {
        ptr.style.setProperty('--dy', dy + 'px')
        previous.dy = dy
      }
    })
    if (!settled) raf = requestAnimationFrame(tick)
  }
  function resize() {
    if (previousWidth !== innerWidth) {
      previousWidth = innerWidth
      labels.forEach((el, i) => {
        labelWidths[i] = el.offsetWidth
        labelHeights[i] = el.offsetHeight
      })
      for (const j of jobs.values()) settle(j.el)
    }
    wake()
  }
  const layoutObserver = new ResizeObserver(wake)
  layoutObserver.observe(document.querySelector('main')!)
  document.addEventListener('toggle', wake, true)
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', resize)
  document.addEventListener('focusin', focus)
  document.addEventListener('pointerdown', focus)
  wake()
  return () => {
    cancelAnimationFrame(raf)
    layoutObserver.disconnect()
    document.removeEventListener('toggle', wake, true)
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', resize)
    document.removeEventListener('focusin', focus)
    document.removeEventListener('pointerdown', focus)
    title?.revert()
    marquee.style.opacity = '0'
    frames.forEach((frame) => {
      frame.style.opacity = '0'
    })
    layer.style.visibility = 'hidden'
    rally.classList.remove('ready')
    targets.forEach(settle)
    if (hidden) CSS.highlights.delete('pending')
  }
}
