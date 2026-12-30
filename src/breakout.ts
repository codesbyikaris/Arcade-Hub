export const W = 600, H = 640, PY = 600, R = 8
export const COLORS = ['#ff5d8f', '#ff8a45', '#ffd23f', '#2ee6c5', '#5ab4ff', '#b48cff']
type Ball = { x: number; y: number; vx: number; vy: number }
type Drop = { x: number; y: number; kind: 'multi' | 'wide' }
type Brick = { x: number; y: number; color: string }
type Bit = { x: number; y: number; vx: number; vy: number; life: number; color: string }
export type Game = { paddle: number; balls: Ball[]; bricks: Brick[]; drops: Drop[]; bits: Bit[]; lives: number; score: number; level: number; wide: number; shake: number; over: boolean }
export type Sound = 'brick' | 'paddle' | 'power' | 'miss' | null

const bricks = (level: number): Brick[] =>
  Array.from({ length: Math.min(3 + level, 6) }, (_, r) => Array.from({ length: 9 }, (_, c) => ({ x: 17 + c * 63, y: 60 + r * 30, color: COLORS[r] }))).flat()
const serve = (g: { paddle: number; level: number }): Ball => {
  const speed = 330 + g.level * 30
  return { x: g.paddle, y: PY - R - 2, vx: speed * (Math.random() < .5 ? -.5 : .5), vy: -speed * .866 }
}
export const newGame = (): Game => ({ paddle: W / 2, balls: [serve({ paddle: W / 2, level: 1 })], bricks: bricks(1), drops: [], bits: [], lives: 3, score: 0, level: 1, wide: 0, shake: 0, over: false })
export const paddleWidth = (g: Game) => g.wide > 0 ? 170 : 108

export function step(g: Game, dt: number): Sound {
  let sound: Sound = null
  const half = paddleWidth(g) / 2
  g.paddle = Math.max(half, Math.min(W - half, g.paddle))
  g.wide -= dt; g.shake = Math.max(0, g.shake - dt * 30)
  for (const b of g.balls) {
    b.x += b.vx * dt; b.y += b.vy * dt
    if (b.x < R || b.x > W - R) { b.vx *= -1; b.x = Math.max(R, Math.min(W - R, b.x)) }
    if (b.y < R) { b.vy = Math.abs(b.vy); b.y = R }
    if (b.vy > 0 && b.y + R >= PY && b.y < PY + 12 && Math.abs(b.x - g.paddle) < half + R) {
      // Where the ball lands on the paddle sets the angle, so players can aim
      const angle = Math.max(-1, Math.min(1, (b.x - g.paddle) / half)) * 1.05, speed = Math.hypot(b.vx, b.vy)
      b.vx = speed * Math.sin(angle); b.vy = -speed * Math.cos(angle); sound = 'paddle'
    }
    const i = g.bricks.findIndex(k => b.x + R > k.x && b.x - R < k.x + 57 && b.y + R > k.y && b.y - R < k.y + 22)
    if (i >= 0) {
      const k = g.bricks.splice(i, 1)[0]
      if (b.x > k.x && b.x < k.x + 57) b.vy *= -1; else b.vx *= -1
      g.score += 10 * g.level; g.shake = 5; sound = 'brick'
      for (let n = 0; n < 12; n++) g.bits.push({ x: k.x + 28, y: k.y + 11, vx: (Math.random() - .5) * 300, vy: (Math.random() - .5) * 300, life: .6, color: k.color })
      if (Math.random() < .12) g.drops.push({ x: k.x + 28, y: k.y, kind: Math.random() < .5 ? 'multi' : 'wide' })
    }
  }
  g.drops = g.drops.filter(d => {
    d.y += 150 * dt
    if (d.y > PY - 10 && d.y < PY + 16 && Math.abs(d.x - g.paddle) < half + 12) {
      sound = 'power'
      if (d.kind === 'wide') g.wide = 10
      else g.balls = g.balls.flatMap(b => [b, { ...b, vx: -b.vx }, { ...b, vx: b.vx * .4, vy: -Math.hypot(b.vx * .917, b.vy) }]).slice(0, 9)
      return false
    }
    return d.y < H
  })
  g.bits = g.bits.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; return p.life > 0 })
  g.balls = g.balls.filter(b => b.y < H + R)
  if (!g.bricks.length) {
    g.level++; g.bricks = bricks(g.level); g.drops = []; g.balls = [serve(g)]; sound = 'power'
  } else if (!g.balls.length) {
    g.lives--; g.shake = 10; g.wide = 0; g.drops = []; sound = 'miss'
    if (g.lives > 0) g.balls = [serve(g)]; else g.over = true
  }
  return sound
}
