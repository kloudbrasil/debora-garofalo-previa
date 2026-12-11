/* Google Analytics 4
   - Medição: com um ID de medição (G-XXXXXXX) salvo nas configurações do painel
     ou em data/config.json, o gtag.js é carregado e cada troca de tela do app
     envia um page_view (o app é de uma página só, então isso é feito à mão).
   - Eventos: contato enviado, artigo compartilhado, app instalado.
   - Leitura dos números no painel: na versão final vem da Google Analytics Data API
     por uma função no servidor (a chave da conta de serviço nunca fica no navegador).
     Nesta prévia o painel mostra dados de demonstração. */
import { config } from './store.js';

let ativo = false;

export function iniciaAnalytics() {
  const id = (config().gaMeasurementId || '').trim();
  if (!/^G-[A-Z0-9]{4,}$/i.test(id) || ativo) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', id, { send_page_view: false, anonymize_ip: true });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(s);
  ativo = true;
}

export const analyticsAtivo = () => ativo;

export function paginaVista(caminho, titulo) {
  if (!ativo || caminho.startsWith('/admin')) return;
  window.gtag('event', 'page_view', { page_path: caminho, page_title: titulo, page_location: location.href });
}

export function evento(nome, params = {}) {
  if (ativo) window.gtag('event', nome, params);
}

/* ---------- dados de demonstração para o painel ----------
   Série de 30 dias com padrão semanal e o pico real do mês
   (vitória no Prêmio CLAUDIA, 3/12). Determinística: mesma prévia, mesmos números. */
export function dadosDemo(posts) {
  let s = 42;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const hoje = new Date('2026-12-11T12:00:00');
  const dias = [];
  for (let i = 29; i >= 0; i--) {
    const d = new Date(hoje); d.setDate(d.getDate() - i);
    const fimDeSemana = [0, 6].includes(d.getDay());
    let v = 380 + rnd() * 120 + (fimDeSemana ? -110 : 0);
    const iso = d.toISOString().slice(0, 10);
    if (iso === '2026-12-03') v += 1650; if (iso === '2026-12-04') v += 820; if (iso === '2026-12-05') v += 300;
    dias.push({ data: iso, visitas: Math.round(v) });
  }
  const visitas = dias.reduce((a, d) => a + d.visitas, 0);
  const anteriores = Math.round(visitas * 0.71);
  const topo = posts.slice(0, 6).map((p, i) => ({ titulo: p.titulo, caminho: `/artigo/${p.slug}`, vistas: Math.round((1900 - i * 260) * (0.85 + rnd() * 0.3)) }));
  topo.unshift({ titulo: 'Página inicial', caminho: '/', vistas: Math.round(visitas * 0.38) });
  return {
    dias, visitas, variacao: Math.round(((visitas - anteriores) / anteriores) * 100),
    usuarios: Math.round(visitas * 0.74), vistas: Math.round(visitas * 2.3), tempo: '2min 41s', rejeicao: 41,
    paginas: topo,
    origens: [['Instagram', 38], ['Google (busca orgânica)', 29], ['Acesso direto', 17], ['LinkedIn', 9], ['Outros', 7]],
    dispositivos: [['Celular', 71], ['Computador', 26], ['Tablet', 3]],
    cidades: [['São Paulo', 31], ['Rio de Janeiro', 11], ['Belo Horizonte', 7], ['Brasília', 5], ['Porto Alegre', 4]],
  };
}
