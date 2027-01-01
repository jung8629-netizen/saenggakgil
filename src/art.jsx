import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'
import { thumb } from './three.js'
const look = (r, eye) => { const f = e => { const b = r.current?.getBoundingClientRect(); if (!b || !eye.current) return; const x = e.clientX - b.x - b.width * .44, y = e.clientY - b.y - b.height * .58, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 120) * 4; eye.current.style.transform = `translate(${x / d * k}px,${y / d * k}px)` }; addEventListener('pointermove', f); addEventListener('pointerdown', f); return () => { removeEventListener('pointermove', f); removeEventListener('pointerdown', f) } }
const MOVE = { hi: { y: [0, -7, 0], rotate: [0, -2, 0] }, think: { rotate: [0, -7, -7, 0] }, cheer: { y: [0, -26, 0, -12, 0], rotate: [0, 7, 0, -4, 0] }, shock: { x: [0, -5, 5, -4, 4, 0], scaleY: [1, 1.1, 1] } }
// 세모: 차근차근 설명하는 친구
export function Semo({ mood = 'hi', size = 120 }) {
  const r = useRef(), eye = useRef(); useEffect(() => look(r, eye), [])
  return <motion.svg ref={r} key={mood} className="nemo" viewBox="0 0 120 124" width={size} height={size * 1.03} role="img" aria-label="세모" animate={MOVE[mood]} transition={{ duration: mood === 'think' ? 1.2 : .6 }} style={{ originX: .5, originY: 1 }}>
    <ellipse cx="60" cy="116" rx="44" ry="6" fill="#1d2a57" opacity=".12" /><path d="M58 14q5-6 10 1l42 74q3 7-4 10l-20 13z" fill="#e0633c" /><path d="M58 14L10 100q-3 10 7 12h66q9-1 6-11L66 15q-4-6-8-1z" fill="#ff8a66" /><circle cx="61" cy="10" r="7" fill="#ffc933" />
    {mood === 'cheer' ? <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"><path d="M28 82q7-12 14 0M56 82q7-12 14 0" /></g> : <><circle cx="35" cy="78" r={mood === 'shock' ? 13 : 11} fill="#fff" /><circle cx="63" cy="78" r={mood === 'shock' ? 13 : 11} fill="#fff" /><g ref={eye} style={{ transition: 'transform .12s' }} fill="#1d2a57"><circle cx="35" cy="78" r={mood === 'shock' ? 4 : 5.5} /><circle cx="63" cy="78" r={mood === 'shock' ? 4 : 5.5} /></g></>}
    {mood === 'think' && <path d="M26 62l15 3M57 62l14-5" stroke="#1d2a57" strokeWidth="4" strokeLinecap="round" />}{mood === 'shock' && <ellipse cx="49" cy="100" rx="6" ry="7" fill="#1d2a57" />}<g fill="#ffb9c9" opacity=".8"><circle cx="22" cy="93" r="5" /><circle cx="76" cy="93" r="5" /></g></motion.svg>
}
// 네모: 상자 모양 안내자. 눈이 손가락을 따라오고, 기분에 따라 뚜껑과 눈이 바뀐다.
export function Nemo({ mood = 'hi', size = 120 }) {
  const r = useRef(), eye = useRef()
  useEffect(() => look(r, eye), [])
  const J = MOVE[mood], big = mood === 'shock'
  return <motion.svg ref={r} key={mood} className="nemo" viewBox="0 0 120 124" width={size} height={size * 1.03} role="img" aria-label="네모" animate={J} transition={{ duration: mood === 'think' ? 1.2 : .7 }} style={{ originX: .45, originY: 1 }}>
    <ellipse cx="58" cy="116" rx="42" ry="6" fill="#1d2a57" opacity=".12" />
    <path d="M90 40l18-16v68l-18 20z" fill="#2347b8" /><path d="M12 40h78v72H12z" fill="#3563e9" />
    <motion.g animate={mood === 'think' ? { y: -9, rotate: -9 } : { y: 0, rotate: 0 }} style={{ originX: 0, originY: 1 }}><path d="M12 40l18-16h78L90 40z" fill="#8fb0ff" /></motion.g>
    {mood === 'think' && <motion.g animate={{ opacity: [.2, 1, .2] }} transition={{ repeat: 2, duration: 1.2 }} fill="#ffc933"><circle cx="58" cy="16" r="5" /><circle cx="72" cy="7" r="3.5" /></motion.g>}
    {mood === 'cheer' ? <g fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round"><path d="M27 76q8-13 16 0M59 76q8-13 16 0" /></g> : <><circle cx="35" cy="72" r={big ? 14 : 12} fill="#fff" /><circle cx="67" cy="72" r={big ? 14 : 12} fill="#fff" />{big && <ellipse cx="51" cy="93" rx="6" ry="6" fill="#1d2a57" />}<g ref={eye} style={{ transition: 'transform .12s' }} fill="#1d2a57"><circle cx="35" cy="72" r={big ? 4 : 6} /><circle cx="67" cy="72" r={big ? 4 : 6} /></g></>}
    <path d="M12 96h78v7H12z" fill="#ffc933" /><path d="M90 96l18-18v7l-18 18z" fill="#d9a21b" /></motion.svg>
}
export const Cube = ({ s = 24 }) => <svg viewBox="0 0 24 24" width={s} height={s} aria-hidden="true" style={{ flex: 'none' }}><path d="M12 2l9 5-9 5-9-5z" fill="#ffe08a" /><path d="M3 7l9 5v10l-9-5z" fill="#ffc933" /><path d="M21 7l-9 5v10l9-5z" fill="#dd9f12" /></svg>
export const Item = ({ k, s = 64 }) => <span className="item" style={{ width: s, height: s }}>{thumb(k) && <img src={thumb(k)} alt="" draggable="false" />}</span>
export const Cup = ({ c, s = 44 }) => <svg viewBox="0 0 60 78" height={s * 1.5} aria-hidden="true"><defs><linearGradient id={'g' + c.slice(1)} x1="0" x2="1"><stop offset="0" stopColor={c} stopOpacity=".95" /><stop offset=".55" stopColor={c} stopOpacity=".55" /><stop offset="1" stopColor={c} /></linearGradient></defs>
  <path d="M10 22h40l-4 48q-16 5-32 0z" fill={`url(#g${c.slice(1)})`} /><ellipse cx="30" cy="22" rx="20" ry="4.5" fill={c} /><ellipse cx="30" cy="22" rx="20" ry="4.5" fill="#fff" opacity=".35" />
  <path d="M7 7l6.500 64q16.500 6 33 0L53 7" fill="#fff" fillOpacity=".14" stroke="#7d8b84" strokeWidth="1.600" strokeLinejoin="round" /><ellipse cx="30" cy="7" rx="23" ry="4.500" fill="none" stroke="#7d8b84" strokeWidth="1.600" /><path d="M15 15l4 46" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" /></svg>
export function Box({ w, d, h, grid }) {
  const k = .5, W = w + d * k, H = h + d * k, u = 250 / Math.max(W, H * 1.15), x0 = 48, y0 = 16 + d * k * u, P = (x, y, z) => `${x0 + (x + z * k) * u},${y0 + (h - y - z * k) * u}`
  const L = (a, b, c) => <path key={a + b} d={`M${a}L${b}`} stroke="#1d2a57" strokeWidth=".8" opacity=".45" />, g = []
  if (grid) { for (let i = 1; i < w; i++) g.push(L(P(i, 0, 0), P(i, h, 0)), L(P(i, h, 0), P(i, h, d))); for (let i = 1; i < h; i++) g.push(L(P(0, i, 0), P(w, i, 0)), L(P(w, i, 0), P(w, i, d))); for (let i = 1; i < d; i++) g.push(L(P(0, h, i), P(w, h, i)), L(P(w, 0, i), P(w, h, i))) }
  const t = { fontSize: 17, fill: '#1d2a57', textAnchor: 'middle' }
  return <svg className="solid" viewBox={`0 0 ${x0 + W * u + 52} ${y0 + h * u + 30}`} role="img" aria-label={`가로 ${w}, 세로 ${d}, 높이 ${h}인 직육면체`}><g stroke="#1d2a57" strokeWidth="1.8" strokeLinejoin="round"><path d={`M${P(0, 0, 0)}L${P(w, 0, 0)}L${P(w, h, 0)}L${P(0, h, 0)}z`} fill="#a9c6ff" /><path d={`M${P(0, h, 0)}L${P(w, h, 0)}L${P(w, h, d)}L${P(0, h, d)}z`} fill="#dbe7ff" /><path d={`M${P(w, 0, 0)}L${P(w, h, 0)}L${P(w, h, d)}L${P(w, 0, d)}z`} fill="#6f97f0" /></g>{g}
    {!grid && <><text {...t} x={x0 + w * u / 2} y={y0 + h * u + 21}>{w} cm</text><text {...t} x={x0 - 4} y={y0 + h * u / 2 + 5} style={{ textAnchor: 'end' }}>{h} cm</text><text {...t} x={x0 + (w + d * k / 2) * u + 8} y={y0 + (h - d * k / 2) * u + 16} style={{ textAnchor: 'start' }}>{d} cm</text></>}</svg>
}
export function Solid({ t, n, note, big }) {
  const a = Array.from({ length: n }, (_, i) => (i + .5) / n * Math.PI * 2 + (n % 2 ? Math.PI / 2 - Math.PI / n : .18)), X = v => 120 + 78 * Math.cos(v), Y = v => 24 * Math.sin(v), top = 46, bot = 186, xs = a.map(X), lo = Math.min(...xs), hi = Math.max(...xs)
  const back = i => Y(a[i]) < -4 && xs[i] > lo + .5 && xs[i] < hi - .5, S = { stroke: '#1d2a57', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round', fill: 'none' }, D = { ...S, strokeWidth: 1.5, strokeDasharray: '5 5', opacity: .6 }
  const pts = y => a.map(v => `${X(v)},${y + Y(v)}`).join(' '), P = t === 'prism'
  return <figure className={'solid' + (big ? ' bigs' : '')}><svg viewBox="0 0 240 226" role="img" aria-label={P ? '각기둥 그림' : '각뿔 그림'}>
    <g fill="#cfe0ff" stroke="#cfe0ff" strokeWidth=".6"><polygon points={pts(bot)} />{a.map((v, i) => { const w = a[(i + 1) % n]; return <path key={'f' + i} d={P ? `M${X(v)},${top + Y(v)}L${X(w)},${top + Y(w)}V${bot + Y(w)}L${X(v)},${bot + Y(v)}z` : `M120,24L${X(v)},${bot + Y(v)}L${X(w)},${bot + Y(w)}z`} /> })}</g>
    {P && <polygon points={pts(top)} {...S} fill="#dbe7ff" />}
    {a.map((v, i) => { const j = (i + 1) % n, hid = back(i) || back(j) || (Y(v) + Y(a[j])) / 2 < -6; return <path key={i} d={`M${X(v)},${bot + Y(v)}L${X(a[j])},${bot + Y(a[j])}`} {...(hid ? D : S)} /> })}
    {a.map((v, i) => <path key={'v' + i} d={P ? `M${X(v)},${top + Y(v)}V${bot + Y(v)}` : `M120,24L${X(v)},${bot + Y(v)}`} {...(back(i) ? D : S)} />)}</svg>{note && <figcaption>{note}</figcaption>}</figure>
}
const PC = ['#ffc933', '#ff8fae', '#2fb79a', '#6f97f0']
export function Fig({ f }) {
  if (!f) return null
  if (f.k === 'dots') return <div className="dots">{f.r.map(([n, c, col]) => <div key={n}><b>{n}</b><span>{Array.from({ length: c }, (_, i) => <i key={i} style={{ background: col }} />)}</span></div>)}</div>
  if (f.k === 'grid') return <div className="grid" style={{ '--c': f.n > 10 ? 5 : 10 }} aria-label={`${f.n}칸 중 ${f.on}칸을 칠한 그림`}>{Array.from({ length: f.n }, (_, i) => <i key={i} className={i < f.on ? 'on' : ''} />)}</div>
  if (f.k === 'strip') { let c = 0; return <div className="strips">{Array.from({ length: f.n }, (_, r) => <div key={r}>{Array.from({ length: f.parts }, (_, i) => <i key={i} className={f.on === 'col' ? (i ? '' : 'on') : f.on === 'two' ? (i < 4 ? 'on' : i < 8 ? 'on2' : '') : c++ < f.on ? 'on' : ''} />)}</div>)}{f.note && <small>{f.note}</small>}</div> }
  if (f.k === 'split') return <div className="strips split"><div>{Array.from({ length: f.parts }, (_, a) => <span key={a}>{Array.from({ length: f.sub }, (_, b) => { const n = a * f.sub + b; return <i key={b} className={n < (f.hit || 0) ? 'on2' : n < f.on ? 'on' : ''} /> })}</span>)}</div></div>
  if (f.k === 'bags') return <div className="bagf">{f.b.map((n, k) => n > 0 && <div key={k} className={'u' + k}><b>{['1', '0.1', '0.01'][k]}</b><div className="bags">{Array.from({ length: n }, (_, i) => <i key={i} />)}</div></div>)}</div>
  if (f.k === 'hund') return <div className="hund"><div>{Array.from({ length: 100 }, (_, i) => <i key={i} className={i < f.on ? 'on' : ''} />)}</div></div>
  if (f.k === 'box') return <Box {...f} />
  if (f.k === 'solid') return <Solid {...f} />
  if (f.k === 'band') return <div className="bandf"><div className="band">{f.s.map(([n, v], i) => <i key={n} style={{ width: v + '%', background: PC[i] }} />)}</div><ul className="leg">{f.s.map(([n, v, q], i) => <li key={n}><i style={{ background: PC[i] }} />{n} <b>{q || v + '%'}</b></li>)}</ul></div>
  if (f.k === 'pie') { let c = 0; return <div className="pief"><div className="pie" style={{ background: `conic-gradient(${f.s.map(([, v], i) => `${PC[i]} ${c}% ${c += v}%`).join(',')})` }} /><ul className="leg">{f.s.map(([n, v], i) => <li key={n}><i style={{ background: PC[i] }} />{n} <b>{v}%</b></li>)}</ul></div> }
  return <div className="price"><b>{f.p}</b><span>{f.o}</span></div>
}
