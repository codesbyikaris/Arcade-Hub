export const W = 600, H = 700
type Shot = { x: number; y: number; vx: number; vy: number }
export type Enemy = { x: number; y: number; r: number; hp: number; max: number; vx: number; boss: boolean }
export const UPGRADES = { rapid: 'Faster fire', spread: 'Extra cannon', power: 'Stronger shots', heal: 'Repair one heart' }
export type Upgrade = keyof typeof UPGRADES
export type Game = { x: number; shots: Shot[]; enemies: Enemy[]; wave: number; left: number; timer: number; cool: number; safe: number; hp: number; score: number; rapid: number; spread: number; power: number; choices: Upgrade[] | null }

export function startWave(g: Game, wave: number) {
  g.wave = wave; g.choices = null; g.shots = []; g.enemies = []
  const boss = wave % 5 === 0
  g.left = boss ? 1 : 6 + wave * 2; g.timer = .5
}
export function newGame(): Game {
  const g: Game = { x: W / 2, shots: [], enemies: [], wave: 1, left: 0, timer: 0, cool: 0, safe: 0, hp: 3, score: 0, rapid: 0, spread: 0, power: 0, choices: null }
  startWave(g, 1)
  return g
}
export function choose(g: Game, u: Upgrade) {
  if (u === 'heal') g.hp = Math.min(5, g.hp + 1); else g[u]++
  startWave(g, g.wave + 1)
}
export function step(g: Game, dt: number): 'shot' | 'hit' | 'hurt' | null {
  if (g.choices || g.hp <= 0) return null
  let sound: 'shot' | 'hit' | 'hurt' | null = null
  g.x = Math.max(20, Math.min(W - 20, g.x)); g.cool -= dt; g.timer -= dt; g.safe -= dt
  if (g.cool <= 0) {
    g.cool = .34 * .82 ** g.rapid
    const n = 1 + g.spread
    for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * .14; g.shots.push({ x: g.x, y: H - 70, vx: Math.sin(a) * 620, vy: -Math.cos(a) * 620 }) }
    sound = 'shot'
  }
  if (g.left && g.timer <= 0) {
    const boss = g.wave % 5 === 0, hp = boss ? g.wave * 14 : 1 + Math.floor(g.wave / 3)
    g.enemies.push({ x: 60 + Math.random() * (W - 120), y: -40, r: boss ? 60 : 20, hp, max: hp, vx: (Math.random() - .5) * (boss ? 220 : 90), boss })
    g.left--; g.timer = Math.max(.35, 1 - g.wave * .05)
  }
  for (const s of g.shots) {
    s.x += s.vx * dt; s.y += s.vy * dt
    const e = g.enemies.find(e => e.hp > 0 && Math.hypot(e.x - s.x, e.y - s.y) < e.r + 5)
    if (e) { e.hp -= 1 + g.power; s.y = -99; sound = 'hit'; if (e.hp <= 0) g.score += e.boss ? 500 : 10 * g.wave }
  }
  for (const e of g.enemies) {
    e.x += e.vx * dt
    if (e.x < e.r || e.x > W - e.r) { e.vx *= -1; e.x = Math.max(e.r, Math.min(W - e.r, e.x)) }
    // Bosses hover near the top and dive now and then
    e.y += (e.boss ? (e.y < 120 ? 80 : 22) : 70 + g.wave * 6) * dt
    const rams = Math.hypot(e.x - g.x, e.y - (H - 45)) < e.r + 18
    if (e.hp > 0 && (rams || e.y > H + e.r)) {
      if (g.safe <= 0) { g.hp--; g.safe = 1.2; sound = 'hurt' }
      if (e.boss) e.y = -e.r; else e.hp = 0
    }
  }
  g.shots = g.shots.filter(s => s.y > -10)
  g.enemies = g.enemies.filter(e => e.hp > 0)
  if (!g.left && !g.enemies.length && g.hp > 0) g.choices = (Object.keys(UPGRADES) as Upgrade[]).sort(() => Math.random() - .5).slice(0, 3)
  return sound
}
