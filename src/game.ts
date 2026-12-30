export const SIZE = 18
export type P = { x: number; y: number }
export type Power = 'ghost' | 'magnet' | 'double'
export const POWERS: Record<Power, { color: string; label: string }> = {
  ghost: { color: '#ffffff', label: 'Ghost: pass through yourself and walls' },
  magnet: { color: '#ff9f1c', label: 'Magnet: apples come to you' },
  double: { color: '#ffd60a', label: 'Double points' },
}
export type State = {
  snake: P[]; dir: P; turns: P[]; food: P; item: (P & { kind: Power }) | null
  active: Power | null; ticks: number; score: number; eaten: number; wall: number; over: boolean
}
const same = (a: P, b: P) => a.x === b.x && a.y === b.y
function free(snake: P[], wall: number, avoid?: P): P {
  const cells: P[] = []
  for (let x = wall; x < SIZE - wall; x++)
    for (let y = wall; y < SIZE - wall; y++)
      if (!snake.some(s => same(s, { x, y })) && !(avoid && same(avoid, { x, y }))) cells.push({ x, y })
  return cells[Math.floor(Math.random() * cells.length)] ?? { x: -1, y: -1 }
}
export function newGame(): State {
  const snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }]
  return { snake, dir: { x: 1, y: 0 }, turns: [], food: { x: 12, y: 9 }, item: null, active: null, ticks: 0, score: 0, eaten: 0, wall: 0, over: false }
}
export function turn(s: State, d: P) {
  const last = s.turns.at(-1) ?? s.dir
  if (s.turns.length < 2 && last.x * d.x + last.y * d.y === 0) s.turns.push(d)
}
export function step(s: State): State {
  const dir = s.turns.shift() ?? s.dir
  let { food, item, active, ticks, score, eaten, wall } = s
  if (ticks > 0 && --ticks === 0) active = null
  const head = { x: s.snake[0].x + dir.x, y: s.snake[0].y + dir.y }
  const lo = wall, hi = SIZE - wall
  if (active === 'ghost') {
    const wrap = (v: number) => lo + ((v - lo + hi - lo) % (hi - lo))
    head.x = wrap(head.x); head.y = wrap(head.y)
  }
  if (active === 'magnet') {
    const next = { x: food.x + Math.sign(head.x - food.x), y: food.y }
    if (next.x === food.x) next.y += Math.sign(head.y - food.y)
    if (!s.snake.some(p => same(p, next))) food = next
  }
  const ate = same(head, food)
  const body = ate ? s.snake : s.snake.slice(0, -1)
  const hit = head.x < lo || head.y < lo || head.x >= hi || head.y >= hi || (active !== 'ghost' && body.some(p => same(p, head)))
  if (hit) return { ...s, over: true }
  const snake = [head, ...body]
  if (item && same(head, item)) { active = item.kind; ticks = 50; item = null }
  if (ate) {
    eaten++
    score += active === 'double' ? 20 : 10
    // The arena closes in every 8 apples, but only if the snake is clear of the new edge
    const w = wall + 1
    if (eaten % 8 === 0 && w <= 4 && snake.every(p => p.x >= w && p.y >= w && p.x < SIZE - w && p.y < SIZE - w)) {
      wall = w; item = null
    }
    food = free(snake, wall, item ?? undefined)
    if (eaten % 4 === 0 && !item) {
      const kinds = Object.keys(POWERS) as Power[]
      item = { ...free(snake, wall, food), kind: kinds[Math.floor(Math.random() * kinds.length)] }
    }
  }
  return { ...s, snake, dir, food, item, active, ticks, score, eaten, wall }
}
