// 저장소 연결: 아이는 learn 문서를, 부모는 set 문서를 쓴다. 정답과 채점은 서버(Supabase)에만 있다.
import { useSyncExternalStore } from 'react'
const URL_ = 'https://nqxaemgmjglubxcdespk.supabase.co/rest/v1/rpc/', KEY_ = 'sb_publishable_GiKGrnDC3sPNd7e9SJNJpg_oi4bw8em'
export async function rpc(fn, body) {
  const r = await fetch(URL_ + fn, { method: 'POST', headers: { apikey: KEY_, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
  const t = await r.text(), j = t ? JSON.parse(t) : null
  if (!r.ok) { const e = new Error(j?.message || 'net'); if (j?.message === 'auth') e.auth = true; throw e }
  return j
}
export const pad = n => String(n).padStart(2, '0')
export const dkey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const LEARN = () => ({ log: [], done: {}, g: {}, lab: {}, pr: {}, ex: {}, ms: {}, on: null, hist: [], land: {}, buys: [], placed: [], coupons: [], codex: {}, day: {} })
const SET = () => ({ review: 'daily', days: [1, 2, 3, 4], time: '16:00', minutes: 30, timer: 'on', start: '2027-01-04', pauses: [], order: [0, 1, 2, 3, 4, 5], skip: {}, marks: {}, dec: {}, bonus: 0,
  coupons: [{ id: 'c1', name: '저녁 메뉴 고르기', price: 300 }, { id: 'c2', name: '잠자기 30분 늦추기', price: 300 }, { id: 'c3', name: '주말 나들이 장소 고르기', price: 1000 }] })
// 예전 기록(한 단원만 있던 때)을 지금 모양으로 옮긴다. 산 물건은 비슷한 새 물건으로 바꿔 준다.
const OLD = { lemonslice: 'lemon', cookie: 'flower', leaf: 'tree', star: 'lamp', mush: 'post', ribbon: 'flag', cloud: 'flower', heart: 'cat', plant: 'tree', rug: 'bench', shelf: 'arcade' }
const norm = o => {
  const { explain, guess, ...d } = { ...LEARN(), ...o }
  if (explain?.at && !d.ex.r) d.ex = { ...d.ex, r: explain }
  if (guess && !d.g.r) d.g = { ...d.g, r: guess }
  d.buys = d.buys.map(b => OLD[b.k] ? { ...b, k: OLD[b.k] } : b); d.placed = d.placed.filter(p => Number.isInteger(p.i)); return d
}
const K = 'saenggakgil-1', base = () => ({ token: null, role: null, learn: LEARN(), lv: 0, ld: false, set: SET(), sv: 0, sd: false })
let st = base(), trial = null, sync = '', kids = 0
try { const o = JSON.parse(localStorage.getItem(K)); if (o) st = { ...st, ...o, learn: norm(o.learn), set: { ...SET(), ...o.set } } } catch { }
const subs = new Set(); let view
const build = () => {
  const l = trial || st.learn, set = st.set, ex = {}
  for (const u in l.ex) { const x = l.ex[u], m = set.marks[x.at]; ex[u] = m ? { ...x, status: m.st, ask: m.ask } : x }
  const coupons = l.coupons.map(c => ({ ...c, st: set.dec[c.id] || 'ask' })), items = {}
  l.buys.forEach(b => { items[b.k] = (items[b.k] || 0) + 1 })
  const sum = (a, f) => a.reduce((n, v) => n + f(v), 0)
  view = { ...l, set, role: st.role, trial: !!trial, sync, kids, items, coupons, ex,
    acorns: Math.max(0, sum(l.log, v => v.n) + (trial ? 1000 : set.bonus || 0) - sum(l.buys, b => b.c) - sum(coupons, c => c.st === 'back' ? 0 : c.price)) }
}
const emit = () => { build(); subs.forEach(f => f()) }
const keep = () => { try { localStorage.setItem(K, JSON.stringify(st)) } catch { } }
build()
export const get = () => view
export const useS = () => useSyncExternalStore(f => (subs.add(f), () => subs.delete(f)), get)
export function up(fn) {
  const d = { ...structuredClone(trial || st.learn), set: structuredClone(st.set) }; fn(d); const { set, ...l } = d
  if (trial) trial = l
  else if (st.role === 'parent') { st = { ...st, set, sd: true }; keep(); later() }
  else { st = { ...st, learn: l, ld: true }; keep(); later() }
  emit()
}
export const setTrial = on => { trial = on ? LEARN() : null; mem = null; emit() }
function merge(a, b) { // a: 이 기기, b: 서버
  if ((a.gen || 0) !== (b.gen || 0)) return { ...LEARN(), ...b }
  const by = (x = [], y = [], k) => [...new Map([...y, ...x].map(v => [v[k], v])).values()], pr = { ...b.pr }
  for (const i in a.pr) if (!pr[i] || (a.pr[i].tries || 0) >= (pr[i].tries || 0)) pr[i] = a.pr[i]
  const cx = { ...b.codex }; for (const i in a.codex) cx[i] = Math.max(cx[i] || 0, a.codex[i])
  return { ...LEARN(), ...b, ...a, log: by(a.log, b.log, 'key').sort((x, y) => y.at - x.at), done: { ...b.done, ...a.done }, lab: { ...b.lab, ...a.lab }, pr, codex: cx, buys: by(a.buys, b.buys, 'id'), coupons: by(a.coupons, b.coupons, 'id'), hist: by(a.hist, b.hist, 'at').sort((x, y) => y.at - x.at), ms: Object.fromEntries(Object.entries({ ...b.ms, ...a.ms }).filter(([i]) => ![...(a.hist || []), ...(b.hist || [])].some(h => h.id === i))),
    ex: Object.fromEntries([...new Set([...Object.keys(a.ex || {}), ...Object.keys(b.ex || {})])].map(u => [u, (b.ex?.[u]?.at || 0) > (a.ex?.[u]?.at || 0) ? b.ex[u] : a.ex[u]])), g: { ...b.g, ...a.g }, land: { ...b.land, ...a.land }, day: a.day?.k === b.day?.k ? { k: a.day?.k, at: Math.min(a.day?.at || 9e15, b.day?.at || 9e15) } : (a.day?.k || '') > (b.day?.k || '') ? a.day : b.day || {} }
}
let timer, busy = false
const later = () => { sync = '저장 중'; clearTimeout(timer); timer = setTimeout(flush, 500) }
export async function flush() {
  if (busy || !st.token || trial) return; busy = true
  try {
    for (let i = 0; i < 4 && (st.ld || st.sd); i++) {
      const k = st.role === 'child' ? 'learn' : 'set', doc = st[k], r = await rpc('sg_push', { token: st.token, kind: k, base: k === 'learn' ? st.lv : st.sv, doc })
      if (r.error) throw new Error(r.error)
      const same = st[k] === doc
      if (k === 'learn') st = r.conflict ? { ...st, learn: merge(st.learn, norm(r.doc)), lv: r.v } : { ...st, lv: r.v, ld: !same }
      else st = r.conflict ? { ...st, set: { ...r.doc, ...st.set, marks: { ...r.doc.marks, ...st.set.marks }, dec: { ...r.doc.dec, ...st.set.dec } }, sv: r.v } : { ...st, sv: r.v, sd: !same }
    }
    sync = '저장됨'
  } catch (e) { bad(e) }
  busy = false; keep(); emit()
}
const bad = e => { if (e.auth) { st = base(); trial = null; keep() } sync = navigator.onLine === false || !e.auth ? '인터넷 연결을 기다리는 중' : '' }
export async function pull() {
  if (!st.token || busy || trial) return
  if (st.ld || st.sd) return flush()
  try {
    const r = await rpc('sg_pull', { token: st.token }); if (st.ld || st.sd || trial) return
    st = { ...st, role: r.role, learn: norm(r.learn), lv: r.learn_v, set: { ...SET(), ...r.set }, sv: r.set_v }; kids = r.kids; sync = '저장됨'
  } catch (e) { bad(e) }
  keep(); emit()
}
export async function enter(fn, body) { const r = await rpc(fn, body); if (r.error) return r.error; st = { ...base(), token: r.token, role: r.role }; await pull(); keep(); emit(); return null }
export async function leave() { try { await rpc('sg_signout', { token: st.token }) } catch { } st = base(); trial = null; keep(); emit() }
export const call = (fn, b = {}) => rpc(fn, { token: st.token, ...b })
const hooks = []; export const hook = f => hooks.push(f)
addEventListener('visibilitychange', () => document.hidden ? (hooks.forEach(f => f()), flush()) : pull()); addEventListener('online', pull)
setInterval(() => document.hidden || pull(), 20000); pull()

export function award(key, n, label) { if (view.log.some(l => l.key === key)) return 0; up(d => { d.log.unshift({ key, n, label, at: Date.now() }) }); return n }
const P0 = () => ({ phase: 'main', tries: 0, hints: 0, wrong: [], run: 0 })
export const pr = id => view.pr[id] || P0()
export const upPr = (id, fn) => up(d => { d.pr[id] = d.pr[id] || P0(); fn(d.pr[id], d) })
export const fin = id => ['done', 'parked'].includes(view.pr[id]?.phase)
let mem = null
const b64 = b => new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.onerror = j; f.readAsDataURL(b) })
export async function putAudio(b, at) { mem = { at, b }; if (trial) return; const r = await call('sg_audio_put', { at, mime: b.type || 'audio/mp4', body: await b64(b) }); if (r.error) throw new Error(r.error) }
export async function getAudio(at) { if (mem?.at === at) return mem.b; const r = await call('sg_audio_get', { at }); return r ? (await fetch(`data:${r.mime.split(';')[0]};base64,${r.body}`)).blob() : null }
export function startDay() {
  const k = dkey(); if (view.day.k === k) return
  const n = new Date(), [h, m] = view.set.time.split(':').map(Number)
  up(d => { d.day = { k, at: Date.now() } })
  if (Math.abs(n.getHours() * 60 + n.getMinutes() - h * 60 - m) <= 15) award('start' + k, 5, '약속한 시간에 시작')
}
// 일정: 쉬는 날을 건너뛰며 단원을 학습일에 차례로 놓는다 (단원당 3일)
const HOL = { '2027-02-06': '설 연휴', '2027-02-08': '설 연휴', '2027-02-09': '대체공휴일', '2027-03-01': '삼일절' }
export function plan(set, names, n = 14) {
  const jobs = set.order.filter(i => !set.skip[i]).flatMap(i => ['이야기 · 실험 · 개념', '문제 계단 1~3', '문제 계단 4~5 · 설명'].map(p => [names[i], p]))
  const out = []; const [y, m, d] = set.start.split('-').map(Number); let t = new Date(y, m - 1, d)
  while (out.length < n) {
    const k = dkey(t), w = t.getDay(), p = set.pauses.find(p => k >= p.from && k <= p.to)
    let kind = 'rest', a = '쉬는 날', b = ''
    if (HOL[k] || p) a = HOL[k] || p.why
    else if (set.days.includes(w)) { const j = jobs.shift(); if (j) { kind = 'study';[a, b] = j } else a = '1학기 완주' }
    else if (w === 6) { kind = 'sat'; a = '주간 복습'; b = set.review === 'weekend' ? '모인 설명 함께 듣기' : '' }
    else if (w === 5) a = '여유의 날'
    out.push({ k, d: new Date(t), kind, a, b }); t.setDate(t.getDate() + 1)
  }
  return out
}
