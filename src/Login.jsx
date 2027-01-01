import { useState } from 'react'
import { enter } from './store.js'
const MSG = { wait: '여러 번 틀려서 잠시 잠겼어요. 10분 뒤에 다시 해 주세요.', code: '번호가 맞지 않거나 시간이 지났어요.', short: '비밀번호는 8자 이상으로 정해 주세요.', password: '비밀번호가 맞지 않아요.', nosetup: '아직 처음 설정을 하지 않았어요. 아래 ‘처음 설정’을 눌러 주세요.' }
export default function Login() {
  const [m, setM] = useState('child'), [a, setA] = useState(''), [b, setB] = useState(''), [e, setE] = useState(''), [w, setW] = useState(false)
  const go = async x => {
    x.preventDefault(); setE(''); setW(true)
    try { const r = await (m === 'child' ? enter('sg_pair', { code: a }) : m === 'parent' ? enter('sg_login', { password: b }) : enter('sg_setup', { code: a, password: b })); if (r) setE(MSG[r] || '다시 해 주세요.') } catch { setE('인터넷 연결을 확인해 주세요.') }
    setW(false)
  }
  const tab = (k, n) => <button type="button" aria-pressed={m === k} onClick={() => { setM(k); setE(''); setA(''); setB('') }}>{n}</button>
  return <main className="login"><form className="card" onSubmit={go}><div className="brand"><img src="./jieum-180.png" alt="" width="84" height="84" /><div><h1>지음</h1><p>부모님이 짓고, 네가 지어 가는 마을</p></div></div><div className="seg">{tab('child', '학생')}{tab('parent', '부모')}{tab('setup', '처음 설정')}</div>
    {m === 'child' && <><p>부모님 화면에 나온 번호 6자리를 적어 주세요. 이 기기에서는 한 번만 하면 돼요.</p><label htmlFor="code">연결 번호</label><input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength="7" value={a} onChange={x => setA(x.target.value)} /></>}
    {m === 'setup' && <><p>받은 설정 코드를 적고, 부모님이 쓸 비밀번호를 정해 주세요.</p><label htmlFor="setup">설정 코드</label><input id="setup" autoComplete="off" autoCapitalize="characters" value={a} onChange={x => setA(x.target.value)} /></>}
    {m !== 'child' && <><label htmlFor="pw">{m === 'setup' ? '새 비밀번호 (8자 이상)' : '부모 비밀번호'}</label><input id="pw" type="password" autoComplete={m === 'setup' ? 'new-password' : 'current-password'} value={b} onChange={x => setB(x.target.value)} /></>}
    <button className="go" disabled={w || (m !== 'parent' && !a.trim()) || (m !== 'child' && !b)}>{w ? '확인하는 중' : m === 'child' ? '시작하기' : m === 'parent' ? '들어가기' : '정하고 들어가기'}</button>{e && <p role="alert">{e}</p>}</form></main>
}
