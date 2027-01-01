import { useEffect, useRef, useState } from 'react'
import { town, solid, stack } from './three.js'
import { useS } from './store.js'
import { level } from './mission.js'
import { Solid, Box } from './art.jsx'
const use3 = (make, sync, deps) => { const el = useRef(), api = useRef(), [bad, setBad] = useState(false); useEffect(() => { try { api.current = make(el.current) } catch { setBad(true) } return () => { api.current?.stop(); api.current = null } }, []); useEffect(() => { api.current && sync(api.current) }, deps); return [el, bad, api] }
export function Town({ list, uid, pick, mode, from, edit, sel, onCell }) {
  const s = useS(), tags = useRef(), cb = useRef({}); cb.current = { pick, onCell }
  const L = list.map(x => ({ id: x.u.id, stage: level(s, x.u), open: x.open })), cur = list.findIndex(x => x.u.id === uid)
  const [el, bad] = use3(e => town(e, { onLot: i => list[i]?.open && cb.current.pick?.(list[i].u.id), onCell: (...a) => cb.current.onCell?.(...a), hud: P => P.forEach(([x, y], i) => { const t = tags.current?.children[i]; if (t) t.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)` }) }),
    a => { a.edit(!!edit); a.set(L, cur, { mode, from }); a.props(s.placed, sel) }, [JSON.stringify(L), cur, mode, edit, sel, s.placed])
  return <div className={'town' + (edit ? ' ed' : '')} ref={el} role="img" aria-label="단원 건물이 올라가는 골목. 손가락으로 돌려 볼 수 있어요.">{bad && <p className="nogl">이 기기에서는 입체 골목을 그릴 수 없어요. 학습은 그대로 할 수 있어요.</p>}
    {!edit && mode !== 'focus' && <div className="tags" ref={tags} aria-hidden="true">{list.map((x, i) => <span key={x.u.id} className={x.u.id === uid ? 'on' : x.open ? '' : 'off'}>{x.u.id === uid ? x.u.name : x.done ? '✓' : i + 1}</span>)}</div>}</div>
}
export function Solid3({ t, n }) {
  const [o, setO] = useState(false), last = useRef(''), [el, bad] = use3(solid, a => { const k = t + n; if (last.current !== k) { a.set(t, n); last.current = k } a.open(o ? 1 : 0) }, [t, n, o])
  return bad ? <Solid t={t} n={n} big /> : <div className="gl"><div className="glbox" ref={el} role="img" aria-label="손가락으로 돌려 볼 수 있는 입체도형" /><div className="row mid"><button onClick={() => setO(!o)}>{o ? '다시 접기' : '전개도로 펼치기'}</button></div></div>
}
export function Stack3({ w, d, h }) { const [el, bad] = use3(stack, a => a.set(w, d, h), [w, d, h]); return bad ? <Box w={w} d={d} h={h} grid /> : <div className="glbox" ref={el} role="img" aria-label={`가로 ${w}, 세로 ${d}, 높이 ${h}로 쌓은 블록`} /> }
