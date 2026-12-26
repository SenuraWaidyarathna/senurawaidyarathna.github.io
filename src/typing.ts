type Point = { x: number; y: number }

// Reveal discrete glyphs while the pen travels continuously between their
// measured edges, including the return to the beginning of the next line.
export function penPosition(from: Point, to: Point, fraction: number) {
  return {
    x: from.x + (to.x - from.x) * fraction,
    y: from.y + (to.y - from.y) * fraction,
  }
}

// Work in rendered text coordinates so the pointer follows proportional fonts,
// nested emphasis, line breaks and wrapping without moving the layout.
export function prepareText(el: HTMLElement, hidden: Highlight | null) {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const sources: Text[] = []
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.textContent?.trim() && !n.parentElement?.closest('svg,b,details p'))
      sources.push(n as Text)
  }
  const steps: { show: () => void; x: number; y: number }[] = []
  const dispose: (() => void)[] = []
  const origin = el.getBoundingClientRect()
  let count = 0
  let start = { x: 0, y: 0 }
  for (const node of sources) {
    const chars = Array.from(node.data)
    const tail = document.createRange()
    tail.selectNodeContents(node)
    const glyph = document.createRange()
    if (hidden) {
      hidden.add(tail)
      dispose.push(() => hidden.delete(tail))
    }
    const fallback = hidden
      ? []
      : chars.map((char) => {
          const span = document.createElement('span')
          span.style.opacity = '0'
          span.textContent = char
          return span
        })
    if (!hidden) {
      const wrap = document.createElement('span')
      wrap.append(...fallback)
      node.replaceWith(wrap)
      dispose.push(() => wrap.replaceWith(node))
    }
    let offset = 0
    chars.forEach((char, i) => {
      const end = offset + char.length
      if (hidden) {
        glyph.setStart(node, offset)
        glyph.setEnd(node, end)
      }
      const r = (hidden ? glyph : fallback[i]).getBoundingClientRect()
      const y = r.top - origin.top + r.height * 0.68
      const edge = { x: r.left - origin.left, y }
      const previous = steps.at(-1)
      if (!previous) start = edge
      else if (edge.x < previous.x - 2 && edge.y > previous.y + 2) {
        // Give a long line return several glyph intervals instead of
        // teleporting across the page on the next character.
        for (let j = 1; j <= 5; j++) {
          const u = j / 5
          steps.push({
            ...penPosition(previous, edge, u * u * (3 - 2 * u)),
            show: () => {},
          })
        }
      }
      count++
      steps.push({
        x: r.right - origin.left,
        y,
        show: () => {
          if (hidden) tail.setStart(node, end)
          else fallback[i].style.opacity = '1'
        },
      })
      offset = end
    })
  }
  let index = 0
  return {
    count,
    advance(progress: number) {
      const cursor = progress * steps.length
      const end = Math.floor(cursor)
      while (index < end) steps[index++].show()
      const from = steps[index - 1] ?? start
      return penPosition(from, steps[index] ?? from, cursor - end)
    },
    release() {
      dispose.forEach((f) => f())
    },
  }
}
