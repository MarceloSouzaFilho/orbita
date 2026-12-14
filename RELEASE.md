# Órbita · operação e limites

## Publicação assistida

A versão 1.0.0 está em [playorbita.vercel.app](https://playorbita.vercel.app). A integração Git pode publicar alterações em main e criar prévias de outras branches. Aguarde autorização antes de enviar alterações ou alterar variáveis. Preserve SITE_ORIGIN com a origem oficial para compartilhamento.

1. Confira a revisão, o resultado da CI, a branch e o escopo pessoal Hobby. Interrompa se houver cartão obrigatório, cobrança, upgrade, domínio pago ou serviço adicional.
2. Os [termos](https://vercel.com/legal/terms) e as [diretrizes](https://vercel.com/docs/limits/fair-use-guidelines) restringem o uso comercial. A ausência de venda ou recompensa não garante permissão para receber contribuições voluntárias. O titular autorizou a configuração descrita no [README](README.md) ciente da incerteza. Recomenda-se obter confirmação escrita da Vercel. Se houver restrição, suspenda o apoio sem mudar de plano.
3. Verifique o preset Next.js, Node 22, instalação com npm ci, build com npm run build, exportação estática em out/ e ausência de funções. Confira a identidade no menu e na imagem social. Nunca distribua saídas de testes sintéticos.
4. Após aprovação, confira commit, HTTPS, cabeçalhos, idioma, partida, pausa, áudio e ranking. Se autorizado o apoio, valide também QR, URI e cópia sem iniciar transações. Em incidente, suspenda o acesso e solicite autorização para restaurar uma revisão segura sem endereço.

## Referência histórica da versão 1.0.0

A exportação original contém 33 arquivos e 1.526.727 bytes lógicos, incluindo a arte social. Uma amostra em Chromium headless 160 local com gzip e cache imutável dos assets do Next, via `node scripts/measure.mjs` e CDP Network.loadingFinished, mediu 160.389 bytes e 8 requisições no primeiro acesso. A recarga usou 11.365 bytes e 2 requisições de rede para 8 recursos. Partida do início ao fim com movimentos e quedas rápidas após o carregamento, 0 bytes e 0 requisições. Nenhuma origem externa na amostra.

| Cargas/mês | GB sem cache | Pedidos sem cache | GB com cache | Pedidos com cache |
| ---: | ---: | ---: | ---: | ---: |
| 1.000 | 0,160 | 8.000 | 0,011 | 2.000 |
| 10.000 | 1,604 | 80.000 | 0,114 | 20.000 |
| 50.000 | 8,019 | 400.000 | 0,568 | 100.000 |
| 100.000 | 16,039 | 800.000 | 1,137 | 200.000 |
| 1.000.000 | 160,389 | 8.000.000 | 11,365 | 2.000.000 |

GB decimais. Os extremos multiplicam a mesma medição pelo número de cargas. A 100 mil cargas frias, são 80% da franquia de pedidos e cerca de 16% da transferência. Os pedidos atingem a franquia em 125 mil cargas frias ou 500 mil recargas quentes. Um milhão excede pedidos em ambos os cenários. O modelo não estima preços de expansão. Ao atingir a franquia, aceite indisponibilidade.

A amostra local não inclui TLS, tráfego de robôs, busca da imagem social, prévias ou outras aplicações. Cache, compressão, favicon, cabeçalhos e contabilidade da CDN real podem mudar o resultado. No Windows de teste o antivírus acrescentou requisições em Edge e Firefox. Essas sessões foram excluídas da estimativa. A suíte continua falhando se detectar origens externas.
