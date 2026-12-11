/* Telas públicas do app. Cada tela devolve { titulo, html, depois? }.
   Textos seguem o tom de voz do plano de comunicação: fatos confirmados,
   nome por extenso, sem travessões e sem promessas vagas. */
import { todosPosts, postPorSlug, novoContato, dataLonga, esc, config } from './store.js';
import { evento } from './analytics.js';

const ICO = {
  palestra: '<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zM6 11a6 6 0 0 0 12 0M12 17v4M8 21h8"/></svg>',
  projeto: '<svg viewBox="0 0 24 24"><path d="M9 3h6M10 3v5L5 18a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-10V3M7.5 14h9"/></svg>',
  consultoria: '<svg viewBox="0 0 24 24"><path d="M3 12h4l3 7 4-14 3 7h4"/></svg>',
  material: '<svg viewBox="0 0 24 24"><path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM4 21V5M8 7h6M8 11h6"/></svg>',
  busca: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
};

const SERVICOS = [
  { id: 'formacoes', ico: 'palestra', titulo: 'Palestras, oficinas e formações', resumo: 'Formações e palestras sobre Educação 5.0, STEAM, cultura maker, robótica e IA na educação, para equipes e estudantes.',
    texto: 'Encontros práticos, desenhados a partir dos objetivos de cada rede ou escola. A equipe chega com atividades testadas em sala e sai com um plano de continuidade combinado com a coordenação.',
    itens: ['Inovação e o futuro da educação', 'Metodologias ativas e aprendizagem centrada no estudante', 'Robótica educacional e cultura maker, com ou sem sucata', 'STEAM: ciência, tecnologia, engenharia, artes e matemática', 'Inteligência artificial na educação: desafios e oportunidades', 'Formação docente e desenvolvimento socioemocional'],
    quem: 'Redes de ensino, escolas, secretarias, eventos e empresas.' },
  { id: 'projetos', ico: 'projeto', titulo: 'Projetos de inovação', resumo: 'Projetos educacionais de alto impacto, como a Robótica com Sucata, adaptados à realidade de cada instituição.',
    texto: 'Do diagnóstico à implementação: escolha do problema que a comunidade quer resolver, formação de quem vai conduzir o projeto e acompanhamento dos resultados com registro documentado.',
    itens: ['Diagnóstico com a equipe escolar', 'Desenho do projeto a partir dos recursos disponíveis', 'Formação dos professores que vão conduzir', 'Acompanhamento e registro dos resultados'],
    quem: 'Escolas públicas e privadas, redes e institutos.' },
  { id: 'consultoria', ico: 'consultoria', titulo: 'Consultoria especializada', resumo: 'Análise de desafios e criação conjunta de soluções em tecnologia educacional e políticas públicas.',
    texto: 'Apoio a instituições de ensino, órgãos públicos e empresas que investem em educação, com estratégias desenhadas para continuar depois que a consultoria termina.',
    itens: ['Cultura de inovação: ambientes e programas que estimulem criatividade e pensamento crítico', 'Integração de práticas STEAM e cultura maker', 'Currículos e materiais pedagógicos alinhados a cada contexto', 'Implementação de políticas públicas de tecnologia e inovação'],
    quem: 'Secretarias de Educação, redes, terceiro setor e empresas.' },
  { id: 'materiais', ico: 'material', titulo: 'Materiais didáticos', resumo: 'Produção e revisão de materiais personalizados por uma equipe multidisciplinar, a partir dos objetivos de cada projeto.',
    texto: 'E-books, sequências didáticas, jogos desplugados e recursos audiovisuais. Também fazemos revisão pedagógica para editoras e redes, com foco nos erros que prejudicam a aprendizagem.',
    itens: ['E-books e guias práticos', 'Sequências didáticas e planos de aula', 'Jogos desplugados de pensamento computacional', 'Recursos audiovisuais', 'Revisão pedagógica de materiais'],
    quem: 'Editoras, redes de ensino, empresas e institutos.' },
];

const RECONHECIMENTOS = [
  ['2026', 'Prêmio CLAUDIA', 'Vencedora na categoria Educação.'],
  ['2026', 'Professora mais influente do mundo', 'Eleita pela Varkey Foundation.'],
  ['2025', 'Prêmio Faz Diferença', 'Vencedora na categoria Educação, jornal O Globo.'],
  ['2019', 'Global Teacher Prize', 'Entre os 10 melhores professores do mundo, pelo projeto Robótica com Sucata.'],
];

const img = (src, alt, extra = '') => `<img src="assets/img/${src}" alt="${esc(alt)}" loading="lazy" ${extra}>`;

const FOTOS_AUTOR = { 'Débora Garofalo': 'equipe-debora.webp', 'Bernardo Silveira': 'equipe-bernardo.webp' };
function avatar(nome = 'Débora Garofalo') {
  if (FOTOS_AUTOR[nome]) return img(FOTOS_AUTOR[nome], '');
  const ini = nome.split(/\s+/).filter(Boolean).map(s => s[0]).slice(0, 2).join('').toUpperCase();
  return `<span class="pessoa__iniciais" style="width:44px;height:44px;border-radius:50%;font-size:15px">${esc(ini)}</span>`;
}

function cartaoArtigo(p, destaque = false) {
  const midia = p.categoria === 'Na mídia';
  return `<a class="artigo ${destaque ? 'artigo--destaque' : ''} revela" href="#/artigo/${p.slug}">
    <div class="artigo__capa ${p.capa ? '' : 'artigo__capa--vazia'}">${p.capa ? `<img src="${esc(p.capa)}" alt="" loading="lazy">` : ''}</div>
    <div class="artigo__corpo">
      <div class="artigo__meta"><span class="tag ${midia ? 'tag--midia' : ''}">${esc(p.categoria)}</span><span>${dataLonga(p.data)}</span>${p.leitura ? `<span>· ${p.leitura} min de leitura</span>` : ''}</div>
      <h3>${esc(p.titulo)}</h3>
      <p>${esc(p.resumo)}</p>
      ${!midia ? `<span class="artigo__meta" style="margin-top:auto">Por ${esc(p.autor || 'Débora Garofalo')}</span>` : ''}
    </div></a>`;
}

/* ---------------- INÍCIO ---------------- */
export function inicio() {
  const posts = todosPosts();
  const insights = posts.filter(p => p.categoria !== 'Na mídia').slice(0, 3);
  const midia = posts.filter(p => p.categoria === 'Na mídia').slice(0, 3);
  const faixa = [['Prêmio CLAUDIA 2026', 'categoria Educação'], ['Professora mais influente do mundo', 'Varkey Foundation'], ['Prêmio Faz Diferença 2025', 'O Globo'], ['Top 10 Global Teacher Prize', '2019'], ['Robótica com Sucata', 'política pública em São Paulo'], ['Fab Learn Fellow', 'Columbia University']];
  const itensFaixa = [...faixa, ...faixa].map(([b, s]) => `<span class="faixa__item"><b>${b}</b> ${s}</span>`).join('');
  return {
    titulo: 'Débora Garofalo Educação',
    html: `
    <section class="hero hero--imersivo" data-tema="escuro" data-scene="0,0,0,1" data-ancora=".hero__marca">
      <div class="hero__marca" aria-hidden="true"></div>
      <div>
        <span class="selo">Débora Garofalo Educação</span>
        <h1 class="titulo" data-split>Expertise que <b class="marca-texto">movimenta</b> a educação</h1>
        <p class="lead revela">Formação de professores, projetos educacionais, consultoria e materiais didáticos. Liderados por Débora Garofalo, eleita a professora mais influente do mundo.</p>
        <div class="hero__acoes revela">
          <a class="btn btn--magenta" href="#/contato">Solicite uma proposta</a>
          <a class="btn btn--fantasma-claro" href="#/servicos">Conheça os serviços</a>
        </div>
      </div>
      <div class="hero__rodape"><span>Prêmio CLAUDIA 2026 · Educação</span><span class="rolar"><i></i>Role para explorar</span><span>Professora mais influente do mundo</span></div>
    </section>

    <div class="faixa" aria-label="Reconhecimentos"><div class="faixa__trilho" style="animation:none">${itensFaixa}</div></div>

    <section class="secao" data-scene="0.86,0.6,0.13,1">
      <div class="apresenta">
        <div class="apresenta__foto">
          <div class="foto-moldura" data-cortina>${img('debora-retrato.webp', 'Débora Garofalo sorrindo, sentada à mesa')}</div>
          <div class="hero__selo revela"><i></i><div><b>Vencedora do Prêmio CLAUDIA 2026</b><span>categoria Educação</span></div></div>
          ${img('lapis.webp', '', 'class="hero__lapis" aria-hidden="true" data-parallax="-30"')}
        </div>
        <div>
          <span class="selo">Quem conduz</span>
          <h2 class="subtitulo" data-split>Professora da escola pública, <b>referência</b> no mundo</h2>
          <p class="lead revela">Débora Garofalo criou a Robótica com Sucata numa escola da periferia de São Paulo. O projeto virou política pública e levou a Débora ao Top 10 do Global Teacher Prize e ao título de professora mais influente do mundo.</p>
          <p class="revela" style="color:var(--suave)">Hoje ela lidera uma equipe de especialistas que forma professores, desenvolve projetos e produz materiais para escolas, redes, empresas e institutos.</p>
          <div class="hero__acoes revela"><a class="btn btn--roxo" href="#/debora">Conheça a trajetória</a></div>
        </div>
      </div>
    </section>

    <section class="secao" style="padding-top:0" data-scene="0.86,0.6,0.13,1">
      <div class="numeros revela">
        <div class="numero"><b data-conta="100" data-pre="+" data-suf=" mil">+100 mil</b><span>professores formados</span></div>
        <div class="numero"><b data-conta="3.7" data-suf=" mi">3,7 mi</b><span>estudantes alcançados pela política pública de tecnologia e inovação em SP</span></div>
        <div class="numero"><b data-conta="4">4</b><span>estados com políticas influenciadas: SP, MG, RJ e RS</span></div>
        <div class="numero"><b data-conta="1" data-suf=" t">1 t</b><span>de recicláveis retirada das ruas e transformada em protótipos</span></div>
      </div>
      <svg class="linha-lapis" data-lapis viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true">
        <path class="linha-lapis__traco" d="M10 120 C 160 120, 220 30, 360 40 S 560 140, 700 110 S 900 20, 1030 50 S 1150 110, 1190 90"/>
        <g class="linha-lapis__ponta"><path d="M-7 -40 L7 -40 L7 -6 L0 6 L-7 -6 Z"/></g>
      </svg>
    </section>

    <section class="secao" style="padding-top:0" data-scene="0.86,0.6,0.13,1">
      <div class="secao__cab">
        <div><span class="selo">O que fazemos</span><h2 class="subtitulo" data-split>Caminhos práticos para integrar <b>tecnologia</b> e metodologias ativas na escola</h2></div>
        <a class="btn btn--fantasma btn--pequeno" href="#/servicos">Ver todos os serviços</a>
      </div>
      <div class="servicos" data-cascata>${SERVICOS.map(s => `
        <a class="servico" href="#/servicos/${s.id}">
          <span class="servico__ico">${ICO[s.ico]}</span>
          <h3>${s.titulo}</h3><p>${s.resumo}</p>
          <span class="servico__mais">Saiba mais</span>
        </a>`).join('')}
      </div>
    </section>

    <section class="secao" style="padding-top:0" data-scene="0.86,0.6,0.13,1">
      <div class="robotica revela">
        ${img('lapis.webp', '', 'class="robotica__lapis" aria-hidden="true" data-parallax="-40"')}
        <div class="robotica__texto">
          <span class="selo selo--claro">Projeto de origem</span>
          <h2 class="subtitulo" data-split>Robótica com <b>Sucata</b></h2>
          <p class="lead">Criado numa escola pública da periferia de São Paulo, o projeto une materiais reaproveitados a componentes eletrônicos e hoje é política pública no estado.</p>
          <div class="robotica__dados">
            <div><b data-conta="2" data-suf=" mil">2 mil</b><span>estudantes no projeto original</span></div>
            <div><b data-conta="3.7" data-suf=" mi">3,7 mi</b><span>estudantes na política pública</span></div>
            <div><b data-conta="2">2</b><span>livros pela Editora Moderna</span></div>
          </div>
          <a class="btn btn--branco" href="#/projetos">Conheça o projeto</a>
        </div>
        <div class="robotica__livros">
          ${img('livro-robotica-1.webp', 'Capa do livro Robótica com Sucata')}
          ${img('livro-robotica-2.webp', 'Capa do livro Robótica com Sucata II')}
        </div>
      </div>
    </section>

    <section class="secao" style="padding-top:0" data-scene="0.86,0.6,0.13,1">
      <div class="secao__cab">
        <div><span class="selo">Insights</span><h2 class="subtitulo" data-split>Nosso olhar sobre a <b>educação</b></h2></div>
        <a class="btn btn--fantasma btn--pequeno" href="#/insights">Todos os artigos</a>
      </div>
      <div class="artigos">${insights.map(p => cartaoArtigo(p)).join('')}</div>
    </section>

    <section class="secao" style="padding-top:0" data-scene="0.86,0.6,0.13,1">
      <div class="secao__cab">
        <div><span class="selo">Na mídia</span><h2 class="subtitulo" data-split>Débora Garofalo nas <b>notícias</b></h2></div>
        <a class="btn btn--fantasma btn--pequeno" href="#/na-midia">Ver todas</a>
      </div>
      <div class="artigos">${midia.map(p => cartaoArtigo(p)).join('')}</div>
    </section>

    ${convite()}`,
  };
}

/* convite final escuro: o símbolo 3D volta ao centro */
function convite() {
  return `<section class="convite" data-tema="escuro" data-scene="0,0,0,1" data-ancora=".convite__marca">
    <div class="convite__marca" aria-hidden="true"></div>
    <span class="selo">Agenda 2027</span>
    <h2 class="subtitulo" data-split>Sua rede já está planejando as <b>formações de 2027?</b></h2>
    <p class="lead revela">Conte o que sua escola, rede ou instituição precisa. A equipe responde com uma proposta construída a partir dos seus objetivos.</p>
    <div class="hero__acoes revela"><a class="btn btn--magenta" href="#/contato">Fale com a equipe</a><a class="btn btn--fantasma-claro" href="#/servicos">Ver serviços</a></div>
  </section>`;
}

/* cabeçalho escuro das páginas internas, com o símbolo 3D à direita */
function cabeca(selo, titulo, lead, extra = '') {
  return `<section class="cabeca" data-tema="escuro" data-scene="0,0,0,1" data-ancora=".cabeca__marca">
    <div><span class="selo">${selo}</span><h1 class="titulo" data-split>${titulo}</h1><p class="lead revela">${lead}</p>${extra}</div>
    <div class="cabeca__marca" aria-hidden="true"></div>
  </section>`;
}
const SELO_LATERAL = 'data-scene="0.86,0.6,0.13,1"';

function blocoCTA() {
  return `<section class="secao"><div class="cta revela">
    ${img('mono-branco.webp', '', 'class="cta__mono" aria-hidden="true"')}
    <div><span class="selo selo--claro">Agenda 2027</span>
      <h2 class="subtitulo">Sua rede já está planejando as <b>formações de 2027?</b></h2>
      <p class="lead">Conte o que sua escola, rede ou instituição precisa. A equipe responde com uma proposta construída a partir dos seus objetivos.</p></div>
    <div class="cta__acoes"><a class="btn btn--magenta" href="#/contato">Fale com a equipe</a><a class="btn btn--fantasma-claro" href="#/servicos">Ver serviços</a></div>
  </div></section>`;
}

/* ---------------- DÉBORA ---------------- */
export function debora() {
  return {
    titulo: 'Débora Garofalo',
    html: `
    ${cabeca('Fundadora e diretora educacional', 'Débora <b>Garofalo</b>', 'Professora da escola pública, eleita a professora mais influente do mundo pela Varkey Foundation e criadora da Robótica com Sucata.')}
    <section class="secao">
      <div class="sobre">
        <div class="sobre__foto" data-cortina>${img('debora-varkey.webp', 'Débora Garofalo no Global Teacher Prize, da Varkey Foundation', 'style="object-position:52% center"')}</div>
        <div class="revela">
          <span class="selo">Trajetória</span>
          <h2 class="subtitulo" data-split>Da sala de aula à <b>política pública</b></h2>
          <p>Formada em Letras e Pedagogia, mestre em Linguística Aplicada pela PUC-SP e Fab Learn Fellow pela Columbia University. Tem experiência na gestão de políticas públicas educacionais em São Paulo e no Rio de Janeiro e lidera a Débora Garofalo Educação como autora, consultora, formadora e palestrante.</p>
          <p>Defende uma tecnologia aplicada com intencionalidade pedagógica, a formação do professor como parte da política pública e o acesso de todos os estudantes ao que há de novo na educação.</p>
          <div class="hero__acoes"><a class="btn btn--roxo" href="#/contato">Convide para uma palestra</a><a class="btn btn--fantasma" href="https://www.instagram.com/garofalodebora/" target="_blank" rel="noopener">@garofalodebora</a></div>
        </div>
      </div>
    </section>

    <section class="secao" style="padding-top:0">
      <div class="secao__cab revela"><div><span class="selo">Reconhecimentos</span><h2 class="subtitulo">Uma trajetória <b>reconhecida</b> dentro e fora do Brasil</h2></div></div>
      <div class="premios">${RECONHECIMENTOS.map(([ano, t, d]) => `<div class="premio revela"><span class="premio__ano">${ano}</span><div><h3>${t}</h3><p>${d}</p></div></div>`).join('')}</div>
    </section>

    <section class="secao" style="padding-top:0">
      <div class="galeria revela">
        <figure>${img('debora-estudantes.webp', 'Débora Garofalo com estudantes em sala de aula')}<figcaption>Com estudantes da rede pública</figcaption></figure>
        <figure>${img('debora-palestra.webp', 'Débora Garofalo em palestra')}<figcaption>Palestras e eventos</figcaption></figure>
        <figure>${img('debora-global-teacher.webp', 'Débora Garofalo com o certificado do Global Teacher Prize')}<figcaption>Global Teacher Prize</figcaption></figure>
        <figure>${img('debora-formacao.webp', 'Débora Garofalo em formação com estudantes')}<figcaption>Formações na prática</figcaption></figure>
        <figure>${img('debora-escola.webp', 'Débora Garofalo abraçando estudantes na escola', 'style="object-position:center 25%"')}<figcaption>Escola pública</figcaption></figure>
      </div>
    </section>

    <section class="secao" style="padding-top:0">
      <div class="secao__cab revela"><div><span class="selo">Colunas</span><h2 class="subtitulo">Acompanhe as <b>reflexões</b> da Débora</h2></div></div>
      <div class="colunas-midia">
        <div class="coluna-midia revela"><b>Revista Educação</b><span>Coluna sobre tecnologia, inovação e o cotidiano da escola.</span></div>
        <div class="coluna-midia revela"><b>Redes Moderna</b><span>Textos para gestores e professores das redes parceiras.</span></div>
        <div class="coluna-midia revela"><b>Insights</b><span>Artigos semanais publicados aqui no site. <a href="#/insights">Ler agora</a></span></div>
      </div>
    </section>
    ${convite()}`,
  };
}

/* ---------------- SERVIÇOS ---------------- */
export function servicos(idAncora) {
  return {
    titulo: 'Serviços',
    html: `
    ${cabeca('Serviços', 'Soluções educacionais para <b>escolas, redes</b> e empresas', 'Traduzimos experiência em educação, tecnologia e inovação em serviços personalizados, com escopo claro e acompanhamento do que foi entregue.')}
    <section class="secao">
      ${SERVICOS.map((s, i) => `
      <article class="servico-linha revela" id="servico-${s.id}">
        <span class="servico-linha__num">0${i + 1}</span>
        <div><h2>${s.titulo}</h2><p>${s.texto}</p><div class="para-quem"><b>Para quem:</b> ${s.quem}</div></div>
        <div><ul class="lista-check">${s.itens.map(x => `<li>${x}</li>`).join('')}</ul>
          <a class="btn btn--roxo btn--pequeno" style="margin-top:22px" href="#/contato?assunto=${encodeURIComponent(s.titulo)}">Solicite uma proposta</a></div>
      </article>`).join('')}
    </section>
    ${convite()}`,
    depois: () => { if (idAncora) document.getElementById(`servico-${idAncora}`)?.scrollIntoView({ block: 'start' }); },
  };
}

/* ---------------- PROJETOS: ROBÓTICA COM SUCATA ---------------- */
export function projetos() {
  return {
    titulo: 'Robótica com Sucata',
    html: `
    ${cabeca('Projetos', 'Robótica com <b class="marca-azul">Sucata</b>', 'Uma metodologia que une materiais reaproveitados a componentes eletrônicos, com metodologias ativas, STEAM e sustentabilidade.')}
    <section class="secao">
      <div class="sobre">
        <div class="revela">
          <span class="selo">Como começou</span>
          <h2 class="subtitulo" data-split>Do lixo das ruas a <b>robôs</b> em sala de aula</h2>
          <p>O projeto começou com 2 mil crianças e jovens da rede pública na periferia de São Paulo. Os estudantes coletaram lixo das ruas e construíram carrinhos motorizados, robôs com placas como Arduino e Micro:bit, máquinas de refrigerante e aspiradores de pó. Foi retirada 1 tonelada de materiais recicláveis, transformados em protótipos com funções específicas.</p>
          <p>Hoje a Robótica com Sucata é política pública do Estado de São Paulo, alcançando 3,7 milhões de estudantes pelo componente de Tecnologia e Inovação, e influenciou políticas em Minas Gerais, Rio de Janeiro e Rio Grande do Sul.</p>
        </div>
        <div class="sobre__foto" data-cortina>${img('debora-estudantes.webp', 'Débora Garofalo com estudantes do projeto')}</div>
      </div>
    </section>
    <section class="secao" style="padding-top:0">
      <div class="numeros revela">
        <div class="numero"><b>2 mil</b><span>estudantes no projeto original</span></div>
        <div class="numero"><b>1 t</b><span>de recicláveis retirada das ruas</span></div>
        <div class="numero"><b>3,7 mi</b><span>estudantes alcançados pela política pública</span></div>
        <div class="numero"><b>4</b><span>estados com políticas influenciadas</span></div>
      </div>
    </section>
    <section class="secao" style="padding-top:0">
      <div class="robotica revela">
        <div class="robotica__texto">
          <span class="selo selo--claro">Publicações</span>
          <h2 class="subtitulo">Da sala de aula para a <b>estante</b></h2>
          <p class="lead">Os livros Robótica com Sucata e Robótica com Sucata II: uma aventura pela criatividade, pela Editora Moderna, levam a metodologia para estudantes do Ensino Fundamental, com atividades práticas e os 5Rs: repensar, recusar, reduzir, reutilizar e reciclar.</p>
          <a class="btn btn--branco" href="#/contato?assunto=${encodeURIComponent('Robótica com Sucata')}">Leve o projeto para sua rede</a>
        </div>
        <div class="robotica__livros">${img('livro-robotica-1.webp', 'Capa do livro Robótica com Sucata')}${img('livro-robotica-2.webp', 'Capa do livro Robótica com Sucata II')}</div>
      </div>
    </section>
    ${convite()}`,
  };
}

/* ---------------- EQUIPE ---------------- */
export function equipe() {
  const pessoas = [
    { nome: 'Débora Garofalo', cargo: 'Fundadora e diretora educacional', foto: 'equipe-debora.webp', email: 'debora@deboragarofalo.com.br', bio: 'Letras e Pedagogia, mestre em Linguística Aplicada (PUC-SP) e Fab Learn Fellow (Columbia University). Criadora da Robótica com Sucata.' },
    { nome: 'Bernardo Silveira', cargo: 'Consultor pedagógico', foto: 'equipe-bernardo.webp', email: 'bernardo@deboragarofalo.com.br', bio: 'Jornalista, educador e pesquisador. Mestre em Inovação em Educação (Universidade de Lisboa) e doutorando em Educação (Stanford University).' },
    { nome: 'Clara Vida', cargo: 'Líder de projetos', iniciais: 'CV', email: 'clara@deboragarofalo.com.br', bio: 'Educadora e escritora, especialista em Educação Socioemocional, com formação em Letras e Literaturas (UERJ). Autora de materiais didáticos.' },
  ];
  return {
    titulo: 'Equipe',
    html: `
    ${cabeca('Quem somos', 'Uma equipe próxima da <b>escola</b>', 'Especialistas em educação, tecnologia e formação docente que desenvolvem soluções sob medida e acompanham cada entrega.')}
    <section class="secao"><div class="equipe" data-cascata>${pessoas.map(p => `
      <article class="pessoa">
        ${p.foto ? img(p.foto, p.nome, 'class="pessoa__foto"') : `<span class="pessoa__iniciais">${p.iniciais}</span>`}
        <span class="pessoa__cargo">${p.cargo}</span><h3>${p.nome}</h3><p>${p.bio}</p>
        <a href="mailto:${p.email}">${p.email}</a>
      </article>`).join('')}</div></section>
    ${convite()}`,
  };
}

/* ---------------- BLOG (Insights e Na mídia) ---------------- */
export function blog(tipo) {
  const ehMidia = tipo === 'midia';
  const titulo = ehMidia ? 'Na mídia' : 'Insights';
  return {
    titulo,
    html: `
    ${cabeca(ehMidia ? 'Imprensa' : 'Blog', ehMidia ? 'Débora Garofalo <b>na mídia</b>' : 'Insights sobre <b>educação</b>', ehMidia ? 'Entrevistas, reportagens e participações em eventos.' : 'Reflexões e propostas práticas sobre tecnologia, cultura maker, IA e o cotidiano da escola.')}
    <section class="secao">
      <div class="filtros">
        <a class="chip" href="#/insights" aria-pressed="${!ehMidia}">Insights</a>
        <a class="chip" href="#/na-midia" aria-pressed="${ehMidia}">Na mídia</a>
        <label class="busca"><span class="sr">Buscar artigos</span>${ICO.busca}<input type="search" placeholder="Buscar por tema" data-busca></label>
      </div>
      <div class="artigos" data-lista></div>
    </section>`,
    depois: () => {
      const lista = document.querySelector('[data-lista]');
      const busca = document.querySelector('[data-busca]');
      const base = todosPosts().filter(p => ehMidia ? p.categoria === 'Na mídia' : p.categoria !== 'Na mídia');
      const desenha = () => {
        const q = busca.value.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
        const itens = q ? base.filter(p => `${p.titulo} ${p.resumo}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(q)) : base;
        lista.innerHTML = itens.length ? itens.map((p, i) => cartaoArtigo(p, !q && i === 0)).join('') : '<p class="vazio">Nenhum artigo encontrado para essa busca.</p>';
        lista.querySelectorAll('.revela').forEach(e => e.classList.add('visivel'));
      };
      busca.addEventListener('input', desenha);
      desenha();
    },
  };
}

/* ---------------- ARTIGO ---------------- */
export function artigo(slug) {
  const p = postPorSlug(slug);
  if (!p || (p.status !== 'publicado' && !location.hash.includes('previa=1'))) return naoEncontrado();
  const relacionados = todosPosts().filter(x => x.id !== p.id && x.categoria === p.categoria).slice(0, 3);
  const url = location.href.split('?')[0];
  return {
    titulo: p.titulo,
    html: `
    <article>
      <header class="leitura">
        <a class="leitura__voltar" href="#/${p.categoria === 'Na mídia' ? 'na-midia' : 'insights'}">← ${esc(p.categoria)}</a>
        <div class="artigo__meta"><span class="tag ${p.categoria === 'Na mídia' ? 'tag--midia' : ''}">${esc(p.categoria)}</span>${p.status !== 'publicado' ? '<span class="tag tag--rascunho">Rascunho</span>' : ''}<span>${dataLonga(p.data)}</span><span>· ${p.leitura || 1} min de leitura</span></div>
        <h1>${esc(p.titulo)}</h1>
        <div class="autor">${avatar(p.autor)}<div><b>${esc(p.autor || 'Débora Garofalo')}</b>${p.categoria === 'Na mídia' ? 'Débora Garofalo Educação' : 'Equipe Débora Garofalo Educação'}</div></div>
      </header>
      ${p.capa ? `<div class="leitura__capa"><img src="${esc(p.capa)}" alt=""></div>` : ''}
      <div class="prosa">${p.conteudo}</div>
      <div class="compartilhar"><span>Compartilhe</span>
        <a class="btn btn--fantasma btn--pequeno" data-comp="whatsapp" href="https://wa.me/?text=${encodeURIComponent(p.titulo + ' ' + url)}" target="_blank" rel="noopener">WhatsApp</a>
        <a class="btn btn--fantasma btn--pequeno" data-comp="linkedin" href="https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}" target="_blank" rel="noopener">LinkedIn</a>
        <button class="btn btn--fantasma btn--pequeno" data-copiar>Copiar link</button>
      </div>
    </article>
    ${relacionados.length ? `<section class="secao" style="padding-top:40px"><div class="secao__cab"><div><span class="selo">Continue lendo</span></div></div><div class="artigos">${relacionados.map(x => cartaoArtigo(x)).join('')}</div></section>` : ''}`,
    depois: () => {
      document.querySelectorAll('[data-comp]').forEach(a => a.addEventListener('click', () => evento('share', { method: a.dataset.comp, item_id: p.slug })));
      document.querySelector('[data-copiar]')?.addEventListener('click', async e => {
        try { await navigator.clipboard.writeText(url); e.target.textContent = 'Link copiado'; evento('share', { method: 'copiar_link', item_id: p.slug }); } catch (_) { }
      });
    },
  };
}

/* ---------------- CONTATO ---------------- */
export function contato(params) {
  const assunto = params.get('assunto') || '';
  return {
    titulo: 'Contato',
    html: `
    ${cabeca('Contato', 'Vamos <b>conversar?</b>', 'Proposta, agenda de palestra, parceria ou dúvida. Conte o contexto da sua instituição e a equipe retorna com o próximo passo.')}
    <section class="secao">
      <div class="contato">
        <div class="revela">
          <span class="selo">Canais</span>
          <h2 class="subtitulo">Fale <b>direto</b> com a equipe</h2>
          <div class="contato__canais">
            <a class="canal" href="mailto:${esc(config().emailContato || 'debora@deboragarofalo.com.br')}"><i>@</i><div><b>E-mail</b><span>${esc(config().emailContato || 'debora@deboragarofalo.com.br')}</span></div></a>
            <a class="canal" href="https://www.instagram.com/deboragarofaloedu/" target="_blank" rel="noopener"><i>IG</i><div><b>Débora Garofalo Educação</b><span>@deboragarofaloedu</span></div></a>
            <a class="canal" href="https://www.instagram.com/garofalodebora/" target="_blank" rel="noopener"><i>IG</i><div><b>Débora Garofalo</b><span>@garofalodebora</span></div></a>
          </div>
        </div>
        <div class="contato__cartao revela">
          <form class="form" data-form novalidate>
            <div class="form__dupla">
              <div class="campo"><label for="c-nome">Nome</label><input id="c-nome" name="nome" required autocomplete="name"></div>
              <div class="campo"><label for="c-email">E-mail</label><input id="c-email" name="email" type="email" required autocomplete="email"></div>
            </div>
            <div class="form__dupla">
              <div class="campo"><label for="c-inst">Instituição</label><input id="c-inst" name="instituicao" autocomplete="organization"></div>
              <div class="campo"><label for="c-tipo">Tipo</label><select id="c-tipo" name="tipo"><option>Escola</option><option>Rede ou secretaria de educação</option><option>Empresa</option><option>Instituto ou fundação</option><option>Editora</option><option>Evento</option><option>Outro</option></select></div>
            </div>
            <div class="campo"><label for="c-assunto">Assunto</label><input id="c-assunto" name="assunto" value="${esc(assunto)}"></div>
            <div class="campo"><label for="c-msg">Mensagem</label><textarea id="c-msg" name="mensagem" required></textarea></div>
            <button class="btn btn--roxo" type="submit">Enviar mensagem</button>
            <small style="color:var(--suave)">Nesta prévia a mensagem não é enviada por e-mail: ela aparece na aba Contatos do painel administrativo.</small>
          </form>
        </div>
      </div>
    </section>`,
    depois: () => {
      const f = document.querySelector('[data-form]');
      f.addEventListener('submit', e => {
        e.preventDefault();
        if (!f.checkValidity()) { f.reportValidity(); return; }
        novoContato(Object.fromEntries(new FormData(f)));
        evento('generate_lead', { form: 'contato', tipo: f.tipo.value });
        f.innerHTML = '<p class="ok">Mensagem recebida. A equipe da Débora Garofalo Educação retorna em breve.</p>';
      });
    },
  };
}

export function naoEncontrado() {
  return { titulo: 'Página não encontrada', html: `<section class="secao"><div class="largura"><span class="selo">Erro 404</span><h1 class="titulo">Página não <b>encontrada</b></h1><p class="lead">O conteúdo pode ter mudado de endereço.</p><div class="hero__acoes"><a class="btn btn--roxo" href="#/">Voltar ao início</a></div></div></section>` };
}
