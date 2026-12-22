# Órbita

![Menu do Órbita](public/share.png)

Arcade espacial de blocos gratuito, sem anúncios, em português brasileiro e inglês.

## Como jogar

Escolha **Jogar**. Encaixe peças de dois a cinco blocos na grade de 9 × 16. O contorno mostra onde a peça vai pousar. Complete linhas horizontais para removê-las. Uma linha vale 100 pontos, duas juntas valem 400 e três valem 900. A regra é 100 × linhas simultâneas². A cada cinco linhas o nível sobe. O intervalo de queda começa em 850 ms e diminui 75 ms por nível até 140 ms. A partida termina se a próxima peça não couber no topo.

| Ação | Teclado |
| --- | --- |
| Mover | ← e → |
| Girar | ↑ |
| Descer | ↓ |
| Soltar | Espaço |
| Pausar ou continuar | P ou Esc |

No celular, consulte a legenda antes de jogar ou durante a pausa. Durante a partida ela sai da tela para liberar espaço. Toque para executar uma ação. Mantenha pressionado para mover à esquerda, à direita ou para baixo. Girar e soltar executam uma vez por toque. Na pausa, continue, ajuste o áudio ou idioma, confirme o reinício ou volte ao menu para abandonar a partida. Sair da janela pausa a partida. Recarregar a página a descarta. O jogo respeita a preferência de movimento reduzido.

## Idioma

Na primeira visita, o jogo usa a primeira preferência de `navigator.languages` ou, na ausência dela, `navigator.language`. Apenas pt-BR seleciona português. Outros valores, inclusive pt-PT e valores ausentes, selecionam inglês. Isso não identifica país nem localização. Em **Configurações → Idioma** ou **Settings → Language**, escolha Português (Brasil) ou English, inclusive durante a pausa. A escolha tem prioridade nas próximas visitas via `orbita.language.v1`. Sem armazenamento, vale na sessão atual. O idioma muda a apresentação de datas e números, preservando pontos e apelidos.

## Recordes e áudio

**Recordes** abre o Hall da Fama com as dez melhores partidas positivas. Em empate, prevalece a data de conclusão mais antiga. Só há celebração se a pontuação final superar o recorde anterior. O jogo grava automaticamente a partida classificada como Piloto. Você pode substituir esse apelido na tela final. Para excluir a lista, use **Limpar recordes** e confirme.

**Configurações** permite controlar efeitos, música, volume e silêncio. Os efeitos começam ativos, a música desligada e o volume em 60%. O navegador sintetiza o áudio com a Web Audio API após interação. Sem suporte, a partida continua silenciosa.

As chaves `orbita.records.v1` e `orbita.settings.v1` ficam no localStorage do navegador, separadas por origem. Não há cadastro, sincronização entre aparelhos ou garantia contra edição manual ou gravações simultâneas em várias abas. Use apelidos fictícios em máquinas compartilhadas. Limpar dados do navegador pode apagar o ranking. Sem armazenamento, as alterações valem apenas na aba.

## Arquitetura e publicação

Next.js e React geram o HTML inicial sem ler dados privados. Após hidratação, a interface carrega as preferências. O motor JS puro fornece eventos de encaixe, linha e nível para a apresentação. A [exportação estática](https://nextjs.org/docs/app/guides/static-exports) gera `out/`. O servidor Node local serve apenas esses arquivos. Não há servidor de aplicação em produção, banco, funções de jogo, fontes remotas ou arquivos de música. A CI valida instalação, testes, build e Playwright em Chromium, Firefox e WebKit em PRs e alterações de código na main.

A política **Free First, Scale Later** permite apenas uso pessoal e não comercial no Vercel Hobby, sem cartão, compra, upgrade, cobrança extra ou domínio pago. Prefira pausar a contratar. Consulte o [guia de lançamento](RELEASE.md) antes de alterar a produção. A publicação e o merge dependem de aprovação do Product Owner.
