/* Painel administrativo (prévia).
   Visão geral com dados do Google Analytics, gestão de artigos com editor visual,
   contatos recebidos pelo site e configurações. */
import { todosPosts, postPorId, salvaPost, removePost, restauraConteudo, config, salvaConfig, contatos, logado, entrar, sair, slugify, dataCurta, esc, textoPuro } from './store.js';
import { dadosDemo, analyticsAtivo } from './analytics.js';

const SVG = {
  painel: '<svg viewBox="0 0 24 24"><path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"/></svg>',
  artigos: '<svg viewBox="0 0 24 24"><path d="M5 4h11l3 3v13H5zM8 9h8M8 13h8M8 17h5"/></svg>',
  novo: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  contatos: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/></svg>',
  config: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  site: '<svg viewBox="0 0 24 24"><path d="M14 3h7v7M10 14 21 3M19 14v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6"/></svg>',
  editar: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16zM14 6l4 4"/></svg>',
  ver: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  lixo: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
};

export function toast(msg) {
  let t = document.querySelector('.toast');
  if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('mostra');
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('mostra'), 2800);
}

function casca(ativo, conteudo) {
  const link = (h, k, t) => `<a href="#/admin/${h}" class="${ativo === k ? 'ativo' : ''}">${SVG[k]}${t}</a>`;
  const novos = contatos().length;
  return `<div class="admin">
    <aside class="admin__lado">
      <div class="admin__marca"><img src="assets/img/mono-branco.webp" alt=""><div><b>Débora Garofalo</b><span>Painel administrativo</span></div></div>
      ${link('painel', 'painel', 'Visão geral')}
      ${link('artigos', 'artigos', 'Artigos')}
      ${link('editor', 'novo', 'Novo artigo')}
      ${link('contatos', 'contatos', `Contatos${novos ? ` <span class="tag" style="margin-left:auto">${novos}</span>` : ''}`)}
      ${link('config', 'config', 'Configurações')}
      <div class="rodape-lado"><a href="#/">${SVG.site} Ver o site</a><a href="#/admin/sair">Sair</a></div>
    </aside>
    <section class="admin__principal">${conteudo}</section>
  </div>`;
}

/* ---------------- LOGIN (prévia, sem senha) ---------------- */
function login() {
  return {
    titulo: 'Entrar no painel',
    html: `<div class="login"><div class="login__cartao">
      <img src="assets/img/mono-degrade.webp" alt="">
      <h1>Painel Débora Garofalo</h1>
      <p>Publique artigos, acompanhe as visitas do site e veja os contatos recebidos.</p>
      <button class="btn btn--roxo" data-entrar>Acessar demonstração</button>
      <a class="btn btn--fantasma" href="#/">Voltar ao site</a>
      <p class="aviso">Na versão final, o acesso usa e-mail e senha individuais para cada pessoa da equipe, com níveis de permissão (administradora, editora, autora).</p>
    </div></div>`,
    depois: () => document.querySelector('[data-entrar]').addEventListener('click', () => { entrar(); location.hash = '#/admin/painel'; }),
  };
}

/* ---------------- VISÃO GERAL (Google Analytics) ---------------- */
function grafico(dias) {
  const W = 760, H = 240, P = 28;
  const max = Math.max(...dias.map(d => d.visitas)) * 1.1;
  const x = i => P + (i / (dias.length - 1)) * (W - P * 2);
  const y = v => H - P - (v / max) * (H - P * 2);
  const linha = dias.map((d, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(d.visitas).toFixed(1)}`).join(' ');
  const area = `${linha} L${x(dias.length - 1)} ${H - P} L${x(0)} ${H - P}Z`;
  const pico = dias.reduce((m, d, i) => d.visitas > dias[m].visitas ? i : m, 0);
  const rot = [0, 7, 14, 21, 29].map(i => `<text class="rotulo" x="${x(i)}" y="${H - 6}" text-anchor="middle">${dataCurta(dias[i].data).slice(0, 5)}</text>`).join('');
  const grade = [0.25, 0.5, 0.75, 1].map(f => `<line class="eixo" x1="${P}" x2="${W - P}" y1="${y(max * f / 1.1)}" y2="${y(max * f / 1.1)}"/>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Visitas por dia nos últimos 30 dias">
    <defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#92278F" stop-opacity=".28"/><stop offset="1" stop-color="#92278F" stop-opacity="0"/></linearGradient></defs>
    ${grade}<path d="${area}" fill="url(#gArea)"/><path d="${linha}" fill="none" stroke="#92278F" stroke-width="2.6" stroke-linejoin="round"/>
    <circle cx="${x(pico)}" cy="${y(dias[pico].visitas)}" r="5" fill="#EC008C"/>
    <text class="rotulo" x="${x(pico) + 10}" y="${y(dias[pico].visitas) + 4}" style="fill:#EC008C;font-weight:600">${dias[pico].visitas.toLocaleString('pt-BR')} visitas · Prêmio CLAUDIA</text>
    ${rot}</svg>`;
}

const barras = (lista, sufixo = '%') => `<div class="barras">${lista.map(([n, v]) => `<div class="barra"><div class="barra__topo"><span>${esc(n)}</span><b>${v.toLocaleString('pt-BR')}${sufixo}</b></div><div class="barra__trilho"><i style="width:${Math.min(100, sufixo === '%' ? v : v / lista[0][1] * 100)}%"></i></div></div>`).join('')}</div>`;

function painel() {
  const posts = todosPosts();
  const d = dadosDemo(posts);
  const cfg = config();
  const conectado = analyticsAtivo();
  const numero = n => n.toLocaleString('pt-BR');
  const rascunhos = todosPosts({ incluirRascunhos: true }).filter(p => p.status !== 'publicado').length;
  return {
    titulo: 'Visão geral',
    html: casca('painel', `
      <div class="admin__cab"><div><h1>Visão geral</h1><p>Últimos 30 dias · 12/11 a 11/12/2026</p></div>
        <a class="btn btn--roxo btn--pequeno" href="#/admin/editor">${SVG.novo} Novo artigo</a></div>
      <div class="estado-ga ${conectado ? 'estado-ga--ok' : 'estado-ga--demo'}">
        ${conectado
          ? `<span><b>Google Analytics ativo</b> (${esc(cfg.gaMeasurementId)}): as visitas do site já estão sendo medidas. Os números abaixo passam a vir da propriedade GA4 quando a conexão de leitura for ligada na versão final.</span>`
          : `<span><b>Dados de demonstração.</b> Conecte o Google Analytics em <a href="#/admin/config">Configurações</a> para medir as visitas reais do site.</span>`}
      </div>
      <div class="kpis">
        <div class="kpi"><span>Visitas</span><b>${numero(d.visitas)}</b><small class="sobe">▲ ${d.variacao}% vs. 30 dias anteriores</small></div>
        <div class="kpi"><span>Usuários</span><b>${numero(d.usuarios)}</b><small class="sobe">▲ 24%</small></div>
        <div class="kpi"><span>Páginas vistas</span><b>${numero(d.vistas)}</b><small class="sobe">▲ 31%</small></div>
        <div class="kpi"><span>Tempo médio</span><b>${d.tempo}</b><small class="desce">▼ 4%</small></div>
      </div>
      <div class="grade-admin">
        <div class="cartao grafico"><h2>Visitas por dia</h2><p class="cartao__sub">O pico de 3/12 coincide com a notícia do Prêmio CLAUDIA.</p>${grafico(d.dias)}</div>
        <div class="cartao"><h2>De onde vêm as visitas</h2><p class="cartao__sub">Origem do tráfego</p>${barras(d.origens)}</div>
      </div>
      <div class="grade-admin">
        <div class="cartao"><h2>Páginas mais vistas</h2><p class="cartao__sub">Visualizações no período</p>${barras(d.paginas.map(p => [p.titulo, p.vistas]), '')}</div>
        <div class="cartao"><h2>Dispositivos</h2><p class="cartao__sub">Como as pessoas acessam</p>${barras(d.dispositivos)}
          <h2 style="margin-top:22px">Cidades</h2><p class="cartao__sub">Principais cidades</p>${barras(d.cidades)}</div>
      </div>
      <div class="kpis">
        <div class="kpi"><span>Artigos publicados</span><b>${posts.length}</b><small><a href="#/admin/artigos">Gerenciar</a></small></div>
        <div class="kpi"><span>Rascunhos</span><b>${rascunhos}</b><small>em edição</small></div>
        <div class="kpi"><span>Contatos recebidos</span><b>${contatos().length}</b><small><a href="#/admin/contatos">Ver mensagens</a></small></div>
        <div class="kpi"><span>Taxa de rejeição</span><b>${d.rejeicao}%</b><small class="sobe">▼ 6 p.p.</small></div>
      </div>`),
  };
}

/* ---------------- LISTA DE ARTIGOS ---------------- */
function artigos() {
  const posts = todosPosts({ incluirRascunhos: true });
  return {
    titulo: 'Artigos',
    html: casca('artigos', `
      <div class="admin__cab"><div><h1>Artigos</h1><p>${posts.length} artigos · ${posts.filter(p => p.origem === 'wordpress').length} importados do WordPress atual</p></div>
        <a class="btn btn--roxo btn--pequeno" href="#/admin/editor">${SVG.novo} Novo artigo</a></div>
      <div class="cartao rolagem-x"><table class="tabela">
        <thead><tr><th>Título</th><th>Categoria</th><th>Status</th><th>Data</th><th></th></tr></thead>
        <tbody>${posts.map(p => `<tr>
          <td><div class="tabela__titulo">${p.capa ? `<img src="${esc(p.capa)}" alt="">` : '<i></i>'}<div><b>${esc(p.titulo)}</b><small style="color:var(--suave)">${esc(p.autor || '')}</small></div></div></td>
          <td><span class="tag ${p.categoria === 'Na mídia' ? 'tag--midia' : ''}">${esc(p.categoria)}</span></td>
          <td>${p.status === 'publicado' ? '<span class="tag" style="background:#eafaf1;color:#0f6b3a">Publicado</span>' : '<span class="tag tag--rascunho">Rascunho</span>'}</td>
          <td style="white-space:nowrap">${dataCurta(p.data)}</td>
          <td><div class="acoes-linha">
            <a class="icone-btn" title="Ver no site" href="#/artigo/${p.slug}${p.status !== 'publicado' ? '?previa=1' : ''}">${SVG.ver}</a>
            <a class="icone-btn" title="Editar" href="#/admin/editor/${encodeURIComponent(p.id)}">${SVG.editar}</a>
            <button class="icone-btn" title="Excluir" data-excluir="${esc(p.id)}">${SVG.lixo}</button>
          </div></td></tr>`).join('')}</tbody></table></div>`),
    depois: () => document.querySelectorAll('[data-excluir]').forEach(b => b.addEventListener('click', () => {
      const p = postPorId(b.dataset.excluir);
      if (p && confirm(`Excluir o artigo "${p.titulo}"?`)) { removePost(p.id); toast('Artigo excluído.'); window.dispatchEvent(new HashChangeEvent('hashchange')); }
    })),
  };
}

/* ---------------- EDITOR ---------------- */
function editor(id) {
  const existente = id ? postPorId(decodeURIComponent(id)) : null;
  const p = existente || { id: `novo-${Date.now()}`, titulo: '', categoria: 'Insights', status: 'rascunho', data: new Date().toISOString().slice(0, 10), resumo: '', capa: '', autor: 'Débora Garofalo', conteudo: '', origem: 'painel' };
  return {
    titulo: existente ? 'Editar artigo' : 'Novo artigo',
    html: casca(existente ? 'artigos' : 'novo', `
      <div class="admin__cab"><div><h1>${existente ? 'Editar artigo' : 'Novo artigo'}</h1><p>${existente ? `Última alteração ${dataCurta(p.atualizado || p.data)}` : 'Escreva, formate e publique no blog'}</p></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn--fantasma btn--pequeno" data-salvar="rascunho">Salvar rascunho</button><button class="btn btn--roxo btn--pequeno" data-salvar="publicado">${p.status === 'publicado' ? 'Atualizar' : 'Publicar'}</button></div></div>
      <div class="editor">
        <div class="cartao">
          <input class="editor__titulo" data-titulo placeholder="Título do artigo" value="${esc(p.titulo)}" aria-label="Título">
          <div class="ferramentas" role="toolbar" aria-label="Formatação">
            <button data-cmd="formatBlock" data-val="H2" title="Título de seção">T1</button>
            <button data-cmd="formatBlock" data-val="H3" title="Subtítulo">T2</button>
            <button data-cmd="formatBlock" data-val="P" title="Parágrafo">¶</button><span class="sep"></span>
            <button data-cmd="bold" title="Negrito"><b>N</b></button>
            <button data-cmd="italic" title="Itálico"><i>I</i></button><span class="sep"></span>
            <button data-cmd="insertUnorderedList" title="Lista">• Lista</button>
            <button data-cmd="formatBlock" data-val="BLOCKQUOTE" title="Citação">“ Citação</button>
            <button data-cmd="link" title="Link">Link</button>
            <button data-cmd="imagem" title="Imagem">Imagem</button>
          </div>
          <div class="editor__area prosa" style="padding:20px 4px;max-width:none" contenteditable="true" data-area data-placeholder="Comece a escrever...">${p.conteudo || ''}</div>
        </div>
        <aside class="lateral">
          <div class="cartao">
            <h2>Capa</h2><p class="cartao__sub">Imagem de destaque do artigo</p>
            <label class="capa-prev ${p.capa ? 'tem' : ''}" data-capa-prev style="${p.capa ? `background-image:url('${esc(p.capa)}')` : ''}">Clique para enviar uma imagem<input type="file" accept="image/*" data-capa hidden></label>
          </div>
          <div class="cartao form">
            <div class="campo"><label for="e-cat">Categoria</label><select id="e-cat" data-cat>${['Insights', 'Na mídia'].map(c => `<option ${c === p.categoria ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
            <div class="campo"><label for="e-data">Data de publicação</label><input id="e-data" type="date" data-data value="${p.data}"></div>
            <div class="campo"><label for="e-autor">Autor</label><input id="e-autor" data-autor value="${esc(p.autor)}"></div>
            <div class="campo"><label for="e-resumo">Resumo</label><textarea id="e-resumo" data-resumo style="min-height:96px" placeholder="Aparece nos cartões do blog e no Google">${esc(p.resumo)}</textarea><small>Até 240 caracteres. Se ficar vazio, usamos o começo do texto.</small></div>
            <div class="campo"><label>Endereço</label><small class="codigo" data-slug>/artigo/${esc(p.slug || '')}</small></div>
          </div>
        </aside>
      </div>`),
    depois: () => {
      const area = document.querySelector('[data-area]');
      const titulo = document.querySelector('[data-titulo]');
      const slugEl = document.querySelector('[data-slug]');
      let capa = p.capa;
      const atualizaSlug = () => { slugEl.textContent = `/artigo/${existente?.slug || slugify(titulo.value)}`; };
      titulo.addEventListener('input', atualizaSlug); atualizaSlug();

      document.querySelectorAll('[data-cmd]').forEach(b => b.addEventListener('mousedown', e => {
        e.preventDefault();
        const cmd = b.dataset.cmd;
        if (cmd === 'link') { const u = prompt('Endereço do link (https://...)'); if (u) document.execCommand('createLink', false, u); return; }
        if (cmd === 'imagem') { const u = prompt('Endereço da imagem (https://...)'); if (u) document.execCommand('insertImage', false, u); return; }
        document.execCommand(cmd, false, b.dataset.val || null);
      }));

      // capa: redimensiona no navegador para caber no armazenamento da prévia
      document.querySelector('[data-capa]').addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        const leitor = new FileReader();
        leitor.onload = () => {
          const im = new Image();
          im.onload = () => {
            const c = document.createElement('canvas'); const k = Math.min(1, 1200 / im.width);
            c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
            capa = c.toDataURL('image/webp', 0.78);
            const prev = document.querySelector('[data-capa-prev]'); prev.style.backgroundImage = `url('${capa}')`; prev.classList.add('tem');
          };
          im.src = leitor.result;
        };
        leitor.readAsDataURL(f);
      });

      document.querySelectorAll('[data-salvar]').forEach(b => b.addEventListener('click', () => {
        const t = titulo.value.trim();
        if (!t) { toast('Dê um título ao artigo.'); titulo.focus(); return; }
        const conteudo = area.innerHTML.trim();
        const texto = textoPuro(conteudo);
        const resumo = document.querySelector('[data-resumo]').value.trim() || texto.slice(0, 220);
        const status = b.dataset.salvar;
        try {
          const salvo = salvaPost({
            ...p, titulo: t, slug: existente?.slug || slugify(t), conteudo, resumo, capa, status,
            categoria: document.querySelector('[data-cat]').value, data: document.querySelector('[data-data]').value || p.data,
            autor: document.querySelector('[data-autor]').value.trim() || 'Débora Garofalo', leitura: Math.max(1, Math.round(texto.split(' ').length / 200)),
          });
          toast(status === 'publicado' ? 'Artigo publicado no blog.' : 'Rascunho salvo.');
          location.hash = status === 'publicado' ? `#/artigo/${salvo.slug}` : '#/admin/artigos';
        } catch (err) { toast(err.message); }
      }));
    },
  };
}

/* ---------------- CONTATOS ---------------- */
function listaContatos() {
  const l = contatos();
  return {
    titulo: 'Contatos',
    html: casca('contatos', `
      <div class="admin__cab"><div><h1>Contatos</h1><p>Mensagens enviadas pelo formulário do site</p></div></div>
      ${l.length ? `<div class="cartao rolagem-x"><table class="tabela"><thead><tr><th>Nome</th><th>Instituição</th><th>Assunto</th><th>Data</th></tr></thead><tbody>
        ${l.map(c => `<tr><td><b>${esc(c.nome)}</b><br><a href="mailto:${esc(c.email)}">${esc(c.email)}</a></td><td>${esc(c.instituicao || '')}<br><small style="color:var(--suave)">${esc(c.tipo || '')}</small></td><td>${esc(c.assunto || '')}<br><small style="color:var(--suave)">${esc((c.mensagem || '').slice(0, 120))}</small></td><td style="white-space:nowrap">${dataCurta(c.data)}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="cartao"><p class="vazio">Nenhuma mensagem ainda. Envie uma pelo <a href="#/contato">formulário de contato</a> para ver como chega aqui.</p></div>`}`),
  };
}

/* ---------------- CONFIGURAÇÕES ---------------- */
function configuracoes() {
  const c = config();
  return {
    titulo: 'Configurações',
    html: casca('config', `
      <div class="admin__cab"><div><h1>Configurações</h1><p>Google Analytics e conteúdo da prévia</p></div></div>
      <div class="grade-admin">
        <div class="cartao form">
          <h2>Google Analytics 4</h2><p class="cartao__sub">Mede visitas, páginas mais lidas, origem do tráfego e contatos gerados.</p>
          <div class="campo"><label for="ga-id">ID de medição</label><input id="ga-id" data-ga placeholder="G-XXXXXXXXXX" value="${esc(c.gaMeasurementId || '')}"><small>Encontrado no Google Analytics em Administrador › Fluxos de dados › Web.</small></div>
          <div class="campo"><label for="ga-prop">ID da propriedade (leitura dos números)</label><input id="ga-prop" data-ga-prop placeholder="123456789" value="${esc(c.gaPropertyId || '')}"><small>Usado pela versão final para trazer os números ao painel pela Google Analytics Data API.</small></div>
          <button class="btn btn--roxo btn--pequeno" data-salvar-ga>Salvar e ativar</button>
        </div>
        <div class="cartao">
          <h2>Como a conexão funciona</h2><p class="cartao__sub">O que já está pronto e o que entra na versão final</p>
          <ol class="passos-ga">
            <li><b>Medição (pronta):</b> com o ID de medição, cada tela do app envia uma visualização ao GA4, além dos eventos <span class="codigo">generate_lead</span> (contato) e <span class="codigo">share</span> (compartilhamento).</li>
            <li><b>Leitura no painel (versão final):</b> uma função no servidor consulta a Google Analytics Data API com uma conta de serviço e entrega ao painel visitas, usuários, páginas e origens, atualizados todos os dias.</li>
            <li><b>Acesso:</b> a Débora adiciona a conta de serviço como Leitora na propriedade do GA4. Nenhuma senha do Google fica no site.</li>
          </ol>
        </div>
      </div>
      <div class="cartao" style="margin-top:14px">
        <h2>Conteúdo da prévia</h2><p class="cartao__sub">Os artigos publicados nesta demonstração ficam salvos neste navegador.</p>
        <button class="btn btn--perigo btn--pequeno" data-restaurar>Restaurar artigos originais</button>
      </div>`),
    depois: () => {
      document.querySelector('[data-salvar-ga]').addEventListener('click', () => {
        const id = document.querySelector('[data-ga]').value.trim().toUpperCase();
        if (id && !/^G-[A-Z0-9]{4,}$/.test(id)) { toast('O ID de medição começa com G- (ex.: G-AB12CD34EF).'); return; }
        salvaConfig({ gaMeasurementId: id, gaPropertyId: document.querySelector('[data-ga-prop]').value.trim() });
        toast(id ? 'Google Analytics salvo. Recarregando para ativar.' : 'Google Analytics desativado.');
        setTimeout(() => location.reload(), 900);
      });
      document.querySelector('[data-restaurar]').addEventListener('click', () => {
        if (confirm('Restaurar os artigos originais? Os artigos criados nesta prévia serão apagados deste navegador.')) { restauraConteudo(); toast('Artigos restaurados.'); }
      });
    },
  };
}

/* ---------------- ROTEADOR DO PAINEL ---------------- */
export function telaAdmin(partes) {
  const [secao, param] = partes;
  if (secao === 'sair') { sair(); location.hash = '#/admin'; return login(); }
  if (!logado()) return login();
  switch (secao) {
    case 'artigos': return artigos();
    case 'editor': return editor(param);
    case 'contatos': return listaContatos();
    case 'config': return configuracoes();
    default: return painel();
  }
}
