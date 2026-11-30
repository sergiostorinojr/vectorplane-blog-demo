---
title: Como funciona nosso CMS simples
date: 2026-11-25
excerpt: Um arquivo markdown por post, um script de build e nada além disso.
---
Nosso "CMS" é uma pasta: `content/posts/`. Cada arquivo `.md` é um post.

## Estrutura de um post

Todo arquivo começa com um bloco de frontmatter:

```
---
title: Título do post
date: 2026-11-25
excerpt: Resumo curto exibido na listagem.
---
```

O restante é markdown comum: títulos, listas, **negrito**, *itálico*, [links](/blog/) e blocos de código.

## O build

Ao rodar `npm run build`, o script `scripts/build.js`:

1. lê todos os arquivos de `content/posts/`;
2. extrai o frontmatter e converte o markdown em HTML;
3. ordena os posts por data, do mais recente para o mais antigo;
4. escreve `dist/blog/index.html` e `dist/blog/<slug>/index.html`.

O slug é o nome do arquivo sem a extensão. Para publicar, basta criar o arquivo e rodar o build novamente.
