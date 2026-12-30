import { useSyncExternalStore } from 'react'
export const THEMES = { peach: '#ffb3c9', mint: '#8fdcc0', lavender: '#b4a5ff', night: '#2b2350' }
export const SKINS = { berry: ['#7c5cd6', '#9b7df0'], bubblegum: ['#e8558f', '#ff77ab'], ocean: ['#1f86c9', '#3ba6e8'], tangerine: ['#e8752f', '#ff9650'] }
export const BOARDS = { meadow: ['#c2e66f', '#b5dc5f'], picnic: ['#ffd9d9', '#ffc7c7'], pond: ['#bfe8f5', '#acdfef'], dusk: ['#4b4178', '#443a70'] }
export const PADDLES = { mint: '#2ee6c5', pink: '#ff5d8f', sun: '#ffd23f' }
export const BALLS = { pearl: '#ffffff', lemon: '#fff36b', sky: '#7fd8ff' }
export const TILES = { candy: 320, ocean: 170, forest: 60 }
export const SIZES = { '4×4': 4, '5×5': 5 }
export const BLOCKS = { jelly: 320, reef: 160, sunset: 10 }
export const SHIPS = { silver: '#e9ecf8', teal: '#2ee6c5', gold: '#ffd23f' }
export const AVATARS = ['🐱', '🐸', '🐰', '🦊', '🐼', '🐣']
export const SPEEDS = { chill: 1.35, normal: 1, zippy: 0.75 }
const defaults = { name: 'Player', avatar: '🐱', theme: 'peach' as keyof typeof THEMES, skin: 'berry' as keyof typeof SKINS, board: 'meadow' as keyof typeof BOARDS, speed: 'normal' as keyof typeof SPEEDS, paddle: 'mint' as keyof typeof PADDLES, ball: 'pearl' as keyof typeof BALLS, tiles: 'candy' as keyof typeof TILES, size: '4×4' as keyof typeof SIZES, blocks: 'jelly' as keyof typeof BLOCKS, ship: 'silver' as keyof typeof SHIPS, sound: true, music: false }
export type Settings = typeof defaults

let state: Settings = defaults
try { state = { ...defaults, ...JSON.parse(localStorage.getItem('settings') ?? '{}') } } catch { /* use defaults */ }
const listeners = new Set<() => void>()
document.documentElement.dataset.theme = state.theme
export function update(patch: Partial<Settings>) {
  state = { ...state, ...patch }
  document.documentElement.dataset.theme = state.theme
  try { localStorage.setItem('settings', JSON.stringify(state)) } catch { /* storage blocked */ }
  listeners.forEach(f => f())
}
export const useSettings = () => useSyncExternalStore(f => { listeners.add(f); return () => { listeners.delete(f) } }, () => state)

let audio: AudioContext | undefined
function tone(freq: number, length: number, volume: number) {
  try {
    audio ??= new AudioContext()
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime
    o.type = 'triangle'; o.frequency.value = freq
    g.gain.setValueAtTime(volume, t); g.gain.exponentialRampToValueAtTime(0.001, t + length)
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + length)
  } catch { /* no audio */ }
}
export const beep = (freq: number) => { if (state.sound) tone(freq, 0.12, 0.08) }
// A soft music-box loop, generated in the browser so there are no audio files
const TUNE = [523, 659, 784, 659, 880, 784, 659, 587, 523, 587, 659, 784, 587, 0, 523, 0]
let note = 0, touched = false
addEventListener('pointerdown', () => { touched = true; audio?.resume() })
setInterval(() => { if (state.music && touched && !document.hidden) { const f = TUNE[note++ % TUNE.length]; if (f) tone(f, 0.5, 0.035) } }, 320)
