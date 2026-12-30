export const W = 10, H = 20
export type Piece = { kind: number; cells: number[][]; x: number; y: number }
export type Game = { grid: number[][]; piece: Piece; next: number; hold: number | null; held: boolean; bag: number[]; score: number; lines: number; combo: number; over: boolean }
const SHAPES = [[[0,1],[1,1],[2,1],[3,1]], [[1,0],[2,0],[1,1],[2,1]], [[1,0],[0,1],[1,1],[2,1]], [[1,0],[2,0],[0,1],[1,1]], [[0,0],[1,0],[1,1],[2,1]], [[0,0],[0,1],[1,1],[2,1]], [[2,0],[0,1],[1,1],[2,1]]]
const make = (kind: number): Piece => ({ kind, cells: SHAPES[kind], x: 3, y: 0 })
// Seven-piece bag: every shape shows up once before any repeats
function draw(g: Pick<Game, 'bag'>) {
  if (!g.bag.length) g.bag = [0,1,2,3,4,5,6].sort(() => Math.random() - .5)
  return g.bag.pop()!
}
export const fits = (g: Game, p: Piece) => p.cells.every(([x, y]) => {
  const cx = p.x + x, cy = p.y + y
  return cx >= 0 && cx < W && cy < H && !g.grid[cy]?.[cx]
})
export function newGame(): Game {
  const q = { bag: [] as number[] }, first = draw(q), next = draw(q)
  return { grid: Array.from({ length: H }, () => Array<number>(W).fill(0)), piece: make(first), next, hold: null, held: false, bag: q.bag, score: 0, lines: 0, combo: 0, over: false }
}
export function shift(g: Game, dx: number, dy: number) {
  const p = { ...g.piece, x: g.piece.x + dx, y: g.piece.y + dy }
  if (!fits(g, p)) return false
  g.piece = p
  return true
}
export function rotate(g: Game) {
  if (g.piece.kind === 1) return
  const size = g.piece.kind === 0 ? 3 : 2
  const cells = g.piece.cells.map(([x, y]) => [size - y, x])
  // Nudge sideways if the turn would clip a wall or block
  for (const dx of [0, -1, 1, -2, 2]) {
    const p = { ...g.piece, cells, x: g.piece.x + dx }
    if (fits(g, p)) { g.piece = p; return }
  }
}
export function ghost(g: Game) {
  let p = g.piece
  while (fits(g, { ...p, y: p.y + 1 })) p = { ...p, y: p.y + 1 }
  return p
}
function spawn(g: Game, kind: number) {
  g.piece = make(kind)
  if (!fits(g, g.piece)) g.over = true
}
/** Moves the piece down one row, locking it if it has landed. Returns lines cleared. */
export function fall(g: Game) {
  if (g.over || shift(g, 0, 1)) return 0
  for (const [x, y] of g.piece.cells) g.grid[g.piece.y + y][g.piece.x + x] = g.piece.kind + 1
  const rest = g.grid.filter(r => r.some(v => !v)), cleared = H - rest.length
  g.grid = [...Array.from({ length: cleared }, () => Array<number>(W).fill(0)), ...rest]
  g.combo = cleared ? g.combo + 1 : 0
  g.score += [0, 100, 300, 500, 800][cleared] + Math.max(0, g.combo - 1) * 50
  g.lines += cleared; g.held = false
  const kind = g.next; g.next = draw(g); spawn(g, kind)
  return cleared
}
export function drop(g: Game) { g.piece = ghost(g); return fall(g) }
export function swap(g: Game) {
  if (g.held) return
  const out = g.hold
  g.hold = g.piece.kind; g.held = true
  if (out === null) { spawn(g, g.next); g.next = draw(g) } else spawn(g, out)
}
