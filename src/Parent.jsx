import { useEffect, useState } from 'react'
import { useS, up, getAudio, plan, call, pull, leave } from './store.js'
import { MIS, CUR } from './data.js'
import { PART, mmss } from './mission.js'
import { UNITS, byId, PS, key, dk, stepsOf } from './units.jsx'
const W = ['일', '월', '화', '수', '목', '금', '토'], CONF = ['확실해', '아마도', '찍었어']
const ASKS = ['기준을 왜 그것으로 정했는지 다시 들려줄래?', '다른 방법으로도 풀 수 있을까?', '답이 맞는지 어떻게 확인했어?']
function Ans({ q }) { const [a, setA] = useState(''); return a ? <p>정답: {a}</p> : <button onClick={() => call('sg_answer', { q }).then(setA).catch(() => setA('불러오지 못했어요'))}>정답 보기 (부모님만)</button> }
function Dev() {
  const s = useS(), [c, setC] = useState(''), [sure, setSure] = useState(false), [err, setErr] = useState('')
  return <><section className="card"><h2>아이 기기 연결</h2><p>아이패드에서 생각길을 열고 ‘학생’을 고른 뒤, 아래 번호를 적으면 연결됩니다. 번호는 10분 동안 한 번만 쓸 수 있어요.</p>{c && <p className="code" aria-live="polite">{c.slice(0, 3)} {c.slice(3)}</p>}<button className="go" onClick={() => { setErr(''); setC(''); call('sg_pair_new').then(r => setC(r.code)).catch(e => setErr(e.auth ? '로그인이 풀렸어요. 다시 로그인해 주세요.' : e.message === 'Load failed' || e.message === 'Failed to fetch' ? '인터넷 연결을 확인하고 다시 눌러 주세요.' : `번호를 만들지 못했어요. (${e.message})`)) }}>{c ? '새 번호 만들기' : '연결 번호 만들기'}</button>{err && <p role="alert" className="err">{err}</p>}</section>
    <section className="card"><h2>연결된 아이 기기 {s.kids}대</h2><p className="soft">기기를 잃어버렸거나 바꿨다면 모두 끊고 다시 연결하세요. 학습 기록은 그대로 남습니다.</p><div className="row"><button onClick={() => sure ? call('sg_signout', { everyone: true }).then(pull).then(() => setSure(false)).catch(() => setErr('끊지 못했어요. 잠시 뒤 다시 눌러 주세요.')) : setSure(true)}>{sure ? '한 번 더 누르면 모두 끊겨요' : '아이 기기 모두 끊기'}</button><button onClick={leave}>이 기기에서 로그아웃</button></div></section></>
}
function Talk({ uid, e, first }) {
  const s = useS(), u = byId[uid], [url, setU] = useState(null), [ask, setA] = useState(ASKS[0]), [open, setO] = useState(first && e.status === 'sent')
  useEffect(() => { let u; if (e.audio && open) getAudio(e.at).then(b => b ? setU(u = URL.createObjectURL(b)) : setU('')).catch(() => setU('')); return () => u && URL.revokeObjectURL(u) }, [e.at, e.audio, open])
  return <div className="talk"><button className="tline" aria-expanded={open} onClick={() => setO(!open)}><b>{u.name}</b><small>{{ sent: '들어 줄 설명', stamped: '도장 찍음', again: '다시 설명 기다리는 중' }[e.status]}</small></button>
    {open && <><p className="qt">{u.Q[e.pid].t}</p>{url && <audio controls src={url} />}{e.audio && url === '' && <p className="soft">녹음이 지워졌거나 불러오지 못했어요.</p>}{e.audio && url === null && <p className="soft">녹음을 불러오는 중이에요…</p>}{e.text && <blockquote>{e.text}</blockquote>}
      <p><b>이렇게 들어 보세요.</b> ‘왜냐하면’이 있나요? 답만 말하지는 않았나요? 이어서 물어볼 말: {u.Q[e.pid].parent}</p></>}
    {open && e.status === 'sent' && <><button className="go" onClick={() => up(d => { d.set.marks[e.at] = { st: 'stamped' } })}>도장 찍기</button><label htmlFor={'ask' + uid}>더 듣고 싶다면 질문을 보내요</label><select id={'ask' + uid} value={ask} onChange={x => setA(x.target.value)}>{ASKS.map(a => <option key={a}>{a}</option>)}</select><button onClick={() => up(d => { d.set.marks[e.at] = { st: 'again', ask } })}>다시 들려 달라고 하기</button></>}</div>
}
function Today() {
  const s = useS(), wk = s.set.review === 'weekend', T = Object.entries(s.ex).sort((a, b) => (b[1].status === 'sent') - (a[1].status === 'sent') || b[1].at - a[1].at), n = T.filter(x => x[1].status === 'sent').length
  const stuck = UNITS.flatMap(u => PS.map(n => [u, n, s.pr[key(u, 'p' + n)]])).filter(([, , r]) => r && (r.phase === 'parked' || (r.wrong.length >= 2 && r.phase !== 'done'))), cs = s.coupons.filter(c => c.st === 'ask')
  return <><section className="card"><h2>{n ? `들어 줄 설명이 ${n}개 있어요` : T.length ? '모두 들어 주었어요' : '아직 도착한 설명이 없어요'}</h2>
    <div className="seg" role="group" aria-label="설명 확인 방식">{[['daily', '매일 확인'], ['weekend', '주말에 모아서']].map(([k, n]) => <button key={k} aria-pressed={s.set.review === k} onClick={() => up(d => { d.set.review = k })}>{n}</button>)}</div>
    <p className="soft">{wk ? '설명은 토요일까지 모아 둡니다. 미리 들어도 괜찮아요. 아이는 기다리지 않고 다음 단원으로 갑니다.' : '하루 한 번, 3분이면 충분해요. 못 들은 날이 있어도 아이 진도는 멈추지 않습니다.'}</p>
    {T.map(([k, e], i) => <Talk key={k + e.at} uid={k} e={e} first={!i} />)}</section>
    <section className="card"><h2>학습 시간</h2>{s.hist.length ? <ul className="hist">{s.hist.slice(0, 7).map(h => { const u = byId[h.id.slice(0, -1)], i = +h.id.slice(-1), d = new Date(h.at); return <li key={h.at}><p><b>{u.name}</b> {PART[i].n}<small>{d.getMonth() + 1}/{d.getDate()}</small></p><div className="bar"><i className={!h.off && h.used > h.lim ? 'over' : ''} style={{ width: Math.min(100, h.used / h.lim * 100) + '%' }} /></div><small>집중 {mmss(h.used)}{h.off ? '' : ` / ${h.lim / 60}분`}{h.stop > 90 ? `, 멈춘 시간 ${Math.round(h.stop / 60)}분` : ''}{h.guess ? `, 찍거나 보류한 문제 ${h.guess}개` : ''}</small></li> })}</ul> : <p>아직 마친 미션이 없어요. 미션을 끝내면 걸린 시간이 여기에 쌓입니다.</p>}</section>
    <section className="card"><h2>{cs.length ? `쿠폰 요청 ${cs.length}개` : '쿠폰 요청이 없어요'}</h2>{cs.map(c => <div className="line" key={c.id}><b>{c.name}</b><span className="row"><button className="go" onClick={() => up(d => { d.set.dec[c.id] = 'ok' })}>승인</button><button onClick={() => up(d => { d.set.dec[c.id] = 'back' })}>돌려주기</button></span></div>)}
      <h2>{stuck.length ? '막힌 문제, 이렇게 물어보세요' : '막힌 문제가 없어요'}</h2>{stuck.map(([u, n]) => <div key={u.id + n} className="stuck"><p><b>{u.name} {n}번</b> {u.Q['p' + n].t}</p><p className="tip">{u.Q['p' + n].parent}</p><Ans q={key(u, 'p' + n)} /></div>)}</section></>
}
function Curri() {
  const s = useS(), [sub, setS] = useState('수학'), names = CUR.수학[0], o = s.set.order
  const mv = (i, d) => up(x => { const a = x.set.order;[a[i], a[i + d]] = [a[i + d], a[i]] })
  return <section className="card wide"><div className="seg">{Object.keys(CUR).map(k => <button key={k} aria-pressed={sub === k} onClick={() => setS(k)}>{k}</button>)}</div>
    {sub === '수학' ? <><h2>1학기 순서</h2><p className="soft">바꾼 순서는 일정과 아이 화면에 바로 반영됩니다. 이미 시작한 단원은 순서와 상관없이 열려 있어요.</p><ol className="ord">{o.map((u, i) => <li key={u} className={s.set.skip[u] ? 'off' : ''}><b>{names[u]}</b><small>{(U => s.set.skip[u] ? '건너뜀' : s.ex[U.id]?.status === 'stamped' ? '클리어' : s.done[dk(U, 'explain')] ? '도장 기다리는 중' : `${stepsOf(U).filter(x => s.done[dk(U, x.id)]).length}/5 단계`)(UNITS[u])}</small><span className="row"><button disabled={!i} onClick={() => mv(i, -1)} aria-label={names[u] + ' 위로'}>↑</button><button disabled={i === 5} onClick={() => mv(i, 1)} aria-label={names[u] + ' 아래로'}>↓</button><button disabled={!s.set.skip[u] && o.filter(x => !s.set.skip[x]).length < 2} onClick={() => up(d => { d.set.skip[u] = !d.set.skip[u] })}>{s.set.skip[u] ? '넣기' : '건너뛰기'}</button></span></li>)}</ol><h2>2학기</h2><p>{CUR.수학[1].join(' · ')}</p></>
      : <><h2>1학기</h2><p>{CUR[sub][0].join(' · ')}</p>{CUR[sub][1].length > 0 && <><h2>2학기</h2><p>{CUR[sub][1].join(' · ')}</p></>}</>}</section>
}
function Sched() {
  const s = useS(), t = s.set, [f, setF] = useState({ from: '', to: '', why: '' }), set = (k, v) => up(d => { d.set[k] = v })
  return <><section className="card"><h2>학습 리듬</h2><label htmlFor="st">시작일</label><input id="st" type="date" value={t.start} onChange={e => e.target.value && set('start', e.target.value)} />
    <p className="lab2">공부하는 요일</p><div className="row days">{[1, 2, 3, 4, 5, 6, 0].map(w => <button key={w} aria-pressed={t.days.includes(w)} onClick={() => (t.days.length > 1 || !t.days.includes(w)) && set('days', t.days.includes(w) ? t.days.filter(x => x !== w) : [...t.days, w])}>{W[w]}</button>)}</div>
    <div className="pair"><div><label htmlFor="tm">약속 시간</label><input id="tm" type="time" value={t.time} onChange={e => e.target.value && set('time', e.target.value)} /></div><div><label htmlFor="mn">미션 제한 시간</label><select id="mn" value={t.minutes} onChange={e => set('minutes', +e.target.value)}>{[15, 20, 25, 30, 40, 50, 60].map(m => <option key={m} value={m}>{m}분</option>)}</select></div></div>
    <p className="lab2">시간 보상</p><div className="seg">{[['on', '제한 시간 있음'], ['off', '시간만 재기']].map(([k, n]) => <button key={k} aria-pressed={(t.timer || 'on') === k} onClick={() => set('timer', k)}>{n}</button>)}</div><p className="soft">{t.timer === 'off' ? '걸린 시간만 기록하고, 시간에 따른 큐브는 주지 않습니다. 시계를 보면 조급해하는 날에 좋아요.' : '미션 하나(약 15~25분 분량)마다 적용됩니다. 시간을 넘겨도 큐브를 빼앗지 않습니다. 이미 시작한 미션은 처음 시간을 그대로 씁니다.'}</p>
    <h2>쉬는 기간</h2><div className="pair"><div><label htmlFor="pf">시작</label><input id="pf" type="date" value={f.from} onChange={e => setF({ ...f, from: e.target.value })} /></div><div><label htmlFor="pt">끝</label><input id="pt" type="date" value={f.to} onChange={e => setF({ ...f, to: e.target.value })} /></div></div><label htmlFor="pw">이유</label><input id="pw" value={f.why} placeholder="가족 여행" onChange={e => setF({ ...f, why: e.target.value })} /><button disabled={!f.from || (f.to && f.to < f.from)} onClick={() => { up(d => { d.set.pauses.push({ from: f.from, to: f.to || f.from, why: f.why || '쉬는 날' }) }); setF({ from: '', to: '', why: '' }) }}>쉬는 기간 추가</button>
    {t.pauses.map((p, i) => <div className="line" key={i}><span>{p.from} ~ {p.to} · {p.why}</span><button onClick={() => up(d => { d.set.pauses.splice(i, 1) })}>지우기</button></div>)}</section>
    <section className="card"><h2>앞으로 3주</h2><p className="soft">설정을 바꾸면 바로 다시 짜여요. 빠진 날은 뒤로 밀릴 뿐 쌓이지 않습니다.</p><ol className="cal">{plan(t, CUR.수학[0], 21).map(x => <li key={x.k} className={x.kind}><b>{x.d.getMonth() + 1}/{x.d.getDate()} {W[x.d.getDay()]}</b><span>{x.a}{x.b && <small>{x.b}</small>}</span></li>)}</ol></section></>
}
function Under() {
  const s = useS(), on = UNITS.filter(u => s.g[u.id] || PS.some(n => s.pr[key(u, 'p' + n)])), [id, setId] = useState(null), u = byId[id] || on.at(-1) || UNITS[0], R = n => s.pr[key(u, 'p' + n)]
  const sure = PS.filter(n => R(n)?.wrong?.some(w => w.conf === 0)), cx = Object.entries(s.codex).sort((a, b) => b[1] - a[1])
  return <><div className="seg wide">{UNITS.map(x => <button key={x.id} aria-pressed={u === x} onClick={() => setId(x.id)}>{x.name}</button>)}</div>
    <section className="card"><h2>{u.name} · 문제별 기록</h2><table><thead><tr><th>문제</th><th>틀림</th><th>힌트</th><th>처음 확신</th><th>상태</th></tr></thead><tbody>{PS.map(n => { const r = R(n); return <tr key={n}><td>{n}번<small>{u.Q['p' + n].aim}</small></td><td>{r ? r.wrong.length : '-'}</td><td>{r ? r.hints : '-'}</td><td>{r?.conf !== undefined ? CONF[r.conf] : '-'}</td><td>{{ done: '해결', parked: '보류', twin: '쌍둥이 푸는 중', bridge: '다리 문제', main: '푸는 중' }[r?.phase] || '아직'}</td></tr> })}</tbody></table>
    {s.g[u.id] && <><h2>아이의 첫 생각</h2><p className="soft">{u.story.ask}</p><blockquote>{s.g[u.id]}</blockquote></>}</section>
    <section className="card"><h2>{sure.length ? `먼저 볼 것: 확신하고 틀린 ${sure.map(n => n + '번').join(', ')}` : '확신하고 틀린 문제가 없어요'}</h2><p className="soft">모르고 틀린 것보다, 맞다고 믿고 틀린 개념이 더 오래 남습니다.</p><h2>자주 나온 오해 (전체 단원)</h2>{cx.length ? cx.map(([k, n]) => <div className="line" key={k}><span><b>{MIS[k]?.name}</b><small>{MIS[k]?.d}</small></span><b>{n}번</b></div>) : <p>아직 기록이 없어요.</p>}
      {PS.some(n => R(n)?.memo) && <><h2>멈춰서 적은 생각</h2>{PS.flatMap(n => (R(n)?.memo || []).map((m, i) => <blockquote key={n + '-' + i}>{n}번 · {m}</blockquote>))}</>}</section></>
}
function Shop() {
  const s = useS(), [n, setN] = useState(''), [c, setC] = useState(300), [sure, setSure] = useState(false)
  return <><section className="card"><h2>쿠폰 정하기</h2>{s.set.coupons.map((k, i) => <div className="ced" key={k.id}><input id={'cn' + k.id} aria-label="쿠폰 이름" value={k.name} onChange={e => { const v = e.target.value; up(d => { d.set.coupons[i].name = v }) }} /><input id={'cp' + k.id} aria-label="큐브 가격" type="number" min="1" value={k.price} onChange={e => { const v = Math.max(1, +e.target.value || 1); up(d => { d.set.coupons[i].price = v }) }} /><button onClick={() => up(d => { d.set.coupons.splice(i, 1) })}>지우기</button></div>)}
    <div className="ced"><input id="cnew" aria-label="새 쿠폰 이름" placeholder="새 쿠폰 이름" value={n} onChange={e => setN(e.target.value)} /><input id="cnewp" aria-label="새 쿠폰 가격" type="number" value={c} onChange={e => setC(+e.target.value)} /><button className="go" disabled={!n.trim() || c < 1} onClick={() => { up(d => { d.set.coupons.push({ id: 'c' + Date.now(), name: n.trim(), price: c }) }); setN('') }}>추가</button></div><p className="soft">성실히 한 주를 보내면 약 200개가 모여요.</p></section>
    <section className="card"><h2>큐브 기록</h2>{s.log.length ? s.log.slice(0, 12).map(l => <div className="line" key={l.key}><span>{l.label}</span><b>+{l.n}</b></div>) : <p>아직 모은 큐브가 없어요.</p>}
      <h2>그 밖에</h2><p className="soft">특별히 칭찬하고 싶은 날에 큐브를 선물할 수 있어요. ‘처음부터 다시’를 누르면 아이의 기록과 녹음이 모두 지워집니다.</p><div className="row"><button onClick={() => up(d => { d.set.bonus = (d.set.bonus || 0) + 100 })}>큐브 100개 선물하기</button><button onClick={() => sure ? call('sg_reset').then(pull).then(() => setSure(false)) : setSure(true)}>{sure ? '한 번 더 누르면 모두 지워져요' : '처음부터 다시'}</button></div></section></>
}
export default function Parent() {
  const s = useS(), [t, setT] = useState(s.kids || s.log.length ? 'today' : 'dev')
  const T = { today: ['오늘', Today], cur: ['커리큘럼', Curri], sch: ['일정', Sched], un: ['이해도', Under], shop: ['마켓', Shop], dev: ['기기', Dev] }, C = T[t][1]
  return <main className="wrap pad parent"><h1>부모 페이지</h1><div className="tabs">{Object.entries(T).map(([k, [n]]) => <button key={k} aria-current={t === k ? 'page' : undefined} onClick={() => setT(k)}>{n}</button>)}</div><div className="pg"><C /></div></main>
}
