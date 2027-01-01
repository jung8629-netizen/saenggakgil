import { useRef, useState } from 'react'
import { DragDropProvider, useDraggable } from '@dnd-kit/react'
import { useS, up } from './store.js'
import { ITEMS } from './data.js'
import { Item, Acorn, Tori } from './art.jsx'
function Put({ p, sel, set }) {
  const { ref } = useDraggable({ id: p.id }), big = ['lamp', 'plant', 'rug', 'shelf'].includes(p.k)
  return <button ref={ref} className={'put' + (sel ? ' sel' : '')} style={{ left: p.x + '%', top: p.y + '%' }} onClick={() => set(p.id)} aria-label={`${ITEMS.find(i => i[0] === p.k)[1]} 옮기기`}><Item k={p.k} s={big ? (p.k === 'shelf' ? 190 : p.k === 'rug' ? 230 : 130) : 78} /></button>
}
export function Room({ go }) {
  const s = useS(), box = useRef(), [sel, set] = useState(null)
  const left = k => (s.items[k] || 0) - s.placed.filter(p => p.k === k).length, own = ITEMS.filter(([k]) => s.items[k])
  return <main className="wrap pad"><h1>토리 방</h1><p className="lead">{own.length ? '아래에서 골라 방에 놓고, 끌어서 옮겨요.' : '아직 꾸밀 물건이 없어요. 도토리를 모아 마켓에서 골라 봐요.'}</p>
    <DragDropProvider onDragEnd={e => { if (e.canceled) return; const { source, transform: t } = e.operation, r = box.current.getBoundingClientRect(); set(source.id); up(d => { const p = d.placed.find(p => p.id === source.id); if (p) { p.x = Math.max(0, Math.min(90, p.x + t.x / r.width * 100)); p.y = Math.max(0, Math.min(84, p.y + t.y / r.height * 100)); d.placed = [...d.placed.filter(q => q !== p), p] } }) }}>
      <div className="roombox" ref={box}><img className="rbg" src="./art/room.webp" alt="" /><div className="rt"><Tori size={250} /></div>{s.placed.map(p => <Put key={p.id} p={p} sel={sel === p.id} set={set} />)}</div></DragDropProvider>
    <div className="tray">{own.map(([k, n]) => <button key={k} disabled={left(k) < 1} onClick={() => { const id = k + Date.now(); up(d => { d.placed.push({ id, k, x: 18 + Math.random() * 20, y: 20 + Math.random() * 20 }) }); set(id) }}><Item k={k} s={52} /><small>{n} {left(k)}</small></button>)}
      {sel && s.placed.some(p => p.id === sel) && <button onClick={() => { up(d => { d.placed = d.placed.filter(p => p.id !== sel) }); set(null) }}>고른 것 치우기</button>}<button className="go" onClick={() => go('market')}>마켓 가기</button></div></main>
}
export function Market() {
  const s = useS(), [m, setM] = useState('')
  const buy = (k, n, c) => { up(d => { d.buys.push({ id: k + Date.now(), k, c }) }); setM(`${n}을(를) 골랐어요. 토리 방에서 꾸며 봐요.`) }
  const Row = ({ list }) => <div className="shop">{list.map(([k, n, c]) => <button key={k} disabled={s.acorns < c} onClick={() => buy(k, n, c)}><Item k={k} s={74} /><b>{n}</b><span><Acorn s={18} />{c}</span></button>)}</div>
  return <main className="wrap pad"><h1>도토리 마켓</h1><p className="lead" aria-live="polite">{m || `지금 도토리 ${s.acorns}개가 있어요.`}</p>
    <h2>스티커</h2><Row list={ITEMS.slice(0, 8)} /><h2>방 꾸미기</h2><Row list={ITEMS.slice(8)} />
    <h2>부모님 쿠폰</h2><div className="coupons">{s.set.coupons.map(c => <button key={c.id} disabled={s.acorns < c.price} onClick={() => { up(d => { d.coupons.unshift({ id: 'k' + Date.now(), name: c.name, price: c.price }) }); setM(`‘${c.name}’ 쿠폰을 부모님께 보냈어요.`) }}><b>{c.name}</b><span><Acorn s={18} />{c.price.toLocaleString()}</span></button>)}</div>
    {s.coupons.length > 0 && <><h2>내 쿠폰함</h2><ul className="my">{s.coupons.map(c => <li key={c.id}><b>{c.name}</b><span>{{ ask: '부모님 확인을 기다려요', ok: '쓸 수 있어요!', back: '다음에요 · 도토리를 돌려받았어요' }[c.st]}</span></li>)}</ul></>}
    <details><summary>도토리는 이렇게 모아요</summary><ul><li>약속한 시간에 시작하면 5개</li><li>실험과 개념 정리를 마치면 5개씩</li><li>문제를 해결하면 3개. 힌트를 써도 똑같아요</li><li>틀린 문제를 스스로 고치면 5개를 더 받아요</li><li>말로 설명하면 10개</li><li>목표 시간 안에 설명까지 마치면 10개</li></ul></details></main>
}
