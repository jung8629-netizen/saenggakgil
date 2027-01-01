import { motion } from 'motion/react'
import lemon from './lemon.webp?inline'
const A = n => `./art/${n}.webp`
export const LEMON_URI = lemon
export const Tori = ({ mood = 'hi', size = 200 }) => <motion.img key={mood} src={A('tori-' + mood)} alt="토리" className="tori" style={{ height: size }} initial={{ opacity: .4, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }} />
export const Acorn = ({ s = 24 }) => <img src={A('heart')} alt="" style={{ height: s + 4, flex: 'none' }} />
export const Village = ({ open }) => <img className="village" src={A(open ? 'open' : 'stand')} alt={open ? '문을 연 숲속 레모네이드 가게' : '아직 문을 열지 않은 숲속 레모네이드 가게'} />
export const Item = ({ k, s = 64 }) => <span className="item" style={{ width: s, height: s }}><img src={A(k)} alt="" draggable="false" /></span>
export const Cup = ({ c, s = 44 }) => <svg viewBox="0 0 60 78" height={s * 1.5} aria-hidden="true"><defs><linearGradient id={'g' + c.slice(1)} x1="0" x2="1"><stop offset="0" stopColor={c} stopOpacity=".95" /><stop offset=".55" stopColor={c} stopOpacity=".55" /><stop offset="1" stopColor={c} /></linearGradient></defs>
  <path d="M10 22h40l-4 48q-16 5-32 0z" fill={`url(#g${c.slice(1)})`} /><ellipse cx="30" cy="22" rx="20" ry="4.5" fill={c} /><ellipse cx="30" cy="22" rx="20" ry="4.5" fill="#fff" opacity=".35" />
  <path d="M7 7l6.500 64q16.500 6 33 0L53 7" fill="#fff" fillOpacity=".14" stroke="#7d8b84" strokeWidth="1.600" strokeLinejoin="round" /><ellipse cx="30" cy="7" rx="23" ry="4.500" fill="none" stroke="#7d8b84" strokeWidth="1.600" /><path d="M15 15l4 46" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".7" /></svg>
export function Fig({ f }) {
  if (f.k === 'dots') return <div className="dots">{f.r.map(([n, c, col]) => <div key={n}><b>{n}</b><span>{Array.from({ length: c }, (_, i) => <i key={i} style={{ background: col }} />)}</span></div>)}</div>
  if (f.k === 'grid') return <div className="grid" style={{ '--c': f.n > 10 ? 5 : 10 }} aria-label={`${f.n}칸 중 ${f.on}칸을 칠한 그림`}>{Array.from({ length: f.n }, (_, i) => <i key={i} className={i < f.on ? 'on' : ''} />)}</div>
  return <div className="price"><b>{f.p}</b><span>{f.o}</span></div>
}
