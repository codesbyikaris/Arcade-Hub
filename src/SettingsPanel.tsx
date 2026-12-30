import { useState, type ReactNode } from 'react'
import { AVATARS, THEMES, update, useSettings } from './settings'

const pick = (on: boolean) => `cursor-pointer rounded-full border-3 px-3 py-1 capitalize ${on ? 'border-ink bg-accent text-[#4a2f55]' : 'border-transparent bg-bg'}`
export function Row({ label, children }: { label: string; children: ReactNode }) {
  return <fieldset className="mt-4"><legend className="mb-2 text-lg">{label}</legend><div className="flex flex-wrap gap-2">{children}</div></fieldset>
}
export function Choices({ setting, options, color, disabled }: { setting: 'theme' | 'skin' | 'board' | 'speed' | 'paddle' | 'ball' | 'tiles' | 'size' | 'blocks' | 'ship'; options: object; color?: (k: string) => string; disabled?: boolean }) {
  const s = useSettings()
  return Object.keys(options).map(k => (
    <button key={k} disabled={disabled} aria-pressed={s[setting] === k} onClick={e => { update({ [setting]: k }); e.currentTarget.blur() }} className={`${pick(s[setting] === k)} disabled:cursor-default disabled:opacity-50`}>
      {color && <i className="mr-2 inline-block size-3 rounded-full" style={{ background: color(k) }} />}{k}
    </button>
  ))
}
export function SettingsPanel() {
  const s = useSettings()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(!open)} className="fixed right-4 bottom-4 z-20 cursor-pointer rounded-full border-3 border-ink bg-accent px-5 py-3 text-lg text-[#4a2f55] max-sm:px-3 max-sm:py-2 shadow-[0_5px_0_var(--color-shadow)]">
        {open ? 'Done' : <>{s.avatar}<span className="max-sm:sr-only"> Customize</span></>}
      </button>
      {open && (
        <div role="dialog" aria-label="Customize" className="fixed right-4 bottom-22 z-20 max-h-[75vh] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl border-3 border-ink bg-card p-5 shadow-[0_8px_0_var(--color-shadow)]">
          <label className="text-lg">Your name
            <input value={s.name} maxLength={16} onChange={e => update({ name: e.target.value })} className="mt-1 w-full rounded-full border-3 border-ink px-4 py-2" />
          </label>
          <Row label="Avatar">{AVATARS.map(a => <button key={a} aria-pressed={s.avatar === a} onClick={() => update({ avatar: a })} className={pick(s.avatar === a)}>{a}</button>)}</Row>
          <Row label="Site colors"><Choices setting="theme" options={THEMES} color={k => THEMES[k as keyof typeof THEMES]} /></Row>
          <Row label="Audio">
            <button aria-pressed={s.sound} onClick={() => update({ sound: !s.sound })} className={pick(s.sound)}>Sounds {s.sound ? 'on' : 'off'}</button>
            <button aria-pressed={s.music} onClick={() => update({ music: !s.music })} className={pick(s.music)}>Music {s.music ? 'on' : 'off'}</button>
          </Row>
        </div>
      )}
    </>
  )
}
