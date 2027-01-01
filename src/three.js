// 코드로 그리는 입체 장면. 그림 파일을 쓰지 않고 도형(상자, 기둥, 뿔, 구)만 조립한다.
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { AmbientLight, BoxGeometry, ExtrudeGeometry, InstancedMesh, Object3D, PointLight, Shape, BufferGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, EdgesGeometry, Float32BufferAttribute, Group, HemisphereLight, LineBasicMaterial, LineSegments, Mesh, MeshLambertMaterial, OrthographicCamera, PCFShadowMap, Plane, PlaneGeometry, Raycaster, Scene, SphereGeometry, TorusGeometry, Vector2, Vector3, WebGLRenderer } from 'three'
export const C = { navy: '#1d2a57', blue: '#3563e9', sky: '#a9c6ff', mint: '#2fb79a', yellow: '#ffc933', pink: '#ff8fae', orange: '#ff7d45', violet: '#8b76ea', white: '#ffffff', board: '#cfdcf3', road: '#8796bd', grass: '#8ed0a0', wood: '#c98c56' }
const mats = {}, mat = (c, o) => o ? new MeshLambertMaterial({ color: c, ...o }) : mats[c] ||= new MeshLambertMaterial({ color: c })
const M = (g, c, x, y, z, o) => { const m = new Mesh(g, mat(c, o)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = !o; return m }
const box = (w, h, d, c, x = 0, y = 0, z = 0, o) => M(Math.min(w, h, d) > .2 ? new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d) * .16) : new BoxGeometry(w, h, d), c, x, y + h / 2, z, o)
const cyl = (r, h, c, x = 0, y = 0, z = 0, n = 40, r2 = r, o) => M(new CylinderGeometry(r2, r, h, n), c, x, y + h / 2, z, o)
const cone = (r, h, c, x = 0, y = 0, z = 0, n = 40) => M(new ConeGeometry(r, h, n), c, x, y + h / 2, z)
const sph = (r, c, x = 0, y = 0, z = 0) => M(new SphereGeometry(r, 28, 20), c, x, y, z)
const grp = (...a) => { const g = new Group(); a.flat().forEach(m => g.add(m)); return g }
const rot = (m, x, y, z) => { m.rotation.set(x, y, z); return m }
const GLOW = {}, glow = c => GLOW[c] ||= new MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: .1 })
const lit = (m, c) => { m.material = glow(c); m.castShadow = false; return m }
const win = (x, y, z, w = .34, h = .42, c = '#ffd766') => lit(box(w, h, .06, c, x, y, z), c)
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
// 꾸미기 물건: [차지하는 칸, 만드는 법(색), 고를 수 있는 색]
const leaf = '#5cc389', wood = '#c98c56', dark = '#8a5a3c', eye = (x, y, z, r = .035) => sph(r, C.navy, x, y, z)
const bush = (c, x, y, z, k = 1) => grp(sph(.34 * k, c, x, y, z), sph(.25 * k, c, x + .25 * k, y - .08 * k, z + .05), sph(.25 * k, c, x - .24 * k, y - .07 * k, z + .08))
const tree = (c, fruit) => grp(cyl(.12, .55, wood, 0, 0, 0, 12, .09), bush(c, 0, .92, 0, 1.25), sph(.3, c, 0, 1.28, 0), fruit ? [[-.3, .95, .32], [.26, 1.08, .32], [.02, .78, .42], [.36, .8, .2]].map(([x, y, z]) => sph(.085, fruit, x, y, z)) : [])
const petal = (c, x, z, h, k = 1) => grp(cyl(.022, h, leaf, x, 0, z, 6), range(5).map(i => sph(.065 * k, c, x + .085 * k * Math.cos(i * 1.257), h + .02, z + .085 * k * Math.sin(i * 1.257))), sph(.055 * k, C.yellow, x, h + .05, z))
const wheelie = (x, z, r = .16) => rot(cyl(r, .1, C.navy, x, r - .05, z, 18), Math.PI / 2, 0, 0)
const SOFT = [C.pink, '#8fb8ff', '#ffd766', '#7fd6b8', '#b6a8f7']
export const PROP = {
  tree: [1, () => tree(leaf)], apple: [1, () => tree('#58b977', '#f0505f')], cherry: [1, () => tree('#ffc2d6')],
  pine: [1, () => grp(cyl(.1, .3, wood, 0, 0, 0, 10), cone(.5, .6, '#3fa47a', 0, .25), cone(.4, .55, '#4cb487', 0, .6), cone(.28, .5, '#5cc395', 0, .95))],
  flower: [1, c => grp(box(.84, .26, .7, wood), box(.74, .05, .6, '#6b4a38', 0, .23), grp([[-.24, -.08], [.02, .12], [.25, -.06]].map(([x, z], i) => petal(i === 1 ? '#fff4f7' : c, x, z, .28))).translateY(.25)), SOFT],
  sunflower: [1, () => grp([[-.2, .05, .95], [.18, -.1, 1.15], [.1, .2, .75]].map(([x, z, h]) => grp(cyl(.03, h, leaf, x, 0, z, 8), rot(cyl(.19, .05, C.yellow, x, h - .02, z + .04, 12), Math.PI / 2.4, 0, 0), rot(cyl(.1, .07, dark, x, h - .02, z + .07, 14), Math.PI / 2.4, 0, 0))))],
  berry: [1, () => grp(box(.86, .14, .86, '#8a6247'), [[-.22, -.2], [.22, -.2], [-.22, .22], [.22, .22]].map(([x, z]) => grp(bush(leaf, x, .24, z, .42), sph(.06, '#f0505f', x + .08, .26, z + .14), sph(.05, '#f0505f', x - .09, .32, z + .1))))],
  mushroom: [1, c => grp([[0, 0, 1], [.27, .15, .6], [-.25, .18, .5]].map(([x, z, k]) => { const h = sph(.3 * k, c, x, .42 * k, z); h.scale.y = .72; return grp(cyl(.12 * k, .42 * k, '#fff3df', x, 0, z, 14, .1 * k), h, [[0, .2, 0], [.17, .1, .1], [-.15, .1, .14]].map(([a, b, d]) => sph(.05 * k, '#fff', x + a * k, (.42 + b) * k, z + d * k))) })), ['#f0605f', ...SOFT]],
  pumpkin: [1, () => grp(range(6).map(i => { const q = sph(.22, '#ff9a4a', .16 * Math.cos(i * 1.047), .24, .16 * Math.sin(i * 1.047)); q.scale.y = 1.05; return q }), cyl(.04, .16, leaf, 0, .42, 0, 8))],
  fence: [1, c => grp([-.36, 0, .36].map(x => grp(box(.14, .5, .08, c, x), sph(.07, c, x, .5, 0))), box(1, .08, .05, c, 0, .16), box(1, .08, .05, c, 0, .34)), ['#fff6e6', ...SOFT]],
  log: [1, () => grp(cyl(.3, .34, dark, 0, 0, 0, 18), cyl(.25, .02, '#f0cf9f', 0, .34, 0, 18), cyl(.13, .025, '#d9ae78', 0, .345, 0, 18), sph(.07, leaf, .27, .1, .14))],
  bench: [1, c => grp(box(.94, .1, .4, c, 0, .3), box(.94, .32, .09, c, 0, .46, -.18), [-.36, .36].map(x => box(.08, .3, .34, '#fff', x))), ['#ffb27a', ...SOFT]],
  lamp: [1, () => { const g = grp(cyl(.17, .1, C.navy), cyl(.045, 1.3, C.navy, 0, .1, 0, 10), lit(sph(.2, '#ffe9a0', 0, 1.5), '#ffe9a0'), cone(.28, .18, C.navy, 0, 1.62)); g.userData.light = 1.5; return g }],
  fire: [1, () => { const f = grp(lit(cone(.18, .42, '#ff9040', 0, .12), '#ff9040'), lit(cone(.1, .28, '#ffe066', 0, .14, .07), '#ffe066')); f.userData.flick = 1; const g = grp(range(7).map(i => sph(.1, '#b9bfcf', .33 * Math.cos(i * .9), .05, .33 * Math.sin(i * .9))), rot(cyl(.06, .5, dark, 0, -.17, 0, 8), 0, .4, Math.PI / 2), rot(cyl(.06, .5, dark, 0, -.17, 0, 8), 0, 1.9, Math.PI / 2), f); g.userData.light = .6; return g }],
  post: [1, c => grp(cyl(.06, .5, wood, 0, 0, 0, 10), box(.5, .42, .4, c, 0, .5), rot(cyl(.2, .4, c, 0, .72, 0, 24), Math.PI / 2, 0, 0), box(.26, .05, .04, '#fff', 0, .74, .2), box(.04, .22, .12, '#fff', .27, .72)), ['#f0605f', ...SOFT]],
  sign: [1, () => grp(cyl(.05, .55, wood, 0, 0, 0, 8), rot(box(.72, .4, .09, '#f0cf9f', 0, .45), 0, 0, .05), box(.4, .05, .02, dark, 0, .68, .05), box(.28, .05, .02, dark, -.05, .56, .05))],
  flag: [1, c => grp(cyl(.035, 1.5, '#fff', 0, 0, 0, 8), sph(.07, C.yellow, 0, 1.53), rot(cone(.24, .6, c, .3, 1.02, 0, 3), 0, 0, -Math.PI / 2)), SOFT],
  parasol: [1, c => grp(cyl(.04, 1.25, '#fff', 0, 0, 0, 8), cone(.72, .36, c, 0, 1.1, 0, 10), sph(.06, '#fff', 0, 1.48), cyl(.32, .05, '#f0cf9f', 0, .45, 0, 24), cyl(.17, .05, C.navy)), SOFT],
  tea: [1, c => grp(cyl(.07, .36, '#fff', 0, 0, 0, 12), cyl(.38, .06, c, 0, .36, 0, 28), cyl(.09, .11, '#fff', -.14, .42, .05, 14), cyl(.09, .11, '#fff', .14, .42, -.06, 14), cyl(.07, .12, '#ffc2d6', .02, .42, .2, 14), sph(.05, '#f0505f', .02, .57, .2)), SOFT],
  picnic: [2, c => grp(box(1.7, .03, 1.7, c), range(4).map(i => box(.2, .035, 1.7, '#fff', -.64 + i * .43)), box(.5, .26, .34, wood, -.3, .04, -.2), rot(M(new TorusGeometry(.18, .025, 8, 20, Math.PI), wood, -.3, .29, -.2), 0, 0, 0), cyl(.2, .03, '#fff', .35, .04, .3), sph(.08, '#f0505f', .3, .12, .3), sph(.08, '#ffd766', .42, .12, .34)), SOFT],
  swing: [1, c => { const q = grp(cyl(.015, .8, '#fff', -.2, -.8, 0, 6), cyl(.015, .8, '#fff', .2, -.8, 0, 6), box(.5, .06, .24, c, 0, -.84)); q.position.y = 1.15; q.userData.sway = 1; return grp([-.42, .42].map(x => grp(rot(cyl(.045, 1.25, wood, x, -.02, .2, 8), -.18, 0, 0), rot(cyl(.045, 1.25, wood, x, -.02, -.2, 8), .18, 0, 0))), rot(cyl(.045, .95, wood, 0, .68, 0, 8), 0, 0, Math.PI / 2), q) }, SOFT],
  cat: [1, c => { const t = rot(cyl(.045, .42, c, 0, .28, -.3, 8), -.5, 0, 0); return grp(sph(.25, c, 0, .24, -.06), sph(.22, c, 0, .48, .16), cone(.08, .15, c, -.12, .62, .16, 4), cone(.08, .15, c, .12, .62, .16, 4), eye(-.08, .5, .365), eye(.08, .5, .365), sph(.025, C.pink, 0, .45, .385), [-.11, .11].map(x => sph(.07, c, x, .06, .14)), t) }, ['#ffb27a', '#5a6078', '#fff6e6', '#b9bfcf']],
  duck: [1, () => grp(sph(.24, '#ffd766', 0, .22), sph(.17, '#ffd766', 0, .46, .12), cone(.06, .12, '#ff9040', 0, .4, .32, 8), eye(-.07, .5, .26), eye(.07, .5, .26), sph(.1, '#ffe9a0', -.22, .24, -.02), sph(.1, '#ffe9a0', .22, .24, -.02))],
  snowman: [1, c => grp(sph(.34, '#fff', 0, .28), sph(.24, '#fff', 0, .74), eye(-.08, .8, .21), eye(.08, .8, .21), rot(cone(.04, .16, '#ff9040', 0, .66, .29, 8), Math.PI / 2, 0, 0), rot(M(new TorusGeometry(.2, .055, 8, 24), c, 0, .55, 0), Math.PI / 2, 0, 0), cyl(.2, .03, C.navy, 0, .92), cyl(.14, .2, C.navy, 0, .94)), SOFT],
  tent: [2, c => { const g = grp(cone(1.05, 1.5, c, 0, 0, 0, 4), cone(.5, .95, '#fff6e6', 0, 0, .42, 4), sph(.08, C.yellow, 0, 1.52)); g.children[0].rotation.y = Math.PI / 4; g.children[1].rotation.y = Math.PI / 4; g.userData.light = .7; return g }, SOFT],
  well: [2, () => grp(cyl(.62, .5, '#b9c3da', 0, 0, 0, 24), cyl(.48, .03, '#6ec5e0', 0, .48, 0, 24), [-.52, .52].map(x => cyl(.05, 1.1, wood, x, .3, 0, 8)), cone(.95, .55, '#f0605f', 0, 1.35, 0, 4), cyl(.1, .16, wood, 0, .75, 0, 12))],
  fountain: [2, () => { const j = grp(sph(.1, '#e8f8ff', 0, 1.15), range(5).map(i => sph(.06, '#c9f0ff', .2 * Math.cos(i * 1.257), 1.02, .2 * Math.sin(i * 1.257)))); j.userData.bob = .06; return grp(cyl(.95, .3, '#e3e9f6', 0, 0, 0, 32), cyl(.8, .03, '#6ec5e0', 0, .29), cyl(.13, .6, '#e3e9f6', 0, .3, 0, 16), cyl(.42, .1, '#e3e9f6', 0, .82, 0, 28), j) }],
  mill: [2, c => { const w = grp(range(4).map(i => rot(grp(box(.16, .95, .05, '#fff', 0, .1)), 0, 0, i * Math.PI / 2)), sph(.1, C.yellow)); w.position.set(0, 1.75, .62); w.userData.spin = 1; return grp(cyl(.72, 1.6, '#fff6e6', 0, 0, 0, 24, .5), cone(.68, .6, c, 0, 1.58, 0, 24), box(.34, .5, .08, wood, 0, 0, .68), win(0, .85, .6, .24, .26), w) }, ['#f0605f', ...SOFT]],
  arcade: [1, c => grp(box(.72, .8, .6, c), box(.72, .74, .4, c, 0, .76, -.1), lit(rot(box(.52, .4, .04, '#a8f0ff', 0, .9, .1), -.1, 0, 0), '#a8f0ff'), box(.76, .2, .52, '#fff', 0, 1.46, -.05), sph(.06, '#f0505f', -.15, .86, .24), sph(.05, C.yellow, .12, .84, .26)), SOFT],
  truck: [2, c => grp(box(1.15, .9, .95, c, -.2, .26), box(.52, .62, .9, '#fff', .64, .26), box(.05, .28, .66, C.navy, .9, .5), box(.8, .36, .05, '#fff3df', -.2, .62, .48), rot(box(.95, .06, .42, '#fff', -.2, 1.06, .64), .25, 0, 0), [-.45, .6].flatMap(x => [-.46, .46].map(z => wheelie(x, z)))), SOFT],
  balloon: [2, c => { const b = grp(sph(.85, c, 0, 2.5), rot(M(new TorusGeometry(.84, .07, 8, 40), '#fff', 0, 2.5, 0), 0, 0, 0), rot(M(new TorusGeometry(.84, .07, 8, 40), '#fff', 0, 2.5, 0), 0, Math.PI / 2, 0), rot(cone(.5, .5, c, 0, 1.5), Math.PI, 0, 0), box(.44, .34, .44, wood, 0, .95)); b.userData.bob = .12; return grp(b, cyl(.3, .05, '#fff')) }, SOFT],
  wheel: [2, () => { const w = grp(M(new TorusGeometry(1.15, .06, 10, 48), '#fff', 0, 0, 0), range(4).map(i => rot(box(2.3, .05, .05, '#fff', 0, -.02), 0, 0, i * Math.PI / 4)), range(8).map(i => sph(.2, SOFT[i % 5], 1.15 * Math.cos(i * Math.PI / 4), 1.15 * Math.sin(i * Math.PI / 4)))); w.position.y = 1.7; w.userData.spin = .5; return grp(w, rot(box(.1, 1.8, .1, '#b6a8f7', -.35, 0, .2), 0, 0, -.2), rot(box(.1, 1.8, .1, '#b6a8f7', .35, 0, .2), 0, 0, .2), box(1.4, .12, .9, '#fff')) }],
  gift: [1, c => grp(box(.7, .56, .7, c), box(.78, .16, .78, '#fff', 0, .5), box(.14, .62, .72, C.yellow), rot(M(new TorusGeometry(.12, .045, 8, 20), C.yellow, -.12, .74, 0), 0, 0, .5), rot(M(new TorusGeometry(.12, .045, 8, 20), C.yellow, .12, .74, 0), 0, 0, -.5)), ['#b6a8f7', ...SOFT.slice(0, 4)]],
  scale: [1, () => grp(box(.7, .14, .5, C.mint), cyl(.05, .9, '#fff', 0, .1, 0, 8), rot(box(.9, .06, .07, '#fff', 0, .98), 0, 0, .12), cyl(.2, .05, C.yellow, -.4, .72), cyl(.2, .05, C.yellow, .4, .84), sph(.09, '#f0505f', -.4, .84), sph(.06, C.pink, .4, .93))],
  lemon: [1, () => { const l = sph(.42, C.yellow, 0, .82); l.scale.set(1.25, 1, 1); return grp(cyl(.34, .3, '#fff'), l, sph(.1, C.yellow, .55, .82), box(.24, .03, .14, leaf, -.5, 1.05)) }],
  bars: [1, () => grp(box(.9, .14, .5, '#fff'), [[.4, 1], [.8, 0], [.6, 2], [1.1, 3]].map(([h, c], i) => box(.2, h, .3, SOFT[c], -.31 + i * .21, .12)))],
  crate: [1, () => grp(box(.5, .5, .5, '#ffb27a', -.2, 0, .1), box(.42, .42, .42, '#ffd766', .28, 0, -.1), box(.4, .4, .4, '#7fd6b8', -.1, .5, .02))]
}
// 이웃: 도형을 닮은 마을 주민. 단원을 마치면 한 명씩 이사 온다.
const faceOn = (y, z, w = .13) => [eye(-w, y, z, .05), eye(w, y, z, .05), sph(.05, '#ff9fb4', -w - .1, y - .09, z - .05), sph(.05, '#ff9fb4', w + .1, y - .09, z - .05)], feet = c => { const g = [-.14, .14].map(x => { const f = sph(.1, c, x, .06, .03); f.userData.foot = x; return f }); return g }
export const FOLK = {
  nemo: () => grp(box(.6, .56, .56, '#4f79f2', 0, .1), box(.62, .1, .58, C.yellow, 0, .2), faceOn(.48, .28), feet('#2f55c9')),
  semo: () => grp(rot(cone(.44, .82, '#ff8a66', 0, .1, 0, 4), 0, Math.PI / 4, 0), faceOn(.36, .27, .1), sph(.07, C.yellow, 0, .94), feet('#d9603c')),
  dong: () => grp(sph(.36, '#ffb3c8', 0, .44), sph(.13, '#ffb3c8', -.24, .78), sph(.13, '#ffb3c8', .24, .78), sph(.07, '#ff8fae', -.24, .78, .08), sph(.07, '#ff8fae', .24, .78, .08), faceOn(.48, .33), feet('#ff8fae')),
  gak: () => grp(cyl(.36, .6, '#b6a8f7', 0, .1, 0, 6), cyl(.4, .1, '#fff', 0, .68, 0, 6), faceOn(.42, .32), feet('#8b76ea')),
  kong: () => { const b = sph(.22, '#8fdccb', 0, .3); b.scale.y = 1.15; return grp(b, rot(cyl(.02, .18, leaf, .03, .5, 0, 6), 0, 0, -.3), sph(.06, leaf, .1, .68), eye(-.08, .34, .2, .04), eye(.08, .34, .2, .04), sph(.035, '#ff9fb4', -.14, .27, .16), sph(.035, '#ff9fb4', .14, .27, .16), feet('#4db79e')) },
  remi: () => { const b = sph(.34, '#ffdf5e', 0, .44); b.scale.y = 1.2; return grp(b, sph(.07, '#ffdf5e', 0, .86), rot(box(.22, .04, .12, leaf, .12, .88), 0, 0, .4), faceOn(.5, .32), feet('#e0ae1e')) },
  kil: () => grp(cyl(.24, .95, '#9cc4ff', 0, .1, 0, 24), sph(.24, '#9cc4ff', 0, 1.05), box(.5, .09, .5, '#ff8fae', 0, .42), faceOn(.95, .22, .1), feet('#5f93e6')),
  ssa: () => grp(box(.56, .4, .52, '#ffb27a', 0, .08), box(.46, .36, .44, '#ffd766', 0, .46), box(.34, .3, .34, '#7fd6b8', 0, .8), faceOn(.64, .22, .1), feet('#d98244'))
}
const nemo = () => { const g = grp(box(.62, .62, .62, C.blue), sph(.07, C.white, -.13, .38, .31), sph(.07, C.white, .13, .38, .31), sph(.04, C.navy, -.13, .38, .37), sph(.04, C.navy, .13, .38, .37)); return g }
const light = (s, k = 11) => { const h = new HemisphereLight('#ffffff', '#b9c8ee', 1.9), am = new AmbientLight('#ffffff', .35); s.add(h, am); const d = new DirectionalLight('#fff6e0', 2.1); d.position.set(-8, 15, 9); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); const c = d.shadow.camera; c.left = c.bottom = -k; c.right = c.top = k; c.far = 50; d.shadow.normalBias = .03; d.shadow.intensity = .38; s.add(d); return { h, am, d } }
const free = g => g.traverse(o => { o.geometry?.dispose(); o.isInstancedMesh && o.dispose() })
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
// 공통 무대: 손가락으로 돌리기, 필요할 때만 다시 그리기
function stage(el, { az = .72, pol = .62, width = 20, lock = 3.2, free3 = false, onTap }) {
  const r = new WebGLRenderer({ antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap
  const cv = r.domElement; cv.style.cssText = `display:block;width:100%;height:100%;touch-action:${free3 ? 'none' : 'pan-y'};cursor:grab`; el.appendChild(cv)
  const scene = new Scene(), cam = new OrthographicCamera(-1, 1, 1, -1, -60, 120), S = { r, scene, cam, el, az, pol, width, tw: width, look: new Vector3(), tl: new Vector3(), anim: new Set(), hud: null, dirty: true, dead: false, amb: new Set(), seen: true, grab: null }
  S.lights = light(scene, 14)
  let daz = az, dpol = pol, last = 0, id, wait = 0
  const frame = t => {
    if (S.dead) return; id = requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t
    const q = calm() ? 1 : 1 - Math.pow(.001, dt); let mv = Math.abs(daz - S.az) + Math.abs(dpol - S.pol) + Math.abs(S.tw - S.width) + S.look.distanceTo(S.tl)
    S.az += (daz - S.az) * Math.min(1, q * 1.6); S.pol += (dpol - S.pol) * Math.min(1, q * 1.6); S.width += (S.tw - S.width) * q; S.look.lerp(S.tl, q)
    for (const a of [...S.anim]) { if (a(dt, t / 1000) === false) S.anim.delete(a); mv = 1 }
    if (!S.seen) return; wait += dt; if (S.amb.size && wait > .03) { for (const a of S.amb) a(wait, t / 1000); wait = 0; mv = 1 }
    if (mv < .0005 && !S.dirty) return; S.dirty = false; S.draw()
  }
  S.draw = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return
    const hw = S.width / 2, hh = hw * h / w; Object.assign(cam, { left: -hw, right: hw, top: hh, bottom: -hh }); cam.updateProjectionMatrix()
    cam.position.set(S.look.x + 30 * Math.cos(S.pol) * Math.sin(S.az), S.look.y + 30 * Math.sin(S.pol), S.look.z + 30 * Math.cos(S.pol) * Math.cos(S.az)); cam.lookAt(S.look); r.render(scene, cam); S.hud?.()
  }
  const size = () => { r.setSize(el.clientWidth, el.clientHeight, false); S.dirty = true; S.resize?.() }, ro = new ResizeObserver(size); ro.observe(el); size(); const io = new IntersectionObserver(e => { S.seen = e[0].isIntersecting; S.dirty = true }); io.observe(el)
  let p = null; const ray = new Raycaster()
  S.hit = e => { const b = cv.getBoundingClientRect(); ray.setFromCamera(new Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); return ray }
  // 지도처럼: 두 손가락으로 벌리기·오므리기(크기), 밀기(이동), 비틀기(회전)
  const pts = new Map(); let two = null
  const right = a => [Math.cos(a), -Math.sin(a)], fwd = a => [-Math.sin(a), -Math.cos(a)], K = () => S.width / el.clientWidth
  const under = (x, y) => { const k = K(), u = (x - el.clientWidth / 2) * k, v = (y - el.clientHeight / 2) * k / Math.sin(S.pol), r = right(S.az), f = fwd(S.az); return [S.look.x + r[0] * u - f[0] * v, S.look.z + r[1] * u - f[1] * v] }
  S.under = under; S.hold = (g, x, y) => { const [a, b] = under(x, y), X = Math.max(-11, Math.min(11, S.look.x + g[0] - a)), Z = Math.max(-8.5, Math.min(8.5, S.look.z + g[1] - b)); S.look.x = S.tl.x = X; S.look.z = S.tl.z = Z; S.dirty = true }
  S.scale = (tw, x = el.clientWidth / 2, y = el.clientHeight / 2) => { const g = under(x, y); S.width = S.tw = Math.max(S.lim[0], Math.min(S.lim[1], tw)); S.hold(g, x, y); S.moved?.() }
  const pair = () => { const b = cv.getBoundingClientRect(), [p, q] = [...pts.values()]; return { x: (p[0] + q[0]) / 2 - b.left, y: (p[1] + q[1]) / 2 - b.top, d: Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, a: Math.atan2((q[1] - p[1]) / Math.sin(S.pol), q[0] - p[0]) } }
  const multi = e => { // 손가락이 둘이면 여기서 끝낸다
    if (!S.map) return false
    if (e.type === 'pointerdown') { pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 2) { if (p?.g) S.grab('cancel'); p = null; cv.setPointerCapture?.(e.pointerId); const t = pair(); two = { ...t, w: S.width, az: S.az, g: under(t.x, t.y), twist: 0 }; return true } return pts.size > 2 }
    if (e.type === 'pointermove') { if (pts.has(e.pointerId)) pts.set(e.pointerId, [e.clientX, e.clientY]); if (!two || pts.size < 2) return !!two; const t = pair(); let da = t.a - two.a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) > .22) two.twist ||= Math.sign(da) * .22; S.width = S.tw = Math.max(S.lim[0], Math.min(S.lim[1], two.w * two.d / t.d)); if (two.twist) S.az = daz = two.az + da - two.twist; S.hold(two.g, t.x, t.y); S.moved?.(); return true }
    pts.delete(e.pointerId); if (two) { if (!pts.size) { two = null; S.moved?.(true) } return true } return false }
  cv.addEventListener('touchmove', e => { if (S.map && e.touches.length > 1) e.preventDefault() }, { passive: false }); cv.addEventListener('gesturestart', e => e.preventDefault())
  cv.addEventListener('wheel', e => { if (!S.map || !(e.ctrlKey || S.wheel)) return; e.preventDefault(); const b = cv.getBoundingClientRect(); S.scale(S.width * Math.exp(e.deltaY * .0022), e.clientX - b.left, e.clientY - b.top); S.moved?.(true) }, { passive: false })
  cv.addEventListener('pointerdown', e => { if (multi(e)) return; if (S.grab?.('down', S.hit(e))) { p = { g: 1 }; cv.setPointerCapture?.(e.pointerId); return } { const b = cv.getBoundingClientRect(); p = { x: e.clientX, y: e.clientY, az: daz, pol: dpol, m: 0, pan: S.map && S.zoomed?.() && under(e.clientX - b.left, e.clientY - b.top) } } cv.setPointerCapture?.(e.pointerId) })
  cv.addEventListener('pointermove', e => { if (multi(e) || !p) return; if (p.g) return S.grab('move', S.hit(e)); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.m = Math.max(p.m, Math.abs(dx) + Math.abs(dy)); if (p.pan) { if (p.m > 5) { const b = cv.getBoundingClientRect(); S.hold(p.pan, e.clientX - b.left, e.clientY - b.top); S.moved?.() } return } daz = free3 ? p.az - dx * .011 : Math.max(az - lock, Math.min(az + lock, p.az - dx * .006)); if (free3) dpol = Math.max(-.2, Math.min(1.5, p.pol + dy * .009)) })
  cv.addEventListener('pointerup', e => { if (multi(e)) return; if (p?.g) { S.grab('up', S.hit(e)); p = null; return } if (p && p.m < 8) onTap?.(S.hit(e)); p = null }); cv.addEventListener('pointercancel', e => { if (multi(e)) return; if (p?.g) S.grab('cancel'); p = null })
  S.turn = (a, b) => { daz += a; dpol = Math.max(-.2, Math.min(1.5, dpol + (b || 0))) }
  S.stop = () => { S.dead = true; cancelAnimationFrame(id); ro.disconnect(); io.disconnect(); free(scene); r.dispose(); r.forceContextLoss(); cv.remove() }
  id = requestAnimationFrame(frame); return S
}
// 섬 마을: 단원 건물 여섯 채, 땅, 꾸미기 물건, 이웃
const LOT = [[-6, -3], [0, -3], [6, -3], [-6, 3], [0, 3], [6, 3]]
export const W = 20, D = 14, cellOk = (i, j) => i >= 0 && j >= 0 && i < W && j < D && !((i % 6 > 1) && (j % 6 > 1))
export const cells = p => { const f = PROP[p.k]?.[0] || 1; return f === 2 ? [[p.i, p.j], [p.i + 1, p.j], [p.i, p.j + 1], [p.i + 1, p.j + 1]] : [[p.i, p.j]] }
export const LAND = { g: ['잔디', '#a5dc8e'], p: ['흙길', '#f1dcb0'], b: ['벽돌길', '#f2b79b'], s: ['징검돌', '#d5dceb'], f: ['꽃밭', '#ffc2d6'], w: ['연못', '#7fd0e6'], c: ['체크 타일', '#c9bdf8'] }
export const ground = (land, i, j) => land?.[i + ',' + j] || (j === 6 || j === 7 || ((i === 7 || i === 12) && j > 0 && j < 13) ? 'p' : 'g')
const slab = (w, d, r, h, c, y, o) => { const s = new Shape(), a = w / 2, b = d / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const g = new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); const m = new Mesh(g, mat(c, o)); m.position.y = y; m.receiveShadow = true; return m }
const rnd = (i, j, k = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5; return v - Math.floor(v) }
const TIME = { day: ['#ffffff', '#bfe3c9', 1.95, '#fff4dc', 2.0, .35, .1, 0], eve: ['#ffd9c2', '#c9a8d6', 1.5, '#ffb27a', 1.9, .35, .75, 3], night: ['#8fa3ea', '#3d4a8c', 1.05, '#a9b8ff', .75, .3, 1.5, 7] }
export function town(el, { onLot, onCell, hud, onDrop, onPaint, onFolk, onZoom }) {
  let lots = [], cur = -1, edit = false, props = new Map(), seen = {}, mode = 'all', land = {}, landKey = null, brush = null, tmp = null, drag = null, folk = new Map(), list0 = [], talk = null, zoom = 1, center = null
  const at = ray => { const v = new Vector3(); ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), 0), v); return [Math.floor(v.x + W / 2), Math.floor(v.z + D / 2), v] }
  const pickId = (ray, arr, key) => { const h = ray.intersectObjects(arr, true)[0]; let o = h?.object; while (o && o.userData[key] === undefined) o = o.parent; return o?.userData[key] }
  const S = stage(el, { az: .6, pol: .5, width: 25, onTap: ray => {
    const f = pickId(ray, [...folk.values()].map(x => x.g), 'folk'); if (f) { api.talk(f); return onFolk?.(f) }
    const id = pickId(ray, [...props.values()].map(x => x.g), 'id'); if (id) wiggle(props.get(id).g)
    if (edit) { const [i, j] = at(ray); return onCell?.(i, j, id ?? null) }
    if (id) return; const l = pickId(ray, lots.map(l => l.g), 'lot'); if (l !== undefined) onLot?.(l) } })
  S.scene.add(slab(W + 5.2, D + 5.2, 4.4, .1, '#ffffff', -1.06, { transparent: true, opacity: .55 }), slab(W + 3.6, D + 3.6, 3.8, .4, '#ffe9b8', -.98), slab(W + 1, D + 1, 1.8, .42, '#c99b6c', -.62), slab(W + 1, D + 1, 1.8, .2, '#a5dc8e', -.2))
  const ground3 = grp(); S.scene.add(ground3)
  const inst = (g, c, arr, sh) => { if (!arr.length) return; const m = new InstancedMesh(g, c ? mat(c) : new MeshLambertMaterial(), arr.length), o = new Object3D(); arr.forEach(([x, y, z, k = 1, col, ry = 0], n) => { o.position.set(x, y, z); o.scale.setScalar(k); o.rotation.y = ry; o.updateMatrix(); m.setMatrixAt(n, o.matrix); if (col) m.setColorAt(n, new Color(col)) }); m.receiveShadow = true; m.castShadow = !!sh; ground3.add(m) }
  const paint = L => {
    const key = JSON.stringify(L); if (key === landKey) return; landKey = key; while (ground3.children.length) { const m = ground3.children[0]; ground3.remove(m); m.geometry.dispose(); m.dispose() }
    const T = { g: [], p: [], b: [], s: [], f: [], w: [], c: [], c2: [], st: [], fl: [], pb: [], wv: [] }
    for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) { if (!cellOk(i, j)) continue; const k = ground(L, i, j), x = i - W / 2 + .5, z = j - D / 2 + .5, P = (a, y, ...r) => a.push([x, y, z, ...r])
      if (k === 'g') { if ((i + j) % 2) P(T.g, .004); if (rnd(i, j) > .72) T.st.push([x + rnd(i, j, 1) * .6 - .3, .07, z + rnd(i, j, 2) * .6 - .3, 1, null, rnd(i, j, 3) * 3]) }
      if (k === 'p') { P(T.p, .012); if (rnd(i, j) > .6) T.pb.push([x + rnd(i, j, 1) * .7 - .35, .03, z + rnd(i, j, 2) * .7 - .35, .6 + rnd(i, j, 3) * .6]) }
      if (k === 'b') for (const [a, b] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) T.b.push([x + a, .02, z + b, 1, rnd(i + a, j + b) > .5 ? '#f2b79b' : '#eaa586'])
      if (k === 's') for (const [a, b, q] of [[-.22, -.18, 1], [.24, .02, .85], [-.1, .28, .75]]) T.s.push([x + a, .025, z + b, q])
      if (k === 'w') { P(T.w, .016); if (rnd(i, j) > .5) T.wv.push([x + rnd(i, j, 1) * .4 - .2, .045, z + rnd(i, j, 2) * .5 - .25]) }
      if (k === 'c') for (const [a, b] of [[-.25, -.25], [.25, -.25], [-.25, .25], [.25, .25]]) T.c.push([x + a, .015, z + b, 1, a * b > 0 ? '#fff' : '#c9bdf8'])
      if (k === 'f') for (let n = 0; n < 5; n++) T.fl.push([x + rnd(i, j, n) * .84 - .42, .15 + rnd(i, j, n + 9) * .06, z + rnd(i, j, n + 20) * .84 - .42, 1, ['#ff8fae', '#fff', '#ffd766', '#b6a8f7', '#ffb27a'][n]]) }
    inst(new BoxGeometry(1, .012, 1), '#98d381', T.g); inst(new ConeGeometry(.07, .16, 4), '#74bd6a', T.st); inst(new BoxGeometry(1, .03, 1), '#f1dcb0', T.p); inst(new SphereGeometry(.05, 8, 6), '#dcc391', T.pb); inst(new BoxGeometry(.46, .05, .46), null, T.b); inst(new CylinderGeometry(.21, .23, .07, 12), '#dbe1ee', T.s); inst(new BoxGeometry(1, .035, 1), '#7fd0e6', T.w); inst(new BoxGeometry(.34, .01, .05), '#d6f3fa', T.wv); inst(new BoxGeometry(.5, .035, .5), null, T.c); inst(new SphereGeometry(.085, 10, 8), null, T.fl, 1); S.dirty = true
  }
  const guide = grp(); for (let i = 0; i < W; i++) for (let j = 0; j < D; j++) if (cellOk(i, j)) guide.add(box(.9, .01, .9, '#ffffff', i - W / 2 + .5, .05, j - D / 2 + .5, { transparent: true, opacity: .22 })); guide.visible = false; S.scene.add(guide)
  const spotM = box(1, .03, 1, '#ffffff', 0, .06, 0, { transparent: true, opacity: .75 }); spotM.visible = false; S.scene.add(spotM)
  const N = nemo(); S.scene.add(N); const ring = M(new TorusGeometry(2.35, .07, 8, 4), C.orange, 0, .04, 0); ring.rotation.set(Math.PI / 2, 0, Math.PI / 4); ring.scale.setScalar(1.18); S.scene.add(ring)
  const bulbs = range(5).map(() => { const l = new PointLight('#ffcf80', 0, 5, 1.6); S.scene.add(l); return l }); let power = 0
  const bulb = () => { const L = [...props.values()].filter(x => x.g.userData.light); bulbs.forEach((b, i) => { const x = L[i]; b.intensity = x ? power : 0; if (x) b.position.set(x.g.position.x, x.g.userData.light + .2, x.g.position.z + .1) }) }
  const drop = (g, y = 7, wait = 0) => { if (calm()) return; const y0 = g.position.y; let v = 0, t = -wait; g.position.y = y0 + y; g.visible = wait === 0; S.anim.add(dt => { t += dt; if (t < 0) return; g.visible = true; v -= 34 * dt; g.position.y += v * dt; if (g.position.y <= y0) { g.position.y = y0; if (v > -3) return false; v *= -.32 } }) }
  const wiggle = g => { if (calm()) return; let t = 0; S.anim.add(dt => { t += dt * 2.4; const k = Math.max(0, 1 - t); g.rotation.z = Math.sin(t * 16) * .14 * k; if (t >= 1) { g.rotation.z = 0; return false } }) }
  const puff = (x, z, cs = ['#fff']) => { if (calm()) return; const g = grp(range(8).map(i => sph(.1, cs[i % cs.length], 0, .1, 0))); g.position.set(x, 0, z); S.scene.add(g); let t = 0; S.anim.add(dt => { t += dt * 1.9; g.children.forEach((m, i) => { const a = i * Math.PI / 4; m.position.set(Math.cos(a) * t * .8, .15 + Math.sin(Math.min(1, t) * Math.PI) * .5, Math.sin(a) * t * .8); m.scale.setScalar(Math.max(.01, 1 - t)) }); if (t >= 1) { S.scene.remove(g); free(g); return false } }) }
  const hop = (g, n = 2) => { if (calm()) return; let t = 0; S.anim.add(dt => { t += dt * 3; g.position.y = Math.abs(Math.sin(t * Math.PI)) * .6 * Math.max(0, 1 - t / (n + .4)); if (t >= n) { g.position.y = 0; return false } }) }
  const basis = () => { const w = el.clientWidth, r = w / (el.clientHeight || 1), small = w < 700, full = edit ? Math.max(25.5, 14.6 * r) : Math.max(25, 13 * r); if (mode === 'focus' && cur >= 0) return [small ? 9.5 : 17, LOT[cur][0], 1.4, LOT[cur][1], full]; if (small && !edit && cur >= 0) return [14, LOT[cur][0] * .8, .8, LOT[cur][1] * .6, full]; return [full, 0, edit ? .7 : 1.3, 0, full] }
  const frame = () => { const [t, x, y, z, full] = basis(); S.lim = [5.5, full * 1.04]; S.map = mode !== 'focus'; S.tw = Math.max(S.lim[0], Math.min(S.lim[1], t / zoom)); S.tl.set(center ? center[0] : x, y, center ? center[1] : z); touch(); S.dirty = true }
  const touch = () => { el.querySelector('canvas').style.touchAction = edit || S.zoomed() ? 'none' : 'pan-y'; onZoom?.(!!center) }
  el.stage = S; S.lim = [5, 30]; S.zoomed = () => !!center
  S.moved = end => { const [t] = basis(); zoom = t / S.tw; center = [S.look.x, S.look.z]; if (end && S.tw > S.lim[1] * .95) { zoom = 1; center = null; if (basis()[0] < S.lim[1] * .9) { zoom = basis()[0] / basis()[4]; center = [0, 0] } frame() } touch() }
  S.resize = frame
  S.hud = () => { const P = v => { v.project(S.cam); return [(v.x + 1) / 2 * el.clientWidth, (1 - v.y) / 2 * el.clientHeight] }; hud?.(lots.map((l, i) => P(new Vector3(LOT[i][0], l.h, LOT[i][1]))), talk && folk.get(talk) ? P(folk.get(talk).g.getWorldPosition(new Vector3()).add(new Vector3(0, 1.25, 0))) : null) }
  // 이웃이 마을을 돌아다닌다: 비어 있는 옆 칸으로 한 칸씩
  const open = (i, j) => cellOk(i, j) && ground(land, i, j) !== 'w' && !list0.some(p => p.k !== 'picnic' && cells(p).some(([a, b]) => a === i && b === j))
  const walk = dt => { for (const [id, f] of folk) { if (talk === id || calm()) { f.t = Math.max(f.t, .6); if (talk === id) f.g.rotation.y += Math.atan2(Math.sin(S.az - f.g.rotation.y), Math.cos(S.az - f.g.rotation.y)) * Math.min(1, dt * 8); continue }
    if (f.to) { const dx = f.to[0] - W / 2 + .5 - f.g.position.x, dz = f.to[1] - D / 2 + .5 - f.g.position.z, d = Math.hypot(dx, dz), v = dt * f.v; f.p += dt * 9; if (d <= v) { f.i = f.to[0]; f.j = f.to[1]; f.to = null; f.t = Math.random() < .55 ? 0 : 1 + Math.random() * 4; f.in.position.y = 0; f.in.rotation.z = 0 } else { f.g.position.x += dx / d * v; f.g.position.z += dz / d * v; const a = Math.atan2(dx, dz); f.g.rotation.y += Math.atan2(Math.sin(a - f.g.rotation.y), Math.cos(a - f.g.rotation.y)) * Math.min(1, dt * 9); f.in.position.y = Math.abs(Math.sin(f.p)) * .09; f.in.rotation.z = Math.sin(f.p) * .07 } }
    else { f.t -= dt; f.in.scale.y = 1 + Math.sin(performance.now() / 420 + f.v * 9) * .018; if (f.t <= 0) { const o = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [f.i + a, f.j + b]).filter(([a, b]) => open(a, b)); const same = f.dir && o.find(([a, b]) => a - f.i === f.dir[0] && b - f.j === f.dir[1]); f.to = same && Math.random() < .7 ? same : o[Math.floor(Math.random() * o.length)] || null; if (f.to) f.dir = [f.to[0] - f.i, f.to[1] - f.j]; else f.t = 1 } } } }
  S.amb.add(walk)
  const wake = (o, k) => { if (k.userData.spin) { const v = k.userData.spin; S.amb.add(k.userData.fn = dt => { k.rotation.z += dt * .7 * v }) } if (k.userData.bob) { const y = k.position.y; S.amb.add(k.userData.fn = (dt, t) => { k.position.y = y + Math.sin(t * 1.4) * k.userData.bob }) } if (k.userData.flick) S.amb.add(k.userData.fn = (dt, t) => { k.scale.y = 1 + Math.sin(t * 13) * .12 + Math.sin(t * 7) * .08 }); if (k.userData.sway) S.amb.add(k.userData.fn = (dt, t) => { k.rotation.x = Math.sin(t * 1.6) * .22 }) }
  const gone = x => { x.g.traverse(o => o.userData.fn && S.amb.delete(o.userData.fn)); S.scene.remove(x.g); free(x.g) }
  const put = (x, p) => { const f = PROP[p.k][0]; x.g.position.x = p.i - W / 2 + f / 2; x.g.position.z = p.j - D / 2 + f / 2 }
  const mark = (i, j, f, ok) => { spotM.visible = true; spotM.scale.set(f, 1, f); spotM.position.set(i - W / 2 + f / 2, .07, j - D / 2 + f / 2); spotM.material.color.set(ok ? '#ffffff' : '#ff7a7a') }
  S.grab = (ph, ray) => {
    if (!edit) return false
    if (brush) { if (ph === 'down') { tmp = {} } if (ph === 'down' || ph === 'move') { const [i, j] = at(ray), k = i + ',' + j; if (cellOk(i, j) && !tmp[k]) { tmp[k] = brush; paint({ ...land, ...tmp }); onPaint?.(null) } return true } if (ph === 'up') onPaint?.(tmp); else paint(land); tmp = null; return true }
    if (ph === 'down') { const id = pickId(ray, [...props.values()].map(x => x.g), 'id'); if (!id) return false; const p = list0.find(p => p.id === id), [i, j] = at(ray); drag = { id, p, x: props.get(id), i0: i, j0: j, mv: false }; return true }
    if (!drag) return true
    if (ph === 'move') { const [i, j] = at(ray); if (!drag.mv && i === drag.i0 && j === drag.j0) return true; drag.mv = true; const f = PROP[drag.p.k][0]; drag.i = i - (f > 1 ? 1 : 0) + (f > 1 ? 0 : 0); drag.j = j - (f > 1 ? 1 : 0); put(drag.x, { ...drag.p, i: drag.i, j: drag.j }); drag.x.g.position.y = .45; mark(drag.i, drag.j, f, onDrop(drag.id, drag.i, drag.j, true)); S.dirty = true; return true }
    const g = drag; drag = null; spotM.visible = false; g.x.g.position.y = 0
    if (!g.mv) { wiggle(g.x.g); onCell?.(g.i0, g.j0, g.id) } else if (ph !== 'up' || !onDrop(g.id, g.i, g.j)) put(g.x, g.p); else { puff(g.x.g.position.x, g.x.g.position.z); hop(g.x.g, 1) }
    S.dirty = true; return true
  }
  const api = {
    set(list, sel, o = {}) { // list: [{id, stage, open}]
      mode = o.mode || 'all'; const was = cur
      list.forEach((u, i) => {
        const k = u.id + u.stage + u.open; if (lots[i]?.k === k) return; if (lots[i]) { S.scene.remove(lots[i].g); free(lots[i].g) }
        const g = grp(); g.userData.lot = i; g.position.set(LOT[i][0], 0, LOT[i][1]); g.add(box(3.94, .1, 3.94, u.stage ? '#bfe8a8' : u.open ? '#f1dcb0' : '#b9e0a2'))
        const from = o.from ?? seen[u.id] ?? u.stage; BUILD[u.id]().slice(0, u.stage).forEach((p, n) => { p.position.y = .1; g.add(p); if (n >= from) drop(p, 7, .35 + (n - from) * .45) })
        if (u.stage) g.add(...[[-1.72, -1.72], [1.72, -1.72], [-1.72, 1.72]].map(([x, z]) => bush('#6cc58a', x, .22, z, .6)))
        else if (u.open) g.add(...[[-1.5, -1.5], [1.5, -1.5], [-1.5, 1.5], [1.5, 1.5]].map(([x, z]) => cyl(.07, .6, wood, x, .1, z, 8)), ...[-1.5, 1.5].flatMap(a => [box(3, .05, .03, '#fff', 0, .52, a), box(.03, .05, 3, '#fff', a, .52, 0)]), box(.5, .4, .5, wood, -.5, .1, -.3), box(.4, .3, .4, '#f0cf9f', .2, .1, .3))
        else g.add(tree('#7ccb94').translateX(-.9).translateZ(-.6), bush('#8ad49d', .7, .28, .5, 1.1), bush('#7ccb94', -.3, .24, .9, .8), sph(.3, '#c6cedd', 1, .15, -.9))
        seen[u.id] = u.stage; S.scene.add(g); lots[i] = { g, k, h: [1.7, 1.6, 2.4, 2.8, 3.4, 3.6][u.stage] || 3.6 }
      })
      cur = sel; ring.visible = N.visible = sel >= 0 && !edit; if (sel >= 0) { ring.position.set(LOT[sel][0], .06, LOT[sel][1]); N.position.set(LOT[sel][0] + 1.55, .1, LOT[sel][1] + 2.5); N.rotation.y = .6; if (was !== sel || o.from !== undefined) hop(N) } frame()
    },
    props(list, sel) {
      list0 = list.filter(p => PROP[p.k] && Number.isInteger(p.i)); const ids = new Set(list0.map(p => p.id + (p.c || 0))); for (const [id, x] of props) if (!ids.has(id + x.c)) { const was = list0.some(p => p.id === id); gone(x); props.delete(id); if (!was && edit) puff(x.g.position.x, x.g.position.z) }
      list0.forEach(p => { let x = props.get(p.id); const [, make, cs] = PROP[p.k]; if (!x) { const g = make(cs?.[(p.c || 0) % cs.length]); g.userData.id = p.id; x = { g, c: p.c || 0 }; props.set(p.id, x); S.scene.add(g); put(x, p); if (edit && ready) { if (!p.c) drop(g, 2.5); puff(g.position.x, g.position.z, ['#fff', '#ffd766', '#ff8fae']); cheer(g.position) } if (!calm()) g.traverse(o => wake(g, o)) }
        put(x, p); x.g.rotation.y = (p.r || 0) * Math.PI / 2; x.g.scale.setScalar(p.id === sel ? 1.14 : 1) }); ready = true; bulb(); S.dirty = true
    },
    land(L) { land = L || {}; if (!tmp) paint(land) },
    folk(ids) { for (const [id, f] of folk) if (!ids.includes(id)) { S.scene.remove(f.g); free(f.g); folk.delete(id) } ids.forEach((id, n) => { if (folk.has(id)) return; const inn = FOLK[id](), g = grp(inn); g.userData.folk = id; const spots = []; for (let i = 0; i < W; i++) for (let j = 5; j < 9; j++) if (open(i, j)) spots.push([i, j]); const [i, j] = spots[Math.floor((n + .5) / ids.length * spots.length)] || [6, 6]; g.position.set(i - W / 2 + .5, 0, j - D / 2 + .5); g.rotation.y = .6; folk.set(id, { g, in: inn, i, j, t: n * .7, v: .75 + n * .07, p: 0 }); S.scene.add(g) }) },
    talk(id) { talk = id; if (id && folk.get(id)) hop(folk.get(id).g, 2); S.dirty = true }, see(id) { const f = folk.get(id); if (f) { center = [f.g.position.x, f.g.position.z]; zoom = Math.max(zoom, 2.2); frame(); api.talk(id) } },
    time(t) { const [a, b, hi, c, di, am, gl, pw] = TIME[t], L = S.lights; L.h.color.set(a); L.h.groundColor.set(b); L.h.intensity = hi; L.d.color.set(c); L.d.intensity = di; L.am.intensity = am; for (const k in GLOW) GLOW[k].emissiveIntensity = gl; power = pw; bulb(); S.dirty = true },
    zoom(k) { if (!k) { zoom = 1; center = null } else { const [, x, , z] = basis(); zoom = Math.max(basis()[0] / S.lim[1], Math.min(basis()[0] / S.lim[0], zoom * k)); center ||= [x, z] } frame() }, turn: v => S.turn(v),
    edit(v, b) { edit = v; brush = b || null; guide.visible = v && !b; ring.visible = N.visible = !v && cur >= 0; S.wheel = v; frame() }, stop: S.stop, S
  }
  let ready = false
  const cheer = p => { let best = null, d0 = 99; for (const f of folk.values()) { const d = f.g.position.distanceTo(p); if (d < d0) { d0 = d; best = f } } if (best && d0 < 7) hop(best.g, 2) }
  return api
}
// 입체도형: 돌려 보고 전개도로 펼친다
const poly = pts => { const g = new BufferGeometry(), v = []; for (let i = 1; i < pts.length - 1; i++) v.push(...pts[0], ...pts[i], ...pts[i + 1]); g.setAttribute('position', new Float32BufferAttribute(v.flat(), 3)); g.computeVertexNormals(); return g }
const face = (pts, c) => { const g = grp(), m = new Mesh(poly(pts), new MeshLambertMaterial({ color: c, side: DoubleSide, transparent: true, opacity: .86 })); g.add(m); const e = []; pts.forEach((p, i) => e.push(...p, ...pts[(i + 1) % pts.length])); const b = new BufferGeometry(); b.setAttribute('position', new Float32BufferAttribute(e, 3)); g.add(new LineSegments(b, new LineBasicMaterial({ color: C.navy }))); return g }
export function solid(el) {
  const S = stage(el, { az: .5, pol: .42, width: 7, free3: true }); let g, hinges = [], open = 0, goal = 0, anim = false
  const fit = () => { const r = el.clientWidth / (el.clientHeight || 1); S.tw = goal ? Math.max(9.5, 9 * r) : Math.max(6, 4.7 * r); S.dirty = true }; S.resize = fit; fit(); S.width = S.tw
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
    open(v) { if (v === goal && v === open) return; goal = v; fit(); S.tl.set(0, v ? 0 : 1, 0); if (v) S.turn(0, .5); if (calm()) { open = v; return pose() } if (anim) return; anim = true; S.anim.add(dt => { const d = goal - open; open += Math.sign(d) * Math.min(Math.abs(d), dt * .9); pose(); if (open === goal) { anim = false; return false } }) }, stop: S.stop
  }
}
export function stack(el) {
  const S = stage(el, { az: .6, pol: .5, width: 9, free3: true }); let g
  return { set(w, d, h) { if (g) { S.scene.remove(g); free(g) } g = grp(); const col = [C.sky, C.yellow, C.pink, C.mint, C.orange, C.violet, C.blue, C.white], n = w * d * h; if (n <= 64) range(h).forEach(y => range(d).forEach(z => range(w).forEach(x => g.add(box(.93, .93, .93, col[y], x - w / 2 + .5, y + .03, z - d / 2 + .5))))); else { const e = new LineSegments(new EdgesGeometry(new BoxGeometry(w, h, d)), new LineBasicMaterial({ color: C.navy })); e.position.y = h / 2; g.add(e) } S.scene.add(g); const r = el.clientWidth / (el.clientHeight || 1); S.tw = Math.max(Math.hypot(w, d) * 1.2, (h + Math.hypot(w, d) * .55 + .6) * r, 5); S.tl.set(0, h / 2, 0); S.dirty = true }, stop: S.stop }
}
let shots = null
export const thumb = k => { // 마켓 그림: 같은 도형을 한 번만 찍어 둔다
  if (!shots) { shots = {}; try { const r = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(200, 200); const s = new Scene(); light(s); const c = new OrthographicCamera(-1, 1, 1, -1, -30, 60); const all = { ...Object.fromEntries(Object.entries(PROP).map(([k, [, f, cs]]) => [k, () => f(cs?.[0])])), ...Object.fromEntries(Object.entries(FOLK).map(([k, f]) => ['@' + k, f])) }; for (const n in all) { const g = all[n](), tall = { wheel: 3.1, balloon: 3.5, fountain: 2, truck: 2, lamp: 2, flag: 1.8, mill: 2.7, tent: 2, well: 2.3, picnic: 1.9, parasol: 1.7, pine: 1.6 }[n] || (n[0] === '@' ? 1.15 : 1.45), half = tall * .62; s.add(g); Object.assign(c, { left: -half, right: half, top: half, bottom: -half }); c.updateProjectionMatrix(); c.position.set(5, 5, 10); c.lookAt(0, tall * .45, 0); r.render(s, c); shots[n] = r.domElement.toDataURL(); s.remove(g); free(g) } r.dispose(); r.forceContextLoss() } catch { } }
  return shots[k]
}
