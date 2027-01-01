import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { useS, startDay, setTrial, dkey } from './store.js'
import Login from './Login.jsx'
import { Cube, Nemo } from './art.jsx'
import { Town } from './Stage.jsx'
import Result, { Ring } from './Result.jsx'
import { PART, part, useClock, enter, pause, mmss, save, dropClock } from './mission.js'
import { MIS } from './data.js'
import { UNITS, byId, stepsOf, PS, key, dk, OPEN } from './units.jsx'
import Learn from './Learn.jsx'
import { Market, Room } from './Room.jsx'
import Parent from './Parent.jsx'

const TABS = [['home', '오늘'], ['room', '골목 꾸미기'], ['market', '마켓'], ['codex', '실수 노트']]

const BLANK = { status: 'none' }
// 순서대로 열린다: 앞 단원을 마쳤거나, 이미 시작했거나, 부모가 체험 중이면 열림
export const openUnits = s => { let gate = true; return s.set.order.filter(i => !s.set.skip[i]).map(i => { const u = UNITS[i], done = !!s.done[dk(u, 'explain')], o = gate || done || !!s.done[dk(u, 'story')] || s.trial; if (!done) gate = false; return { u, done, open: o } }) }
function Home({ go, uid, pick, list }) {
  const s = useS(), u = byId[uid], ST = stepsOf(u), dn = k => s.done[dk(u, k)], nx = ST.find(x => !dn(x.id))?.id, e = s.ex[uid] || BLANK, i = part(s, u), m = s.ms?.[uid + i], M = PART[i], next = list.find(x => x.open && !x.done), timed = s.set.timer !== 'off', H = s.hist.filter(h => !h.off), runs = H.findIndex(h => !h.ok), run = runs < 0 ? H.length : runs
  const say = e.status === 'again' ? `부모님이 이런 게 궁금하대요. “${e.ask}”` : e.status === 'sent' ? '설명을 보냈어. 부모님이 듣고 도장을 찍어 주실 거야.' : e.status === 'stamped' ? '도장까지 받았어! 이 단원은 이제 네 것이야.' : m ? '하던 데서 이어서 할까?' : dn('story') ? '다음 층을 올릴 차례야.' : `이번 가게는 ‘${u.theme}’. 같이 지어 볼래?`
  const start = id => { startDay(); go('learn', id) }
  return <main className="home"><section className="scene"><Town list={list} uid={uid} pick={pick} /></section>
    <section className="wrap desk"><div className="mission"><div className="who"><Nemo size={84} mood={e.status === 'stamped' ? 'cheer' : 'hi'} /><p className="bubble">{say}</p></div>
      <h1>{u.name}</h1>
      {M ? <><p className="mline"><b>{M.n}</b><span>{M.d}</span></p><div className="row"><button className="go big1" onClick={() => start(e.status === 'again' ? 'explain' : nx)}>{m ? '이어서 하기' : '미션 시작'}</button>{timed ? <p className="mlim"><b>{m ? `남은 시간 ${mmss(Math.max(0, m.lim - m.used))}` : `제한 시간 ${s.set.minutes}분`}</b><small>시간 안에 마치면 큐브 15개{i > 0 && ', 여유 보너스 최대 6개'}</small></p> : <p className="mlim"><small>끝까지 하면 큐브 5개</small></p>}</div>{timed && run > 0 && <p className="runs" aria-label={`${run}번 연속 성공`}>{[0, 1, 2].map(k => <i key={k} className={k < (run % 3 || 3) ? 'on' : ''} />)}<small>{run % 3 ? `${3 - run % 3}번 더 연속으로 성공하면 큐브 10개` : `${run}번 연속 성공! 다음 세 번에 도전해요`}</small></p>}</>
        : <><p>{OPEN[uid][2]}</p><div className="row">{e.status === 'again' && <button className="go" onClick={() => go('learn', 'explain')}>다시 설명하기</button>}{next && next.u.id !== uid && <button className="go" onClick={() => { pick(next.u.id); scrollTo(0, 0) }}>다음 단원 ‘{next.u.name}’</button>}</div></>}</div>
      <ol className="stones">{ST.map((x, k) => { const d = dn(x.id), on = nx === x.id || (x.id === 'explain' && e.status === 'again'), lock = !d && !on && !s.trial
        return <li key={x.id} className={d && !on ? 'done' : on ? 'on' : 'lock'}><button disabled={lock} onClick={() => start(x.id)}><span className="num">{d ? '✓' : k + 1}</span><span><b>{x.n}</b><small>{x.id === 'probs' && dn('concept') && !d ? `${PS.filter(p => s.pr[key(u, 'p' + p)]?.phase === 'done').length}/5 해결` : x.d}</small></span>{d && <em>다시 보기</em>}</button></li> })}</ol>
      <nav className="ulist" aria-label="단원">{list.map((x, i) => <button key={x.u.id} disabled={!x.open} aria-current={x.u.id === uid ? 'true' : undefined} className={x.done ? 'done' : ''} onClick={() => pick(x.u.id)}><span>{x.done ? '✓' : i + 1}</span>{x.u.name}</button>)}</nav></section></main>
}
function Clock({ timed }) { // 누르면 숫자를 숨길 수 있다
  const c = useClock(), [hide, setH] = useState(false); if (!c.on) return null
  const over = c.used > c.lim
  return <span className={'clock' + (c.hold ? ' hold' : '')}><button onClick={() => setH(!hide)} aria-label={hide ? '시간 보이기' : '시간 숨기기'}><Ring p={timed ? (over ? 1 : 1 - c.used / c.lim) : 1} over={timed && over} s={30} />{!hide && <b>{!timed ? mmss(c.used) : over ? `+${mmss(c.used - c.lim)}` : mmss(c.lim - c.used)}</b>}</button><button onClick={() => pause(!c.hold)}>{c.hold ? '계속' : '멈춤'}</button></span>
}
function Hold() { const c = useClock(); return c.on && c.hold ? <div className="holdv" role="dialog" aria-modal="true" aria-label="잠깐 멈춤"><div><Nemo size={130} mood="hi" /><h2>잠깐 쉬는 중</h2><p>시간도 같이 멈췄어요. 물 한 잔 마시고 와요.</p><button className="go" autoFocus onClick={() => pause(false)}>계속하기</button></div></div> : null }
function Codex() {
  const s = useS(), n = Object.keys(s.codex).length
  return <main className="wrap pad"><h1>실수 노트</h1><p className="lead">{n ? `${n}가지 실수를 찾아냈어요. 어떤 실수인지 알면 다음에는 먼저 알아챌 수 있어요.` : '문제를 풀다가 실수를 만나면 여기에 카드가 생겨요. 빈칸이 채워질수록 실수를 잘 알아채는 사람이 돼요.'}</p>
    <div className="codex">{Object.entries(MIS).map(([k, m]) => s.codex[k] ? <article key={k}><h3>{m.name}</h3><p>{m.d}</p><p className="tip">{m.tip}</p><small>{s.codex[k]}번 만남</small></article> : <article key={k} className="empty"><h3>?</h3><p>아직 만나지 못한 실수</p></article>)}</div></main>
}
export default function App() {
  const s = useS(), uidRef = useRef(null); const [view, setV] = useState('home'); const [step, setStep] = useState('story'); const [pk, pick] = useState(null)
  const go = (a, b) => { if (a === 'learn') pick(uidRef.current); setV(a); if (b) setStep(b); window.scrollTo(0, 0) }
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(t) }, [])
  const par = s.role === 'parent' && !s.trial, v = par ? 'parent' : view === 'parent' ? 'home' : view
  const L = openUnits(s), uid = (L.find(x => x.u.id === pk && x.open) || L.find(x => x.open && !x.done) || L.at(-1) || { u: UNITS[0] }).u.id
  uidRef.current = uid
  const learn = v === 'learn'; useEffect(() => { enter(learn); return () => enter(false) }, [learn])
  if (!s.role) return <Login />
  return <MotionConfig reducedMotion="user"><div className={'app v-' + v}>
    <header><button className="logo" onClick={() => go('home')}>생각길</button>
      {v !== 'parent' && <nav aria-label="메뉴">{TABS.map(([k, n]) => <button key={k} aria-current={v === k ? 'page' : undefined} onClick={() => go(k)}>{n}</button>)}</nav>}
      <span className="sp" />
      {learn && <Clock timed={s.set.timer !== 'off'} />}
      {v !== 'parent' && <span className="purse" aria-label={`큐브 ${s.acorns}개`}><Cube /><NumberFlow value={s.acorns} /></span>}
      <span className={'sync' + (s.sync.startsWith('인터넷') ? ' off' : '')} aria-live="polite">{s.trial ? '체험 중 · 저장 안 됨' : s.sync}</span>
      {s.role === 'parent' && <button className="par" onClick={() => { save(); dropClock(); setTrial(!s.trial); pick(null); go('home') }}>{s.trial ? '부모 페이지로' : '아이 화면 체험'}</button>}</header>
    <AnimatePresence mode="wait" initial={false}><motion.div key={v + (v === 'learn' ? step + uid : '')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
      {v === 'home' && <Home go={go} uid={uid} list={L} pick={pick} />}{v === 'learn' && <Learn step={step} go={go} uid={uid} />}{v === 'room' && <Room go={go} list={L} />}{v === 'result' && <Result go={go} list={L} pick={pick} />}{v === 'market' && <Market go={go} />}{v === 'codex' && <Codex />}{v === 'parent' && <Parent />}
    </motion.div></AnimatePresence>{learn && <Hold />}
  </div></MotionConfig>
}
