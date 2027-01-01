// 짧은 효과음도 파일 없이 만든다
let ac, on = true; try { on = localStorage['saenggakgil-sfx'] !== '0' } catch { }
export const sound = () => on, setSound = v => { on = v; try { localStorage['saenggakgil-sfx'] = v ? '1' : '0' } catch { } }
const S = { pop: [[520, 0], [780, .06]], pick: [[660, 0]], paint: [[440, 0]], bye: [[420, 0], [300, .07]], talk: [[620, 0], [700, .07], [560, .14], [760, .21]], joy: [[523, 0], [659, .09], [784, .18], [1047, .27]] }
export function play(k) {
  if (!on) return
  try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); for (const [f, t] of S[k]) { const o = ac.createOscillator(), g = ac.createGain(), a = ac.currentTime + t; o.type = 'triangle'; o.frequency.setValueAtTime(f * (k === 'paint' ? .9 + Math.random() * .3 : 1), a); g.gain.setValueAtTime(0, a); g.gain.linearRampToValueAtTime(.09, a + .012); g.gain.exponentialRampToValueAtTime(.0001, a + .14); o.connect(g).connect(ac.destination); o.start(a); o.stop(a + .16) } } catch { }
}
