/* Motion 2D e rolagem imersiva (GSAP + ScrollTrigger + Lenis).
   Global: abertura, rolagem suave, tema escuro por seção, faixa com velocidade.
   Por tela: reinicia as animações a cada troca de rota do app. */
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const temGsap = () => !!window.gsap && !!window.ScrollTrigger;
let lenis = null;
let velocidade = 0;
let gatilhos = [];

export function iniciaMotion() {
  if (!temGsap()) { window.__introFim = true; dispatchEvent(new Event('intro:fim')); document.querySelector('.intro')?.remove(); return; }
  gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add('motion');
  if (window.Lenis && !reduz) {
    lenis = new Lenis({ duration: 1.2, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on('scroll', e => { velocidade = e.velocity; ScrollTrigger.update(); tema(); });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  addEventListener('scroll', tema, { passive: true });
  faixaComVelocidade();
  intro();
}

export const topoDaPagina = () => { lenis ? lenis.scrollTo(0, { immediate: true, force: true }) : scrollTo(0, 0); };

/* ---------- tema: escurece quando uma seção escura cobre o meio da tela ---------- */
export function tema() {
  const meio = innerHeight * .5;
  const escuras = document.querySelectorAll('#app [data-tema="escuro"], .rodape');
  const dentro = [...escuras].some(s => { const r = s.getBoundingClientRect(); return r.top < meio && r.bottom > meio; });
  document.body.classList.toggle('escuro', dentro && !document.body.classList.contains('modo-admin'));
}

/* ---------- abertura: o monograma se desenha ---------- */
async function intro() {
  const caixa = document.querySelector('.intro');
  const fim = () => { window.__introFim = true; dispatchEvent(new Event('intro:fim')); document.body.classList.remove('carregando'); };
  if (!caixa || reduz || location.hash.startsWith('#/admin')) { caixa?.remove(); return fim(); }
  document.body.classList.add('carregando');
  const alvo = caixa.querySelector('[data-monograma]');
  try { alvo.innerHTML = await fetch('assets/img/monograma.svg').then(r => r.text()); } catch (e) { }
  const caminhos = alvo.querySelectorAll('path');
  caminhos.forEach(p => { const L = p.getTotalLength ? p.getTotalLength() : 6000; p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  const cont = caixa.querySelector('.intro__conta'), n = { v: 0 };
  caixa.style.clipPath = 'inset(0 0 0% 0)';
  gsap.timeline({ onComplete: fim })
    .to(caminhos, { strokeDashoffset: 0, duration: 2, ease: 'power2.inOut' }, 0)
    .to(n, { v: 100, duration: 2.3, ease: 'power2.inOut', onUpdate: () => { cont.textContent = String(Math.round(n.v)).padStart(2, '0'); } }, 0)
    .to(caminhos, { fillOpacity: 1, strokeOpacity: 0, duration: .6 }, 1.9)
    .to(alvo, { scale: 1.08, duration: .7, ease: 'power2.in' }, 2.4)
    .to(caixa, { clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: 'expo.inOut' }, 2.7)
    .set(caixa, { display: 'none' });
}

/* ---------- faixa: corre mais rápido quando a página rola ---------- */
function faixaComVelocidade() {
  let x = 0;
  gsap.ticker.add(() => {
    const t = document.querySelector('#app .faixa__trilho'); if (!t || reduz) return;
    const metade = t.scrollWidth / 2;
    x -= .7 + Math.abs(velocidade) * .4; if (-x >= metade) x += metade;
    t.style.transform = `translate3d(${x}px,0,0)`; velocidade *= .92;
  });
}

/* ---------- por tela ---------- */
export function animaPagina() {
  tema();
  if (!temGsap()) return;
  gatilhos.forEach(g => g.kill()); gatilhos = [];
  const st = cfg => { const g = ScrollTrigger.create(cfg); gatilhos.push(g); return g; };
  const anima = (alvos, de, para, cfgST) => { const tw = gsap.fromTo(alvos, de, { ...para, scrollTrigger: cfgST }); if (tw.scrollTrigger) gatilhos.push(tw.scrollTrigger); return tw; };

  // títulos: palavras sobem de uma máscara
  document.querySelectorAll('#app [data-split]').forEach(el => {
    if (el.dataset.feito) return; el.dataset.feito = 1;
    const nos = [...el.childNodes]; el.innerHTML = '';
    const mascara = filho => { const m = document.createElement('span'); m.className = 'mascara'; m.appendChild(filho); el.appendChild(m); };
    nos.forEach(no => {
      if (no.nodeType === 3) no.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) el.appendChild(document.createTextNode(' ')); else { const s = document.createElement('span'); s.textContent = w; mascara(s); } });
      else if (no.nodeName === 'BR') el.appendChild(no); else mascara(no);
    });
    const ps = el.querySelectorAll('.mascara > *');
    const naAbertura = el.closest('.hero');
    gsap.set(ps, { yPercent: 115 });
    const vai = () => gsap.to(ps, { yPercent: 0, duration: 1.25, ease: 'expo.out', stagger: .055, delay: naAbertura ? .25 : 0 });
    if (naAbertura && !window.__introFim) addEventListener('intro:fim', vai, { once: true });
    else st({ trigger: el, start: 'top 88%', once: true, onEnter: vai });
  });

  // contadores
  document.querySelectorAll('#app [data-conta]').forEach(el => {
    const fim = parseFloat(el.dataset.conta), casas = (el.dataset.conta.split('.')[1] || '').length;
    const pre = el.dataset.pre || '', suf = el.dataset.suf || '', o = { v: 0 };
    el.textContent = pre + '0' + suf;
    st({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: fim, duration: 1.8, ease: 'power2.out', onUpdate: () => { el.textContent = pre + o.v.toFixed(casas).replace('.', ',') + suf; } }) });
  });

  // fotos: cortina + leve zoom
  document.querySelectorAll('#app [data-cortina]').forEach(f => {
    const img = f.querySelector('img');
    anima(f, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'expo.inOut' }, { trigger: f, start: 'top 85%', once: true });
    if (img) anima(img, { scale: 1.22 }, { scale: 1, duration: 2.1, ease: 'expo.out' }, { trigger: f, start: 'top 85%', once: true });
  });

  // parallax
  document.querySelectorAll('#app [data-parallax]').forEach(el => {
    anima(el, { yPercent: 0 }, { yPercent: parseFloat(el.dataset.parallax), ease: 'none' }, { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true });
  });

  // lápis desenhando a linha conforme a rolagem
  document.querySelectorAll('#app [data-lapis]').forEach(svg => {
    const linha = svg.querySelector('.linha-lapis__traco'), lapis = svg.querySelector('.linha-lapis__ponta');
    const L = linha.getTotalLength();
    gsap.set(linha, { strokeDasharray: L, strokeDashoffset: L });
    const pos = p => { const pt = linha.getPointAtLength(L * p), pt2 = linha.getPointAtLength(Math.max(0, L * p - 4)); const ang = Math.atan2(pt.y - pt2.y, pt.x - pt2.x) * 180 / Math.PI; lapis.setAttribute('transform', `translate(${pt.x} ${pt.y}) rotate(${ang + 90})`); };
    pos(0);
    st({ trigger: svg, start: 'top 85%', end: 'bottom 35%', scrub: .8, onUpdate: s => { linha.style.strokeDashoffset = L * (1 - s.progress); pos(s.progress); } });
  });

  // cartões em cascata
  document.querySelectorAll('#app [data-cascata]').forEach(g => {
    const filhos = g.children;
    anima(filhos, { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .09 }, { trigger: g, start: 'top 85%', once: true });
  });

  ScrollTrigger.refresh();
}
