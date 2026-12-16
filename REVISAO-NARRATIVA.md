# Revisão narrativa

## Executar

A distribuição `dist/` já incluída no ZIP foi complementada com os arquivos novos. Na raiz do projeto, use `npm run sala` (Node.js instalado; sem dependências adicionais para servir a distribuição). Abra http://127.0.0.1:4178/#1.

Para editar/recompilar: `npm ci`, `node scripts/gerar-narrativa.mjs`, `npm run build`. O conteúdo original e os IDs 1–152 permanecem. O módulo de narrativa usa os mesmos IDs do palco e não altera a janela do apresentador ou o motor de mídia. Ao alterar o roteiro, regenere `public/narrativa/dados.js` com o script indicado.

## Eixo narrativo

Pergunta central: como a diferença se transforma em desigualdade?

| Ato | Telas | Questão |
|---|---|---|
| Aprender | 1–19 | Como aprendemos papéis de gênero? |
| Hierarquizar | 20–39 | Quando a diferença vira subordinação? |
| Conquistar | 40–60 | Como a exclusão política foi contestada? |
| Investigar | 61–102 | O que os direitos garantem na prática? |
| Transformar | 103–152 | O que torna uma escolha realmente livre? |

O rodapé mostra o capítulo e a cena, o progresso por capítulo e a posição absoluta. Cada segmento é um atalho para o início do capítulo. A ementa aparece na capa e pode ser reaberta no rodapé. As galerias 42 e 49 expandem pelo ponteiro, foco ou clique; o botão Explorar permite saltar ao assunto. As telas 33–36 apresentam a escada de conceitos com revelação progressiva. As 15 pontes explicitam a passagem entre as cenas. A rolagem vertical funciona em passos de uma tela por gesto, junto aos atalhos anteriores. A sequência linear continua disponível.

## Validação e limites

A distribuição original foi preservada e recebeu o mesmo módulo JS/CSS disponível em `public/narrativa/`. A sintaxe JS foi conferida. A ementa, seleção de painéis e atualização do progresso foram exercitadas no Chromium com uma montagem isolada do DOM. O navegador do ambiente bloqueou o carregamento do servidor local; portanto, a execução integral da apresentação, a recompilação com Vite e os testes E2E completos não foram certificados. Há um novo teste E2E em `tests/e2e/narrativa.spec.ts` para executar localmente. A mídia original mantém as limitações já documentadas: quatro reportagens Globoplay são sínteses locais e os vídeos do YouTube exigem conexão e disponibilidade de incorporação. Os números e referências preexistentes não foram revalidados nesta revisão editorial.
