# Gênero e poder — apresentação interativa

Projeção cinematográfica em navegador sobre a pergunta **“Como a diferença se transforma em desigualdade?”**, feita para cinco apresentadores da PUC Minas (Antropologia e Ética). São **152 telas** em 16 cenas, com dados, fontes, bibliografia, créditos, mídias curadas, mapa pesquisável, modo HTML/SVG sem WebGL e uma janela privada do apresentador sincronizada.

> **Estado desta versão:** a candidata está **verificada em software** (build, testes automatizados, projeção em quatro resoluções, contingência offline/sem WebGL, mídias e estabilidade gráfica em Chromium headless). **Não está declarada “pronta para sala”**: faltam a homologação no equipamento presencial (projetor, passador físico, monitor estendido, som, última fileira) e o ensaio dos cinco integrantes. Ver `LIMITACOES.md` e `relatorios/testes.md`.

## Conteúdo e divisão

| Integrante | Telas | Capítulo |
|---|---|---|
| 1 | 01–19 | A invenção do natural |
| 2 | 20–39 | A construção da subordinação |
| 3 | 40–60 | A conquista da cidadania |
| 4 | 61–102 | O mundo que habitamos |
| 5 | 103–152 | A liberdade de escolher |

O roteiro oral original e as notas privadas de cada tela estão em `conteudo/falas.json`; a versão imprimível, agrupada por integrante, fica em `privado/roteiro-impressao.html` (e em `dist/privado/roteiro-impressao.html`). As notas privadas **nunca** entram no HTML da projeção, no bundle público nem na busca do mapa.

## Início rápido (versão de sala)

O pacote pronto para copiar ao computador da apresentação está em **`entrega/sala/`**. Ele contém o mesmo `dist/` testado, o servidor local, iniciadores para macOS/Linux/Windows, este guia e uma cópia do roteiro impresso.

**Pré-requisito único, instalado antes da aula:** Node.js 20 ou superior (testado com Node 24.14.0) e um navegador desktop atual (testado com Chromium 160). Nada é baixado ou instalado durante a apresentação.

1. Copie a pasta `entrega/sala/` para o computador da apresentação (não precisa de internet).
2. Inicie o servidor local:
   - **macOS/Linux:** clique duas vezes em `iniciar.command` (ou execute `node scripts/sala.mjs` na pasta).
   - **Windows:** clique duas vezes em `iniciar.bat` (ou execute `node scripts\sala.mjs` na pasta).
   - Mantenha a janela do terminal aberta durante toda a apresentação; `Ctrl+C` encerra.
3. Abra o navegador em **`http://127.0.0.1:4178/`** (os iniciadores já abrem essa página). Use exatamente esse endereço: o servidor só aceita `Host: 127.0.0.1:4178` e a origem é verificada pelos players.
4. Pressione **`F`** para tela cheia (ou `F11` do navegador). A projeção começa na tela 01 e restaura a última posição ao recarregar.
5. Para o apresentador, pressione **`P`** na projeção (permite pop-up) ou abra `http://127.0.0.1:4178/apresentador.html` em outra janela. Ela nasce **coberta**; leve-a ao monitor privado e clique em **“Confirmar monitor privado e revelar”**. Sem segundo monitor estendido, o botão fica desabilitado de propósito — use o **roteiro impresso** (`privado/roteiro-impressao.html`).
6. Ao final, a tela 152 oferece os créditos (`Enter`).

Se a porta 4178 já estiver ocupada, feche o servidor antigo (ou reinicie o computador) e execute de novo o iniciador.

## Preparação prévia (na véspera)

- [ ] Instale/confirme Node.js 20+ e navegador Chromium atual (Chrome/Edge) no computador da apresentação.
- [ ] Copie `entrega/sala/` para uma pasta local e faça um teste sem internet (desligue o Wi-Fi e rode o passo a passo do “Início rápido”).
- [ ] Conecte o projetor em **monitor estendido** (não espelhado). Deixe a projeção no projetor e a janela do apresentador no monitor do notebook.
- [ ] Teste o som do computador e do projetor; verifique legendas das vinhetas 130/131 e, se houver internet, a reprodução do trailer (46) e do vídeo da BBC Stories (9) em `checagem.html`.
- [ ] Desative suspensão de tela, notificações e atualizações automáticas; mantenha o notebook na tomada.
- [ ] Deixe o navegador com zoom em 100% e permita pop-ups para `127.0.0.1:4178`.
- [ ] Imprima o roteiro privado (`privado/roteiro-impressao.html`) como contingência para tela única, espelhamento ou falha de monitor.
- [ ] Confira o checklist presencial em `relatorios/sala.md` e o plano de ensaio em `relatorios/ensaio.md` (ambos pendentes de execução com equipamento e pessoas).

## Atalhos na projeção

| Tecla | Ação |
|---|---|
| `→` / `PageDown` | Avançar uma tela |
| `←` / `PageUp` | Voltar uma tela |
| `Home` / `End` | Primeira (01) / última (152) tela |
| `R` | Reiniciar a cena atual (primeira tela da cena) |
| `G` + número + `Enter` | Ir para a tela indicada (1–152); `Esc` cancela |
| `M` | Abrir/fechar o mapa pesquisável (títulos, conceitos, capítulos, integrante; `Esc` fecha) |
| `Enter` | Abrir/fechar referências e créditos (também pelo botão na tela 152) |
| `Backspace` | Retornar à tela de origem após um salto ou mapa |
| `Espaço` | Iniciar/pausar a mídia da tela; sem mídia, aciona o botão “Reproduzir” |
| `V` | Levar o foco ao controle de mídia / player da tela |
| `P` | Abrir a janela independente do apresentador |
| `F` | Entrar/sair da tela cheia |
| `A` | Alternar movimento reduzido (também respeita a preferência do sistema) |
| `Esc` | Fechar diálogos ou sair da tela cheia |

Setas/PageUp/PageDown funcionam com passador físico que envie essas teclas. Com um diálogo aberto, campo de texto focado ou controle de mídia focado, as teclas não disparam navegação extra.

## Operação durante a apresentação

### Mídias (telas 03, 09, 46, 56, 85, 91, 112, 130, 131)

- **03:** imagem local de arquivo (sem rede).
- **09 e 46:** vídeos do YouTube em incorporação oficial; exigem internet. O 09 (BBC Stories) está em inglês sem legendas em português verificadas; o 46 é o trailer oficial brasileiro (2:24). Clique em **Reproduzir** e, se necessário, clique uma vez no player para iniciar (política de autoplay). Os controles **Pausar/retomar**, **Reiniciar**, **Som** e **Parar** ficam abaixo do quadro.
- **56, 85, 91 e 112:** as páginas do Globoplay enviam `X-Frame-Options: SAMEORIGIN` e não há player oficial separado localizado; por isso exibem **cartaz local + síntese** e **não contam como reprodução** do original.
- **130 e 131:** vinhetas autorais locais (10 s, MP4/WebM com legendas VTT em português), reproduzidas manualmente.
- Nenhum vídeo avança a tela sozinho. Ao avançar, voltar, saltar ou abrir mapa/créditos durante uma reprodução, o player é destruído na hora (sem áudio residual). Se a internet cair durante um vídeo do YouTube, o trecho em buffer pode continuar; **Parar** ou navegar encerra. Se o player não carregar em até 8 s (ou der erro), aparece **“Voltar ao cartaz”** com o aviso de indisponibilidade, sem abrir outra aba.

### Janela do apresentador e monitores

- A janela do apresentador mostra tela atual/próxima, capítulo, responsável, conceitos, notas privadas, fala, ponte, fontes, estado da mídia, salto direto e comandos de projeção (Anterior, Próximo, Início, Reiniciar cena, Iniciar/pausar mídia, Créditos na projeção, Ir para). Ela não cria segundo player.
- **Coberta por padrão.** Só revela se o navegador reportar área estendida (`screen.isExtended === true`) e após o clique de confirmação. Recarregar a janela, mudar a configuração de monitores, perder contato com a projeção por mais de 10 s, recarregar a projeção (nova sessão) ou fechar a projeção **recobre as notas automaticamente**. O botão **“Cobrir notas”** recobre na hora.
- **Tela única ou espelhada:** o botão de revelar fica desabilitado e a janela orienta a usar o roteiro impresso. Nunca revele notas no monitor que a plateia vê.
- Se a projeção recarregar enquanto a mesa está revelada, a sessão muda e as notas são recobertas; confirme novamente o monitor privado.
- Se `P` não abrir a janela, permita pop-ups para `127.0.0.1:4178` ou abra `http://127.0.0.1:4178/apresentador.html` manualmente no monitor privado. O título da janela é “Mesa do apresentador · Gênero e poder”.

### Troca de integrante

- As passagens de fala ocorrem nas telas **19→20, 39→40, 60→61 e 102→103**. Na mesa do apresentador, a prévia “A seguir” e o aviso de troca mostram o próximo integrante; em 152 não há prévia inexistente.
- Ao chegar à última tela de um integrante, o próximo assume o passador/comandos (ou o integrante atual usa a mesa para avançar). Os comandos da mesa e da projeção são equivalentes e sincronizados pela projeção (autoridade única).

### Recuperação de foco e falhas

- **Teclado não responde após clicar no player do YouTube:** o iframe capturou o foco. Clique numa área vazia da projeção (fora do player) ou use os botões da janela do apresentador (que enviam comandos sem depender do foco da projeção). O botão **Parar** abaixo do player devolve o cartaz e o foco à página.
- **Recarregou a projeção (F5):** a última posição é restaurada; nenhuma mídia inicia sozinha. A janela do apresentador detecta a nova sessão e recobre as notas; confirme o monitor privado de novo. Repita os passos de tela cheia (`F`) e, se preciso, `P`.
- **Fechou a janela do apresentador:** pressione `P` na projeção; a nova janela nasce coberta e sincroniza o estado atual.
- **Servidor local caiu ou foi fechado sem querer:** execute de novo o iniciador (`node scripts/sala.mjs`), abra `http://127.0.0.1:4178/` e pressione `P`. A posição salva é restaurada; mídias voltam ao cartaz.
- **Vídeo não carrega / internet caiu:** aguarde o aviso ou clique em **“Voltar ao cartaz”**; a síntese e o texto permanecem na tela. Para 56/85/91/112 e 03/130/131 não há dependência de internet.
- **Equipamento sem WebGL:** a projeção usa automaticamente o modo HTML/SVG (`?grafico=svg` força o modo); se o contexto WebGL for perdido durante o uso, aparece o aviso “WebGL indisponível” e a apresentação continua em HTML/SVG.
- **Movimento reduzido:** preferência do sistema ou tecla `A` desligam as transições; a informação permanece completa.

## Pré-verificação e diagnóstico

- **`http://127.0.0.1:4178/checagem.html`** testa uma fonte por vez no mesmo servidor/origem/player, lendo cabeçalhos HTTP locais e mostrando tipo de origem, dependência de rede, bloqueio por `X-Frame-Options`, reprodução observada e contingência. O que exige olho e ouvido humanos (som, anúncios, legendas) fica marcado como observação humana.
- No console do navegador, `__sala()` devolve o diagnóstico da projeção: ID atual, se está estável, modo gráfico, mídia atual, players no palco, animações e contagens WebGL (geometrias, texturas, chamadas, triângulos, dpr).
- A projeção grava a última tela em `localStorage` (chave do projeto). Para voltar ao início, use `Home` ou `#1` na URL.

## Desenvolvimento

Requisitos: Node.js 20+ (testado com 24.14.0). Instalação e comandos:

```bash
npm ci                # instalação reproduzível a partir do package-lock.json
npm run dev           # servidor de desenvolvimento em http://127.0.0.1:5173
npm run lint          # Biome em src, tests e scripts
npm run typecheck     # TypeScript sem emissão
npm run test          # testes unitários Vitest
npm run build         # gera dist/ pela Vite
npm run sala          # serve dist/ em http://127.0.0.1:4178 (HTTP local com Range)
npm run test:e2e      # Playwright sobre dist/ + scripts/sala.mjs
npm run preview       # pré-visualização da Vite (verificação de build)
```

Observação: `npm run dev` e `npm run preview` são atalhos de desenvolvimento; para a apresentação use sempre `npm run sala` (ou o iniciador de `entrega/sala/`), que fixa `127.0.0.1:4178`, aplica os cabeçalhos e restringe os tipos servidos.

### Estrutura

```
apresentador.html          janela independente do apresentador (nasce coberta)
checagem.html              pré-verificação das nove fontes de mídia
index.html                 entrada da projeção
originais/                 genero.html e genero.json originais (referência, não publicados)
conteudo/                  palco (152 telas públicas), falas (privadas), quadros, midias,
                           acervo, dados e fontes (teoria/historia) — base editorial única
curadoria/                 fichas das reportagens originais e candidatas
src/
  main.ts                  controlador da projeção (navegação, render HTML, sincronia)
  cenas/                   16 cenas (fitas, aprendizado, assembleia, decisao, peticao,
                           arquivo, plenario, mundo, carteira, poa, aula, horas,
                           cuidado, moldura, frases, retorno) + comum/index/tipos
  palco/                   créditos, dados, fullscreen, quadro (HTML por tela), recursos
                           (Three.js persistente), transicao (interrompível)
  navegacao/               estado (posição, saltos), teclas, salto (diálogo), mapa
  midia/                   contrato, sessao (player único), local (MP4/WebM/VTT),
                           youtube (IFrame API), controles, html, checagem, veiculos, vimeo
  apresentador/            sincronia (BroadcastChannel), privacidade (cobertura),
                           mesa, main
  estilos.css              linguagem visual da projeção
  conteudo/compilar.ts     validação e campos públicos (notas fora do bundle público)
public/                    arte/ (acervo), cartazes/ (SVG locais), vinhetas/ (130/131 com VTT)
privado/                   roteiro-impressao.html (gerado por scripts/gerar-roteiro.mjs)
scripts/                   sala.mjs (servidor local), gerar-roteiro.mjs, gerar-cobertura.mjs
tests/                     unitários (base, contratos) e e2e (percurso, projeção,
                           apresentador, contingência)
relatorios/                cobertura.csv, auditoria, midias.md, desempenho.md, testes.md,
                           evidencias/ (capturas e medições)
docs/                      base.md e direcao.md (registro editorial e de direção)
entrega/                   pacote final (sala/, fontes, conteúdo, assets, relatórios…)
LIMITACOES.md              o que não foi verificado e dependências reais
```

### Gerar novamente roteiro e auditoria

```bash
node scripts/gerar-roteiro.mjs     # regenera privado/roteiro-impressao.html
node scripts/gerar-cobertura.mjs   # regenera relatorios/cobertura.csv e auditoria
```

### Como a arquitetura garante o essencial

- **Posição absoluta:** cada ID recompõe texto, objeto, câmera, luz, dados e mídia; não depende do caminho anterior. A projeção é a autoridade da sincronia; a mesa envia comandos numerados e pedidos de estado.
- **Uma cena persistente:** o WebGL usa um único renderer Three.js com grupos de motivo (fita, papel, carteira, plenário) e `InstancedMesh` para as 513 cadeiras; o modo HTML/CSS/SVG gera a mesma informação por estado (`?grafico=svg` ou fallback automático).
- **Privacidade por construção:** `src/conteudo/compilar.ts` monta a coleção pública com lista explícita de campos; `falas.json` só é importado pelo apresentador (chunk separado) e pelo roteiro privado. O canal `BroadcastChannel` trafega apenas ID, estado de mídia e comandos.
- **Mídia:** contrato valida duração/autorização (≤300 s); a sessão única destrói players ao sair; o YouTube usa a IFrame Player API oficial e cai em cartaz+síntese quando bloqueado ou sem resposta; players jornalísticos não são incorporados.

## Entrega

A pasta `entrega/` reúne os 13 entregáveis conferidos no fechamento: pacote de sala, código-fonte, conteúdo estruturado, assets, créditos, manifesto de mídia, mapa, apresentador, README, instruções offline, relatório de mídias, relatório de testes e limitações. A versão exata do build testado está identificada em `relatorios/versao.json` (tag `v1.0.0-ensaio` e impressão digital SHA-256 de `dist/`).

Antes de usar em sala, leia `LIMITACOES.md`: há pendências obrigatórias que só podem ser cumpridas com equipamento e pessoas (T63/T64), incluindo projeto de teste para concluí-las.
