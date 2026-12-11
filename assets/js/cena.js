/* Débora Garofalo Educação · monograma DG em 3D
   Geometria vetorizada do monograma oficial (assets/img/monograma.svg).
   O símbolo viaja e gira com a rolagem, se encaixa nos espaços reservados
   (abertura e convite final), fica claro nas seções escuras e some no painel. */
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';

const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer, cena, camera, raiz, giro, marca, mat, pronto = false;
const DIST = 14;
const PROP = 1.15; // altura / largura do monograma
const cam = { z: 60, rot: -1.2, luz: 0 };
const alvo = { x: 0, y: 0, s: .5, o: 1 };
const atual = { x: 0, y: 0, s: .5, o: 0 };
const giroRolagem = { alvo: 0, v: 0 };
const ponteiro = { x: 0, y: 0, sx: 0, sy: 0 };
const claro = { v: 1 };
let secoes = [];

function ambiente() {
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 vP; void main(){
      float h = vP.y*.5+.5;
      vec3 baixo = vec3(.05,.01,.06);      // noite roxa
      vec3 horiz = vec3(.95,.55,.85);      // horizonte magenta claro
      vec3 frente = vec3(.22,.06,.24);     // roxo médio
      vec3 alto = vec3(.45,.75,.95);       // céu azul da marca
      vec3 c = mix(baixo, horiz, smoothstep(.26,.34,h));
      c = mix(c, frente, smoothstep(.36,.47,h));
      c = mix(c, alto, smoothstep(.62,.98,h));
      gl_FragColor = vec4(c,1.); }`,
  })));
  const faixa = (w, h, x, y, z, rz, cor, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotation.z += rz; env.add(m);
  };
  faixa(1.6, 34, 6, 0, 22, .35, 0xffffff, 7);
  faixa(1.0, 34, -7.5, 0, 21, -.3, 0xffc8ec, 5);
  faixa(34, 1.2, 0, 7, 21, 0, 0xd9f2ff, 4);
  faixa(5, 30, -20, 3, 4, .2, 0xff5ab8, 4);
  faixa(4, 26, 20, 1, 2, -.2, 0x8fdcff, 4);
  faixa(30, 3, 0, 20, 0, 0, 0xffffff, 3);
  return env;
}

export function iniciaCena() {
  const canvas = document.getElementById('cena');
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch (e) { document.documentElement.classList.add('sem-webgl'); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  cena = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 200);
  camera.position.z = DIST;
  cena.environment = new THREE.PMREMGenerator(renderer).fromScene(ambiente(), .035).texture;
  const luz = new THREE.DirectionalLight(0xffffff, 1.1); luz.position.set(3, 6, 8); cena.add(luz);

  // roxo da marca em metal polido; nas seções escuras vira perolado com reflexo magenta
  mat = new THREE.MeshPhysicalMaterial({ color: 0xb247ad, metalness: 1, roughness: .14, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.6, transparent: true, opacity: 0 });
  raiz = new THREE.Group(); giro = new THREE.Group(); marca = new THREE.Group();
  raiz.add(giro); giro.add(marca); cena.add(raiz);

  new SVGLoader().load('assets/img/monograma.svg', data => {
    const caixa = new THREE.Box3();
    data.paths.forEach(p => {
      const geo = new THREE.ExtrudeGeometry(SVGLoader.createShapes(p), { depth: 70, bevelEnabled: true, bevelThickness: 22, bevelSize: 12, bevelSegments: 6, curveSegments: 40 });
      geo.computeVertexNormals(); geo.computeBoundingBox(); caixa.union(geo.boundingBox);
      marca.add(new THREE.Mesh(geo, mat));
    });
    const c = caixa.getCenter(new THREE.Vector3()), largura = caixa.getSize(new THREE.Vector3()).x;
    marca.children.forEach(m => m.geometry.translate(-c.x, -c.y, -c.z));
    marca.scale.set(1 / largura, -1 / largura, 1 / largura);
    pronto = true;
    if (window.__introFim) entrada(); else addEventListener('intro:fim', entrada, { once: true });
  }, undefined, () => document.documentElement.classList.add('sem-webgl'));

  addEventListener('pointermove', e => { ponteiro.x = e.clientX / innerWidth * 2 - 1; ponteiro.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight, false); });
  requestAnimationFrame(quadro);
}

function entrada() {
  if (reduz || !window.gsap) { Object.assign(cam, { z: DIST, rot: 0, luz: 1 }); return; }
  gsap.to(cam, { z: DIST, rot: 0, luz: 1, duration: 3.2, ease: 'expo.out' });
}

/* Chamada a cada troca de tela do app: lê as seções da página nova */
export function defineSecoes() {
  secoes = [...document.querySelectorAll('#app [data-scene]')].map(el => {
    const v = el.dataset.scene.split(',').map(Number);
    return { el, ancora: el.dataset.ancora ? el.querySelector(el.dataset.ancora) : null, x: v[0], y: v[1], s: v[2], o: v[3] ?? 1 };
  });
}

function medidas() {
  const meiaH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * DIST;
  const meiaW = meiaH * camera.aspect;
  const retrato = camera.aspect < .8;
  return { meiaH, meiaW, retrato, compacto: retrato || innerWidth <= 900, base: Math.min(meiaW * (retrato ? 1.5 : 1.05), meiaH * 1.5) };
}

const SELO = { x: .86, y: .6, s: .13, o: 1 };          // canto direito, para páginas internas
const SELO_COMPACTO = { x: .74, y: .7, s: .14, o: 1 };   // celular: pequeno, no alto à direita

function estado(sec, M) {
  if (!sec) return M.compacto ? SELO_COMPACTO : SELO;
  if (!sec.ancora) return M.compacto ? { ...SELO_COMPACTO, o: sec.o } : sec;
  const r = sec.ancora.getBoundingClientRect();
  const u = 2 * M.meiaH / innerHeight;
  const larg = Math.min(r.width * .9, r.height * .9 / PROP) * u;
  return { ...sec, x: ((r.left + r.width / 2) - innerWidth / 2) * u / M.meiaW, y: (innerHeight / 2 - (r.top + r.height / 2)) * u / M.meiaH, s: larg / M.base };
}

const suave = t => t * t * (3 - 2 * t);
function estadoDaRolagem(M) {
  const admin = document.body.classList.contains('modo-admin');
  if (!secoes.length) { Object.assign(alvo, estado(null, M)); if (admin) alvo.o = 0; return; }
  const meio = innerHeight / 2;
  let i = -1;
  secoes.forEach((s, k) => { if (s.el.getBoundingClientRect().top <= meio) i = k; });
  if (i < 0) { Object.assign(alvo, estado(secoes[0], M)); return; }
  const A = estado(secoes[i], M), B = estado(secoes[Math.min(i + 1, secoes.length - 1)], M);
  const ra = secoes[i].el.getBoundingClientRect();
  const t = i === secoes.length - 1 ? 0 : suave(Math.min(1, Math.max(0, ((meio - ra.top) / Math.max(1, ra.height) - .3) / .7)));
  for (const k of ['x', 'y', 's', 'o']) alvo[k] = A[k] + (B[k] - A[k]) * t;
  if (admin) alvo.o = 0;
}

const relogio = new THREE.Clock();
function quadro() {
  const dt = Math.min(.05, relogio.getDelta() || .016), t = relogio.elapsedTime;
  if (pronto) {
    const M = medidas();
    estadoDaRolagem(M);
    const k = reduz ? 1 : 1 - Math.pow(.0016, dt);
    for (const c of Object.keys(alvo)) atual[c] += (alvo[c] - atual[c]) * k;
    camera.position.z = cam.z;
    raiz.position.set(atual.x * M.meiaW, atual.y * M.meiaH, 0);
    raiz.scale.setScalar(Math.max(.0001, M.base * atual.s));

    // duas voltas completas ao longo da página, chegando de frente no convite final
    const ultima = secoes[secoes.length - 1];
    const fim = ultima?.ancora
      ? ultima.el.getBoundingClientRect().top + scrollY - innerHeight * .15
      : document.documentElement.scrollHeight - innerHeight;
    giroRolagem.alvo = Math.min(1, scrollY / Math.max(1, fim)) * Math.PI * 4;
    giroRolagem.v += (giroRolagem.alvo - giroRolagem.v) * k;
    ponteiro.sx += (ponteiro.x - ponteiro.sx) * .05; ponteiro.sy += (ponteiro.y - ponteiro.sy) * .05;
    const r = reduz ? 0 : 1;
    giro.rotation.y = -.18 + giroRolagem.v + ponteiro.sx * .3 + Math.sin(t * .35) * .16 * r + cam.rot;
    giro.rotation.x = .08 + ponteiro.sy * .16 + Math.sin(t * .27) * .06 * r;
    giro.position.y = Math.sin(t * .6) * .015 * r;

    // versão clara nas seções escuras
    claro.v += ((document.body.classList.contains('escuro') ? 1 : 0) - claro.v) * (1 - Math.pow(.02, dt));
    mat.color.setHex(0xb247ad).lerp(new THREE.Color(0xf6e7f6), claro.v);
    mat.envMapIntensity = 1.6 + claro.v * .8;
    mat.opacity = atual.o * cam.luz;
    raiz.visible = mat.opacity > .01;
    renderer.render(cena, camera);
  }
  requestAnimationFrame(quadro);
}
