import { useEffect, useRef, useState } from 'react'
import { W, H, newGame, shift, rotate, ghost, fall, drop, swap, type Game } from '../stacker'
import { Shell, Overlay, useSession, button } from './Shell'
import { Choices, Row } from '../SettingsPanel'
import { useSettings, beep, BLOCKS } from '../settings'

const NAMES = ['I', 'O', 'T', 'S', 'Z', 'J', 'L']
export default function Stacker() {
  const game = useRef(newGame())
  const [, setTick] = useState(0)
  const { blocks } = useSettings()
  const { status, setStatus, scores, finish } = useSession('stacker')
  const g = game.current
  const act = (action: (g: Game) => unknown) => {
    if (status !== 'playing' || game.current.over) return
    const before = game.current.lines
    action(game.current)
    if (game.current.lines > before) beep(880)
    setTick(t => t + 1)
    if (game.current.over) finish(game.current.score)
  }
  const moves: Record<string, (g: Game) => unknown> = { ArrowLeft: g => shift(g, -1, 0), ArrowRight: g => shift(g, 1, 0), ArrowDown: fall, ArrowUp: rotate, ' ': drop, c: swap }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || !moves[e.key]) return
      e.preventDefault(); act(moves[e.key])
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  useEffect(() => {
    if (status !== 'playing') return
    const id = setInterval(() => act(fall), Math.max(90, 700 - Math.floor(g.lines / 10) * 80))
    return () => clearInterval(id)
  }, [status, Math.floor(g.lines / 10)])

  const color = (kind: number) => `hsl(${BLOCKS[blocks] + kind * 47} 80% 62%)`
  const cells = g.grid.flat().map(v => v ? color(v - 1) : '#2b2350')
  const paint = (p: typeof g.piece, fill: string) => p.cells.forEach(([x, y]) => { cells[(p.y + y) * W + p.x + x] = fill })
  if (!g.over) { paint(ghost(g), '#5a4f8c'); paint(g.piece, color(g.piece.kind)) }
  const start = () => { if (status !== 'paused') game.current = newGame(); setTick(t => t + 1); setStatus('playing') }
  const pads: [string, string][] = [['◀', 'ArrowLeft'], ['⟳', 'ArrowUp'], ['▶', 'ArrowRight'], ['▼', 'ArrowDown'], ['Drop', ' '], ['Hold', 'c']]
  return (
    <Shell title="Block Stacker" scores={scores}
      hud={`Score ${g.score} · Lines ${g.lines}${g.combo > 1 ? ` · Combo ×${g.combo}` : ''}`}
      board={<>
        <div className="mx-auto grid gap-px bg-[#1d1442]" style={{ width: 'min(100%, 31dvh)', gridTemplateColumns: `repeat(${W}, 1fr)`, aspectRatio: `${W}/${H}` }}>
          {cells.map((c, i) => <i key={i} className="rounded-sm" style={{ background: c }} />)}
        </div>
        {status !== 'playing' && <Overlay text={status === 'over' ? `You scored ${g.score}` : status === 'paused' ? 'Paused' : 'Stack them up'} label={status === 'paused' ? 'Resume' : status === 'over' ? 'Play again' : 'Start game'} onClick={start} />}
      </>}
      controls={<>
        {pads.map(([label, key]) => <button key={key} className={button} onClick={e => { e.currentTarget.blur(); act(moves[key]) }}>{label}</button>)}
        <button className={button} onClick={() => setStatus('paused')}>⏸</button>
      </>}
      settings={<>
        <h2 className="text-2xl">Game settings</h2>
        <Row label="Block colors"><Choices setting="blocks" options={BLOCKS} /></Row>
        <p className="mt-4">Next: {NAMES[g.next]} piece · Holding: {g.hold === null ? 'nothing' : `${NAMES[g.hold]} piece`}</p>
        <p className="mt-2">Arrows move and rotate, Space drops, C holds, P pauses.</p>
      </>} />
  )
}
