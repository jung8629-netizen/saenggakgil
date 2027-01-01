import { useEffect, useRef, useState } from 'react'
import { town, solid, stack } from './three.js'
import { useS } from './store.js'
import { level } from './mission.js'
import { Solid, Box } from './art.jsx'
import { PEOPLE, say } from './folk.js'
import { play } from './sfx.js'
const use3 = (make, sync, deps) => { const el = useRef(), api = useRef(), [bad, setBad] = useState(false); useEffect(() => { try { api.current = make(el.current) } catch { setBad(true) } return () => { api.current?.stop(); api.current = null } }, []); useEffect(() => { api.current && sync(api.current) }, deps); return [el, bad, api] }
export const clock = () => { const h = new Date().getHours(); return h < 6 || h >= 19 ? 'night' : h >= 17 ? 'eve' : 'day' }
export const who = (s, room) => Object.keys(PEOPLE).filter(k => (room || k !== 'nemo') && (!PEOPLE[k].u || s.done[PEOPLE[k].u === 'r' ? 'explain' : PEOPLE[k].u + ':explain']))
export function Town({ list, uid, pick, mode, from, edit, sel, brush, time, see, spin, onCell, onDrop, onPaint }) {
  const s = useS(), tags = useRef(), tip = useRef(), cb = useRef({}), cnt = useRef(0), [talk, setTalk] = useState(null), [big, setBig] = useState(false), tm = time || clock()
  const L = list.map(x => ({ id: x.u.id, stage: level(s, x.u), open: x.open })), cur = list.findIndex(x => x.u.id === uid), ids = who(s, edit)
  const speak = id => { play('talk'); setTalk([id, say(id, s.placed, cnt.current++, tm)]) }
  cb.current = { pick, onCell, onDrop, onPaint, speak }
  const [el, bad, api] = use3(e => town(e, { onLot: i => list[i]?.open && cb.current.pick?.(list[i].u.id), onCell: (...a) => cb.current.onCell?.(...a), onDrop: (...a) => cb.current.onDrop?.(...a), onPaint: a => cb.current.onPaint?.(a), onFolk: id => cb.current.speak(id), onZoom: setBig, hud: (P, t) => { P.forEach(([x, y], i) => { const g = tags.current?.children[i]; if (g) g.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)` }); if (t && tip.current) tip.current.style.transform = `translate(clamp(110px,${t[0]}px,calc(100cqw - 110px)),${t[1]}px) translate(-50%,-100%)` } }),
    a => { a.edit(!!edit, brush); a.land(s.land); a.set(L, cur, { mode, from }); a.props(s.placed, sel); a.folk(ids) }, [JSON.stringify(L), cur, mode, edit, sel, brush, s.placed, s.land, ids.join()])
  useEffect(() => { api.current?.time(tm) }, [tm]); useEffect(() => { if (spin) api.current?.turn(Math.PI / 4) }, [spin]); useEffect(() => { if (see) { api.current?.see(see.id); speak(see.id) } }, [see])
  useEffect(() => { if (!talk) return; const t = setTimeout(() => { setTalk(null); api.current?.talk(null) }, 4200); return () => clearTimeout(t) }, [talk])
  return <div className={`town ${tm}` + (edit ? ' ed' : '')} ref={el} role="img" aria-label="단원 건물과 이웃이 있는 섬 마을. 손가락으로 돌려 볼 수 있어요.">{bad && <p className="nogl">이 기기에서는 입체 마을을 그릴 수 없어요. 학습은 그대로 할 수 있어요.</p>}
    {!edit && mode !== 'focus' && <div className="tags" ref={tags} aria-hidden="true">{list.map((x, i) => <span key={x.u.id} className={x.u.id === uid ? 'on' : x.open ? '' : 'off'}>{x.u.id === uid ? x.u.name : x.done ? '✓' : i + 1}</span>)}</div>}
    {mode !== 'focus' && !bad && <div className="zooms">{big && <button onClick={() => api.current?.zoom(0)}>전체 보기</button>}<button aria-label="크게" onClick={() => api.current?.zoom(1.5)}>+</button><button aria-label="작게" onClick={() => api.current?.zoom(1 / 1.5)}>−</button></div>}
    {talk && <p className="tip3" ref={tip} aria-live="polite"><b>{PEOPLE[talk[0]].n}</b>{talk[1]}</p>}</div>
}
export function Solid3({ t, n }) {
  const [o, setO] = useState(false), last = useRef(''), [el, bad] = use3(solid, a => { const k = t + n; if (last.current !== k) { a.set(t, n); last.current = k } a.open(o ? 1 : 0) }, [t, n, o])
  return bad ? <Solid t={t} n={n} big /> : <div className="gl"><div className="glbox" ref={el} role="img" aria-label="손가락으로 돌려 볼 수 있는 입체도형" /><div className="row mid"><button onClick={() => setO(!o)}>{o ? '다시 접기' : '전개도로 펼치기'}</button></div></div>
}
export function Stack3({ w, d, h }) { const [el, bad] = use3(stack, a => a.set(w, d, h), [w, d, h]); return bad ? <Box w={w} d={d} h={h} grid /> : <div className="glbox" ref={el} role="img" aria-label={`가로 ${w}, 세로 ${d}, 높이 ${h}로 쌓은 블록`} /> }
