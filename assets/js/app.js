/* Débora Garofalo Educação · site
   Página única com rotas por hash (funciona em qualquer hospedagem estática,
   inclusive GitHub Pages). */
import { iniciaDados } from './store.js';
import { iniciaAnalytics, paginaVista } from './analytics.js';
import * as P from './publico.js';
import { telaAdmin } from './admin.js';
import { iniciaCena, defineSecoes } from './cena.js';
import { iniciaMotion, animaPagina, topoDaPagina } from './motion.js';

const app = document.getElementById('app');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function rota() {
  const [caminho, busca] = (location.hash.replace(/^#/, '') || '/').split('?');
  const partes = caminho.split('/').filter(Boolean);
  return { caminho: '/' + partes.join('/'), partes, params: new URLSearchParams(busca || '') };
}

function tela({ partes, params }) {
  const [a, b] = partes;
  switch (a) {
    case undefined: return P.inicio();
    case 'debora': return P.debora();
    case 'servicos': return P.servicos(b);
    case 'projetos': return P.projetos();
    case 'equipe': return P.equipe();
    case 'insights': return P.blog('insights');
    case 'na-midia': return P.blog('midia');
    case 'artigo': return P.artigo(b);
    case 'contato': return P.contato(params);
    case 'admin': return telaAdmin(partes.slice(1));
    default: return P.naoEncontrado();
  }
}

let observador;
function revelar() {
  observador?.disconnect();
  observador = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visivel'); observador.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.revela:not(.visivel)').forEach(el => observador.observe(el));
}

function marcaNavegacao(caminho) {
  const raiz = '/' + (caminho.split('/')[1] || '');
  document.querySelectorAll('.topo__nav a').forEach(a => a.classList.toggle('ativo', a.getAttribute('href') === `#${raiz}` || (raiz === '/artigo' && a.getAttribute('href') === '#/insights')));
}

function render() {
  const r = rota();
  const t = tela(r);
  document.body.classList.toggle('modo-admin', r.partes[0] === 'admin');
  app.innerHTML = `<div class="pagina">${t.html}</div>`;
  document.title = t.titulo === 'Débora Garofalo Educação' ? t.titulo : `${t.titulo} · Débora Garofalo Educação`;
  marcaNavegacao(r.caminho);
  topoDaPagina();
  // depois do cabeçalho escuro, o símbolo 3D vira um selo no canto direito
  if (document.querySelector('#app .cabeca')) {
    document.querySelectorAll('#app .cabeca ~ section:not([data-scene])').forEach(s => s.setAttribute('data-scene', '0.86,0.6,0.13,1'));
  }
  t.depois?.();
  defineSecoes();
  animaPagina();
  revelar();
  fechaMenu();
  paginaVista(r.caminho, document.title);
}

/* ---------- topo com linha ao rolar ---------- */
const topo = document.querySelector('[data-topo]');
addEventListener('scroll', () => topo.classList.toggle('com-linha', scrollY > 10), { passive: true });

/* ---------- menu do celular ---------- */
const botaoMenu = document.querySelector('[data-menu]');
const menuMovel = document.getElementById('menu-movel');
function fechaMenu() { menuMovel.hidden = true; botaoMenu.setAttribute('aria-expanded', 'false'); document.body.classList.remove('menu-aberto'); }
botaoMenu.addEventListener('click', () => {
  const abrir = menuMovel.hidden;
  menuMovel.hidden = !abrir; botaoMenu.setAttribute('aria-expanded', String(abrir));
  document.body.classList.toggle('menu-aberto', abrir);
});
addEventListener('keydown', e => { if (e.key === 'Escape') fechaMenu(); });

/* limpa o service worker de versões anteriores da prévia */
if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => { });

/* ---------- início ---------- */
(async () => {
  await iniciaDados();
  iniciaAnalytics();
  iniciaMotion();
  iniciaCena();
  addEventListener('hashchange', render);
  render();
})();
