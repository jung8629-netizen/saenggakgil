import { useState } from 'react'
import { useS, up } from './store.js'
import { ITEMS } from './data.js'
import { Item, Cube } from './art.jsx'
import { Town } from './Stage.jsx'
import { PROP, cellOk, cells } from './three.js'
export function Room({ go, list }) {
  const s = useS(), [hold, setH] = useState(null), [sel, set] = useState(null), [m, setM] = useState('')
  const left = k => (s.items[k] || 0) - s.placed.filter(p => p.k === k).length, own = ITEMS.filter(([k]) => s.items[k]), P = s.placed.find(p => p.id === sel)
  const fit = p => cells(p).every(([i, j]) => cellOk(i, j) && !s.placed.some(q => q.id !== p.id && Number.isInteger(q.i) && cells(q).some(([a, b]) => a === i && b === j)))
  const spot = (i, j, p) => { const f = PROP[p.k][0]; for (const [a, b] of f === 2 ? [[0, 0], [-1, 0], [0, -1], [-1, -1]] : [[0, 0]]) if (fit({ ...p, i: i + a, j: j + b })) return { i: i + a, j: j + b }; return null }
  const tap = (i, j, id) => {
    if (id && !hold) return set(id === sel ? null : id), setM('')
    const p = hold ? { id: hold + Date.now(), k: hold, r: 0 } : P; if (!p) return setM('아래에서 놓을 물건을 먼저 골라요.')
    let c = null; for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { c = spot(i + a, j + b, p); if (c) break } if (!c) return setM('거기는 자리가 없어요. 밝은 칸을 눌러 봐요.')
    up(d => { const q = d.placed.find(q => q.id === p.id); q ? Object.assign(q, c) : d.placed.push({ ...p, ...c }) }); setM(''); if (hold) { set(p.id); if (left(hold) <= 1) setH(null) }
  }
  return <main className="roomv"><Town list={list} edit sel={sel} onCell={tap} />
    <div className="wrap"><p className="lead" aria-live="polite">{m || (!own.length ? '아직 놓을 물건이 없어요. 큐브를 모아 마켓에서 골라 봐요.' : hold ? '밝은 칸을 눌러 놓아요. 골목은 손가락으로 돌릴 수 있어요.' : P ? '다른 칸을 누르면 옮겨져요.' : '물건을 고른 뒤 골목의 밝은 칸을 눌러요.')}</p>
      {P && <div className="row"><button onClick={() => up(d => { const q = d.placed.find(q => q.id === sel); q.r = ((q.r || 0) + 1) % 4 })}>돌리기</button><button onClick={() => { up(d => { d.placed = d.placed.filter(q => q.id !== sel) }); set(null) }}>치우기</button></div>}
      <div className="tray">{own.map(([k, n]) => <button key={k} aria-pressed={hold === k} disabled={left(k) < 1} onClick={() => { setH(hold === k ? null : k); set(null); setM('') }}><Item k={k} s={64} /><small>{n} {left(k)}개</small></button>)}<button className="go" onClick={() => go('market')}>마켓 가기</button></div></div></main>
}
export function Market() {
  const s = useS(), [m, setM] = useState('')
  return <main className="wrap pad"><h1>마켓</h1><p className="lead" aria-live="polite">{m || `지금 큐브 ${s.acorns}개가 있어요.`}</p>
    <h2>골목 꾸미기</h2><div className="shop">{ITEMS.filter(i => i[2]).map(([k, n, c]) => <button key={k} disabled={s.acorns < c} onClick={() => { up(d => { d.buys.push({ id: k + Date.now(), k, c }) }); setM(`${n}, 샀어요! ‘골목 꾸미기’에서 놓아 봐요.`) }}><Item k={k} s={104} /><b>{n}</b><span><Cube s={18} />{c}</span></button>)}</div>
    <h2>단원을 마치면 받는 물건</h2><div className="shop got">{ITEMS.filter(i => !i[2]).map(([k, n]) => <div key={k} className={s.items[k] ? '' : 'no'}><Item k={k} s={84} /><b>{n}</b><small>{s.items[k] ? '받았어요' : '아직'}</small></div>)}</div>
    <h2>부모님 쿠폰</h2><div className="coupons">{s.set.coupons.map(c => <button key={c.id} disabled={s.acorns < c.price} onClick={() => { up(d => { d.coupons.unshift({ id: 'k' + Date.now(), name: c.name, price: c.price }) }); setM(`‘${c.name}’ 쿠폰을 부모님께 보냈어요.`) }}><b>{c.name}</b><span><Cube s={18} />{c.price.toLocaleString()}</span></button>)}</div>
    {s.coupons.length > 0 && <><h2>내 쿠폰함</h2><ul className="my">{s.coupons.map(c => <li key={c.id}><b>{c.name}</b><span>{{ ask: '부모님 확인을 기다려요', ok: '쓸 수 있어요!', back: '다음에요. 큐브를 돌려받았어요' }[c.st]}</span></li>)}</ul></>}
    <details><summary>큐브는 이렇게 모아요</summary><ul><li>미션을 끝까지 하면 5개{s.set.timer !== 'off' && <>, 제한 시간 안에 마치면 10개 더</>}</li>{s.set.timer !== 'off' && <><li>찍지 않고 풀었는데 시간이 남으면 5분마다 2개 (최대 6개)</li><li>세 번 연속 시간 안에 마치면 10개</li></>}<li>약속한 시간에 시작하면 5개</li><li>실험과 개념 정리를 마치면 5개씩</li><li>문제를 해결하면 3개. 힌트를 써도 똑같아요</li><li>틀린 문제를 스스로 고치면 5개 더</li><li>말로 설명하면 10개</li></ul></details></main>
}
