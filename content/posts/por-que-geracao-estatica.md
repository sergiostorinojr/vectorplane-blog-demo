---
title: Por que escolhemos geração estática
date: 2026-11-20
excerpt: Sem servidor de aplicação nem banco de dados, o site fica mais rápido, barato e seguro.
---
Quando começamos o projeto, a primeira decisão foi: **renderizar a cada requisição ou gerar tudo antes?** Escolhemos gerar tudo antes.

## Os motivos

- **Desempenho:** servir um arquivo HTML é a operação mais barata que existe. Qualquer CDN faz isso.
- **Custo:** hospedagem estática costuma ser gratuita ou quase.
- **Segurança:** sem código rodando no servidor, não há injeção de SQL nem painel de admin para invadir.
- **Simplicidade:** o deploy é copiar uma pasta.

## O que perdemos

Conteúdo dinâmico por usuário, como comentários ou busca no servidor, precisa de serviços externos. Para um blog de conteúdo, essa troca vale a pena.

> Se o conteúdo muda poucas vezes por dia, não há razão para recalculá-lo a cada visita.
