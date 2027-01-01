import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { FR } from './units.jsx'
import { Nemo, Semo, Fig } from './art.jsx'
import { Solid3 } from './Stage.jsx'
// [2/3] → 분수, *말* → 강조
export const T = ({ t }) => t.split(/(\[[^\]/]+\/[^\]]+\]|\*[^*]+\*)/).map((x, i) => x[0] === '[' ? <FR key={i} a={x.slice(1, x.indexOf('/'))} b={x.slice(x.indexOf('/') + 1, -1)} /> : x[0] === '*' ? <em key={i}><T t={x.slice(1, -1)} /></em> : x)
const Art = ({ f }) => f.k === 'solid' ? <Solid3 t={f.t} n={f.n} /> : f.k === 'eq' ? <p className="ceq"><T t={f.t} /></p> : <Fig f={f} />
function Cut({ c, i, last, w }) {
  const r = useRef(); useEffect(() => { if (last && i) r.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [])
  return <motion.section ref={r} className={`cut t${i % 4}` + (w ? ' wide2' : '')} initial={last ? { opacity: 0, scale: .9, rotate: i % 2 ? 1.5 : -1.5 } : false} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 22 }}>
    {(c.fx || c.s[0][0] === 'x') && <div className="ctop">{c.s[0][0] === 'x' && <p className="cap">{c.s[0][1]}</p>}{c.fx && <motion.b className="fx" aria-hidden="true" initial={last ? { scale: 0, rotate: -24 } : false} animate={{ scale: 1, rotate: -5 }} transition={{ delay: .25, type: 'spring', stiffness: 400, damping: 14 }}>{c.fx}</motion.b>}</div>}
    {c.s.map(([w, t, m], k) => w === 'x' ? null : <div key={k} className={'say2 ' + w}>{c.s[k - 1]?.[0] === w ? <span className="gapc" /> : w === 'n' ? <Nemo size={66} mood={m} /> : <Semo size={66} mood={m} />}<p><span className="sr">{w === 'n' ? '네모: ' : '세모: '}</span><T t={t} /></p></div>)}
    {c.f && <div className="cart"><Art f={c.f} /></div>}</motion.section>
}
// 짝이 없는 컷은 넓게 펴서 빈칸이 생기지 않게 한다
const lay = cuts => { const o = cuts.map(c => !!c.w); for (let i = 0; i < o.length; i++) if (!o[i]) { if (i + 1 < o.length && !o[i + 1]) i++; else o[i] = true } return o }
// 한 컷씩 눌러 넘기는 만화. 다 읽으면 children을 보여 준다.
export function Comic({ cuts, open, children }) {
  const [n, setN] = useState(open ? cuts.length : 1), wide = lay(cuts), end = n >= cuts.length, more = () => setN(x => Math.min(cuts.length, x + 1))
  return <><div className="comic" onClick={e => { if (!end && !e.target.closest('button,canvas')) more() }}>{cuts.slice(0, n).map((c, i) => <Cut key={i} c={c} i={i} w={wide[i]} last={i === n - 1 && !open} />)}</div>
    {end ? children : <div className="nextc"><button className="go" onClick={more}>다음 컷</button><small>{n} / {cuts.length}</small></div>}</>
}
