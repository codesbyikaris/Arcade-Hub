// Saved in this browser for now. Swap these two functions for Supabase calls later.
export type Score = { name: string; score: number }
const KEY = 'snake_scores'
export async function topScores(): Promise<Score[]> {
  try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] }
}
export async function saveScore(entry: Score) {
  const list = [...(await topScores()), entry].sort((a, b) => b.score - a.score).slice(0, 5)
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* storage blocked */ }
}
