import { useState } from 'react'
import { useS, up } from './store.js'
import { ITEMS } from './data.js'
import { Item, Cube } from './art.jsx'
import { Town, clock, who } from './Stage.jsx'
import { PROP, LAND, cellOk, cells } from './three.js'
import { PEOPLE } from './folk.js'
import { byId } from './units.jsx'
import { play, sound, setSound } from './sfx.js'
const GROUP = ['자연', '마당', '친구', '큰 물건'], TM = ['day', 'eve', 'night'], TN = { day: '낮', eve: '노을', night: '밤' }
export const waiting = s => s.hist.find(h => h.gift && !s.buys.some(b => b.id === 'mg' + h.at))
// 미션을 마칠 때마다 셋 중 하나를 고른다 (뽑기가 아니라 고르기)
export function GiftPick({ h }) {
  const pool = ITEMS.filter(i => i[2] && i[2] <= 60), three = [0, 1, 2].map(k => pool[(Math.floor(h.at / 1000) * 7 + k * 11) % pool.length])
  return <div className="pick3"><p><b>수고했어! 마을 선물 하나 골라 가.</b></p><div>{three.map(([k, n]) => <button key={k} onClick={() => { play('joy'); up(d => { d.buys.push({ id: 'mg' + h.at, k, c: 0 }) }) }}><Item k={k} s={78} /><small>{n}</small></button>)}</div></div>
}
export function Room({ go, list }) {
  const s = useS(), [tab, setTab] = useState('item'), [hold, setH] = useState(null), [sel, set] = useState(null), [m, setM] = useState(''), [brush, setB] = useState('f'), [time, setT] = useState(clock()), [zoom, setZ] = useState(1), [see, setSee] = useState(null), [spin, setSpin] = useState(0), [snd, setSnd] = useState(sound()), g = waiting(s)
  const left = k => (s.items[k] || 0) - s.placed.filter(p => p.k === k).length, own = ITEMS.filter(([k]) => s.items[k]), P = s.placed.find(p => p.id === sel), cs = P && PROP[P.k][2], here = who(s, true)
  const fit = p => cells(p).every(([i, j]) => cellOk(i, j) && !s.placed.some(q => q.id !== p.id && cells(q).some(([a, b]) => a === i && b === j)))
  const near = (i, j, p) => { const f = PROP[p.k][0]; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) for (const [c, d] of f === 2 ? [[0, 0], [-1, 0], [0, -1], [-1, -1]] : [[0, 0]]) if (fit({ ...p, i: i + a + c, j: j + b + d })) return { i: i + a + c, j: j + b + d }; return null }
  const edit = fn => up(d => { const q = d.placed.find(q => q.id === sel); q && fn(q) })
  const tap = (i, j, id) => {
    if (tab !== 'item') return
    if (id && !hold) { play('pick'); setM(''); return set(id === sel ? null : id) }
    if (!hold) return set(null)
    const p = { id: hold + Date.now(), k: hold, r: 0 }, c = near(i, j, p); if (!c) return setM('거기는 꽉 찼어. 다른 데 놓아 볼까?')
    play('pop'); up(d => { d.placed.push({ ...p, ...c }) }); setM(''); set(p.id); if (left(hold) <= 1) setH(null)
  }
  const drop = (id, i, j, dry) => { const p = s.placed.find(p => p.id === id), ok = p && fit({ ...p, i, j }); if (!dry) { if (ok) { play('pop'); up(d => { Object.assign(d.placed.find(q => q.id === id), { i, j }) }) } else { play('bye'); setM('거기는 놓을 수 없어. 제자리로 돌려놨어!') } } return ok }
  const change = t => { setTab(t); setH(null); set(null); setM('') }
  return <main className="roomv"><div className="stagew"><Town list={list} edit sel={sel} brush={tab === 'land' ? brush : null} time={time} zoom={zoom} see={see} spin={spin} onCell={tap} onDrop={drop} onPaint={t => { if (!t) return play('paint'); up(d => { d.land = { ...d.land, ...t } }) }} />
      <div className="tools"><button onClick={() => { const n = TM[(TM.indexOf(time) + 1) % 3]; setT(n); play('pick') }}>{TN[time]}</button><button onClick={() => setSpin(x => x + 1)}>돌리기</button><button onClick={() => setZ(zoom >= 3 ? 1 : zoom + .8)}>{zoom >= 2.6 ? '전체 보기' : '크게'}</button><button onClick={() => { setSound(!snd); setSnd(!snd) }}>{snd ? '소리 켜짐' : '소리 꺼짐'}</button></div></div>
    <div className="wrap"><div className="rtabs seg">{[['item', '물건 놓기'], ['land', '땅 꾸미기'], ['folk', `이웃 ${here.length}명`]].map(([k, n]) => <button key={k} aria-pressed={tab === k} onClick={() => change(k)}>{n}</button>)}</div>
      {g && <GiftPick h={g} />}
      <p className="lead" aria-live="polite">{m || (tab === 'land' ? '붓을 고르고 땅을 손가락으로 쓱쓱 문질러 봐. 마음껏 칠해도 공짜야!' : tab === 'folk' ? '이웃을 누르면 말을 걸 수 있어. 단원을 마칠 때마다 한 명씩 이사 와!' : hold ? '마을에서 놓고 싶은 곳을 콕! 누르면 돼.' : P ? `${ITEMS.find(i => i[0] === P.k)[1]}, 끌어서 옮길 수도 있어.` : own.length ? '물건을 고르고 마을을 누르면 놓여. 놓은 건 손가락으로 끌어서 옮겨!' : '아직 놓을 물건이 없어. 마켓 구경하러 갈래?')}</p>
      {tab === 'item' && <>{P && <div className="row"><button onClick={() => { play('pick'); edit(q => { q.r = ((q.r || 0) + 1) % 4 }) }}>방향 바꾸기</button>{cs && <button onClick={() => { play('pick'); edit(q => { q.c = ((q.c || 0) + 1) % cs.length }) }}>색 바꾸기</button>}<button onClick={() => { play('bye'); up(d => { d.placed = d.placed.filter(q => q.id !== sel) }); set(null) }}>가방에 넣기</button></div>}
        <div className="tray">{own.filter(([k]) => left(k) > 0).map(([k, n]) => <button key={k} aria-pressed={hold === k} onClick={() => { play('pick'); setH(hold === k ? null : k); set(null); setM('') }}><Item k={k} s={68} /><small>{n} {left(k)}개</small></button>)}<button className="go" onClick={() => go('market')}>마켓 가기</button></div></>}
      {tab === 'land' && <div className="tray">{Object.entries(LAND).map(([k, [n, c]]) => <button key={k} aria-pressed={brush === k} onClick={() => { play('pick'); setB(k) }}><i className={'sw l-' + k} style={{ background: c }} /><small>{n}</small></button>)}</div>}
      {tab === 'folk' && <div className="folks">{Object.entries(PEOPLE).map(([k, p]) => here.includes(k) ? <button key={k} onClick={() => { setSee({ id: k }); setZ(Math.max(zoom, 2)); scrollTo({ top: 0, behavior: 'smooth' }) }}><Item k={'@' + k} s={84} /><b>{p.n}</b><small>{p.d}</small></button> : <div key={k} className="no"><Item k={'@' + k} s={84} /><b>?</b><small>‘{byId[p.u].name}’을 마치면 이사 와</small></div>)}</div>}</div></main>
}
export function Market() {
  const s = useS(), [m, setM] = useState(''), [t, setG] = useState('자연')
  return <main className="wrap pad"><h1>마켓</h1><p className="lead" aria-live="polite">{m || `지금 큐브 ${s.acorns}개가 있어요.`}</p>
    <div className="seg">{GROUP.map(x => <button key={x} aria-pressed={t === x} onClick={() => setG(x)}>{x}</button>)}</div><div className="shop">{ITEMS.filter(i => i[3] === t).map(([k, n, c]) => <button key={k} disabled={s.acorns < c} onClick={() => { play('pop'); up(d => { d.buys.push({ id: k + Date.now(), k, c }) }); setM(`${n}, 내 거! ‘마을 꾸미기’에서 놓아 봐.`) }}><Item k={k} s={104} /><b>{n}</b><span><Cube s={18} />{c}</span>{s.items[k] > 0 && <small>{s.items[k]}개 있음</small>}</button>)}</div>
    <h2>단원을 마치면 받는 물건</h2><div className="shop got">{ITEMS.filter(i => !i[2]).map(([k, n]) => <div key={k} className={s.items[k] ? '' : 'no'}><Item k={k} s={84} /><b>{n}</b><small>{s.items[k] ? '받았어요' : '아직'}</small></div>)}</div>
    <h2>부모님 쿠폰</h2><div className="coupons">{s.set.coupons.map(c => <button key={c.id} disabled={s.acorns < c.price} onClick={() => { up(d => { d.coupons.unshift({ id: 'k' + Date.now(), name: c.name, price: c.price }) }); setM(`‘${c.name}’ 쿠폰을 부모님께 보냈어요.`) }}><b>{c.name}</b><span><Cube s={18} />{c.price.toLocaleString()}</span></button>)}</div>
    {s.coupons.length > 0 && <><h2>내 쿠폰함</h2><ul className="my">{s.coupons.map(c => <li key={c.id}><b>{c.name}</b><span>{{ ask: '부모님 확인을 기다려요', ok: '쓸 수 있어요!', back: '다음에요. 큐브를 돌려받았어요' }[c.st]}</span></li>)}</ul></>}
    <details><summary>큐브는 이렇게 모아요</summary><ul><li>미션을 끝까지 하면 5개와 마을 선물 하나{s.set.timer !== 'off' && <>, 제한 시간 안에 마치면 10개 더</>}</li>{s.set.timer !== 'off' && <><li>찍지 않고 풀었는데 시간이 남으면 5분마다 2개 (최대 6개)</li><li>세 번 연속 시간 안에 마치면 10개</li></>}<li>약속한 시간에 시작하면 5개</li><li>실험과 개념 정리를 마치면 5개씩</li><li>문제를 해결하면 3개. 힌트를 써도 똑같아요</li><li>틀린 문제를 스스로 고치면 5개 더</li><li>말로 설명하면 10개</li></ul></details></main>
}
