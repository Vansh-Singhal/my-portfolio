// Every shape is four sides of SIDE points each, starting from its top-left corner.
// Because all shapes have the same number of points, any one can become any other.

export type Point = [x: number, y: number]
export type Shape = Point[]
type Corners = [topLeft: number, topRight: number, bottomRight: number, bottomLeft: number]

const SIDE = 36

export const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v))
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const ease = (t: number) => t * t * (3 - 2 * t)

/** Spread SIDE points evenly along a line, leaving out its last point. */
function resample(line: Point[]): Point[] {
  const distance = [0]
  for (let i = 1; i < line.length; i++) {
    distance.push(distance[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]))
  }
  const total = distance[distance.length - 1] || 1
  const out: Point[] = []
  for (let k = 0, j = 0; k < SIDE; k++) {
    const d = (total * k) / SIDE
    while (j < distance.length - 2 && distance[j + 1] < d) j++
    const t = (d - distance[j]) / (distance[j + 1] - distance[j] || 1)
    out.push([lerp(line[j][0], line[j + 1][0], t), lerp(line[j][1], line[j + 1][1], t)])
  }
  return out
}

/** Turn four sides into a shape: always clockwise, always starting at the top left. */
function fromSides(sides: Point[][]): Shape {
  const points = sides.flat()
  let area = 0
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]
    area += p[0] * q[1] - q[0] * p[1]
  })
  const clockwise = area < 0 ? sides.map((side) => [...side].reverse()).reverse() : sides
  let first = 0
  clockwise.forEach((side, i) => {
    const best = clockwise[first][0]
    if (side[0][0] + side[0][1] < best[0] + best[1] - 0.01) first = i
  })
  return [0, 1, 2, 3].flatMap((i) => resample(clockwise[(first + i) % 4]))
}

function arc(cx: number, cy: number, r: number, from: number, to: number, steps = 24): Point[] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = lerp(from, to, i / steps)
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
  })
}

export const allCorners = (r: number): Corners => [r, r, r, r]

export function rect(x: number, y: number, w: number, h: number, corners: Corners = [0, 0, 0, 0]): Shape {
  const [tl, tr, br, bl] = corners
  const q = Math.PI / 4
  const corner = (cx: number, cy: number, r: number, from: number, to: number): Point[] =>
    r ? arc(cx, cy, r, from * q, to * q, 5) : [[cx, cy]]
  return fromSides([
    [...corner(x + tl, y + tl, tl, -3, -2), ...corner(x + w - tr, y + tr, tr, -2, -1)],
    [...corner(x + w - tr, y + tr, tr, -1, 0), ...corner(x + w - br, y + h - br, br, 0, 1)],
    [...corner(x + w - br, y + h - br, br, 1, 2), ...corner(x + bl, y + h - bl, bl, 2, 3)],
    [...corner(x + bl, y + h - bl, bl, 3, 4), ...corner(x + tl, y + tl, tl, 4, 5)],
  ])
}

/** A closed outline from a function of angle, for the guitar body and its sound hole. */
export function outline(cx: number, cy: number, at: (angle: number) => Point): Shape {
  return fromSides(
    [0, 1, 2, 3].map((k) =>
      Array.from({ length: 25 }, (_, i): Point => {
        const [x, y] = at((-3 * Math.PI) / 4 + ((k + i / 24) * Math.PI) / 2)
        return [cx + x, cy + y]
      }),
    ),
  )
}

export function rotateAndMove(shape: Shape, angle: number, x: number, y: number): Shape {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  return shape.map((p) => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c])
}

export function centreOf(shape: Shape): Point {
  let x = 0
  let y = 0
  for (const p of shape) {
    x += p[0]
    y += p[1]
  }
  return [x / shape.length, y / shape.length]
}

export function shrinkInPlace(shape: Shape, scale: number): Shape {
  const [cx, cy] = centreOf(shape)
  return shape.map((p) => [cx + (p[0] - cx) * scale, cy + (p[1] - cy) * scale])
}

/** The eight panels of a basketball, cut along its seams. */
export function ballPanels(cx: number, cy: number, r: number): Shape[] {
  const seamEnd = 0.82
  const seamX = (y: number) => 0.3 + 0.41 * y * y
  const meet = Math.atan2(-seamEnd, seamX(seamEnd))
  const seam = Array.from({ length: 13 }, (_, i): Point => {
    const y = -seamEnd * (1 - i / 12)
    return [seamX(y), y]
  })
  const inner: Point[][] = [
    arc(0, 0, 1, -Math.PI / 2, meet),
    seam,
    [[0.3, 0], [0, 0]],
    [[0, 0], [0, -1]],
  ]
  const outer: Point[][] = [
    arc(0, 0, 1, meet, meet / 2),
    arc(0, 0, 1, meet / 2, 0),
    [[1, 0], [0.3, 0]],
    [...seam].reverse(),
  ]
  const place = (sides: Point[][], flipX: number, flipY: number) =>
    fromSides(sides.map((side) => side.map(([x, y]): Point => [cx + r * flipX * x, cy + r * flipY * y])))
  return [
    place(outer, -1, 1),
    place(outer, -1, -1),
    place(inner, -1, 1),
    place(inner, -1, -1),
    place(inner, 1, 1),
    place(inner, 1, -1),
    place(outer, 1, 1),
    place(outer, 1, -1),
  ]
}
