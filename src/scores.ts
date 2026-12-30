// Best scores are saved in this browser, one list per game
export type Score = { name: string; score: number }
export async function topScores(game: string): Promise<Score[]> {
  try { return JSON.parse(localStorage.getItem(`${game}_scores`) ?? '[]') } catch { return [] }
}
export async function saveScore(game: string, entry: Score) {
  const list = [...(await topScores(game)), entry].sort((a, b) => b.score - a.score).slice(0, 5)
  try { localStorage.setItem(`${game}_scores`, JSON.stringify(list)) } catch { /* storage blocked */ }
}
