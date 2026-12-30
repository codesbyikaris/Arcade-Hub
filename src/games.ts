import type { ComponentType } from 'react'
import Snake from './games/Snake'
import Game2048 from './games/Game2048'
import Stacker from './games/Stacker'
import Shooter from './games/Shooter'
import Breakout from './games/Breakout'
// To add a game: build it in src/games, then give it a `play` component here
export const GAMES: { id: string; title: string; blurb: string; play?: ComponentType }[] = [
  { id: 'snake', title: 'Snake', blurb: 'Power-ups and walls that close in.', play: Snake },
  { id: 'breakout', title: 'Neon Breakout', blurb: 'Smash bricks and juggle extra balls.', play: Breakout },
  { id: '2048', title: '2048', blurb: 'Slide, merge and plan ahead.', play: Game2048 },
  { id: 'stacker', title: 'Block Stacker', blurb: 'Fit the pieces and chain combos.', play: Stacker },
  { id: 'shooter', title: 'Space Survival', blurb: 'Upgrade between waves and face bosses.', play: Shooter },
]
