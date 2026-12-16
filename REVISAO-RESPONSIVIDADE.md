# Responsividade pontual

- Em telas de até 820 px com proporção até 5:4, texto, mídia e créditos passam a ocupar uma coluna. O player mantém sua proporção; vídeos verticais têm limite de altura e preservam o formato original.
- Controles de mídia têm altura mínima de 44 px. A timeline continua fixa, com número e nome de capítulo em linhas separadas.
- Ementa, galerias e escada conceitual foram ajustadas para leitura em retrato. A rolagem interna é permitida onde o conteúdo excede o palco e reiniciada ao mudar de slide. Gestos de roda dentro de conteúdo rolável não disparam avanço acidental.
- CSS e JS mantidos em public/narrativa e sincronizados com dist/narrativa. O layout de projeção desktop não foi modificado pelas novas regras.
- Verificação isolada em Chromium com CSS real e marcação representativa das nove mídias: 320×568, 390×844, 768×1024 e 1440×900. A política do navegador impediu navegação HTTP, inclusive com interceptação de requisições, portanto a suíte E2E e a reprodução dos embeds externos não foram executadas neste ambiente. Acrescentado teste de regressão para a execução local.
