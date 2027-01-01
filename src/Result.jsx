import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { useS } from './store.js'
import { Cube, Item } from './art.jsx'
import { Town } from './Stage.jsx'
import { GiftPick, waiting } from './Room.jsx'
import { byId, OPEN } from './units.jsx'
import { ITEMS } from './data.js'
import { result as R, PART, level, mmss } from './mission.js'
export default function Result({ go, list, pick }) {
  const s = useS(), [n, setN] = useState(0)
  useEffect(() => { if (!R) return go('home'); const t = setInterval(() => setN(x => x + 1), 550); return () => clearInterval(t) }, [])
  if (!R) return null
  const u = byId[R.u], lv = level(s, u), from = R.i === 0 ? 0 : R.i === 1 ? 3 : 4, sum = R.list.slice(0, n).reduce((a, x) => a + x[1], 0), all = R.list.reduce((a, x) => a + x[1], 0), last = R.i === 2, next = list.find(x => x.open && !x.done), gift = ITEMS.find(i => i[0] === u.gift)
  return <main className="result"><Town list={list} uid={R.u} mode="focus" from={from} /><div className="rcard"><h1>{last ? OPEN[R.u][0] : `${PART[R.i].n}, 해냈어요`}</h1>
    <div className="rtime"><Ring p={Math.min(1, R.used / R.lim)} over={!R.ok} s={74} /><p><b className="big">{mmss(R.used)}</b><small>{!R.on ? '집중한 시간' : R.ok ? `제한 시간 ${R.lim / 60}분 안에 마쳤어요` : `${R.lim / 60}분은 넘었지만, 끝까지 생각한 것이 더 중요해요`}</small></p></div>
    <ul className="rlist">{R.list.map(([t, c], i) => <motion.li key={t} initial={false} animate={{ opacity: i < n ? 1 : .15, x: i < n ? 0 : 14 }}><span>{t}</span><b>+{c}<Cube s={20} /></b></motion.li>)}</ul>
    {R.ok && R.i > 0 && R.guess > 0 && <p className="soft">찍거나 보류한 문제가 있으면 여유 보너스는 없어요. 천천히 생각해도 괜찮아요.</p>}
    <p className="rsum"><NumberFlow value={Math.min(sum, all)} /> <Cube s={34} /></p>
    {last && <div className="gift"><Item k={u.gift} s={84} /><p>새 물건 <b>{gift[1]}</b><small>단원을 마쳐야만 얻을 수 있어요</small></p></div>}
    {n >= R.list.length && waiting(s) && <GiftPick h={waiting(s)} />}
    <p className="soft">{last ? OPEN[R.u][2] : `${u.name} 건물이 ${lv}/5만큼 올라갔어요.`}</p>
    <div className="row"><button className="go" onClick={() => go('home')}>오늘은 여기까지</button>{last ? <button onClick={() => go('room')}>마을에 놓으러 가기</button> : <button onClick={() => { pick(R.u); go('learn', 'probs') }}>다음 미션 이어서 하기</button>}{last && next && <button onClick={() => { pick(next.u.id); go('home') }}>다음 단원 보기</button>}</div></div></main>
}
export const Ring = ({ p, over, s = 40 }) => <svg viewBox="0 0 40 40" width={s} height={s} className="ring" aria-hidden="true"><circle cx="20" cy="20" r="16" fill="none" stroke="currentColor" strokeWidth="6" opacity=".16" /><circle cx="20" cy="20" r="16" fill="none" stroke={over ? '#8b76ea' : '#ff7d45'} strokeWidth="6" strokeDasharray={`${Math.max(0, p) * 100.53} 101`} transform="rotate(-90 20 20)" style={{ transition: 'stroke-dasharray .9s linear' }} /></svg>
