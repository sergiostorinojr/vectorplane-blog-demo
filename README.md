# VectorPlane Blog Demo

Landing page + blog estático com CMS simples (markdown), construído ponta a ponta pela esteira
de autonomia governada do VectorPlane (squad pipeline: triage -> spec -> implementação ->
review -> PR).

HTML + CSS puros; o build é um script Node.js **sem dependências** (Node >= 18).

## Rodando localmente

```bash
npm run build   # gera dist/ a partir de content/posts/*.md
npm run serve   # serve dist/ em http://localhost:8080 (PORT=3000 para trocar)
# ou os dois de uma vez:
npm start
```

Navegação: `/` (landing) -> `/blog/` (listagem) -> `/blog/<slug>/` (post) -> link "Voltar ao blog".

## Escrevendo um post

Crie `content/posts/meu-post.md` (o nome do arquivo vira o slug) e rode `npm run build`:

```
---
title: Título
date: 2026-12-01
excerpt: Resumo exibido na listagem.
---
Conteúdo em markdown (títulos, listas, negrito, itálico, links, código, citações).
```

`title`, `date` e `excerpt` são obrigatórios; o build falha com mensagem clara se faltarem.
Posts são ordenados por data, do mais recente para o mais antigo.

## Estrutura de pastas

```
content/posts/    posts em markdown (o "CMS")
src/static/       index.html (landing) e style.css, copiados para dist/
scripts/build.js  gerador estático (markdown -> HTML)
scripts/serve.js  servidor estático local
dist/             saída do build (gerada, ignorada pelo git)
```
