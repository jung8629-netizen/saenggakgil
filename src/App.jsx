import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { useS, startDay, setTrial, dkey } from './store.js'
import Login from './Login.jsx'
import { Acorn, Tori, Village } from './art.jsx'
import { MIS } from './data.js'
import { UNITS, byId, stepsOf, PS, key, dk, OPEN } from './units.jsx'
import Learn from './Learn.jsx'
import { Market, Room } from './Room.jsx'
import Parent from './Parent.jsx'

const TABS = [['home', '오늘'], ['room', '토리 방'], ['market', '마켓'], ['codex', '실수 노트']]

const BLANK = { status: 'none' }
// 순서대로 열린다: 앞 단원을 마쳤거나, 이미 시작했거나, 부모가 체험 중이면 열림
export const openUnits = s => { let gate = true; return s.set.order.filter(i => !s.set.skip[i]).map(i => { const u = UNITS[i], done = !!s.done[dk(u, 'explain')], o = gate || done || !!s.done[dk(u, 'story')] || s.trial; if (!done) gate = false; return { u, done, open: o } }) }
function Home({ go, uid, pick }) {
  const s = useS(), list = openUnits(s), u = byId[uid], ST = stepsOf(u), dn = k => s.done[dk(u, k)], nx = ST.find(x => !dn(x.id))?.id, e = s.ex[uid] || BLANK, mins = s.day.at ? Math.floor((Date.now() - s.day.at) / 6e4) : 0, next = list.find(x => x.open && !x.done)
  const say = e.status === 'again' ? `부모님이 이런 게 궁금하대요. “${e.ask}”` : e.status === 'sent' ? (s.set.review === 'weekend' ? '설명을 잘 보냈어! 토요일에 부모님이 들어 주실 거야.' : '설명을 잘 보냈어! 부모님이 듣고 도장을 찍어 주실 거야.') : e.status === 'stamped' ? '도장까지 받았어! 이 단원은 완전히 네 것이 됐네.' : dn('story') ? '기다리고 있었어. 어디까지 했는지 이어서 볼까?' : `이번 이야기는 ‘${u.theme}’이야. 네 생각이 필요해!`
  return <main className="home">
    <section className="scene"><Village open={!!s.done.explain} /><div className="sceneIn"><Tori size={270} mood={dn('explain') ? 'cheer' : 'hi'} /><p className="bubble">{say}</p></div></section>
    <section className="wrap pathbox">
      <nav className="ulist" aria-label="단원">{list.map((x, i) => <button key={x.u.id} disabled={!x.open} aria-current={x.u.id === uid ? 'true' : undefined} className={x.done ? 'done' : ''} onClick={() => pick(x.u.id)}><span>{x.done ? '✓' : i + 1}</span>{x.u.name}</button>)}</nav>
      <div className="ttl"><div><h1>{u.name}</h1><p>수학 6학년 1학기 · {u.theme}</p></div>
        <p className="meta">약속 시간 {s.set.time} · 하루 목표 {s.set.minutes}분{s.day.k === dkey() && !dn('explain') ? ` · 오늘 ${mins}분째` : ''}</p></div>
      <ol className="stones">{ST.map((x, i) => {
        const d = dn(x.id), on = nx === x.id || (x.id === 'explain' && e.status === 'again'), lock = !d && !on && !s.trial
        return <li key={x.id} className={d && !on ? 'done' : on ? 'on' : 'lock'}><button disabled={lock} onClick={() => { startDay(); go('learn', x.id) }}>
          <span className="num">{d ? <svg viewBox="0 0 24 24" width="24" aria-label="완료"><path d="M5 13l5 5 9-11" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</span>
          <span><b>{x.n}</b><small>{x.id === 'probs' && dn('concept') && !d ? `${PS.filter(p => s.pr[key(u, 'p' + p)]?.phase === 'done').length}/5 해결` : x.d}</small></span>
          <em>{on ? (x.id === 'explain' && e.status === 'again' ? '다시 설명' : '시작') : d ? '다시 보기' : `${x.m}분`}</em></button></li>
      })}</ol>
      {dn('explain') && <div className="ep"><h2>{OPEN[uid][1]}</h2><p>{OPEN[uid][2]}</p>{next && next.u.id !== uid && <button onClick={() => pick(next.u.id)}>다음 단원 ‘{next.u.name}’ 보기</button>}</div>}
    </section>
  </main>
}
function Codex() {
  const s = useS(), n = Object.keys(s.codex).length
  return <main className="wrap pad"><h1>실수 노트</h1><p className="lead">{n ? `${n}가지 실수를 찾아냈어요. 어떤 실수인지 알면 다음에는 먼저 알아챌 수 있어요.` : '문제를 풀다가 실수를 만나면 여기에 카드가 생겨요. 빈칸이 채워질수록 실수를 잘 알아채는 사람이 돼요.'}</p>
    <div className="codex">{Object.entries(MIS).map(([k, m]) => s.codex[k] ? <article key={k}><h3>{m.name}</h3><p>{m.d}</p><p className="tip">{m.tip}</p><small>{s.codex[k]}번 만남</small></article> : <article key={k} className="empty"><h3>?</h3><p>아직 만나지 못한 실수</p></article>)}</div></main>
}
export default function App() {
  const s = useS(), uidRef = useRef(null); const [view, setV] = useState('home'); const [step, setStep] = useState('story'); const [pk, pick] = useState(null)
  const go = (a, b) => { if (a === 'learn') pick(uidRef.current); setV(a); if (b) setStep(b); window.scrollTo(0, 0) }
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(t) }, [])
  if (!s.role) return <Login />
  const par = s.role === 'parent' && !s.trial, v = par ? 'parent' : view === 'parent' ? 'home' : view
  const L = openUnits(s), uid = (L.find(x => x.u.id === pk && x.open) || L.find(x => x.open && !x.done) || L.at(-1) || { u: UNITS[0] }).u.id
  uidRef.current = uid
  return <MotionConfig reducedMotion="user"><div className={'app v-' + v}>
    <header><button className="logo" onClick={() => go('home')}>생각길</button>
      {v !== 'parent' && <nav aria-label="메뉴">{TABS.map(([k, n]) => <button key={k} aria-current={v === k ? 'page' : undefined} onClick={() => go(k)}>{n}</button>)}</nav>}
      <span className="sp" />
      {v !== 'parent' && <span className="purse" aria-label={`도토리 ${s.acorns}개`}><Acorn /><NumberFlow value={s.acorns} /></span>}
      <span className={'sync' + (s.sync.startsWith('인터넷') ? ' off' : '')} aria-live="polite">{s.trial ? '체험 중 · 저장 안 됨' : s.sync}</span>
      {s.role === 'parent' && <button className="par" onClick={() => { setTrial(!s.trial); pick(null); go('home') }}>{s.trial ? '부모 페이지로' : '아이 화면 체험'}</button>}</header>
    <AnimatePresence mode="wait" initial={false}><motion.div key={v + (v === 'learn' ? step + uid : '')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
      {v === 'home' && <Home go={go} uid={uid} pick={x => { pick(x); window.scrollTo(0, 0) }} />}{v === 'learn' && <Learn step={step} go={go} uid={uid} />}{v === 'room' && <Room go={go} />}{v === 'market' && <Market go={go} />}{v === 'codex' && <Codex />}{v === 'parent' && <Parent />}
    </motion.div></AnimatePresence>
  </div></MotionConfig>
}
