import { useEffect, useState } from 'react'
import { GAMES } from './games'
import { SettingsPanel } from './SettingsPanel'
import { useSettings } from './settings'
import { Cover } from './Cover'

export default function App() {
  const { name, avatar } = useSettings()
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const change = () => { setHash(location.hash); scrollTo(0, 0) }
    addEventListener('hashchange', change)
    return () => removeEventListener('hashchange', change)
  }, [])
  const Play = GAMES.find(g => `#${g.id}` === hash)?.play
  if (Play) return <><Play /><SettingsPanel /></>
  return (
    <main className="mx-auto max-w-5xl px-5 pt-10 pb-28">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-6xl leading-none sm:text-8xl">Arcade Hub</h1>
        <p className="rounded-full bg-card px-5 py-2 text-lg">{avatar} Hi {name || 'friend'}! Grab a snack and pick a game.</p>
      </header>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {GAMES.map((g, i) => {
          const hero = i === 0
          const card = (
            <>
              <Cover id={g.id} className={`w-full shrink-0 ${hero ? 'h-64 md:h-[26rem]' : 'aspect-[4/3]'}`} />
              <div className={`relative z-10 flex grow ${hero ? 'items-center justify-between' : 'flex-col items-start'} gap-3 border-t-4 border-ink bg-card p-4`}>
                <div>
                  <h2 className={hero ? 'text-4xl' : 'text-2xl'}>{g.title}</h2>
                  <p>{g.blurb}</p>
                </div>
                {hero && <span className="shrink-0 rounded-full bg-ink text-card px-7 py-3 text-xl font-extrabold">Play</span>}
                {!g.play && <span className="shrink-0 rounded-full border-2 border-ink px-3 py-1 text-sm font-bold">Soon</span>}
              </div>
            </>
          )
          const box = 'flex h-full flex-col overflow-hidden rounded-[2rem] border-3 border-ink shadow-[0_8px_0_var(--color-shadow)]'
          return (
            <li key={g.id} className={hero ? 'sm:col-span-2 lg:col-span-4' : ''}>
              {g.play
                ? <a href={`#${g.id}`} className={`${box} transition-transform hover:-translate-y-1 focus-visible:outline-4 focus-visible:outline-offset-4`}>{card}</a>
                : <div className={box}>{card}</div>}
            </li>
          )
        })}
      </ul>
      <SettingsPanel />
    </main>
  )
}
