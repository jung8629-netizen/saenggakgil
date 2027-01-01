import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { useS, up } from './store.js'
import { Fig, Box, Solid } from './art.jsx'
const Step = ({ n, v, set, min, max }) => <div className="stepr"><span>{n}</span><button aria-label={n + ' 줄이기'} disabled={v <= min} onClick={() => set(v - 1)}>−</button><b>{v}</b><button aria-label={n + ' 늘리기'} disabled={v >= max} onClick={() => set(v + 1)}>+</button></div>
export function useMissions(list, state) {
  const s = useS(), cur = list.find(m => !s.lab[m[0]])
  const hit = cur && cur[2](state)
  useEffect(() => { if (hit) up(d => { d.lab[cur[0]] = 1 }) }, [hit, cur?.[0]])
  return { all: list.every(m => s.lab[m[0]]), ui: <ol className="missions">{list.map(m => <li key={m[0]} className={s.lab[m[0]] ? 'done' : cur === m ? 'on' : ''}>{m[1]}</li>)}</ol>, cur }
}
const COL = ['#d98e3f', '#7fa08a', '#b8624a', '#8fb3c4', '#c9a73a', '#8d7aa6']
function Fd({ done }) {
  const [a, sa] = useState(2), [b, sb] = useState(3), [p, sp] = useState(-1)
  const M = useMissions([['fd1', '케이크 2개를 3명에게 나누고, 한 사람을 골라 받은 조각을 살펴봐요.', () => a === 2 && b === 3 && p >= 0], ['fd2', '케이크 3개를 4명에게 나누면 한 사람은 몇 조각을 받을까요?', () => a === 3 && b === 4 && p >= 0], ['fd3', '케이크 3개를 2명에게 나눠요. 한 사람이 1개보다 많이 받을까요?', () => a === 3 && b === 2 && p >= 0]])
  const ch = (f, v) => { f(v); sp(-1) }
  return <><div className="lab l2"><div><Step n="케이크" v={a} set={v => ch(sa, v)} min={1} max={4} /><Step n="사람" v={b} set={v => ch(sb, v)} min={2} max={4} />
    <p className="soft">사람을 눌러 받은 조각을 봐요.</p><div className="row">{Array.from({ length: b }, (_, i) => <button key={i} aria-pressed={p === i} onClick={() => sp(i)}>{i + 1}번</button>)}</div></div>
    <div className="cakes">{Array.from({ length: a }, (_, r) => <div key={r}>{Array.from({ length: b }, (_, c) => <motion.i key={c} animate={{ backgroundColor: p === c ? COL[c] : '#f3dfb6', y: p === c ? -4 : 0 }} transition={{ duration: .2, delay: p === c ? r * .08 : 0 }} />)}</div>)}
      <p aria-live="polite">{p < 0 ? `케이크마다 똑같이 ${b}조각으로 잘랐어요.` : `${p + 1}번은 케이크 하나를 ${b}등분한 조각을 ${a}개 받았어요.`}</p></div></div>{M.ui}{M.all && done}</>
}
function Pz({ done }) {
  const [t, st] = useState('prism'), [n, sn] = useState(3)
  const P = t === 'prism', M = useMissions([['pz1', '위와 아래가 똑같은 사각형인 입체를 만들어요.', () => P && n === 4], ['pz2', '모서리가 18개인 각기둥을 찾아봐요.', () => P && n === 6], ['pz3', '면이 모두 6개인 각뿔을 찾아봐요.', () => !P && n === 5]])
  return <><div className="lab l2"><div><div className="seg">{[['prism', '각기둥'], ['pyr', '각뿔']].map(([k, x]) => <button key={k} aria-pressed={t === k} onClick={() => st(k)}>{x}</button>)}</div><Step n="밑면의 변" v={n} set={sn} min={3} max={6} />
    <dl className="cnt">{[['면', P ? n + 2 : n + 1], ['모서리', P ? 3 * n : 2 * n], ['꼭짓점', P ? 2 * n : n + 1]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd><NumberFlow value={v} /></dd></div>)}</dl></div><Solid t={t} n={n} big /></div>{M.ui}{M.all && done}</>
}
const DV = [[[5, 4, 0], 3, '5.4 kg을 통 3개에'], [[4, 2, 0], 4, '4.2 kg을 통 4개에'], [[3, 0, 0], 4, '3 kg을 통 4개에']]
function Dv({ done }) {
  const s = useS(), i = Math.min(2, [1, 2, 3].filter(k => s.lab['dv' + k]).length), [j, sj] = useState(i), [c, sc] = useState(DV[i][0]), [p, sp] = useState([0, 0, 0])
  const [st, n, name] = DV[j], fin = c.every(v => !v)
  const M = useMissions([1, 2, 3].map(k => ['dv' + k, `${DV[k - 1][2]} 하나도 남김없이 똑같이 나눠 담아요.`, () => j === k - 1 && fin]))
  const load = k => { sj(k); sc(DV[k][0]); sp([0, 0, 0]) }
  const put = k => { const q = Math.floor(c[k] / n); sc(c.map((v, x) => x === k ? v - q * n : v)); sp(p.map((v, x) => x === k ? v + q : v)) }
  const swap = k => sc(c.map((v, x) => x === k ? 0 : x === k + 1 ? v + c[k] * 10 : v))
  return <><div className="lab"><div className="dv">{['1 kg', '0.1 kg', '0.01 kg'].map((u, k) => <div key={u} className={'u' + k}><b>{u} 봉지 <NumberFlow value={c[k]} />개</b><div className="bags">{Array.from({ length: c[k] }, (_, x) => <motion.i key={x} initial={{ scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: x * .01 }} />)}</div>
    <div className="row"><button disabled={c[k] < n} onClick={() => put(k)}>통마다 담기</button>{k < 2 && <button disabled={!c[k] || c[k] >= n} onClick={() => swap(k)}>작은 봉지로 바꾸기</button>}</div></div>)}</div>
    <div className="jars"><p>{name} 나누는 중</p><div>{Array.from({ length: n }, (_, x) => <span key={x}>{(p[0] + p[1] / 10 + p[2] / 100).toFixed(2).replace(/0$/, '')}<small>kg</small></span>)}</div>{fin ? <p className="taste ok">남김없이 똑같이 담았어요!</p> : <p className="soft">담을 만큼 없으면 작은 봉지 10개로 바꿔요.</p>}
      <div className="row"><button onClick={() => load(j)}>처음부터 다시</button>{fin && j < 2 && <button className="go" onClick={() => load(j + 1)}>다음 재료</button>}</div></div></div>{M.ui}{M.all && done}</>
}
const MENU = ['레모네이드', '롤케이크', '쿠키', '과일']
function Gr({ done }) {
  const [c, sc] = useState([6, 5, 3, 2]), t = c.reduce((a, b) => a + b, 0)
  const M = useMissions([['gr1', '월요일처럼 모두 20명, 그중 레모네이드 10명이 되게 만들어요.', () => t === 20 && c[0] === 10], ['gr2', '모두 10명으로 줄여요. 그래도 레모네이드 칸의 길이는 그대로여야 해요.', () => t === 10 && c[0] === 5], ['gr3', '네 메뉴가 띠를 똑같이 나누어 가지게 만들어요.', () => c[0] > 0 && c.every(v => v === c[0])]])
  return <><div className="lab l2"><div>{MENU.map((m, i) => <Step key={m} n={m} v={c[i]} set={v => sc(c.map((x, k) => k === i ? v : x))} min={0} max={15} />)}</div>
    <div><p>모두 <b className="big"><NumberFlow value={t} /></b>명</p><div className="band">{c.map((v, i) => <motion.i key={i} initial={false} animate={{ width: (t ? v / t * 100 : 0) + '%' }} style={{ background: COL[i] }} transition={{ duration: .3 }} />)}</div>
      <ul className="leg">{MENU.map((m, i) => <li key={m}><i style={{ background: COL[i] }} />{m} <b>{t > 20 ? '?' : (t ? +(c[i] / t * 100).toFixed(1) : 0) + '%'}</b></li>)}</ul>{t > 20 && <p className="soft">오늘 온 손님은 20명까지예요. 수를 줄여 봐요.</p>}</div></div>{M.ui}{M.all && done}</>
}
function Vo({ done }) {
  const [w, sw] = useState(4), [d, sd] = useState(3), [h, sh] = useState(1), v = w * d * h, a = 2 * (w * d + d * h + w * h)
  const M = useMissions([['vo1', '블록 24개가 들어가는 상자를 만들어요.', () => v === 24], ['vo2', '블록은 24개 그대로, 포장지를 52 cm²만 쓰는 모양을 찾아요.', () => v === 24 && a === 52], ['vo3', '블록은 24개 그대로, 포장지가 68 cm²보다 많이 드는 모양도 찾아요.', () => v === 24 && a > 68]])
  return <><div className="lab l2"><div><Step n="가로" v={w} set={sw} min={1} max={8} /><Step n="세로" v={d} set={sd} min={1} max={8} /><Step n="높이" v={h} set={sh} min={1} max={8} />
    <dl className="cnt">{[['들어간 블록', v, '개'], ['포장지', a, 'cm²']].map(([k, x, u]) => <div key={k}><dt>{k}</dt><dd>{v > 24 ? '?' : <NumberFlow value={x} />}<small>{u}</small></dd></div>)}</dl>{v > 24 && <p className="soft">블록은 24개뿐이에요. 상자를 줄여 봐요.</p>}</div><Box w={w} d={d} h={h} grid /></div>{M.ui}{M.all && done}</>
}
export const LABS = { fd: Fd, pz: Pz, dv: Dv, gr: Gr, vo: Vo }
