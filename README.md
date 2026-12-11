# Débora Garofalo Educação · prévia do novo site

Prévia de apresentação desenvolvida pela Kloud Agência Digital. Não é o site oficial.

## O que esta prévia mostra

- **Site público** com a identidade da marca (roxo #92278F, magenta e azul de apoio, Work Sans, monograma DG): início, Débora Garofalo, serviços, Robótica com Sucata, equipe, contato.
- **Blog** com Insights e Na mídia. Os 24 artigos mais recentes foram importados do WordPress atual (texto, capa, data e autor), para mostrar a migração.
- **Painel administrativo** (`#/admin`): visão geral com métricas no formato do Google Analytics, lista de artigos, editor visual (títulos, negrito, listas, citação, link, imagem e capa), rascunho e publicação, contatos recebidos pelo formulário e configurações.
- **Google Analytics 4**: com um ID de medição (G-XXXXXXX) em Configurações, o app envia visualizações de cada tela e os eventos `generate_lead` (contato) e `share` (compartilhamento).
- **Experiência imersiva**: monograma DG em 3D que acompanha a rolagem, abertura animada, rolagem suave e animações 2D (títulos, contadores, lápis desenhando, cortinas nas fotos).

## Como funciona nesta prévia

O GitHub Pages só hospeda arquivos estáticos, então:

- o acesso ao painel é um botão de demonstração, sem senha;
- o que é publicado no painel fica salvo no navegador de quem testou;
- os números do painel são dados de demonstração.

## Versão final (proposta)

| Parte | Como fica |
| --- | --- |
| Conteúdo | CMS com banco de dados e login individual por pessoa (administradora, editora, autora) |
| Migração | Importação automática dos 49 Insights e 191 notícias do WordPress, com redirecionamento dos endereços antigos |
| Analytics | Medição GA4 + leitura dos números no painel pela Google Analytics Data API, via função no servidor |
| Formulário | Envio por e-mail para a equipe e registro no painel |

## Rodar localmente

```
python -m http.server 8000
```

Abra `http://localhost:8000`.
