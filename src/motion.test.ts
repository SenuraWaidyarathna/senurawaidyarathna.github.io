import { it, expect } from 'vitest'
import { metrics } from './content'
import { counterAt, ringPoint, landingPoint } from './motion'
import { penPosition } from './typing'
import { team } from './team'
import { anticipation, dragBox, drift, glide } from './motion'
it('reaches each integer of the project metrics in order', () => {
  for (const [n] of metrics) {
    const ticks = new Set(
      Array.from({ length: 121 }, (_, i) => counterAt(n, i / 120)),
    )
    expect([...ticks]).toEqual(
      Array.from({ length: n }, (_, i) => String(i + 1).padStart(2, '0')),
    )
  }
})
it('spaces the 12 loading dots evenly around the logo', () => {
  for (const r of [34 + 19, 53 + 29]) {
    const pts = Array.from({ length: 12 }, (_, i) => ringPoint(i, r))
    for (let i = 0; i < 12; i++) {
      const a = pts[i],
        b = pts[(i + 1) % 12]
      expect(Math.hypot(a.x, a.y)).toBeCloseTo(r)
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(
        r === 53 ? 22 : 30,
      )
    }
  }
})
it('has twelve distinct role names including UI and UX', () => {
  expect(new Set(team.map(([role]) => role)).size).toBe(12)
  expect(team.map(([role]) => role)).toEqual(
    expect.arrayContaining(['UI', 'UX']),
  )
})
it('holds the upper left handle and drags diagonally to the lower right', () => {
  const corner = { x: 31, y: 72 }
  for (const p of [0, 0.2, 0.5, 0.8, 1]) {
    const box = dragBox(corner, 600, 110, p)
    expect(box).toMatchObject(corner)
    expect(box.tip).toEqual({ x: 31 + 600 * p, y: 72 + 110 * p })
    expect(box.tip.x).toEqual(box.x + box.width)
    expect(box.tip.y).toEqual(box.y + box.height)
  }
})
it('guides pairs toward an upcoming element before the frame starts', () => {
  expect([1.5, 1.15, 0.88].map((k) => anticipation(800 * k, 800))).toEqual([
    0,
    expect.closeTo(0.5),
    1,
  ])
})
it('caps the travel speed at different frame rates without overshooting', () => {
  for (const fps of [30, 60, 90, 120]) {
    let pt = { x: 0, y: 0 }
    for (let i = 0; i < fps * 4; i++) {
      const next = glide(pt, { x: 300, y: 400 }, 1 / fps, 4, 320)
      expect(Math.hypot(next.x - pt.x, next.y - pt.y)).toBeLessThanOrEqual(
        320 / fps + 0.001,
      )
      expect(next.x).toBeLessThanOrEqual(300)
      pt = next
    }
    expect(pt.x).toBeCloseTo(300, 1)
  }
})
it('keeps every idle path moving across the viewport', () => {
  for (const [w, h] of [
    [390, 844],
    [1440, 900],
  ]) {
    team.forEach((_, i) => {
      const pts = Array.from({ length: 80 }, (_, t) => drift(i, t, w, h))
      const xs = pts.map((p) => p.x),
        ys = pts.map((p) => p.y)
      expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(w * 0.7)
      expect(Math.max(...ys) - Math.min(...ys)).toBeGreaterThan(h * 0.6)
      expect(pts.every((p) => p.x > 0 && p.y > 0 && p.x < w && p.y < h)).toBe(
        true,
      )
    })
  }
})
it('gives every returning agent a distinct slot with clearance for its tag', () => {
  for (const mobile of [true, false]) {
    const slots = team.map((_, i) => landingPoint(i, mobile))
    for (const [i, a] of slots.entries()) {
      expect(a.y).toBeLessThan(-27)
      for (const b of slots.slice(i + 1)) {
        expect(
          Math.abs(a.y - b.y) >= (mobile ? 17 : 22) ||
            Math.abs(a.x - b.x) >= (mobile ? 68 : 88),
        ).toBe(true)
      }
    }
  }
})

it.each([60, 90, 120])(
  'moves the typing cursor on every sample at %i Hz',
  (fps) => {
    const path = Array.from({ length: fps + 1 }, (_, n) =>
      penPosition({ x: 32, y: 24 }, { x: 64, y: 24 }, n / fps),
    )
    expect(new Set(path.map((pt) => pt.x)).size).toBe(fps + 1)
    expect(path[fps / 2]).toEqual({ x: 48, y: 24 })
    expect(path[fps]).toEqual({ x: 64, y: 24 })
  },
)
it('keeps drift speed independent of refresh rate', () => {
  const run = (fps: number) => {
    let p = { x: 18, y: 24 }
    for (let i = 0; i < fps; i++)
      p = glide(p, { x: 57, y: 82 }, 1 / fps, 0.56, 105)
    return p
  }
  const a = run(60),
    b = run(90)
  expect(a.x).toBeCloseTo(b.x, 6)
  expect(a.y).toBeCloseTo(b.y, 6)
})
