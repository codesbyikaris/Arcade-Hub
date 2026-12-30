const ink = '#17153b'
export function Cover({ id, className }: { id: string; className?: string }) {
  return <svg viewBox="0 0 400 300" preserveAspectRatio={id === 'snake' ? 'xMidYMid meet' : 'xMidYMid slice'} overflow="hidden" aria-hidden className={className} style={id === 'snake' ? { background: '#b8e64c', overflow: 'visible' } : undefined}>{ART[id]}</svg>
}
const eyes = (x: number, y: number) => [0, 34].map(d => <g key={d}><circle cx={x + d} cy={y} r="15" fill="#fff" /><circle cx={x + d + 4} cy={y + 2} r="7" fill={ink} /></g>)
const bricks = ['#ff5d8f', '#ffb000', '#2ee6c5']
const ART: Record<string, React.ReactNode> = {
  snake: <>
    
    <circle cx="340" cy="60" r="60" fill="#cdf16d" />
    <path d="M-600 290 Q-200 390 -30 250 C60 130 130 330 200 220 S250 80 285 110" fill="none" stroke={ink} strokeWidth="66" strokeLinecap="round" />
    <path d="M-600 290 Q-200 390 -30 250 C60 130 130 330 200 220 S250 80 285 110" fill="none" stroke="#5b4ee0" strokeWidth="50" strokeLinecap="round" />
    <path d="M-600 290 Q-200 390 -30 250 C60 130 130 330 200 220 S250 80 285 110" fill="none" stroke="#8f84ff" strokeWidth="14" strokeDasharray="2 34" strokeLinecap="round" />
    <circle cx="290" cy="105" r="46" fill="#5b4ee0" stroke={ink} strokeWidth="8" />{eyes(276, 90)}
    <circle cx="355" cy="210" r="30" fill="#ff4d5e" stroke={ink} strokeWidth="8" />
    <path d="M355 180 q4 -22 24 -24" fill="none" stroke={ink} strokeWidth="8" strokeLinecap="round" />
  </>,
  breakout: <>
    <rect width="400" height="300" fill="#2b1765" />
    {[0, 1, 2].flatMap(r => [0, 1, 2, 3, 4].filter(c => !(r === 2 && c === 2)).map(c =>
      <rect key={`${r}${c}`} x={22 + c * 73} y={24 + r * 40} width="64" height="30" rx="8" fill={bricks[r]} />))}
    <path d="M205 225 L190 128" stroke="#fff" strokeWidth="22" strokeLinecap="round" opacity=".25" />
    <circle cx="190" cy="126" r="20" fill="#fff" />
    <rect x="140" y="236" width="140" height="26" rx="13" fill="#2ee6c5" />
    <path d="M160 115 l-28 -14 M192 94 l2 -26 M222 112 l26 -18" stroke="#ffe45e" strokeWidth="9" strokeLinecap="round" />
  </>,
  '2048': <>
    <rect width="400" height="300" fill="#ffb000" />
    {[[40, 120, -14, '2', '#fff4d6'], [140, 70, 6, '8', '#ff7a45'], [240, 112, 14, '64', '#e8384f']].map(([x, y, a, n, f]) =>
      <g key={n} transform={`rotate(${a} ${+x + 60} ${+y + 60})`}>
        <rect x={x} y={+y + 10} width="120" height="120" rx="22" fill={ink} />
        <rect x={x} y={y} width="120" height="120" rx="22" fill={f as string} stroke={ink} strokeWidth="7" />
        <text x={+x + 60} y={+y + 82} textAnchor="middle" fontSize="62" fontWeight="800" fill={ink}>{n}</text>
      </g>)}
  </>,
  stacker: <>
    <rect width="400" height="300" fill="#17b8a6" />
    {[[0, 5, '#ffe45e'], [1, 5, '#ffe45e'], [1, 4, '#ffe45e'], [2, 5, '#ff5d8f'], [3, 5, '#ff5d8f'], [4, 5, '#5b4ee0'], [6, 5, '#ff7a45'], [7, 5, '#ff7a45'], [7, 4, '#ff7a45'], [4, 4, '#5b4ee0'],
      [4, 1, '#fff'], [5, 1, '#fff'], [6, 1, '#fff'], [5, 2, '#fff']].map(([c, r, f]) =>
      <rect key={`${c}-${r}`} x={+c * 50 + 3} y={+r * 50 + 3} width="44" height="44" rx="8" fill={f as string} stroke={ink} strokeWidth="6" />)}
  </>,
  shooter: <>
    <rect width="400" height="300" fill={ink} />
    {[[40, 40], [110, 210], [320, 60], [360, 230], [220, 30], [70, 130], [290, 180]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" fill="#fff" />)}
    <circle cx="345" cy="290" r="90" fill="#ff5d8f" />
    <path d="M200 70 L250 210 L200 185 L150 210 Z" fill="#e9ecf8" stroke="#8f84ff" strokeWidth="8" strokeLinejoin="round" />
    <circle cx="200" cy="145" r="16" fill="#2ee6c5" />
    <path d="M180 215 L200 270 L220 215" fill="#ffb000" />
    <path d="M200 20 v30 M165 60 v24 M235 60 v24" stroke="#ffe45e" strokeWidth="9" strokeLinecap="round" />
  </>,
}
