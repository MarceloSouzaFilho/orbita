# Candidato 1.0.0 · operação e limites

## Publicação assistida

1. Aguarde aprovação explícita do Product Owner para merge e primeiro deploy. A [integração GitHub](https://vercel.com/docs/git/vercel-for-github) pode gerar deploys na importação e em novos commits. Não conecte antes da autorização. Verifique o resultado do workflow da revisão proposta e a branch main antes de importar.
2. Entre no [painel da Vercel](https://vercel.com/new) com GitHub. Escolha o escopo pessoal **Hobby**. Confirme uso pessoal e não comercial conforme os [termos](https://vercel.com/legal/terms). Se houver cartão obrigatório, teste pago, cobrança adicional ou necessidade de upgrade, pare. Não habilite add-ons, domínio comprado ou excedentes.
3. Em **Add New → Project**, permita acesso somente a MarceloSouzaFilho/orbita. Selecione o repositório, raiz `./`, projeto `orbita`, produção em `main` e preset Next.js. Confira Node 22.x, instalação `npm ci` e build `npm run build`. Preserve a [detecção do preset](https://vercel.com/docs/builds) para a saída do Next.js. Confirme que o build exporta `out/` e que a entrega só contém arquivos estáticos. Não aponte para o servidor de teste. Não há segredo necessário.
4. Verifique no painel de [domínios](https://vercel.com/docs/domains/working-with-domains/add-a-domain) o alias preferido `playorbita.vercel.app`. A disponibilidade depende da Vercel, não de DNS ou de um erro 404. Se o painel só permitir a seleção após criação, obtenha autorização para a URL gerada antes de seguir. Em caso de conflito, consulte na ordem `orbita-game`, `orbita-arcade`, `play-orbita`, `orbita-aivengers`, `orbita-play` e `aivengers-orbita` sob vercel.app. Apresente somente opções confirmadas e aguarde escolha. Não compre domínio.
5. Apenas após liberação, selecione **Deploy**. Confira o commit, saída, ausência de funções, HTTPS e cabeçalhos do vercel.json. Com a origem HTTPS definitiva confirmada, configure `SITE_ORIGIN` apenas em Production e autorize novo build para ativar a URL canônica e a imagem absoluta Open Graph/Twitter. Antes disso, título e descrição são locais e a arte está em `public/share.png`.
6. Valide em uma visita o menu, partida, pausa, reinício, configurações e ranking. Não faça teste de carga. Confira em Settings a integração Git, produção em main e prévias. Proteja a main com revisão humana antes de cada alteração que dispare deploy. Se o lançamento falhar, pause a exposição do projeto ou restaure uma versão estável já validada com autorização. Não publique automaticamente o código anterior, que usa outro fluxo de servidor.

## Política de custo

O [Hobby](https://vercel.com/docs/plans/hobby) inclui 100 GB de Fast Data Transfer, 1 milhão de requisições CDN e 10 GB de Fast Origin Transfer. A [medição de CDN](https://vercel.com/docs/manage-cdn-usage) diferencia tráfego ao visitante e à origem. Este jogo não chama funções. O teste local não mede a infraestrutura interna da Vercel.

O custo de infraestrutura esperado é US$ 0 sob as restrições do projeto. Confira **Usage** no escopo correto, somando outros projetos, bots, prévias e novas versões. Recomenda-se revisar o consumo ao chegar a 80% de qualquer franquia e preferir pausa a compra. As [regras de uso](https://vercel.com/docs/limits/fair-use-guidelines) permitem suspensão e pode ser preciso aguardar 30 dias e solicitar retomada. [Spend Management](https://vercel.com/docs/spend-management) não é controle disponível no Hobby. A [mitigação DDoS](https://vercel.com/docs/vercel-firewall/ddos-mitigation) é automática. Tráfego bloqueado pela mitigação não é cobrado, mas tráfego servido pode consumir franquia.

## Segurança e recuperação

Apelidos são texto React com normalização e limite de 16 caracteres. Os dados locais não servem de prova competitiva. O servidor de teste serve uma lista de arquivos estáticos em loopback. A política de conteúdo bloqueia frames, objetos e conexões externas, mas admite scripts inline de hidratação. Nunca injete HTML fornecido pelo jogador. O workflow usa permissões de leitura e não publica. Nenhum teste local comprova a configuração efetiva de uma conta Vercel.

## Capacidade estimada em 2026-12-12

A exportação contém 33 arquivos e 1.526.700 bytes lógicos, incluindo a arte social. Uma amostra em Chromium headless 160 local com gzip e cache imutável dos assets do Next, via `node scripts/measure.mjs` e CDP Network.loadingFinished, mediu 160.376 bytes e 8 requisições no primeiro acesso. A recarga usou 11.363 bytes e 2 requisições de rede para 8 recursos. Partida do início ao fim com movimentos e quedas rápidas após o carregamento, 0 bytes e 0 requisições. Nenhuma origem externa na amostra.

| Cargas/mês | GB sem cache | Pedidos sem cache | GB com cache | Pedidos com cache |
| ---: | ---: | ---: | ---: | ---: |
| 1.000 | 0,160 | 8.000 | 0,011 | 2.000 |
| 10.000 | 1,604 | 80.000 | 0,114 | 20.000 |
| 50.000 | 8,019 | 400.000 | 0,568 | 100.000 |
| 100.000 | 16,038 | 800.000 | 1,136 | 200.000 |
| 1.000.000 | 160,376 | 8.000.000 | 11,363 | 2.000.000 |

GB decimais. Os extremos multiplicam a mesma medição pelo número de cargas. A 100 mil cargas frias, são 80% da franquia de pedidos e cerca de 16% da transferência. Os pedidos atingem a franquia em 125 mil cargas frias ou 500 mil recargas quentes. Um milhão excede pedidos em ambos os cenários. O modelo não estima preços de expansão. Ao atingir a franquia, aceite indisponibilidade.

A amostra local não inclui TLS, tráfego de robôs, busca da imagem social, prévias ou outras aplicações. Cache, compressão, favicon, cabeçalhos e contabilidade da CDN real podem mudar o resultado. No Windows de teste o antivírus acrescentou requisições em Edge e Firefox. Essas sessões foram excluídas da estimativa. A suíte continua falhando se detectar origens externas.
