// 코드로 그리는 입체 장면. 그림 파일을 쓰지 않고 도형(상자, 기둥, 뿔, 구)만 조립한다.
import { AmbientLight, BoxGeometry, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, EdgesGeometry, Float32BufferAttribute, Group, HemisphereLight, LineBasicMaterial, LineSegments, Mesh, MeshLambertMaterial, OrthographicCamera, PCFShadowMap, Plane, PlaneGeometry, Raycaster, Scene, SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer } from 'three'
export const C = { navy: '#1d2a57', blue: '#3563e9', sky: '#a9c6ff', mint: '#2fb79a', yellow: '#ffc933', pink: '#ff8fae', orange: '#ff7d45', violet: '#8b76ea', white: '#ffffff', board: '#cfdcf3', road: '#8796bd', grass: '#8ed0a0', wood: '#c98c56' }
const mats = {}, mat = (c, o) => o ? new MeshLambertMaterial({ color: c, ...o }) : mats[c] ||= new MeshLambertMaterial({ color: c })
const M = (g, c, x, y, z, o) => { const m = new Mesh(g, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !o; return m }
const box = (w, h, d, c, x = 0, y = 0, z = 0, o) => M(new BoxGeometry(w, h, d), c, x, y + h / 2, z, o)
const cyl = (r, h, c, x = 0, y = 0, z = 0, n = 40, r2 = r, o) => M(new CylinderGeometry(r2, r, h, n), c, x, y + h / 2, z, o)
const cone = (r, h, c, x = 0, y = 0, z = 0, n = 40) => M(new ConeGeometry(r, h, n), c, x, y + h / 2, z)
const sph = (r, c, x = 0, y = 0, z = 0) => M(new SphereGeometry(r, 28, 20), c, x, y, z)
const grp = (...a) => { const g = new Group(); a.flat().forEach(m => g.add(m)); return g }
const rot = (m, x, y, z) => { m.rotation.set(x, y, z); return m }
const win = (x, y, z, w = .34, h = .42, c = C.yellow) => box(w, h, .06, c, x, y, z)
const range = n => Array.from({ length: n }, (_, i) => i)
// 단원 건물: 다섯 조각. 한 단계를 끝낼 때마다 한 조각씩 올라간다.
const BUILD = {
  fd: () => [
    grp(cyl(1.75, .22, C.white), cyl(1.85, .08, C.pink, 0, -.02)),
    grp(cyl(1.45, .95, '#f4b978', 0, .22), box(.5, .68, .08, C.navy, 0, .22, 1.44), win(-.72, .5, 1.23), win(.72, .5, 1.23)),
    grp(cyl(1.5, .24, C.white, 0, 1.17), range(9).map(i => sph(.17, C.white, 1.46 * Math.cos(i * .7), 1.19, 1.46 * Math.sin(i * .7)))),
    grp(cyl(1.05, .78, C.pink, 0, 1.41), cyl(1.1, .2, C.white, 0, 2.19), win(-.4, 1.62, .97), win(.4, 1.62, .97)),
    grp(sph(.34, '#e8385a', 0, 2.68), rot(cyl(.03, .5, C.mint, .06, 2.85, 0, 8), 0, 0, -.3), range(5).map(i => cyl(.06, .4, [C.blue, C.yellow, C.mint, C.violet, C.orange][i], .8 * Math.cos(i * 1.257), 2.39, .8 * Math.sin(i * 1.257), 10)))],
  pz: () => [
    grp(cyl(1.75, .22, C.violet, 0, 0, 0, 6)),
    grp(cyl(1.35, 1.7, '#b6a8f7', 0, .22, 0, 6), box(.5, .7, .08, C.navy, 0, .22, 1.18)),
    grp(cyl(1.42, .2, C.white, 0, 1.0, 0, 6), rot(box(.24, 1.72, .08, C.white, 0, .22, 1.19), 0, 0, 0), win(-.4, 1.32, 1.18), win(.42, 1.32, 1.18)),
    grp(cone(1.62, 1.35, C.yellow, 0, 1.92, 0, 6), cyl(1.62, .1, C.white, 0, 1.87, 0, 6)),
    grp(cyl(.5, .9, C.mint, 1.35, .2, .9, 3), cone(.58, .55, C.orange, 1.35, 1.1, .9, 3), cyl(.45, .6, C.pink, -1.4, .2, .9, 4), sph(.16, C.white, 0, 3.32))],
  dv: () => [
    grp(box(3.5, .2, 3.3, C.white), box(3.6, .1, 3.4, C.mint, 0, -.03)),
    grp(cyl(.85, 2.3, '#8fdccb', -.65, .2, -.45), cyl(.88, .12, C.white, -.65, 1.1, -.45)),
    grp(cyl(.58, 1.5, '#bdebe0', .85, .2, -.3), cyl(.36, .9, C.sky, .95, .2, .95), cyl(.6, .1, C.white, .85, .8, -.3)),
    grp(cone(.95, .6, C.mint, -.65, 2.5, -.45), cone(.68, .45, C.mint, .85, 1.7, -.3), cone(.44, .32, C.blue, .95, 1.1, .95)),
    grp(box(1.15, 1.0, .5, C.yellow, -.75, .2, 1.1), rot(cyl(.38, .1, C.white, -.75, .64, 1.38), Math.PI / 2, 0, 0), rot(box(.05, .3, .04, C.orange, -.7, .62, 1.45), 0, 0, -.6), box(1.4, .1, .7, C.navy, -.75, 1.2, 1.1))],
  r: () => [
    grp(box(3.3, .2, 3, C.wood)),
    grp(box(2.5, .95, 1.3, C.yellow, 0, .2, .2), box(2.7, .12, 1.5, C.white, 0, 1.15, .2), box(2.5, 2.1, .14, '#ffe08a', 0, .2, -.75)),
    grp([-1.2, 1.2].map(x => cyl(.06, 2.2, C.navy, x, .2, .95, 10)), range(8).map(i => rot(box(.36, .09, 2.1, i % 2 ? C.white : C.orange, -1.26 + i * .36, 2.3, .15), .16, 0, 0))),
    grp(cyl(.42, 1.1, C.yellow, 0, 2.5, -.15, 30, .55), cyl(.5, 1.45, '#dcebff', 0, 2.48, -.15, 30, .66, { transparent: true, opacity: .45 })),
    grp(rot(cyl(.05, 1.3, C.pink, .22, 3.1, -.15, 10), 0, 0, -.25), rot(cyl(.4, .1, '#ffe36b', -.55, 3.75, -.1), Math.PI / 2, 0, 0), cyl(.25, .5, C.mint, -.9, .2, 1.35, 20), cyl(.25, .5, C.blue, .1, .2, 1.45, 20))],
  gr: () => [
    grp(box(3.5, .2, 2.8, C.white), box(3.6, .1, 2.9, C.blue, 0, -.03)),
    grp(box(.68, 1.3, 1.2, C.sky, -1.2, .2), win(-1.2, .5, .62, .3, .3, C.white)),
    grp(box(.68, 2.4, 1.2, C.blue, -.4, .2), range(3).map(i => win(-.4, .55 + i * .62, .62, .3, .3))),
    grp(box(.68, 1.75, 1.2, C.pink, .4, .2), range(2).map(i => win(.4, .6 + i * .62, .62, .3, .3, C.white))),
    grp(box(.68, 3.1, 1.2, C.orange, 1.2, .2), range(4).map(i => win(1.2, .55 + i * .64, .62, .3, .3)), rot(M(new TorusGeometry(.4, .17, 14, 36), C.mint, -1.2, 2.15, 0), 0, .4, 0))],
  vo: () => {
    const c = [C.orange, C.yellow, C.mint, C.blue, C.pink, C.violet], b = (x, y, z, i) => grp(box(.88, .88, .88, c[i % 6], x * .92, .2 + y * .9, z * .92), box(.9, .1, .22, C.white, x * .92, .6 + y * .9, z * .92))
    return [grp(box(3.5, .2, 3.3, C.white), box(3.6, .1, 3.4, C.orange, 0, -.03)), grp(b(-1, 0, -1, 0), b(0, 0, -1, 1), b(1, 0, -1, 2), b(-1, 0, 0, 3)), grp(b(0, 0, 0, 4), b(-1, 1, -1, 5), b(0, 1, -1, 3)), grp(b(-1, 1, 0, 1), b(-1, 2, -1, 2), b(1, 0, .3, 0)),
      grp(box(.2, 3.9, .2, C.navy, 1.35, .2, -1.2), box(2.6, .18, .18, C.navy, .35, 3.9, -1.2), cyl(.03, .6, C.navy, -.7, 3.3, -1.2, 6), box(.6, .5, .6, C.orange, -.7, 2.95, -1.2))]
  }
}
// 꾸미기 물건. 숫자는 차지하는 칸 수(가로·세로).
export const PROP = {
  tree: [1, () => grp(cyl(.09, .5, C.wood, 0, 0, 0, 10), sph(.42, '#4cb77d', 0, .85), sph(.3, '#63c98f', .22, 1.15, .05))],
  flower: [1, () => grp(box(.8, .28, .8, C.wood), box(.7, .06, .7, '#5b4334', 0, .25), [[-.2, -.2, C.pink], [.2, -.15, C.yellow], [0, .2, C.violet], [-.22, .22, C.orange]].map(([x, z, c]) => grp(cyl(.025, .3, '#4cb77d', x, .28, z, 6), sph(.12, c, x, .62, z))))],
  lamp: [1, () => grp(cyl(.16, .1, C.navy), cyl(.045, 1.5, C.navy, 0, .1, 0, 10), sph(.2, '#fff0b0', 0, 1.72), cone(.26, .16, C.navy, 0, 1.84))],
  bench: [1, () => grp(box(.9, .08, .36, C.orange, 0, .32), box(.9, .3, .07, C.orange, 0, .46, -.18), box(.08, .32, .34, C.navy, -.34), box(.08, .32, .34, C.navy, .34))],
  post: [1, () => grp(box(.14, .3, .14, C.navy), box(.52, .62, .46, '#e8385a', 0, .28), rot(cyl(.26, .46, '#e8385a', 0, .67, 0, 24), Math.PI / 2, 0, 0), box(.34, .06, .04, C.white, 0, .68, .24))],
  sign: [1, () => grp(rot(box(.6, .8, .05, C.white, 0, .02, .14), -.22, 0, 0), rot(box(.6, .8, .05, C.navy, 0, .02, -.14), .22, 0, 0), rot(box(.4, .07, .03, C.pink, 0, .5, .15), -.22, 0, 0), rot(box(.4, .07, .03, C.blue, 0, .32, .19), -.22, 0, 0))],
  cat: [1, () => grp(box(.34, .3, .6, C.navy, 0, .12), box(.36, .34, .34, C.navy, 0, .32, .34), cone(.09, .16, C.navy, -.11, .65, .36, 4), cone(.09, .16, C.navy, .11, .65, .36, 4), sph(.035, C.yellow, -.08, .52, .52), sph(.035, C.yellow, .08, .52, .52), rot(cyl(.04, .5, C.navy, 0, .35, -.36, 8), -.4, 0, 0), [-.1, .1].flatMap(x => [-.2, .22].map(z => box(.09, .14, .09, C.navy, x, 0, z))))],
  flag: [1, () => grp(cyl(.2, .1, C.white), cyl(.035, 1.7, C.navy, 0, .1, 0, 8), box(.62, .4, .03, C.mint, .33, 1.35), box(.62, .13, .035, C.white, .33, 1.48))],
  fountain: [2, () => grp(cyl(.95, .3, C.white), cyl(.82, .05, C.sky, 0, .28), cyl(.14, .6, C.white, 0, .3, 0, 16), cyl(.45, .1, C.white, 0, .85), cyl(.38, .04, C.sky, 0, .93), sph(.12, '#dff0ff', 0, 1.15))],
  truck: [2, () => grp(box(1.15, .95, 1.0, C.mint, -.2, .3), box(.5, .62, .96, C.white, .68, .3), box(.05, .3, .7, C.navy, .92, .55), box(.8, .4, .05, '#fff0b0', -.2, .68, .5), rot(box(.9, .06, .4, C.orange, -.2, 1.12, .66), .25, 0, 0), [-.45, .6].flatMap(x => [-.5, .5].map(z => rot(cyl(.2, .12, C.navy, x, .14, z, 20), Math.PI / 2, 0, 0))))],
  arcade: [1, () => grp(box(.7, .8, .6, C.violet), box(.7, .7, .36, C.violet, 0, .8, -.12), rot(box(.54, .42, .04, '#a8f0ff', 0, .88, .08), -.15, 0, 0), box(.7, .2, .5, C.pink, 0, 1.5, -.05), sph(.06, '#e8385a', -.15, .88, .22), sph(.05, C.yellow, .12, .84, .24))],
  wheel: [2, () => { const w = grp(M(new TorusGeometry(1.15, .05, 10, 48), C.blue, 0, 0, 0), range(4).map(i => rot(box(2.3, .04, .04, C.navy, 0, -.02), 0, 0, i * Math.PI / 4)), range(8).map(i => { const a = i * Math.PI / 4; return sph(.19, [C.orange, C.yellow, C.mint, C.pink][i % 4], 1.15 * Math.cos(a), 1.15 * Math.sin(a)) })); w.position.y = 1.65; w.userData.spin = 1; return grp(w, rot(box(.1, 1.8, .1, C.navy, -.35, 0, .2), 0, 0, -.2), rot(box(.1, 1.8, .1, C.navy, .35, 0, .2), 0, 0, .2), box(1.3, .1, .8, C.white)) }],
  balloon: [2, () => { const b = grp(sph(.85, C.orange, 0, 2.5), M(new TorusGeometry(.84, .06, 8, 40), C.white, 0, 2.5, 0), cone(.5, .5, C.orange, 0, 1.55), box(.42, .34, .42, C.wood, 0, .95)); b.children[2].rotation.x = Math.PI; b.userData.bob = 1; return grp(b, cyl(.3, .06, C.white)) }],
  parasol: [1, () => grp(cyl(.04, 1.3, C.white, 0, 0, 0, 8), cone(.7, .38, C.pink, 0, 1.15, 0, 8), cyl(.34, .05, C.white, 0, .5), cyl(.16, .05, C.navy))],
  gift: [1, () => grp(box(.72, .6, .72, C.violet), box(.78, .14, .78, '#b6a8f7', 0, .55), box(.14, .7, .8, C.yellow), box(.8, .7, .14, C.yellow), sph(.13, C.yellow, -.1, .78), sph(.13, C.yellow, .1, .78))],
  scale: [1, () => grp(box(.7, .14, .5, C.mint), cyl(.05, .9, C.navy, 0, .1, 0, 8), rot(box(.9, .05, .06, C.navy, 0, .98), 0, 0, .12), cyl(.2, .05, C.yellow, -.4, .72), cyl(.2, .05, C.yellow, .4, .84))],
  lemon: [1, () => { const l = sph(.42, C.yellow, 0, .82); l.scale.set(1.25, 1, 1); return grp(cyl(.34, .3, C.white), l, sph(.1, C.yellow, .55, .82), box(.24, .03, .14, '#4cb77d', -.5, 1.05)) }],
  bars: [1, () => grp(box(.86, .14, .5, C.white), [[.4, C.sky], [.8, C.blue], [.6, C.pink], [1.1, C.orange]].map(([h, c], i) => box(.17, h, .3, c, -.3 + i * .2, .14)))],
  crate: [1, () => grp(box(.5, .5, .5, C.orange, -.2, 0, .1), box(.42, .42, .42, C.yellow, .28, 0, -.1), box(.4, .4, .4, C.mint, -.1, .5, .02))]
}
const nemo = () => { const g = grp(box(.62, .62, .62, C.blue), sph(.07, C.white, -.13, .38, .31), sph(.07, C.white, .13, .38, .31), sph(.04, C.navy, -.13, .38, .37), sph(.04, C.navy, .13, .38, .37)); return g }
const light = (s, k = 11) => { s.add(new HemisphereLight('#ffffff', '#b9c8ee', 1.9)); s.add(new AmbientLight('#ffffff', .35)); const d = new DirectionalLight('#fff6e0', 2.1); d.position.set(-8, 15, 9); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const c = d.shadow.camera; c.left = c.bottom = -k; c.right = c.top = k; c.far = 50; d.shadow.normalBias = .03; d.shadow.intensity = .45; s.add(d) }
const free = g => g.traverse(o => o.geometry?.dispose())
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// 공통 무대: 손가락으로 돌리기, 필요할 때만 다시 그리기
function stage(el, { az = .72, pol = .62, width = 20, lock = .7, free3 = false, onTap }) {
  const r = new WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap
  const cv = r.domElement; cv.style.cssText = `display:block;width:100%;height:100%;touch-action:${free3 ? 'none' : 'pan-y'};cursor:grab`; el.appendChild(cv)
  const scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, -60, 120), S = { r, scene, cam, el, az, pol, width, tw: width, look: new Vector3(), tl: new Vector3(), anim: new Set(), hud: null, dirty: true, dead: false }
  light(scene)
  let daz = az, dpol = pol, last = 0, id
  const frame = t => {
    if (S.dead) return; id = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t
    const q = calm() ? 1 : 1 - Math.pow(.001, dt); let mv = Math.abs(daz - S.az) + Math.abs(dpol - S.pol) + Math.abs(S.tw - S.width) + S.look.distanceTo(S.tl)
    S.az += (daz - S.az) * Math.min(1, q * 1.6); S.pol += (dpol - S.pol) * Math.min(1, q * 1.6); S.width += (S.tw - S.width) * q; S.look.lerp(S.tl, q)
    for (const a of [...S.anim]) { if (a(dt, t / 1000) === false) S.anim.delete(a); mv = 1 }
    if (mv < .0005 && !S.dirty) return; S.dirty = false; S.draw()
  }
  S.draw = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return
    const hw = S.width / 2, hh = hw * h / w; Object.assign(cam, { left: -hw, right: hw, top: hh, bottom: -hh }); cam.updateProjectionMatrix()
    cam.position.set(S.look.x + 30 * Math.cos(S.pol) * Math.sin(S.az), S.look.y + 30 * Math.sin(S.pol), S.look.z + 30 * Math.cos(S.pol) * Math.cos(S.az)); cam.lookAt(S.look); r.render(scene, cam); S.hud?.()
  }
  const size = () => { r.setSize(el.clientWidth, el.clientHeight, false); S.dirty = true; S.resize?.() }, ro = new ResizeObserver(size); ro.observe(el); size()
  let p = null; const ray = new Raycaster()
  S.hit = e => { const b = cv.getBoundingClientRect(); ray.setFromCamera(new Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return ray }
  cv.addEventListener('pointerdown', e => { p = { x: e.clientX, y: e.clientY, az: daz, pol: dpol, m: 0 }; cv.setPointerCapture?.(e.pointerId) })
  cv.addEventListener('pointermove', e => { if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.m = Math.max(p.m, Math.abs(dx) + Math.abs(dy)); daz = free3 ? p.az - dx * .011 : Math.max(az - lock, Math.min(az + lock, p.az - dx * .006)); if (free3) dpol = Math.max(-.2, Math.min(1.5, p.pol + dy * .009)) })
  cv.addEventListener('pointerup', e => { if (p && p.m < 8) onTap?.(S.hit(e)); p = null }); cv.addEventListener('pointercancel', () => { p = null })
  S.turn = (a, b) => { daz += a; dpol = Math.max(-.2, Math.min(1.5, dpol + (b || 0))) }
  S.stop = () => { S.dead = true; cancelAnimationFrame(id); ro.disconnect(); free(scene); r.dispose(); r.forceContextLoss(); cv.remove() }
  id = requestAnimationFrame(frame); return S
}
// 골목: 단원 건물 여섯 채와 꾸미기 물건
const LOT = [[-6, -3], [0, -3], [6, -3], [-6, 3], [0, 3], [6, 3]]
export const W = 20, D = 14, cellOk = (i, j) => i >= 0 && j >= 0 && i < W && j < D && !((i % 6 > 1) && (j % 6 > 1))
export const cells = p => { const f = PROP[p.k]?.[0] || 1; return f === 2 ? [[p.i, p.j], [p.i + 1, p.j], [p.i, p.j + 1], [p.i + 1, p.j + 1]] : [[p.i, p.j]] }
export function town(el, { onLot, onCell, hud }) {
  let lots = [], cur = -1, edit = false, props = new Map(), seen = {}, mode = 'all', drops = []
  const S = stage(el, { az: .6, pol: .48, width: 25, onTap: ray => {
    if (edit) { const v = new Vector3(); ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), 0), v); const hit = ray.intersectObjects([...props.values()].map(x => x.g), true)[0]; let id = null; if (hit) { let o = hit.object; while (o && !o.userData.id) o = o.parent; id = o?.userData.id } onCell?.(Math.floor(v.x + W / 2), Math.floor(v.z + D / 2), id); return }
    const h = ray.intersectObjects(lots.map(l => l.g), true)[0]; if (h) { let o = h.object; while (o && o.userData.lot === undefined) o = o.parent; if (o) onLot?.(o.userData.lot) } } })
  const base = grp(box(W + .6, .5, D + .6, C.white, 0, -.62), box(W, .12, D, C.board, 0, -.12)); S.scene.add(base)
  for (let x = -9; x < 10; x += 1.5) for (const z of [-6, 0, 6]) S.scene.add(box(.6, .012, .07, C.white, x, 0, z))
  for (let z = -6; z < 7; z += 1.5) for (const x of [-9, -3, 3, 9]) S.scene.add(box(.07, .012, .6, C.white, x, 0, z))
  const guide = grp(); for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) if (cellOk(i, j)) guide.add(box(.86, .014, .86, '#ffffff', i - W / 2 + .5, .004, j - D / 2 + .5, { transparent: true, opacity: .6 })); guide.visible = false; S.scene.add(guide)
  const N = nemo(); S.scene.add(N); const ring = M(new TorusGeometry(2.35, .07, 8, 4), C.orange, 0, .04, 0); ring.rotation.set(Math.PI / 2, 0, Math.PI / 4); ring.scale.setScalar(1.18); S.scene.add(ring)
  const drop = (g, y = 7, wait = 0) => { if (calm()) return; const y0 = g.position.y; let v = 0, t = -wait; g.position.y = y0 + y; g.visible = wait === 0; S.anim.add(dt => { t += dt; if (t < 0) return; g.visible = true; v -= 34 * dt; g.position.y += v * dt; if (g.position.y <= y0) { g.position.y = y0; if (v > -3) return false; v *= -.32 } }) }
  const hop = () => { if (calm()) return; let t = 0; S.anim.add(dt => { t += dt * 3; N.position.y = Math.abs(Math.sin(t * Math.PI)) * .7 * Math.max(0, 1 - t / 2); if (t >= 2) { N.position.y = 0; return false } }) }
  const frame = () => { const w = el.clientWidth, small = w < 700; if (mode === 'focus' && cur >= 0) { S.tw = small ? 9.5 : 17; S.tl.set(LOT[cur][0] + (small ? 0 : 0), small ? 1.4 : 1.4, LOT[cur][1]) } else if (small && !edit && cur >= 0) { S.tw = 14; S.tl.set(LOT[cur][0] * .8, .8, LOT[cur][1] * .6) } else { const r = w / el.clientHeight; S.tw = edit ? Math.max(25.5, 14 * r) : Math.max(25, 12.4 * r); S.tl.set(0, edit ? .9 : 1.5, 0) } S.dirty = true }
  S.resize = frame
  S.hud = () => hud?.(lots.map((l, i) => { const v = new Vector3(LOT[i][0], l.h, LOT[i][1]).project(S.cam); return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight] }))
  return {
    set(list, sel, o = {}) { // list: [{id, stage, open}]
      mode = o.mode || 'all'; const was = cur
      list.forEach((u, i) => {
        const k = u.id + u.stage + u.open; if (lots[i]?.k === k) return; if (lots[i]) { S.scene.remove(lots[i].g); free(lots[i].g) }
        const g = grp(); g.userData.lot = i; g.position.set(LOT[i][0], 0, LOT[i][1]); g.add(box(4, .1, 4, u.open ? '#a9dcb4' : '#bccbe8'))
        const from = o.from ?? seen[u.id] ?? u.stage; BUILD[u.id]().slice(0, u.stage).forEach((p, n) => { p.position.y = .1; g.add(p); if (n >= from) drop(p, 7, .35 + (n - from) * .45) })
        if (!u.stage) { const e = new LineSegments(new EdgesGeometry(new BoxGeometry(2.6, 2, 2.6)), new LineBasicMaterial({ color: u.open ? C.blue : '#8fa2cc' })); e.position.y = 1.1; g.add(e) }
        seen[u.id] = u.stage; S.scene.add(g); lots[i] = { g, k, h: [2.6, 1.6, 2.4, 2.8, 3.4, 3.6][u.stage] || 3.6 }
      })
      cur = sel; ring.visible = N.visible = sel >= 0 && !edit; if (sel >= 0) { ring.position.set(LOT[sel][0], .06, LOT[sel][1]); N.position.set(LOT[sel][0] + 1.55, .1, LOT[sel][1] + 2.5); N.rotation.y = .6; if (was !== sel || o.from !== undefined) hop() } frame()
    },
    props(list, sel) {
      const ids = new Set(list.map(p => p.id)); for (const [id, x] of props) if (!ids.has(id)) { S.scene.remove(x.g); free(x.g); props.delete(id) }
      list.forEach(p => { if (!PROP[p.k] || !Number.isInteger(p.i)) return; let x = props.get(p.id); const f = PROP[p.k][0]; if (!x) { const g = PROP[p.k][1](); g.userData.id = p.id; x = { g }; props.set(p.id, x); S.scene.add(g); g.position.y = 0; if (edit) drop(g, 3); g.traverse(o => { if (o.userData.spin && !calm()) S.anim.add(dt => x.g.parent ? void (o.rotation.z += dt * .35) : false); if (o.userData.bob && !calm()) S.anim.add((dt, t) => x.g.parent ? void (o.position.y = Math.sin(t * 1.2) * .12) : false) }) }
        x.g.position.x = p.i - W / 2 + f / 2; x.g.position.z = p.j - D / 2 + f / 2; x.g.rotation.y = (p.r || 0) * Math.PI / 2; x.g.scale.setScalar(p.id === sel ? 1.18 : 1) }); S.dirty = true
    },
    edit(v) { edit = v; guide.visible = v; ring.visible = N.visible = !v && cur >= 0; frame() }, stop: S.stop, turn: S.turn, S
  }
}
// 입체도형: 돌려 보고 전개도로 펼친다
const poly = pts => { const g = new BufferGeometry(), v = []; for (let i = 1; i < pts.length - 1; i++) v.push(...pts[0], ...pts[i], ...pts[i + 1]); g.setAttribute('position', new Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return g }
const face = (pts, c) => { const g = grp(), m = new Mesh(poly(pts), new MeshLambertMaterial({ color: c, side: DoubleSide, transparent: true, opacity: .86 })); g.add(m); const e = []; pts.forEach((p, i) => e.push(...p, ...pts[(i + 1) % pts.length])); const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(e, 3)); g.add(new LineSegments(b, new LineBasicMaterial({ color: C.navy }))); return g }
export function solid(el) {
  const S = stage(el, { az: .5, pol: .42, width: 7, free3: true }); let g, hinges = [], open = 0, goal = 0, anim = false
  const pose = () => { hinges.forEach(h => h(open)); S.dirty = true }
  return {
    set(t, n) {
      if (g) { S.scene.remove(g); free(g) } g = grp(); hinges = []; const R = 1.25, H = 2.1, ap = R * Math.cos(Math.PI / n), s = 2 * R * Math.sin(Math.PI / n), P = t === 'prism'
      const ring = range(n).map(i => { const a = (i * 2 - 1) * Math.PI / n; return [R * Math.sin(a), 0, R * Math.cos(a)] }); g.add(face(ring, C.yellow))
      range(n).forEach(i => { const arm = grp(); arm.rotation.y = i * 2 * Math.PI / n; const h = grp(); h.position.z = ap; arm.add(h); g.add(arm)
        if (P) { h.add(face([[-s / 2, 0, 0], [s / 2, 0, 0], [s / 2, H, 0], [-s / 2, H, 0]], C.sky)); hinges.push(o => { h.rotation.x = o * Math.PI / 2 }); if (!i) { const top = grp(); top.position.y = H; const f = face(ring.map(([x, , z]) => [x, ap - z, 0]), C.yellow); top.add(f); h.add(top); hinges.push(o => { top.rotation.x = -(1 - o) * Math.PI / 2 }) } }
        else { const sl = Math.hypot(H, ap), a0 = -Math.atan2(ap, H); h.add(face([[-s / 2, 0, 0], [s / 2, 0, 0], [0, sl, 0]], C.pink)); hinges.push(o => { h.rotation.x = a0 + o * (Math.PI / 2 - a0) }) } })
      S.scene.add(g); S.tl.set(0, 1, 0); S.look.copy(S.tl); pose()
    },
    open(v) { goal = v; S.tw = v ? 11 : 7; S.tl.set(0, v ? 0 : 1, 0); if (v) S.turn(0, .5); if (calm()) { open = v; return pose() } if (anim) return; anim = true; S.anim.add(dt => { const d = goal - open; open += Math.sign(d) * Math.min(Math.abs(d), dt * .9); pose(); if (open === goal) { anim = false; return false } }) }, stop: S.stop
  }
}
export function stack(el) {
  const S = stage(el, { az: .6, pol: .5, width: 9, free3: true }); let g
  return { set(w, d, h) { if (g) { S.scene.remove(g); free(g) } g = grp(); const col = [C.sky, C.yellow, C.pink, C.mint, C.orange, C.violet, C.blue, C.white], n = w * d * h; if (n <= 64) range(h).forEach(y => range(d).forEach(z => range(w).forEach(x => g.add(box(.93, .93, .93, col[y], x - w / 2 + .5, y + .03, z - d / 2 + .5))))); else { const e = new LineSegments(new EdgesGeometry(new BoxGeometry(w, h, d)), new LineBasicMaterial({ color: C.navy })); e.position.y = h / 2; g.add(e) } S.scene.add(g); S.tw = Math.max(7.5, Math.hypot(w, d) * 1.25, h * 1.7); S.tl.set(0, h / 2, 0); S.dirty = true }, stop: S.stop }
}
let shots = null
export const thumb = k => { // 마켓 그림: 같은 도형을 한 번만 찍어 둔다
  if (!shots) { shots = {}; try { const r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(200, 200); const s = new Scene(); light(s); const c = new OrthographicCamera(-1, 1, 1, -1, -30, 60); for (const n in PROP) { const g = PROP[n][1](), tall = { wheel: 3, balloon: 3.5, fountain: 1.9, truck: 1.9, lamp: 2.1, flag: 2 }[n] || 1.5, half = tall * .62; s.add(g); Object.assign(c, { left: -half, right: half, top: half, bottom: -half }); c.updateProjectionMatrix(); c.position.set(6, 6, 9); c.lookAt(0, tall * .45, 0); r.render(s, c); shots[n] = r.domElement.toDataURL(); s.remove(g); free(g) } r.dispose(); r.forceContextLoss() } catch { } }
  return shots[k]
}
