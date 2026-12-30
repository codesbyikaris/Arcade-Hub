import { useEffect, useRef, useState } from 'react'
import { W, H, UPGRADES, newGame, step, choose, type Game, type Upgrade } from '../shooter'
import { Shell, Overlay, useSession, button } from './Shell'
import { Choices, Row } from '../SettingsPanel'
import { useSettings, beep, SHIPS } from '../settings'

function paint(c: CanvasRenderingContext2D, g: Game, ship: string) {
  c.fillStyle = '#17153b'; c.fillRect(0, 0, W, H)
  const dot = (x: number, y: number, r: number, color: string) => { c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
  const t = performance.now() / 40
  for (let i = 0; i < 40; i++) dot((i * 137) % W, (i * 89 + t) % H, 1.5, '#8f84ff')
  g.shots.forEach(s => dot(s.x, s.y, 4, '#ffe45e'))
  g.enemies.forEach(e => {
    dot(e.x, e.y, e.r, e.boss ? '#ff8a45' : '#ff5d8f')
    dot(e.x - e.r * .35, e.y, e.r * .2, '#fff'); dot(e.x + e.r * .35, e.y, e.r * .2, '#fff')
    if (e.hp < e.max) { c.fillStyle = '#2ee6c5'; c.fillRect(e.x - e.r, e.y - e.r - 10, 2 * e.r * e.hp / e.max, 5) }
  })
  c.globalAlpha = g.safe > 0 ? .4 : 1
  c.fillStyle = ship; c.beginPath(); c.moveTo(g.x, H - 72); c.lineTo(g.x + 24, H - 22); c.lineTo(g.x, H - 34); c.lineTo(g.x - 24, H - 22); c.fill()
  c.globalAlpha = 1
}
export default function Shooter() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef(newGame())
  const keys = useRef(new Set<string>())
  const [hud, setHud] = useState('')
  const [choices, setChoices] = useState<Upgrade[] | null>(null)
  const { ship } = useSettings()
  const { status, setStatus, scores, finish } = useSession('shooter')
  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (!(e.target instanceof HTMLInputElement) && e.key.startsWith('Arrow')) { e.preventDefault(); keys.current.add(e.key) } }
    const up = (e: KeyboardEvent) => keys.current.delete(e.key)
    addEventListener('keydown', down); addEventListener('keyup', up)
    return () => { removeEventListener('keydown', down); removeEventListener('keyup', up) }
  }, [])
  useEffect(() => {
    const ctx = canvas.current!.getContext('2d')!
    let frame = 0, last = performance.now()
    const loop = (now: number) => {
      const g = game.current, dt = Math.min(.033, (now - last) / 1000); last = now
      if (status === 'playing') {
        if (keys.current.has('ArrowLeft')) g.x -= 420 * dt
        if (keys.current.has('ArrowRight')) g.x += 420 * dt
        const sound = step(g, dt)
        if (sound === 'hit') beep(520)
        if (sound === 'hurt') beep(130)
      }
      paint(ctx, g, SHIPS[ship]); setChoices(g.choices)
      setHud(`Score ${g.score} · Wave ${g.wave} · ${'♥'.repeat(Math.max(0, g.hp))}`)
      if (status === 'playing' && g.hp <= 0) return finish(g.score)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [status, ship])
  const start = () => { if (status !== 'paused') game.current = newGame(); setStatus('playing') }
  return (
    <Shell title="Space Survival" hud={hud} scores={scores}
      board={<>
        <canvas ref={canvas} width={W} height={H} className="block w-[28rem] max-w-full touch-none"
          onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); if (status === 'playing') game.current.x = (e.clientX - r.left) / r.width * W }} />
        {status !== 'playing' && <Overlay text={status === 'over' ? 'Ship destroyed' : status === 'paused' ? 'Paused' : 'Survive the waves'} label={status === 'paused' ? 'Resume' : status === 'over' ? 'Play again' : 'Start game'} onClick={start} />}
        {status === 'playing' && choices && <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-[#1d1442]/80 text-white">
          <p className="text-3xl">Pick an upgrade</p>
          {choices.map(u => <button key={u} onClick={() => { choose(game.current, u); setChoices(null) }} className={`${button} text-ink`}>{UPGRADES[u]}</button>)}
        </div>}
      </>}
      controls={<button className={button} onClick={() => setStatus('paused')}>⏸ Pause</button>}
      settings={<>
        <h2 className="text-2xl">Game settings</h2>
        <Row label="Ship color"><Choices setting="ship" options={SHIPS} color={k => SHIPS[k as keyof typeof SHIPS]} /></Row>
        <p className="mt-4">Drag or use the arrow keys to move. Your ship fires by itself. A boss arrives every fifth wave.</p>
      </>} />
  )
}
