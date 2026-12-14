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

## Apoio voluntário

O jogo inteiro funciona sem contribuições. Quando habilitado, **Apoiar o projeto** oferece Bitcoin on-chain na rede principal, sem valor mínimo no jogo, recompensa, anúncio ou intermediário. A carteira pode aplicar limites e taxas. O aplicativo não observa a rede, identifica doadores, confirma recebimentos nem registra contribuições. O registro público da blockchain e a reutilização do endereço permitem relacionar transações. A hospedagem e a carteira têm suas próprias políticas de privacidade.

### Configuração local

1. Se ainda não existir, copie `.env.example` para `.env.local` na raiz. Deixe `NEXT_PUBLIC_BITCOIN_ADDRESS=` vazio para desativar. Para teste isolado use somente um endereço sintético válido de Bitcoin mainnet, sem movimentar fundos. Informe apenas o endereço, sem URI ou parâmetros.
2. Reinicie o desenvolvimento ou rode `npm run build` e `npm start`. O build valida formato, rede e checksum (Legacy, P2SH, SegWit nativo e Taproot). Sem configuração válida, o build avisa e omite a opção. A validação não prova titularidade e algumas redes compartilham formatos.
3. Confira o endereço completo, a cópia e o QR decodificado. O build gera o QR localmente com a mesma URI `bitcoin:<endereço>` do link de carteira, sem valor. A abertura depende de um aplicativo compatível. Se a cópia automática falhar, selecione o texto. Nenhum envio é automático.

### Vercel

O titular autorizou apoio voluntário no Hobby. A compatibilidade com o plano permanece sem confirmação da Vercel. Recomenda-se consultar o suporte e desativar o recurso em caso de incompatibilidade. Em Project → Settings → Environment Variables, mantenha vazios Preview e Development para estas duas variáveis. Com autorização do titular, em **Production**, defina `NEXT_PUBLIC_BITCOIN_ADDRESS` com o endereço público de recebimento on-chain da BlueWallet e `BITCOIN_SUPPORT_APPROVED=true`. Mantenha disponíveis as variáveis de sistema da Vercel para identificar o ambiente. Em CI ou Vercel o build exige produção e autorização explícita. Não publique uma exportação de teste local.

O endereço público permite receber e fica exposto no site e no QR. A chave privada permite gastar. Nunca forneça chave, seed, senha, backup, chave estendida ou acesso à carteira. O Git ignora o arquivo local, mas variáveis NEXT_PUBLIC_ incorporadas ao build são públicas. Restrinja o acesso ao projeto e revise alterações com outra pessoa.

Para trocar ou remover o endereço, atualize ou exclua a variável, retire a autorização se desativar e faça novo build e deploy autorizados. Compare todos os caracteres com a carteira de origem antes de liberar. Builds antigos e cópias em cache podem conservar o destino anterior. Em caso de divergência, suspenda a distribuição.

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
npm run test:global
node scripts/measure.mjs
```

A suíte global usa Chromium ou WebKit. Sem apoio, deixe TEST_ADDRESS ausente. Para verificar o QR, defina TEST_ADDRESS no processo de teste com o mesmo endereço sintético do build. O teste padrão usa Chromium headless. Para Firefox ou WebKit, instale os binários com `node node_modules/playwright-core/cli.js install firefox webkit`. Defina `$env:BROWSER = "firefox"` ou `"webkit"` antes de executar os testes. Use `"msedge"` com o Edge instalado. Remova a variável com `Remove-Item Env:BROWSER` ao terminar. As medições usam Chromium. Extensões e programas que injetam requisições externas podem reprovar o teste de rede. Não publique logs brutos.

## Arquitetura e publicação

Next.js e React geram o HTML inicial sem ler dados privados. Após hidratação, a interface carrega as preferências. O motor JS puro fornece eventos de encaixe, linha e nível para a apresentação. A [exportação estática](https://nextjs.org/docs/app/guides/static-exports) gera `out/`. O servidor Node local serve apenas esses arquivos. Não há servidor de aplicação em produção, banco, funções de jogo, fontes remotas ou arquivos de música. A CI valida instalação, testes, build e Playwright em Chromium, Firefox e WebKit em PRs e alterações de código na main.

A política **Free First, Scale Later** permite apenas uso pessoal e não comercial no Vercel Hobby, sem cartão, compra, upgrade, cobrança extra ou domínio pago. Prefira pausar a contratar. Consulte o [guia de lançamento](RELEASE.md) antes de alterar a produção. A publicação e o merge dependem de aprovação do Product Owner.
