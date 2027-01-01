// 오늘 미션과 시간. 한 단원 = 미션 3개. 시간은 학습 화면이 켜져 있을 때만 흐른다.
import { useSyncExternalStore } from 'react'
import { get, up, award, fin, hook } from './store.js'
import { key, dk } from './units.jsx'
export const PART = [{ n: '개념 열기', d: '이야기, 실험, 개념 정리', s: ['story', 'lab', 'concept'] }, { n: '문제 1~3번', d: '기초 둘, 응용 하나', s: ['probs'] }, { n: '문제 4~5번과 설명', d: '응용, 심화, 말로 설명하기', s: ['probs', 'explain'] }]
export const pdone = (s, u, i) => i === 0 ? !!s.done[dk(u, 'concept')] : i === 1 ? [1, 2, 3].every(n => fin(key(u, 'p' + n))) : !!s.done[dk(u, 'explain')]
export const part = (s, u) => [0, 1, 2].findIndex(i => !pdone(s, u, i))
export const level = (s, u) => ['story', 'lab', 'concept'].filter(k => s.done[dk(u, k)]).length + (pdone(s, u, 1) ? 1 : 0) + (pdone(s, u, 2) ? 1 : 0)
let acc = 0, last = performance.now(), here = false, hold = false, subs = new Set(), wake = null, snap = { used: 0, lim: 1, on: null, hold: false }
const calc = () => { const s = get(), m = s.ms?.[s.on]; snap = m ? { on: s.on, used: Math.floor(m.used + acc), lim: m.lim, hold, run: here && !hold } : { on: null, used: 0, lim: 1, hold, run: false } }
const tell = () => { calc(); subs.forEach(f => f()) }
const tick = () => { const n = performance.now(), d = Math.min(5, (n - last) / 1000); last = n; if (snap.on && here && !hold && !document.hidden) { acc += d; if (acc >= 30) save() } tell() }
export const save = () => { const s = get(), a = acc; if (!a) return; acc = 0; if (s.ms?.[s.on]) up(d => { d.ms[d.on].used += a }) }
setInterval(tick, 1000); hook(() => { tick(); save() })
const awake = async on => { try { if (on && !wake) { wake = await navigator.wakeLock?.request('screen'); wake?.addEventListener('release', () => { wake = null }) } else if (!on) { await wake?.release(); wake = null } } catch { } }
export const useClock = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), () => snap)
export const enter = on => { tick(); if (here && !on) save(); here = on; if (!on) hold = false; awake(on); tell() }
export const pause = v => { tick(); hold = v; if (v) save(); tell() }
export const dropClock = () => { acc = 0; hold = false; tell() }
export function begin(u, i) { const id = u.id + i, s = get(); if (s.on === id || i < 0 || pdone(s, u, i)) return; save(); up(d => { d.ms[id] = d.ms[id] || { used: 0, from: Date.now(), lim: d.set.minutes * 60 }; d.on = id }); hold = false; tell() }
export let result = null
// 보상: 끝까지 5, 시간 안 10, 여유 5분마다 2(최대 6, 찍거나 보류한 문제가 없을 때만), 3번 연속 10
export function settle(u, i) {
  const s0 = get(), id = u.id + i; if (s0.on !== id) return null; tick(); save(); const s = get(), m = s.ms[id], used = Math.round(m.used), on = s.set.timer !== 'off', ok = on && used <= m.lim
  const P = [[], [1, 2, 3], [4, 5]][i].map(n => s.pr[key(u, 'p' + n)]).filter(Boolean), guess = P.filter(p => p.phase === 'parked' || p.conf === 2 || p.wrong.some(w => w.conf === 2)).length
  let run = 0; if (ok) { run = 1; for (const h of s.hist) { if (h.off) continue; if (!h.ok) break; run++ } }
  const spare = ok && i && !guess ? Math.min(6, Math.floor((m.lim - used) / 300) * 2) : 0
  const list = [['끝까지 해냈어요', 5], ok && ['제한 시간 안에 마쳤어요', 10], spare && ['시간을 여유 있게 남겼어요', spare], ok && run % 3 === 0 && [`${run}번 연속 시간 안에 성공`, 10]].filter(Boolean)
  up(d => { d.hist.unshift({ id, used, lim: m.lim, stop: Math.max(0, Math.round((Date.now() - m.from) / 1000) - used), at: Date.now(), ok, off: !on, gift: 1, guess, sum: list.reduce((a, x) => a + x[1], 0) }); delete d.ms[id]; d.on = null })
  list.forEach(([n, c], k) => award(`m${id}-${k}`, c, `${u.name} 미션 ${i + 1}: ${n}`)); acc = 0
  result = { u: u.id, i, used, lim: m.lim, ok, on, list, guess, run }; tell(); return result
}
export const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`
