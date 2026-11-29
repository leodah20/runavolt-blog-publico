# Blog Runavolt

![Blog Runavolt: estudos, arquitetura e demonstração. Banner orbital roxo sobre fundo grafite.](site-src/readme-banner.svg)

**[Ver a Central em ação](https://leodah20.github.io/runavolt-blog-publico/demonstracao/) · [Explorar a arquitetura](https://leodah20.github.io/runavolt-blog-publico/) · [Ler o blog de estudos](https://leodah20.github.io/runavolt-blog-publico/estudos/)**

A Central de Chamados da Runavolt reúne registros, evidências, pendências e a revisão mensal. Na demonstração, uma equipe de escritório envia uma foto e uma frase e recebe a confirmação com o número do chamado. Canais, categorias e etapas são definidos por cliente. Este repositório contém a vitrine pública e a trilha de estudos, não o aplicativo.

## O que você pode explorar

- **Demonstração:** vídeo do fluxo completo, da mensagem ao painel de Operação, em versões para desktop e celular, além de capturas ilustrativas com dados fictícios. A prévia para iPhone mostra o layout web, não um app nativo.
- **Arquitetura:** mapa interativo dos fluxos e de como as partes da Central se relacionam.
- **Estudos:** 13 capítulos com diagramas, exemplos e exercícios sobre desenvolvimento e operação de software.

## O que fica privado

O site é estático e não se conecta à Central em uso. O código da aplicação, o painel administrativo, os logins, os chamados e os anexos reais não fazem parte desta publicação. O código neste GitHub é do **site**, não do aplicativo.

## Trabalhar no site

Com Node.js 22 ou superior, rode na raiz:

```sh
node --test tests/site.test.mjs
node scripts/build-site.mjs
```

O site é gerado em `site/`. A publicação passa pelos testes de conteúdo antes de ir ao GitHub Pages.

As fontes e bibliotecas incluídas mantêm os avisos e as licenças dos seus fornecedores.
