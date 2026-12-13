# Órbita | AIvengers

![Menu do Órbita](public/share.png)

Arcade espacial de blocos em português brasileiro. A equipe AIvengers reuniu Atlas na integração, Newton no motor, Pixel na experiência visual e sonora, Sherlock nos testes e Sentinel na segurança.

## Como jogar

Escolha **Jogar**. Encaixe peças de dois a cinco blocos na grade de 9 × 16. O contorno mostra onde a peça vai pousar. Complete linhas horizontais para removê-las. Uma linha vale 100 pontos, duas juntas valem 400 e três valem 900. A regra é 100 × linhas simultâneas². A cada cinco linhas o nível sobe. O intervalo de queda começa em 850 ms e diminui 75 ms por nível até 140 ms. A partida termina se a próxima peça não couber no topo.

| Ação | Teclado |
| --- | --- |
| Mover | ← e → |
| Girar | ↑ |
| Descer | ↓ |
| Soltar | Espaço |
| Pausar ou continuar | P ou Esc |

Há botões de toque em telas menores. Sair da janela pausa a partida. Recarregar a página a descarta. O jogo respeita a preferência de movimento reduzido.

## Recordes e áudio

**Recordes** abre o Hall da Fama com as dez melhores partidas positivas. Em empate, prevalece a data de conclusão mais antiga. Só há celebração se a pontuação final superar o recorde anterior. O jogo grava automaticamente a partida classificada como Piloto. Você pode substituir esse apelido na tela final. Para excluir a lista, use **Limpar recordes** e confirme.

**Configurações** permite controlar efeitos, música, volume e silêncio. Os efeitos começam ativos, a música desligada e o volume em 60%. O navegador sintetiza o áudio com a Web Audio API após interação. Sem suporte, a partida continua silenciosa.

As chaves `orbita.records.v1` e `orbita.settings.v1` ficam no localStorage do navegador, separadas por origem. Não há cadastro, sincronização entre aparelhos ou garantia contra edição manual ou gravações simultâneas em várias abas. Use apelidos fictícios em máquinas compartilhadas. Limpar dados do navegador pode apagar o ranking. Sem armazenamento, as alterações valem apenas na aba.

## Executar

Use Node.js 22 atualizado e npm na raiz deste repositório. Em PowerShell com restrições para scripts .ps1, use `npm.cmd` no lugar de `npm`.

```powershell
npm ci
npm run build
npm start
```

Abra [127.0.0.1 na porta 3128](http://127.0.0.1:3128). A porta já está definida. Pare com Ctrl+C. Para desenvolver, rode `npm run dev` e abra [a porta 3000](http://127.0.0.1:3000).

## Validar

```powershell
npm test
node node_modules/playwright-core/cli.js install chromium --only-shell
```

Com a versão compilada em execução, use outro terminal na raiz.

```powershell
npm run test:e2e
node scripts/measure.mjs
```

O teste padrão usa Chromium headless. Para Firefox ou WebKit, instale os binários com `node node_modules/playwright-core/cli.js install firefox webkit`. Defina `$env:BROWSER = "firefox"` ou `"webkit"` antes de executar os testes. Use `"msedge"` com o Edge instalado. Remova a variável com `Remove-Item Env:BROWSER` ao terminar. As medições usam Chromium. Extensões e programas que injetam requisições externas podem reprovar o teste de rede. Não publique logs brutos.

## Arquitetura e publicação

Next.js e React geram o HTML inicial sem ler dados privados. Após hidratação, a interface carrega as preferências. O motor JS puro fornece eventos de encaixe, linha e nível para a apresentação. A [exportação estática](https://nextjs.org/docs/app/guides/static-exports) gera `out/`. O servidor Node local serve apenas esses arquivos. Não há servidor de aplicação em produção, banco, funções de jogo, fontes remotas ou arquivos de música. A CI valida instalação, testes, build e Playwright em Chromium, Firefox e WebKit em PRs e alterações de código na main.

A política **Free First, Scale Later** permite apenas uso pessoal e não comercial no Vercel Hobby, sem cartão, compra, upgrade, cobrança extra ou domínio pago. Prefira pausar a contratar. Consulte o [guia de lançamento](RELEASE.md) antes de conectar a integração. A publicação e o merge dependem de aprovação do Product Owner.
