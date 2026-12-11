/* Dados do app.
   Nesta prévia (GitHub Pages, sem servidor) os artigos vêm de data/posts.json,
   importados do WordPress atual, e o que a equipe publica no painel fica salvo
   no navegador (localStorage). Na versão final, estas funções passam a falar
   com a API do CMS, sem mudar as telas. */

const K = { posts: 'dg-posts', removidos: 'dg-removidos', config: 'dg-config', contatos: 'dg-contatos', sessao: 'dg-admin' };

const ler = (k, padrao) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : padrao; } catch (e) { return padrao; } };
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };

let semente = [];
let configPadrao = {};

export async function iniciaDados() {
  const [p, c] = await Promise.all([
    fetch('data/posts.json').then(r => r.json()).catch(() => []),
    fetch('data/config.json').then(r => r.json()).catch(() => ({})),
  ]);
  semente = p;
  configPadrao = c;
}

/* ---------- artigos ---------- */
export function todosPosts({ incluirRascunhos = false } = {}) {
  const locais = ler(K.posts, {});
  const removidos = new Set(ler(K.removidos, []));
  const mapa = new Map(semente.map(p => [p.id, p]));
  Object.values(locais).forEach(p => mapa.set(p.id, p));
  return [...mapa.values()]
    .filter(p => !removidos.has(p.id))
    .filter(p => incluirRascunhos || p.status === 'publicado')
    .sort((a, b) => (b.data || '').localeCompare(a.data || ''));
}

export const postPorSlug = slug => todosPosts({ incluirRascunhos: true }).find(p => p.slug === slug);
export const postPorId = id => todosPosts({ incluirRascunhos: true }).find(p => p.id === id);

export function salvaPost(post) {
  const locais = ler(K.posts, {});
  locais[post.id] = { ...post, atualizado: new Date().toISOString() };
  if (!gravar(K.posts, locais)) throw new Error('Sem espaço no navegador. Use uma imagem de capa menor.');
  const rem = new Set(ler(K.removidos, [])); rem.delete(post.id); gravar(K.removidos, [...rem]);
  return locais[post.id];
}

export function removePost(id) {
  const locais = ler(K.posts, {}); delete locais[id]; gravar(K.posts, locais);
  const rem = new Set(ler(K.removidos, [])); if (semente.some(p => p.id === id)) rem.add(id); gravar(K.removidos, [...rem]);
}

export function restauraConteudo() { localStorage.removeItem(K.posts); localStorage.removeItem(K.removidos); }

/* ---------- configurações (Google Analytics etc.) ---------- */
export const config = () => ({ ...configPadrao, ...ler(K.config, {}) });
export const salvaConfig = c => gravar(K.config, { ...ler(K.config, {}), ...c });

/* ---------- contatos recebidos pelo formulário ---------- */
export const contatos = () => ler(K.contatos, []);
export function novoContato(c) { const l = contatos(); l.unshift({ ...c, id: Date.now(), data: new Date().toISOString() }); gravar(K.contatos, l.slice(0, 200)); }

/* ---------- sessão do painel (prévia: sem senha) ---------- */
export const logado = () => ler(K.sessao, false) === true;
export const entrar = () => gravar(K.sessao, true);
export const sair = () => localStorage.removeItem(K.sessao);

/* ---------- utilidades ---------- */
export function slugify(t) {
  return (t || '').toString().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90) || 'artigo';
}
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export function dataLonga(iso) { if (!iso) return ''; const [a, m, d] = iso.slice(0, 10).split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; }
export function dataCurta(iso) { if (!iso) return ''; const [a, m, d] = iso.slice(0, 10).split('-'); return `${d}/${m}/${a}`; }
export const esc = s => (s || '').toString().replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const textoPuro = h => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
