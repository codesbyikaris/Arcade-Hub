import { useEffect, useRef, useState } from 'react'
import { W, H, PY, R, newGame, step, paddleWidth, type Game } from '../breakout'
import { Choices, Row } from '../SettingsPanel'
import { useSettings, beep, PADDLES, BALLS } from '../settings'
import { saveScore, topScores, type Score } from '../scores'

const TONES = { brick: 720, paddle: 320, power: 1040, miss: 150 }
function draw(c: CanvasRenderingContext2D, g: Game, paddle: string, ball: string) {
  c.shadowBlur = 0; c.fillStyle = '#1d1442'; c.fillRect(0, 0, W, H)
  c.save()
  if (g.shake && !matchMedia('(prefers-reduced-motion: reduce)').matches) c.translate((Math.random() - .5) * g.shake, (Math.random() - .5) * g.shake)
  const box = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = c.shadowColor = color; c.beginPath(); c.roundRect(x, y, w, h, 7); c.fill()
  }
  const dot = (x: number, y: number, r: number, color: string) => {
    c.fillStyle = c.shadowColor = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill()
  }
  c.shadowBlur = 14
  g.bricks.forEach(k => box(k.x, k.y, 57, 22, k.color))
  box(g.paddle - paddleWidth(g) / 2, PY, paddleWidth(g), 14, paddle)
  g.balls.forEach(b => dot(b.x, b.y, R, ball))
  c.font = '600 14px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'
  g.drops.forEach(d => { dot(d.x, d.y, 13, '#fff'); c.shadowBlur = 0; c.fillStyle = '#1d1442'; c.fillText(d.kind === 'multi' ? '×3' : '↔', d.x, d.y); c.shadowBlur = 14 })
  g.bits.forEach(p => { c.globalAlpha = p.life / .6; box(p.x, p.y, 6, 6, p.color) })
  c.globalAlpha = 1; c.restore()
}
const button = 'cursor-pointer rounded-full border-3 border-white bg-accent px-7 py-3 text-xl text-[#4a2f55]'

export default function Breakout() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef(newGame())
  const keys = useRef(new Set<string>())
  const { name, avatar, paddle, ball } = useSettings()
  const [status, setStatus] = useState<'ready' | 'playing' | 'paused' | 'over'>('ready')
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1 })
  const [scores, setScores] = useState<Score[]>([])

  useEffect(() => { topScores('breakout').then(setScores) }, [])
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (e.key.startsWith('Arrow')) { e.preventDefault(); keys.current.add(e.key) }
      if (e.key === 'p') setStatus(v => v === 'playing' ? 'paused' : v === 'paused' ? 'playing' : v)
    }
    const up = (e: KeyboardEvent) => keys.current.delete(e.key)
    addEventListener('keydown', down); addEventListener('keyup', up)
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up) }
  }, [])
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    let frame = 0, last = performance.now(), owed = 0
    const loop = (now: number) => {
      const g = game.current
      owed += Math.min(.05, (now - last) / 1000); last = now
      // Small fixed steps stop a fast ball from skipping through bricks
      for (; status === 'playing' && !g.over && owed >= 1 / 120; owed -= 1 / 120) {
        if (keys.current.has('ArrowLeft')) g.paddle -= 5
        if (keys.current.has('ArrowRight')) g.paddle += 5
        const sound = step(g, 1 / 120)
        if (sound) beep(TONES[sound])
      }
      draw(ctx, g, PADDLES[paddle], BALLS[ball])
      setHud(h => h.score === g.score && h.lives === g.lives && h.level === g.level ? h : { score: g.score, lives: g.lives, level: g.level })
      if (status === 'playing' && g.over) {
        setStatus('over')
        if (g.score) saveScore('breakout', { name: `${avatar} ${name || 'Player'}`, score: g.score }).then(() => topScores('breakout')).then(setScores)
        return
      }
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [status, paddle, ball, name, avatar])

  useEffect(() => {
    // Pause when the player switches app or tab
    const hide = () => { if (document.hidden) setStatus(v => v === 'playing' ? 'paused' : v) }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  const start = () => {
    if (status !== 'paused') game.current = newGame()
    ;(document.activeElement as HTMLElement)?.blur()
    setStatus('playing')
  }
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center gap-8 p-5 pb-24 lg:flex-row">
      <section className="w-full max-w-[34rem]">
        <a href="#" className="text-lg underline">All games</a>
        <h1 className="text-5xl">Neon Breakout</h1>
        <p className="my-2 flex justify-between text-xl"><span>Score {hud.score}</span><span>Level {hud.level}</span><span>Lives {hud.lives}</span></p>
        <div className="relative overflow-hidden rounded-3xl border-6 border-ink shadow-[0_10px_0_var(--color-shadow)]">
          <canvas ref={canvas} width={W} height={H} className="block w-full touch-none"
            onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); if (status === 'playing') game.current.paddle = (e.clientX - r.left) / r.width * W }} />
          {status !== 'playing' && (
            <div className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-[#1d1442]/60 text-white">
              <p className="text-3xl">{status === 'over' ? `You scored ${hud.score}` : status === 'paused' ? 'Paused' : 'Break them all'}</p>
              <button className={button} onClick={start}>{status === 'paused' ? 'Resume' : status === 'over' ? 'Play again' : 'Start game'}</button>
            </div>
          )}
        </div>
        {status === 'playing' && <button onClick={() => setStatus('paused')} className="mx-auto mt-4 block cursor-pointer rounded-full border-3 border-ink bg-card px-8 py-3 text-xl">⏸ Pause</button>}
        <p className="mt-5 text-center">Move with the mouse, a finger or the arrow keys.</p>
      </section>
      <aside className="w-full rounded-3xl border-3 border-ink bg-card p-6 shadow-[0_8px_0_var(--color-shadow)]">
        <h2 className="text-2xl">Game settings</h2>
        <Row label="Paddle"><Choices setting="paddle" options={PADDLES} color={k => PADDLES[k as keyof typeof PADDLES]} /></Row>
        <Row label="Ball"><Choices setting="ball" options={BALLS} color={k => BALLS[k as keyof typeof BALLS]} /></Row>
        <h2 className="mt-6 mb-2 text-2xl">Best scores</h2>
        {scores.length === 0 && <p>No scores yet. Set the first one.</p>}
        <ol>{scores.map((s, i) => <li key={i} className="flex justify-between py-1 text-lg"><span>{i + 1}. {s.name}</span><span>{s.score}</span></li>)}</ol>
        <h2 className="mt-6 mb-2 text-2xl">Power-ups</h2>
        <p>×3 splits every ball into three.</p><p>↔ widens your paddle for 10 seconds.</p>
      </aside>
    </main>
  )
}
