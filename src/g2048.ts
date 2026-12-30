export type Board = { size: number; cells: number[]; score: number; seed: number }
export type Dir = 'left' | 'right' | 'up' | 'down'

// The seed lives in the board, so undo also rewinds which tile comes next
function random(b: Board) {
  b.seed = (b.seed + 0x6d2b79f5) | 0
  let t = Math.imul(b.seed ^ (b.seed >>> 15), 1 | b.seed)
  t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
function spawn(b: Board) {
  const empty = b.cells.flatMap((v, i) => v ? [] : [i])
  b.cells[empty[Math.floor(random(b) * empty.length)]] = random(b) < .9 ? 2 : 4
}
export function newBoard(size: number, seed: number): Board {
  const b = { size, cells: Array<number>(size * size).fill(0), score: 0, seed }
  spawn(b); spawn(b)
  return b
}
export function move(b: Board, dir: Dir): Board | null {
  const n = b.size, next = { ...b, cells: [...b.cells] }
  for (let line = 0; line < n; line++) {
    const at = Array.from({ length: n }, (_, i) => {
      const j = dir === 'right' || dir === 'down' ? n - 1 - i : i
      return dir === 'left' || dir === 'right' ? line * n + j : j * n + line
    })
    const tiles = at.map(i => b.cells[i]).filter(Boolean)
    for (let i = 0; i < tiles.length - 1; i++)
      if (tiles[i] === tiles[i + 1]) { tiles[i] *= 2; next.score += tiles[i]; tiles.splice(i + 1, 1) }
    at.forEach((cell, i) => { next.cells[cell] = tiles[i] ?? 0 })
  }
  if (next.cells.every((v, i) => v === b.cells[i])) return null
  spawn(next)
  return next
}
export const stuck = (b: Board) => (['left', 'right', 'up', 'down'] as const).every(d => !move(b, d))
