import { useEffect, useRef, useState } from 'react'
import { SIZE, POWERS, newGame, step, turn, type State, type P } from '../game'
import { useSettings, beep, SKINS, BOARDS, SPEEDS } from '../settings'
import { Choices, Row } from '../SettingsPanel'
import { saveScore, topScores, type Score } from '../scores'

const DIRS: Record<string, P> = {
  ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 }, ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 }, s: { x: 0, y: 1 }, a: { x: -1, y: 0 }, d: { x: 1, y: 0 },
}
function draw(c: CanvasRenderingContext2D, s: State, skin: string[], board: string[]) {
  const u = c.canvas.width / SIZE
  const dot = (p: P, r: number, color: string) => {
    c.fillStyle = color; c.beginPath(); c.arc((p.x + .5) * u, (p.y + .5) * u, r * u, 0, 7); c.fill()
  }
  for (let x = 0; x < SIZE; x++) for (let y = 0; y < SIZE; y++) {
    const out = x < s.wall || y < s.wall || x >= SIZE - s.wall || y >= SIZE - s.wall
    c.fillStyle = out ? '#6b4f3a' : board[(x + y) % 2]
    c.fillRect(x * u, y * u, u, u)
  }
  dot(s.food, .38, '#e63946'); dot({ x: s.food.x + .12, y: s.food.y - .32 }, .12, '#2d6a2e')
  if (s.item) { dot(s.item, .46, '#3a2b7c'); dot(s.item, .28, POWERS[s.item.kind].color) }
  c.globalAlpha = s.active === 'ghost' ? .55 : 1
  c.strokeStyle = skin[0]; c.lineWidth = u * .78; c.lineCap = c.lineJoin = 'round'
  c.beginPath()
  s.snake.forEach((p, i) => {
    const prev = s.snake[i - 1]
    const jump = !prev || Math.abs(prev.x - p.x) + Math.abs(prev.y - p.y) > 1
    c[jump ? 'moveTo' : 'lineTo']((p.x + .5) * u, (p.y + .5) * u)
  })
  c.stroke()
  const h = s.snake[0]
  dot(h, .46, skin[1])
  for (const side of [-1, 1]) {
    const eye = { x: h.x + s.dir.x * .15 - s.dir.y * side * .2, y: h.y + s.dir.y * .15 + s.dir.x * side * .2 }
    dot(eye, .13, '#fff'); dot({ x: eye.x + s.dir.x * .05, y: eye.y + s.dir.y * .05 }, .07, '#140f33')
  }
  c.globalAlpha = 1
}
const button = 'rounded-2xl border-3 border-ink bg-[#ffd60a] px-6 py-3 text-xl text-ink shadow-[0_6px_0_var(--color-shadow)] active:translate-y-1 active:shadow-none focus-visible:outline-4 focus-visible:outline-white'

export default function Snake() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef(newGame())
  const touch = useRef<P>({ x: 0, y: 0 })
  const [view, setView] = useState(game.current)
  const [status, setStatus] = useState<'ready' | 'playing' | 'paused' | 'over'>('ready')
  const [scores, setScores] = useState<Score[]>([])
  const { name, avatar, skin, board, speed } = useSettings()

  useEffect(() => { topScores('snake').then(setScores) }, [])
  useEffect(() => { draw(canvas.current!.getContext('2d')!, view, SKINS[skin], BOARDS[board]) }, [view, skin, board])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      const d = DIRS[e.key]
      if (d) { e.preventDefault(); turn(game.current, d) }
      if (e.key === 'p') setStatus(v => v === 'playing' ? 'paused' : v === 'paused' ? 'playing' : v)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    if (status !== 'playing') return
    const id = setTimeout(() => {
      const before = game.current, next = step(before)
      game.current = next; setView(next)
      if (next.score > before.score) beep(660)
      if (next.active && next.ticks === 50) beep(990)
      if (next.over) {
        beep(140); setStatus('over')
        if (next.score) saveScore('snake', { name: `${avatar} ${name || 'Player'} (${speed})`, score: next.score }).then(() => topScores('snake')).then(setScores)
      }
    }, Math.max(75, 150 - view.eaten * 3) * SPEEDS[speed])
    return () => clearTimeout(id)
  }, [status, view, name, avatar, speed])

  useEffect(() => {
    // Pause when the player switches app or tab
    const hide = () => { if (document.hidden) setStatus(v => v === 'playing' ? 'paused' : v) }
    document.addEventListener('visibilitychange', hide)
    return () => document.removeEventListener('visibilitychange', hide)
  }, [])
  const start = () => {
    if (status !== 'paused') { game.current = newGame(); setView(game.current) }
    ;(document.activeElement as HTMLElement)?.blur()
    setStatus('playing')
  }
  return (
    <main className="pb-24 mx-auto flex min-h-screen max-w-5xl flex-col items-center gap-8 p-5 lg:flex-row lg:items-center">
      <section className="w-full max-w-[36rem]">
        <div className="mb-3 flex items-end justify-between">
          <div><a href="#" className="text-lg underline">All games</a><h1 className="text-5xl">Snake</h1></div>
          <p className="rounded-full bg-ink text-card px-5 py-1 text-3xl font-extrabold">{view.score}</p>
        </div>
        <div className="relative touch-none rounded-3xl border-6 border-ink shadow-[0_10px_0_var(--color-shadow)]"
          onPointerDown={e => { touch.current = { x: e.clientX, y: e.clientY } }}
          onPointerUp={e => {
            const x = e.clientX - touch.current.x, y = e.clientY - touch.current.y
            if (Math.max(Math.abs(x), Math.abs(y)) > 20)
              turn(game.current, Math.abs(x) > Math.abs(y) ? { x: Math.sign(x), y: 0 } : { x: 0, y: Math.sign(y) })
          }}>
          <canvas ref={canvas} width={720} height={720} className="block w-full rounded-2xl" />
          {status !== 'playing' && (
            <div className="text-white absolute inset-0 grid place-content-center justify-items-center gap-4 rounded-2xl bg-[#4a2f55]/65">
              <p className="text-3xl">{status === 'over' ? `You scored ${view.score}` : status === 'paused' ? 'Paused' : 'Hungry?'}</p>
              <button className={button} onClick={start}>{status === 'paused' ? 'Resume' : status === 'over' ? 'Play again' : 'Start game'}</button>
            </div>
          )}
        </div>
        {status === 'playing' && <button onClick={() => setStatus('paused')} className="mx-auto mt-4 block cursor-pointer rounded-full border-3 border-ink bg-card px-8 py-3 text-xl">⏸ Pause</button>}
        <p className="mt-5 min-h-6 text-center text-lg">{view.active ? POWERS[view.active].label : 'Arrows or WASD to steer, swipe on phones'}</p>
      </section>
      <aside className="w-full rounded-3xl border-3 border-ink bg-card p-6 shadow-[0_8px_0_var(--color-shadow)]">
        <h2 className="text-2xl">Game settings</h2>
        <Row label="Skin"><Choices setting="skin" options={SKINS} color={k => SKINS[k as keyof typeof SKINS][0]} /></Row>
        <Row label="Board"><Choices setting="board" options={BOARDS} color={k => BOARDS[k as keyof typeof BOARDS][0]} /></Row>
        <Row label="Speed"><Choices setting="speed" options={SPEEDS} disabled={status === 'playing' || status === 'paused'} /></Row>
        <h2 className="mt-6 mb-2 text-2xl">Best scores</h2>
        {scores.length === 0 && <p>No scores yet. Set the first one.</p>}
        <ol>{scores.map((s, i) => <li key={i} className="flex justify-between py-1 text-lg"><span>{i + 1}. {s.name}</span><span>{s.score}</span></li>)}</ol>
        <h2 className="mt-6 mb-2 text-2xl">Power-ups</h2>
        {Object.values(POWERS).map(p => <p key={p.label} className="flex items-center gap-2 py-1"><i className="size-4 shrink-0 rounded-full" style={{ background: p.color, border: '2px solid var(--color-shadow)' }} />{p.label}</p>)}
      </aside>
    </main>
  )
}
