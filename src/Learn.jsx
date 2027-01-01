import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { DragDropProvider, useDraggable, useDroppable } from '@dnd-kit/react'
import NumberFlow from '@number-flow/react'
import confetti from 'canvas-confetti'
import { useS, up, award, pr, upPr, fin, putAudio, get, dkey, call } from './store.js'
import { MIS, UNKNOWN } from './data.js'
import { PS, key, dk, byId, FR } from './units.jsx'
import { LABS } from './labs.jsx'
import { Solid3 } from './Stage.jsx'
import { settle, begin, part, pdone, PART } from './mission.js'
import { Nemo, Cup, Fig } from './art.jsx'

const Back = ({ go }) => <button className="back" onClick={() => go('home')}>← 골목으로</button>
const Say = ({ mood, children }) => { const r = useRef(); useEffect(() => { r.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [children]); return <div className="say" ref={r}><Nemo size={92} mood={mood} /><div className="bubble" aria-live="polite">{children}</div></div> }
const finish = (u, id, go, nx) => { up(d => { d.done[dk(u, id)] = Date.now() }); nx ? go('learn', nx) : go('home') }

const PROPS = {
  fd: () => <div className="sfd"><Fig f={{ k: 'strip', n: 2, parts: 1, on: 2 }} /><div className="row">{[1, 2, 3].map(i => <i key={i} className="plate">{i}번</i>)}</div></div>,
  pz: () => <Solid3 t="prism" n={6} />,
  dv: () => <Fig f={{ k: 'price', p: '4.2 kg', o: '통 4개' }} />,
  r: () => <Fig f={{ k: 'dots', r: [['어제 레몬', 2, '#ffc933'], ['어제 물', 8, '#a9c6ff'], ['오늘 레몬', 4, '#ffc933'], ['오늘 물', 10, '#a9c6ff']] }} />,
  gr: () => <div className="two t2">{[['월요일 20명', 10, 20], ['토요일 50명', 15, 50]].map(([n, a, b]) => <div key={n}><b>{n}</b><div className="ppl">{Array.from({ length: b }, (_, i) => <i key={i} className={i < a ? 'on' : ''} />)}</div><small>노란색이 레모네이드</small></div>)}</div>,
  vo: () => <Fig f={{ k: 'box', w: 12, d: 2, h: 1 }} /> }
function Story({ go, u }) { // 대화를 한 마디씩 눌러 넘긴다
  const s = useS(), t = u.story, g = s.g[u.id] || '', L = [...t.p.map(x => [0, x]), [1, t.q], ...t.e.map(x => [0, x])], [n, setN] = useState(s.done[dk(u, 'story')] || g ? L.length : 1), P = PROPS[u.id], end = n >= L.length
  return <main className="wrap pad two"><div><Back go={go} /><h1>{t.t}</h1><div className="chat" aria-live="polite">{L.slice(0, n).map(([w, x], i) => <motion.div key={i} className={w ? 'me' : ''} initial={{ opacity: 0, y: 12, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }}>{w === 1 && <Nemo size={58} mood="think" />}<p>{x}</p></motion.div>)}</div>{!end && <button className="go" onClick={() => setN(n + 1)}>다음 이야기</button>}</div>
    <div><div className="card prop"><P /></div>{end && <motion.div className="card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}><h2>{t.ask}</h2><p className="soft">틀려도 괜찮아요. 지금 생각을 적어 두면, 나중에 얼마나 달라졌는지 볼 수 있어요.</p>
      <label htmlFor="guess">내 첫 생각</label><textarea id="guess" rows="3" value={g} onChange={e => { const v = e.target.value; up(d => { d.g[u.id] = v }) }} placeholder="내 생각에는…" />
      <button className="go" disabled={g.trim().length < 4} onClick={() => finish(u, 'story', go, 'lab')}>실험하러 가기</button></motion.div>}</div></main>
}
function LabShell({ go, u }) {
  const L = LABS[u.id]; if (!L) return <Lab go={go} u={u} />
  return <main className="wrap pad"><Back go={go} /><h1>{u.lab}</h1><L done={<div className="card"><h2>{u.sum.t}</h2>{u.sum.p.map(x => <p key={x}>{x}</p>)}<button className="go" onClick={() => { award(dk(u, 'lab'), 5, `${u.lab} 마치기`); finish(u, 'lab', go, 'concept') }}>개념 정리하러 가기</button></div>} /></main>
}
function Src({ id, name, c, add }) {
  const { ref, isDragging } = useDraggable({ id })
  return <button ref={ref} className="src" style={{ opacity: isDragging ? .6 : 1 }} onClick={() => add(id)} aria-label={`${name} 한 컵 넣기`}><Cup c={c} s={54} /><span>{name}</span></button>
}
function Jug({ l, w }) {
  const { ref, isDropTarget } = useDroppable({ id: 'jug' }), t = l + w, h = Math.min(1, t / 20) * 168, r = t ? l / t : 0
  const m = Math.min(1, r * 3.6), col = `rgb(${Math.round(190 + 65 * m)},${Math.round(215 - 10 * m)},${Math.round(255 - 190 * m)})`
  return <div ref={ref} className={'jug' + (isDropTarget ? ' over' : '')}><svg viewBox="0 0 220 240" role="img" aria-label={`레몬즙 ${l}컵, 물 ${w}컵이 든 통`}>
    <defs><clipPath id="jc"><path d="M40 30h126l-9 180q-54 16-108 0z" /></clipPath><linearGradient id="gl" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset=".25" stopColor="#fff" stopOpacity=".1" /><stop offset=".8" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#2c4a3c" stopOpacity=".16" /></linearGradient></defs>
    <ellipse cx="106" cy="222" rx="72" ry="9" fill="#24382f" opacity=".13" />
    <path d="M162 62c44-8 46 62 4 82" fill="none" stroke="#9fb0a6" strokeWidth="9" strokeLinecap="round" /><path d="M162 62c44-8 46 62 4 82" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".8" />
    <path d="M40 30h126l-9 180q-54 16-108 0z" fill="#fff" fillOpacity=".55" />
    <g clipPath="url(#jc)"><motion.g initial={false} animate={{ y: 218 - h }} transition={{ duration: .3 }}><motion.rect x="30" y="0" width="150" height="230" initial={false} animate={{ fill: col }} opacity=".88" /><ellipse cx="104" cy="1" rx="63" ry="6" fill="#fff" opacity=".5" /></motion.g></g>
    <path d="M40 30h126l-9 180q-54 16-108 0z" fill="url(#gl)" stroke="#8b9d93" strokeWidth="2.5" /><path d="M36 30q-10-12 6-14q62-8 124 2q8 6 0 12q-64 10-130 0z" fill="#fff" fillOpacity=".5" stroke="#8b9d93" strokeWidth="2.500" /><path d="M58 46l7 140" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity=".65" /></svg>{!t && <p>여기에 부어요</p>}</div>
}
const MISSION = [
  ['m1', '레몬즙 2컵에 물 8컵을 부어 어제의 맛을 만들어요.', (l, w) => l === 2 && w === 8],
  ['m2', '레몬즙을 4컵으로 늘려 봐요. 어제와 같은 맛이 되려면 물은 몇 컵일까요?', (l, w) => l === 4 && w === 16],
  ['m3', '더 작게, 레몬즙 1컵으로도 같은 맛을 만들어 봐요.', (l, w) => l === 1 && w === 4],
]
function Lab({ go, u }) {
  const s = useS(), [c, setC] = useState({ l: 0, w: 0 }), [hist, setH] = useState([])
  const add = id => setC(c => { const n = { ...c, [id]: Math.min(id === 'l' ? 8 : 20, c[id] + 1) }; setH(h => [...h, c]); return n })
  const cur = MISSION.find(m => !s.lab[m[0]]), pc = c.w ? c.l / c.w * 100 : null
  const taste = !c.l && !c.w ? '통이 비어 있어요' : !c.w ? '레몬즙뿐이에요. 물을 부어 볼까요?' : !c.l ? '그냥 물이에요' : Math.abs(pc - 25) < .01 ? '어제와 똑같은 맛!' : pc > 25 ? '어제보다 셔요' : '어제보다 싱거워요'
  useEffect(() => { if (cur && cur[2](c.l, c.w)) { up(d => { d.lab[cur[0]] = 1 }) } }, [c, cur])
  const all = MISSION.every(m => s.lab[m[0]])
  return <main className="wrap pad"><Back go={go} /><h1>레모네이드 실험실</h1><DragDropProvider onDragEnd={e => { if (!e.canceled && e.operation.target?.id === 'jug') add(e.operation.source.id) }}>
    <div className="lab"><div className="cups"><p className="soft">컵을 통으로 끌어다 놓거나 톡 눌러요.</p><div><Src id="l" name="레몬즙" c="#ffc933" add={add} /><Src id="w" name="물" c="#a9c6ff" add={add} /></div>
      <div className="row"><button disabled={!hist.length} onClick={() => { setC(hist.at(-1)); setH(h => h.slice(0, -1)) }}>한 컵 되돌리기</button><button onClick={() => { setH(h => [...h, c]); setC({ l: 0, w: 0 }) }}>비우기</button></div></div>
      <Jug {...c} />
      <div className="read"><p className={'taste ' + (pc === 25 ? 'ok' : '')}>{taste}</p>
        <div className="ratio"><span><small>레몬즙</small><NumberFlow value={c.l} /></span><b>:</b><span><small>물 (기준)</small><NumberFlow value={c.w} /></span></div>
        <Fig f={{ k: 'dots', r: [['레몬즙', c.l, '#ffc933'], ['물', c.w, '#a9c6ff']] }} /></div></div></DragDropProvider>
    <ol className="missions">{MISSION.map(m => <li key={m[0]} className={s.lab[m[0]] ? 'done' : cur === m ? 'on' : ''}>{m[1]}</li>)}</ol>
    {all && <div className="card"><h2>세 통이 모두 같은 맛이에요. 무엇이 같았을까요?</h2><p>컵의 수는 모두 달랐어요. 2와 8, 4와 16, 1과 4. 네모처럼 똑같이 <b>더하면</b> 맛이 변하고, 똑같이 <b>몇 배</b> 하면 맛이 그대로였어요.</p><p>물을 기준으로 레몬즙이 얼마만큼인지가 맛을 정해요. 이것을 수로 나타내는 방법을 배워 볼게요.</p>
      <button className="go" onClick={() => { award('lab', 5, '레모네이드 실험 마치기'); finish(u, 'lab', go, 'concept') }}>개념 정리하러 가기</button></div>}
  </main>
}
function Concept({ go, u }) {
  const [n, setN] = useState(0), [pick, setP] = useState(null), [g, setG] = useState(0)
  const G = [['7', '10', 70], ['3', '10', 30], ['2', '5', 40]]
  const pages = u.concept || [
    { t: '비: 둘을 견주는 방법', b: <><p>레몬즙 2컵과 물 8컵을 견줄 때 <b className="big">2 : 8</b>이라고 쓰고 ‘2 대 8’이라고 읽어요.</p><p>기호 <b>:</b> 뒤에 있는 수가 <mark>기준량</mark>, 앞에 있는 수가 <mark className="y">비교하는 양</mark>이에요. ‘<b>물의 양에 대한</b> 레몬즙의 양’이라고 하면 물이 기준이에요.</p></>,
      q: '‘연필 수에 대한 지우개 수의 비’에서 기준은 무엇일까요?', o: ['연필', '지우개'], a: 0, no: '‘~에 대한’ 바로 앞에 있는 말을 찾아봐요.' },
    { t: '비율: 비를 하나의 수로', b: <><p>비교하는 양이 기준량의 얼마만큼인지를 수로 나타낸 것이 <mark>비율</mark>이에요.</p><p className="eq">비율 = <FR a="비교하는 양" b="기준량" /></p><p>2 : 8의 비율은 <FR a="2" b="8" /> = <FR a="1" b="4" />, 소수로는 0.25예요. 4 : 16도 1 : 4도 모두 <FR a="1" b="4" />이라서 맛이 같았던 거예요.</p></>,
      q: '3 : 5를 비율로 쓸 때, 분모에 올 수는 무엇일까요?', o: ['3', '5'], a: 1, no: '기준량이 분모예요. : 의 어느 쪽이 기준이었나요?' },
    { t: '백분율: 기준을 100으로', b: <><p>기준량을 100으로 놓았을 때의 비율이 <mark>백분율</mark>이고, %(퍼센트)를 붙여요. 아래를 눌러 100칸에 칠해 봐요.</p><div className="row">{G.map(([a, b], i) => <button key={i} aria-pressed={g === i} onClick={() => setG(i)}><FR a={a} b={b} /></button>)}</div>
      <div className="hund"><div>{Array.from({ length: 100 }, (_, i) => <i key={i} className={i < G[g][2] ? 'on' : ''} />)}</div><p><FR a={G[g][0]} b={G[g][1]} /> = <FR a={G[g][2]} b="100" /> = <b className="big"><NumberFlow value={G[g][2]} />%</b></p></div></>,
      q: '한 통의 50%를 마셨어요. 얼마나 마셨을까요?', o: ['절반', '50컵'], a: 0, no: '%는 컵의 수가 아니라, 전체를 100으로 놓은 비율이에요.' }]
  const p = pages[n], ok = pick === p.a
  return <main className="wrap pad"><Back go={go} /><div className="cards"><p className="soft">{n + 1} / 3</p><h1>{p.t}</h1><div className="ctext">{p.b}</div>
    <div className="card"><h2>{p.q}</h2><div className="row">{p.o.map((o, i) => <button key={o} className={pick === i ? (ok ? 'right' : 'again') : ''} onClick={() => setP(i)}>{o}</button>)}</div>{pick !== null && <p aria-live="polite">{ok ? '맞아요! 이유까지 떠올렸다면 더 좋아요.' : p.no}</p>}
      <div className="row"><button disabled={!n} onClick={() => { setN(n - 1); setP(null) }}>이전</button><button className="go" disabled={!ok} onClick={() => n < 2 ? (setN(n + 1), setP(null)) : (award(dk(u, 'concept'), 5, '개념 정리 마치기'), up(d => { d.done[dk(u, 'concept')] = d.done[dk(u, 'concept')] || Date.now() }), go(settle(u, 0) ? 'result' : 'learn', 'probs'))}>{n < 2 ? '다음' : '개념 정리 끝내기'}</button></div></div></div></main>
}
const num = s => { s = String(s).replace(/[,\s]/g, '').replace(/(cm[²³23]?|kg|m|L|ℓ|%|원|명|개|군데)$/i, ''); return /^\d*\.?\d+$|^\d+\.$/.test(s) ? +s : NaN }
const CONF = ['확실해', '아마도', '찍었어']
function Solve({ u, n }) {
  const s = useS(), pid = key(u, 'p' + n), r = pr(pid), k = (r.phase === 'twin' ? 't' : r.phase === 'bridge' ? 'b' : 'p') + n, qid = key(u, k), q = u.Q[k], main = u.Q['p' + n]
  const [wait, setWait] = useState(false), [a, setA] = useState(''), [b, setB] = useState(''), [conf, setConf] = useState(null), [msg, setMsg] = useState(null), [memo, setMemo] = useState('')
  useEffect(() => { setA(''); setB(''); setConf(null) }, [qid])
  const v = q.frac ? num(a) / num(b) : num(a), ready = Number.isFinite(v) && conf !== null && !r.lock && !wait
  const submit = async e => {
    e.preventDefault(); if (!ready) return
    let j; setWait(true)
    try { j = await call('sg_judge', { q: qid, v }) } catch { setMsg({ m: 'hi', t: '인터넷 연결이 끊겨서 확인하지 못했어. 답은 그대로 있으니 잠시 뒤 다시 눌러 줘.' }); return } finally { setWait(false) }
    if (j.ok) {
      const t = []
      if (r.phase === 'bridge') { upPr(pid, p => { p.phase = 'main'; p.run = 0; p.bridged = 1 }); setMsg({ m: 'cheer', t: '다리를 건넜어요! 방금 쓴 생각을 들고 원래 문제로 돌아가 볼까요?' }); return }
      if (r.phase === 'main') {
        award('s' + pid, 3, `${u.name} ${n}번 해결`); if (r.wrong.length) award('f' + pid, 5, `${u.name} ${n}번을 스스로 고침`)
        const twin = r.wrong.length || r.hints || conf > 0
        upPr(pid, p => { p.tries++; p.conf = p.conf ?? conf; p.phase = twin ? 'twin' : 'done'; p.run = 0 })
        setMsg({ m: 'cheer', t: twin ? (r.wrong.length ? '스스로 고쳐서 해냈어요! 정말 내 것이 됐는지 숫자를 바꿔 한 번 더 해 봐요.' : '맞았어요! 숫자와 이야기가 바뀌어도 통하는지 확인해 봐요.') : '한 번에, 확신을 가지고 풀었어요! 다음 계단으로 가요.' })
      } else { upPr(pid, p => { p.phase = 'done' }); setMsg({ m: 'cheer', t: '상황이 바뀌어도 통했어요. 이 생각은 이제 내 도구예요!' }) }
      return
    }
    up(d => { if (j.mis) d.codex[j.mis] = (d.codex[j.mis] || 0) + 1 })
    upPr(pid, p => { p.tries++; p.run++; p.conf = p.conf ?? conf; if (p.phase !== 'bridge') p.wrong.push({ q: qid, mis: j.mis, conf, at: Date.now() }); if (p.run % 3 === 0) p.lock = 1 })
    setMsg({ m: 'think', t: j.mis ? MIS[j.mis].q : UNKNOWN, c: j.mis && !s.codex[j.mis] ? MIS[j.mis].name : null }); setConf(null)
  }
  if (fin(pid)) return <div className="card"><p className="soft">{n}번 · {main.aim}</p><p className="qt">{main.t}</p><Fig f={main.fig} /><Say mood={r.phase === 'done' ? 'cheer' : 'hi'}>{msg?.t || (r.phase === 'done' ? '이 계단은 이미 올랐어요!' : '보류함에 넣어 두었어요. 토요일에 부모님과 함께 다시 생각해 봐요.')}</Say>{r.phase === 'parked' && <button onClick={() => { upPr(pid, p => { p.phase = 'main'; p.run = 0 }); setMsg(null) }}>지금 다시 도전하기</button>}</div>
  return <div className="two"><div className="card"><p className="soft">{r.phase === 'twin' ? '쌍둥이 문제' : r.phase === 'bridge' ? '다리 문제 · 한 걸음 쉬운 문제' : `${n}번 · ${q.lv} · ${q.aim}`}</p><p className="qt">{q.t}</p><Fig f={q.fig} />
    {r.phase === 'main' && <div className="hints"><AnimatePresence initial={false}>{main.h.slice(0, r.hints).map((h, i) => <motion.p key={i} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>{h}</motion.p>)}</AnimatePresence>
      {r.hints < 3 ? <button onClick={() => upPr(pid, p => { p.hints++ })}>생각의 길 열기 ({r.hints}/3)</button> : r.run >= 1 && !r.bridged && <button onClick={() => { upPr(pid, p => { p.phase = 'bridge'; p.lock = 0 }); setMsg(null) }}>더 쉬운 다리 문제부터 하기</button>}
      {r.hints >= 3 && r.bridged && r.run >= 1 && <button onClick={() => { upPr(pid, p => { p.phase = 'parked'; p.lock = 0 }); setMsg(null) }}>보류함에 넣고 다음으로</button>}</div>}</div>
    <form className="card ans" onSubmit={submit}>
      {r.lock ? <><h2>잠깐, 숨을 고르고</h2><p>지금까지 어떻게 생각했는지 한 줄만 적으면 답 칸이 다시 열려요.</p><label htmlFor="memo">내 생각</label><textarea id="memo" rows="3" value={memo} onChange={e => setMemo(e.target.value)} placeholder="나는 먼저 …라고 생각했어요" /><button type="button" className="go" disabled={memo.trim().length < 8} onClick={() => { upPr(pid, p => { p.lock = 0; p.memo = [...(p.memo || []), memo] }); setMemo('') }}>다시 해 보기</button></> : <>
        <h2>종이에 풀고, 답을 적어요</h2>
        {q.frac ? <div className="fin"><input inputMode="numeric" aria-label="분자" value={a} onChange={e => setA(e.target.value)} /><hr /><input inputMode="numeric" aria-label="분모" value={b} onChange={e => setB(e.target.value)} /></div> : <div className="nin"><input inputMode="decimal" aria-label="답" value={a} onChange={e => setA(e.target.value)} /><span>{q.unit}</span></div>}
        <p className="lab2">얼마나 확실한가요?</p><div className="row">{CONF.map((c, i) => <button type="button" key={c} aria-pressed={conf === i} onClick={() => setConf(i)}>{c}</button>)}</div>
        <button className="go" disabled={!ready}>{wait ? '확인하는 중' : '확인하기'}</button></>}
      {msg && <Say mood={msg.m}>{msg.t}{msg.c && <small className="new">실수 노트에 ‘{msg.c}’ 카드가 생겼어요</small>}</Say>}
    </form></div>
}
function Probs({ go, u }) {
  const s = useS(), id = n => key(u, 'p' + n), [n, setN] = useState(() => PS.find(p => !fin(id(p))) || 1), all = PS.every(p => fin(id(p))), three = pdone(s, u, 1), [won, setWon] = useState(false)
  useEffect(() => { if (three && settle(u, 1)) setWon(true) }, [three])
  return <main className="wrap pad"><Back go={go} /><h1>문제 계단</h1><div className="ladder">{PS.map(p => { const f = s.pr[id(p)]?.phase; return <button key={p} style={{ '--k': p - 1 }} aria-current={n === p ? 'step' : undefined} disabled={p > 1 && !fin(id(p - 1)) && !fin(id(p))} className={f === 'done' ? 'done' : f === 'parked' ? 'park' : ''} onClick={() => setN(p)}><b>{p}</b><small>{u.Q['p' + p].lv}</small></button> })}</div>
    <Solve key={n} u={u} n={n} />
    {fin(id(n)) && <div className="row end">{won && n === 3 ? <button className="go" onClick={() => go('result')}>미션 결과 보기</button> : n < 5 ? <button className="go" onClick={() => { if (n === 3) begin(u, 2); setN(n + 1); window.scrollTo(0, 0) }}>다음 계단으로</button> : all && <button className="go" onClick={() => finish(u, 'probs', go, 'explain')}>설명하러 가기</button>}</div>}</main>
}
const CUES = ['먼저 … 했어요', '왜냐하면 …', '그래서 … 계산했어요', '답이 맞는지 … 확인했어요']
function Explain({ go, u }) {
  const s = useS(), pid = 'p' + (u.ex.find(n => s.pr[key(u, 'p' + n)]?.phase === 'done') || u.ex[0]), e = s.ex[u.id] || { status: 'none' }, dn = dk(u, 'explain')
  const [rec, setRec] = useState(null), [sec, setSec] = useState(0), [blob, setBlob] = useState(null), [url, setUrl] = useState(null), [err, setErr] = useState(''), [text, setText] = useState(e.status === 'again' ? '' : e.text || ''), [cue, setCue] = useState({}), [sending, setSending] = useState(false)
  const tm = useRef(), live = useRef()
  useEffect(() => () => { clearInterval(tm.current); live.current?.getTracks().forEach(t => t.stop()) }, [])
  useEffect(() => { if (!blob) return; const u = URL.createObjectURL(blob); setUrl(u); return () => URL.revokeObjectURL(u) }, [blob])
  const start = async () => {
    setErr('')
    try {
      const st = await navigator.mediaDevices.getUserMedia({ audio: true }); live.current = st
      const mt = ['audio/mp4', 'audio/webm;codecs=opus'].find(t => MediaRecorder.isTypeSupported(t)), m = new MediaRecorder(st, { ...(mt && { mimeType: mt }), audioBitsPerSecond: 48000 }), ch = []; m.ondataavailable = x => ch.push(x.data)
      m.onstop = () => { st.getTracks().forEach(t => t.stop()); clearInterval(tm.current); setBlob(new Blob(ch, { type: m.mimeType })); setRec(null) }
      m.start(); setRec(m); setSec(0); let n = 0; tm.current = setInterval(() => { setSec(++n); if (n >= 90) m.state === 'recording' && m.stop() }, 1000)
    } catch { setErr('이 화면에서는 마이크를 쓸 수 없어요. 아래에 글로 설명해 주세요.') }
  }
  const ok = (blob && sec >= 5) || text.trim().length >= 25
  const send = async () => {
    const at = Date.now(), first = !s.done[dn]
    if (blob) { setSending(true); try { await putAudio(blob, at) } catch { setSending(false); setErr('녹음을 보내지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'); return } setSending(false) }
    up(d => { d.ex[u.id] = { status: 'sent', pid, text: text.trim(), audio: !!blob, sec: blob ? sec : 0, at }; d.done[dn] = d.done[dn] || Date.now(); if (first) d.buys.push({ id: 'gift-' + u.id, k: u.gift, c: 0 }) })
    award(dn, 10, `${u.name} 설명하기`)
    if (first) { settle(u, 2); confetti({ particleCount: 90, spread: 75, origin: { y: .5 }, colors: ['#ffc933', '#3563e9', '#ff8fae', '#2fb79a', '#ff7d45'], disableForReducedMotion: true, zIndex: 50 }); go('result') } else go('home')
  }
  return <main className="wrap pad two"><div><Back go={go} /><h1>이번엔 내가 선생님</h1>{e.status === 'again' && <blockquote>부모님의 질문: {e.ask}</blockquote>}<p>네모가 아래 문제를 어떻게 풀었는지 궁금해해요. 답만 말하지 말고, <b>왜 그렇게 했는지</b> 들려주세요.</p>
    <div className="card"><p className="qt">{u.Q[pid].t}</p><Fig f={u.Q[pid].fig} /></div></div>
    <div className="card"><h2>말로 설명하기</h2><p className="soft">이 말들을 넣어서 설명해 봐요. 말한 것은 눌러서 표시해요.</p><div className="cues">{CUES.map((c, i) => <button key={c} aria-pressed={!!cue[i]} onClick={() => setCue({ ...cue, [i]: !cue[i] })}>{c}</button>)}</div>
      <div className="recb">{rec ? <button className="stop" onClick={() => rec.stop()}>그만 말하기 <b>{sec}초</b></button> : <button className="go" onClick={start}>{blob ? '다시 녹음하기' : '녹음 시작'}</button>}{rec && <p className="soft">듣고 있어요. 30초에서 1분이면 충분해요.</p>}{url && !rec && <audio controls src={url} />}{err && <p role="alert">{err}</p>}</div>
      <label htmlFor="ex">글로 쓰고 싶다면</label><textarea id="ex" rows="4" value={text} onChange={x => setText(x.target.value)} placeholder="먼저 … 했어요. 왜냐하면 …" />
      <button className="go" disabled={!ok || !!rec || sending} onClick={send}>{sending ? '보내는 중' : '부모님께 보내기'}</button>{!ok && !rec && <p className="soft">5초 넘게 녹음하거나 25자 넘게 쓰면 보낼 수 있어요.</p>}</div></main>
}
export default function Learn({ step, go, uid }) { const u = byId[uid], C = { story: Story, lab: LabShell, concept: Concept, probs: Probs, explain: Explain }[step]; 
  useEffect(() => { const i = part(get(), u); if (i >= 0 && PART[i].s.includes(step)) begin(u, i) }, [step, uid])
  return <C go={go} u={u} /> }
