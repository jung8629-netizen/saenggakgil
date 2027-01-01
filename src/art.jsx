import { motion } from 'motion/react'
const A = n => `./art/${n}.webp`
export const ART = A
export const Tori = ({ mood = 'hi', size = 200 }) => <motion.img key={mood} src={A('tori-' + mood)} alt="토리" className="tori" style={{ height: size }} initial={{ opacity: .4, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }} />
export const Acorn = ({ s = 24 }) => <img src={A('heart')} alt="" style={{ height: s + 4, flex: 'none' }} />
export const Village = ({ open }) => <img className="village" src={A(open ? 'open' : 'stand')} alt={open ? '문을 연 숲속 레모네이드 가게' : '아직 문을 열지 않은 숲속 레모네이드 가게'} />
export const Item = ({ k, s = 64 }) => <span className="item" style={{ width: s, height: s }}><img src={A(k)} alt="" draggable="false" /></span>
export const Cup = ({ c, s = 44 }) => <svg viewBox="0 0 60 78" height={s * 1.5} aria-hidden="true"><defs><linearGradient id={'g' + c.slice(1)} x1="0" x2="1"><stop offset="0" stopColor={c} stopOpacity=".95" /><stop offset=".55" stopColor={c} stopOpacity=".55" /><stop offset="1" stopColor={c} /></linearGradient></defs>
  <path d="M10 22h40l-4 48q-16 5-32 0z" fill={`url(#g${c.slice(1)})`} /><ellipse cx="30" cy="22" rx="20" ry="4.5" fill={c} /><ellipse cx="30" cy="22" rx="20" ry="4.5" fill="#fff" opacity=".35" />
  <path d="M7 7l6.500 64q16.500 6 33 0L53 7" fill="#fff" fillOpacity=".14" stroke="#7d8b84" strokeWidth="1.600" strokeLinejoin="round" /><ellipse cx="30" cy="7" rx="23" ry="4.500" fill="none" stroke="#7d8b84" strokeWidth="1.600" /><path d="M15 15l4 46" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" /></svg>
export function Box({ w, d, h, grid }) {
  const k = .5, W = w + d * k, H = h + d * k, u = 250 / Math.max(W, H * 1.15), x0 = 48, y0 = 16 + d * k * u, P = (x, y, z) => `${x0 + (x + z * k) * u},${y0 + (h - y - z * k) * u}`
  const L = (a, b, c) => <path key={a + b} d={`M${a}L${b}`} stroke="#22352c" strokeWidth=".8" opacity=".45" />, g = []
  if (grid) { for (let i = 1; i < w; i++) g.push(L(P(i, 0, 0), P(i, h, 0)), L(P(i, h, 0), P(i, h, d))); for (let i = 1; i < h; i++) g.push(L(P(0, i, 0), P(w, i, 0)), L(P(w, i, 0), P(w, i, d))); for (let i = 1; i < d; i++) g.push(L(P(0, h, i), P(w, h, i)), L(P(w, 0, i), P(w, h, i))) }
  const t = { fontSize: 17, fill: '#22352c', textAnchor: 'middle' }
  return <svg className="solid" viewBox={`0 0 ${x0 + W * u + 52} ${y0 + h * u + 30}`} role="img" aria-label={`가로 ${w}, 세로 ${d}, 높이 ${h}인 직육면체`}><g stroke="#22352c" strokeWidth="1.8" strokeLinejoin="round"><path d={`M${P(0, 0, 0)}L${P(w, 0, 0)}L${P(w, h, 0)}L${P(0, h, 0)}z`} fill="#e7c98d" /><path d={`M${P(0, h, 0)}L${P(w, h, 0)}L${P(w, h, d)}L${P(0, h, d)}z`} fill="#f6e6bd" /><path d={`M${P(w, 0, 0)}L${P(w, h, 0)}L${P(w, h, d)}L${P(w, 0, d)}z`} fill="#c79f5c" /></g>{g}
    {!grid && <><text {...t} x={x0 + w * u / 2} y={y0 + h * u + 21}>{w} cm</text><text {...t} x={x0 - 4} y={y0 + h * u / 2 + 5} style={{ textAnchor: 'end' }}>{h} cm</text><text {...t} x={x0 + (w + d * k / 2) * u + 8} y={y0 + (h - d * k / 2) * u + 16} style={{ textAnchor: 'start' }}>{d} cm</text></>}</svg>
}
export function Solid({ t, n, note, big }) {
  const a = Array.from({ length: n }, (_, i) => (i + .5) / n * Math.PI * 2 + (n % 2 ? Math.PI / 2 - Math.PI / n : .18)), X = v => 120 + 78 * Math.cos(v), Y = v => 24 * Math.sin(v), top = 46, bot = 186, xs = a.map(X), lo = Math.min(...xs), hi = Math.max(...xs)
  const back = i => Y(a[i]) < -4 && xs[i] > lo + .5 && xs[i] < hi - .5, S = { stroke: '#22352c', strokeWidth: 2.2, strokeLinejoin: 'round', strokeLinecap: 'round', fill: 'none' }, D = { ...S, strokeWidth: 1.5, strokeDasharray: '5 5', opacity: .6 }
  const pts = y => a.map(v => `${X(v)},${y + Y(v)}`).join(' '), P = t === 'prism'
  return <figure className={'solid' + (big ? ' bigs' : '')}><svg viewBox="0 0 240 226" role="img" aria-label={P ? '각기둥 그림' : '각뿔 그림'}>
    <g fill="#eed9ae" stroke="#eed9ae" strokeWidth=".6"><polygon points={pts(bot)} />{a.map((v, i) => { const w = a[(i + 1) % n]; return <path key={'f' + i} d={P ? `M${X(v)},${top + Y(v)}L${X(w)},${top + Y(w)}V${bot + Y(w)}L${X(v)},${bot + Y(v)}z` : `M120,24L${X(v)},${bot + Y(v)}L${X(w)},${bot + Y(w)}z`} /> })}</g>
    {P && <polygon points={pts(top)} {...S} fill="#f6e6bd" />}
    {a.map((v, i) => { const j = (i + 1) % n, hid = back(i) || back(j) || (Y(v) + Y(a[j])) / 2 < -6; return <path key={i} d={`M${X(v)},${bot + Y(v)}L${X(a[j])},${bot + Y(a[j])}`} {...(hid ? D : S)} /> })}
    {a.map((v, i) => <path key={'v' + i} d={P ? `M${X(v)},${top + Y(v)}V${bot + Y(v)}` : `M120,24L${X(v)},${bot + Y(v)}`} {...(back(i) ? D : S)} />)}</svg>{note && <figcaption>{note}</figcaption>}</figure>
}
const PC = ['#e3b23c', '#c9785a', '#7fa08a', '#8fb3c4']
export function Fig({ f }) {
  if (!f) return null
  if (f.k === 'dots') return <div className="dots">{f.r.map(([n, c, col]) => <div key={n}><b>{n}</b><span>{Array.from({ length: c }, (_, i) => <i key={i} style={{ background: col }} />)}</span></div>)}</div>
  if (f.k === 'grid') return <div className="grid" style={{ '--c': f.n > 10 ? 5 : 10 }} aria-label={`${f.n}칸 중 ${f.on}칸을 칠한 그림`}>{Array.from({ length: f.n }, (_, i) => <i key={i} className={i < f.on ? 'on' : ''} />)}</div>
  if (f.k === 'strip') { let c = 0; return <div className="strips">{Array.from({ length: f.n }, (_, r) => <div key={r}>{Array.from({ length: f.parts }, (_, i) => <i key={i} className={c++ < f.on ? 'on' : ''} />)}</div>)}{f.note && <small>{f.note}</small>}</div> }
  if (f.k === 'box') return <Box {...f} />
  if (f.k === 'solid') return <Solid {...f} />
  if (f.k === 'band') return <div className="bandf"><div className="band">{f.s.map(([n, v], i) => <i key={n} style={{ width: v + '%', background: PC[i] }} />)}</div><ul className="leg">{f.s.map(([n, v, q], i) => <li key={n}><i style={{ background: PC[i] }} />{n} <b>{q || v + '%'}</b></li>)}</ul></div>
  if (f.k === 'pie') { let c = 0; return <div className="pief"><div className="pie" style={{ background: `conic-gradient(${f.s.map(([, v], i) => `${PC[i]} ${c}% ${c += v}%`).join(',')})` }} /><ul className="leg">{f.s.map(([n, v], i) => <li key={n}><i style={{ background: PC[i] }} />{n} <b>{v}%</b></li>)}</ul></div> }
  return <div className="price"><b>{f.p}</b><span>{f.o}</span></div>
}
