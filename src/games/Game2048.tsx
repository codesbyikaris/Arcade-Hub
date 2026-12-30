import { useEffect, useRef, useState } from 'react'
import { move, newBoard, stuck, type Board, type Dir } from '../g2048'
import { Choices, Row } from '../SettingsPanel'
import { useSettings, beep, TILES, SIZES } from '../settings'
import { saveScore, topScores, type Score } from '../scores'

const KEYS: Record<string, Dir> = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', a: 'left', d: 'right', w: 'up', s: 'down' }
const today = () => new Date().toLocaleDateString('en-CA')
const chip = 'cursor-pointer rounded-full border-3 border-ink px-5 py-2 text-lg disabled:cursor-default disabled:opacity-40'

export default function Game2048() {
  const { name, avatar, tiles, size } = useSettings()
  const [daily, setDaily] = useState(false)
  const n = daily ? 4 : SIZES[size]
  const list = daily ? `2048_daily_${today()}` : `2048_${n}`
  const fresh = () => newBoard(n, daily ? Number(today().replaceAll('-', '')) : Math.floor(Math.random() * 1e9))
  const [board, setBoard] = useState<Board>(fresh)
  const [past, setPast] = useState<Board[]>([])
  const [undos, setUndos] = useState(3)
  const [scores, setScores] = useState<Score[]>([])
  const saved = useRef(false)
  const touch = useRef({ x: 0, y: 0 })
  const over = stuck(board)

  const record = async () => {
    if (saved.current || !board.score) return
    saved.current = true
    await saveScore(list, { name: `${avatar} ${name || 'Player'}`, score: board.score })
  }
  const restart = () => { saved.current = false; setBoard(fresh()); setPast([]); setUndos(3) }
  useEffect(() => { restart(); topScores(list).then(setScores) }, [list])
  // A finished board is only recorded once the player can no longer undo it
  useEffect(() => { if (over && !undos && board.size === n) record().then(() => topScores(list)).then(setScores) }, [over, undos])

  const play = (dir: Dir) => {
    const next = move(board, dir)
    if (!next) return
    beep(next.score > board.score ? 660 : 300)
    setPast([...past, board].slice(-3)); setBoard(next)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || !KEYS[e.key]) return
      e.preventDefault(); play(KEYS[e.key])
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })
  const undo = () => { setBoard(past.at(-1)!); setPast(past.slice(0, -1)); setUndos(undos - 1) }
  const again = () => { record().then(() => topScores(list)).then(setScores); restart() }

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center gap-8 p-5 pb-24 lg:flex-row">
      <section className="w-full max-w-[34rem]">
        <a href="#" className="text-lg underline">All games</a>
        <div className="mb-3 flex items-end justify-between">
          <h1 className="text-5xl">2048</h1>
          <p className="rounded-full bg-ink px-5 py-1 text-3xl text-card">{board.score}</p>
        </div>
        <div className="mb-3 flex gap-2">
          {[false, true].map(d => <button key={String(d)} aria-pressed={daily === d} onClick={() => setDaily(d)} className={`${chip} ${daily === d ? 'bg-accent text-[#4a2f55]' : 'bg-card'}`}>{d ? 'Daily puzzle' : 'Classic'}</button>)}
        </div>
        <div className="relative grid touch-none gap-2 rounded-3xl border-6 border-ink bg-card p-3 shadow-[0_10px_0_var(--color-shadow)]"
          style={{ gridTemplateColumns: `repeat(${board.size}, 1fr)` }}
          onPointerDown={e => { touch.current = { x: e.clientX, y: e.clientY } }}
          onPointerUp={e => {
            const x = e.clientX - touch.current.x, y = e.clientY - touch.current.y
            if (Math.max(Math.abs(x), Math.abs(y)) > 20) play(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up'))
          }}>
          {board.cells.map((v, i) => (
            <div key={i} className={`grid aspect-square select-none place-items-center rounded-2xl font-semibold text-[#3b2a4a] ${board.size > 4 ? 'text-2xl' : 'text-3xl sm:text-4xl'}`}
              style={{ background: v ? `hsl(${TILES[tiles] + Math.log2(v) * 23} 85% ${84 - Math.log2(v) * 2}%)` : 'var(--color-bg)' }}>{v || ''}</div>
          ))}
          {over && <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 rounded-2xl bg-[#4a2f55]/70 text-white">
            <p className="text-3xl">No moves left</p>
            <button onClick={again} className={`${chip} bg-accent text-[#4a2f55]`}>Play again</button>
          </div>}
        </div>
        <div className="mt-6 flex justify-center gap-3">
          <button onClick={undo} disabled={!undos || !past.length} className={`${chip} bg-card`}>Undo ({undos})</button>
          <button onClick={again} className={`${chip} bg-card`}>New game</button>
        </div>
      </section>
      <aside className="w-full rounded-3xl border-3 border-ink bg-card p-6 shadow-[0_8px_0_var(--color-shadow)]">
        <h2 className="text-2xl">Game settings</h2>
        <Row label="Tile colors"><Choices setting="tiles" options={TILES} /></Row>
        <Row label="Board size"><Choices setting="size" options={SIZES} disabled={daily} /></Row>
        {daily && <p className="mt-4">Today’s puzzle is 4×4. The same moves give everyone the same tiles.</p>}
        <h2 className="mt-6 mb-2 text-2xl">{daily ? 'Today’s best' : 'Best scores'}</h2>
        {scores.length === 0 && <p>No scores yet. Set the first one.</p>}
        <ol>{scores.map((s, i) => <li key={i} className="flex justify-between py-1 text-lg"><span>{i + 1}. {s.name}</span><span>{s.score}</span></li>)}</ol>
      </aside>
    </main>
  )
}
