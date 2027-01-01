import { useEffect, useState } from 'react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { useS, startDay, setTrial } from './store.js'
import Login from './Login.jsx'
import { Acorn, Tori, Village } from './art.jsx'
import { STEPS, PS, MIS } from './data.js'
import Learn from './Learn.jsx'
import { Market, Room } from './Room.jsx'
import Parent from './Parent.jsx'

const TABS = [['home', '오늘'], ['room', '토리 방'], ['market', '마켓'], ['codex', '실수 노트']]
const nextStep = s => STEPS.find(x => !s.done[x.id])?.id

function Home({ go }) {
  const s = useS(), nx = nextStep(s), e = s.explain, mins = s.day.at ? Math.floor((Date.now() - s.day.at) / 6e4) : 0
  const say = e.status === 'again' ? `부모님이 이런 게 궁금하대요. “${e.ask}”` : e.status === 'sent' ? (s.set.review === 'weekend' ? '설명을 잘 보냈어요! 토요일에 부모님이 들어 주실 거예요.' : '설명을 잘 보냈어요! 부모님이 듣고 도장을 찍어 주실 거예요.') : e.status === 'stamped' ? '도장까지 받았어요! 비와 비율을 완전히 내 것으로 만들었네요.' : !nx ? '오늘도 끝까지 생각했네요!' : s.done.story ? '기다리고 있었어. 어디까지 했는지 이어서 볼까?' : '레모네이드 가게를 열려고 하는데, 만들 때마다 맛이 달라져. 같이 이유를 찾아 줄래?'
  return <main className="home">
    <section className="scene"><Village open={!!s.done.explain} /><div className="sceneIn"><Tori size={270} mood={s.done.explain ? 'cheer' : 'hi'} /><p className="bubble">{say}</p></div></section>
    <section className="wrap pathbox">
      <div className="ttl"><div><h1>비와 비율</h1><p>수학 6학년 1학기 · 레모네이드 가게 살리기</p></div>
        <p className="meta">약속 시간 {s.set.time} · 하루 목표 {s.set.minutes}분{s.day.at && !s.done.explain ? ` · 오늘 ${mins}분째` : ''}</p></div>
      <ol className="stones">{STEPS.map((x, i) => {
        const d = s.done[x.id], on = nx === x.id || (x.id === 'explain' && e.status === 'again'), lock = !d && !on
        return <li key={x.id} className={d ? 'done' : on ? 'on' : 'lock'}><button disabled={lock} onClick={() => { startDay(); go('learn', x.id) }}>
          <span className="num">{d ? <svg viewBox="0 0 24 24" width="24" aria-label="완료"><path d="M5 13l5 5 9-11" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /></svg> : i + 1}</span>
          <span><b>{x.n}</b><small>{x.id === 'probs' && s.done.concept && !d ? `${PS.filter(p => s.pr[p]?.phase === 'done').length}/5 해결` : x.d}</small></span>
          <em>{on ? (x.id === 'explain' && e.status === 'again' ? '다시 설명' : '시작') : d ? '다시 보기' : `${x.m}분`}</em></button></li>
      })}</ol>
      {s.done.explain && <div className="ep"><h2>숲 마을 이야기 2편</h2><p>레모네이드 가게가 문을 열자, 길 건너 고슴도치가 달려왔어요. “우리 반 친구들이 어떤 간식을 좋아하는지 한눈에 보여 줄 수 있을까?” 토리는 색연필을 꺼냈어요. 다음 단원은 <b>여러 가지 그래프</b>예요.</p></div>}
    </section>
  </main>
}
function Codex() {
  const s = useS(), n = Object.keys(s.codex).length
  return <main className="wrap pad"><h1>실수 노트</h1><p className="lead">{n ? `${n}가지 실수를 찾아냈어요. 어떤 실수인지 알면 다음에는 먼저 알아챌 수 있어요.` : '문제를 풀다가 실수를 만나면 여기에 카드가 생겨요. 빈칸이 채워질수록 실수를 잘 알아채는 사람이 돼요.'}</p>
    <div className="codex">{Object.entries(MIS).map(([k, m]) => s.codex[k] ? <article key={k}><h3>{m.name}</h3><p>{m.d}</p><p className="tip">{m.tip}</p><small>{s.codex[k]}번 만남</small></article> : <article key={k} className="empty"><h3>?</h3><p>아직 만나지 못한 실수</p></article>)}</div></main>
}
export default function App() {
  const s = useS(); const [view, setV] = useState('home'); const [step, setStep] = useState('story')
  const go = (a, b) => { setV(a); if (b) setStep(b); window.scrollTo(0, 0) }
  const [, tick] = useState(0); useEffect(() => { const t = setInterval(() => tick(x => x + 1), 30000); return () => clearInterval(t) }, [])
  if (!s.role) return <Login />
  const par = s.role === 'parent' && !s.trial, v = par ? 'parent' : view === 'parent' ? 'home' : view
  return <MotionConfig reducedMotion="user"><div className={'app v-' + v}>
    <header><button className="logo" onClick={() => go('home')}>생각길</button>
      {v !== 'parent' && <nav aria-label="메뉴">{TABS.map(([k, n]) => <button key={k} aria-current={v === k ? 'page' : undefined} onClick={() => go(k)}>{n}</button>)}</nav>}
      <span className="sp" />
      {v !== 'parent' && <span className="purse" aria-label={`도토리 ${s.acorns}개`}><Acorn /><NumberFlow value={s.acorns} /></span>}
      <span className={'sync' + (s.sync.startsWith('인터넷') ? ' off' : '')} aria-live="polite">{s.trial ? '체험 중 · 저장 안 됨' : s.sync}</span>
      {s.role === 'parent' && <button className="par" onClick={() => { setTrial(!s.trial); go('home') }}>{s.trial ? '부모 페이지로' : '아이 화면 체험'}</button>}</header>
    <AnimatePresence mode="wait" initial={false}><motion.div key={v + (v === 'learn' ? step : '')} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .18 }}>
      {v === 'home' && <Home go={go} />}{v === 'learn' && <Learn step={step} go={go} />}{v === 'room' && <Room go={go} />}{v === 'market' && <Market go={go} />}{v === 'codex' && <Codex />}{v === 'parent' && <Parent />}
    </motion.div></AnimatePresence>
  </div></MotionConfig>
}
