import { useEffect, useState, type ReactNode } from 'react'
import { topScores, saveScore, type Score } from '../scores'
import { useSettings } from '../settings'

export type Status = 'ready' | 'playing' | 'paused' | 'over'
export const button = 'cursor-pointer rounded-full border-3 border-ink bg-card px-5 py-3 text-xl select-none'

/** Shared pause handling and score saving for the action games. */
export function useSession(game: string) {
  const [status, setStatus] = useState<Status>('ready')
  const [scores, setScores] = useState<Score[]>([])
  const { name, avatar } = useSettings()
  useEffect(() => { topScores(game).then(setScores) }, [game])
  useEffect(() => {
    const hide = () => { if (document.hidden) setStatus(v => v === 'playing' ? 'paused' : v) }
    const key = (e: KeyboardEvent) => { if (e.key === 'p' && !(e.target instanceof HTMLInputElement)) setStatus(v => v === 'playing' ? 'paused' : v === 'paused' ? 'playing' : v) }
    document.addEventListener('visibilitychange', hide); addEventListener('keydown', key)
    return () => { document.removeEventListener('visibilitychange', hide); removeEventListener('keydown', key) }
  }, [])
  const finish = (score: number) => {
    setStatus('over')
    if (score) saveScore(game, { name: `${avatar} ${name || 'Player'}`, score }).then(() => topScores(game)).then(setScores)
  }
  return { status, setStatus, scores, finish }
}

export function Shell({ title, hud, board, controls, settings, scores }: { title: string; hud: string; board: ReactNode; controls: ReactNode; settings: ReactNode; scores: Score[] }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center gap-8 p-5 pb-24 lg:flex-row">
      <section className="w-full max-w-[28rem]">
        <a href="#" className="text-lg underline">All games</a>
        <h1 className="text-5xl">{title}</h1>
        <p className="my-2 text-xl">{hud}</p>
        <div className="relative mx-auto w-fit min-w-64 max-w-full overflow-hidden rounded-3xl border-6 border-ink shadow-[0_10px_0_var(--color-shadow)]">{board}</div>
        <div className="mt-5 flex flex-wrap justify-center gap-2">{controls}</div>
      </section>
      <aside className="w-full rounded-3xl border-3 border-ink bg-card p-6 shadow-[0_8px_0_var(--color-shadow)]">
        {settings}
        <h2 className="mt-6 mb-2 text-2xl">Best scores</h2>
        {scores.length === 0 && <p>No scores yet. Set the first one.</p>}
        <ol>{scores.map((s, i) => <li key={i} className="flex justify-between py-1 text-lg"><span>{i + 1}. {s.name}</span><span>{s.score}</span></li>)}</ol>
      </aside>
    </main>
  )
}
export function Overlay({ text, label, onClick }: { text: string; label: string; onClick: () => void }) {
  return (
    <div className="absolute inset-0 grid place-content-center justify-items-center gap-4 bg-[#1d1442]/70 text-white">
      <p className="text-3xl">{text}</p>
      <button onClick={onClick} className={`${button} bg-accent! text-[#4a2f55]`}>{label}</button>
    </div>
  )
}
