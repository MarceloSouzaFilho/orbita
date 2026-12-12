# Órbita

Jogo de blocos em Next.js e React com arte espacial em pixel art. Encaixe as peças na grade de 9 × 16. Cada jogada rende 100 vezes o quadrado do número de linhas completas. A velocidade aumenta a cada cinco linhas.

## Jogar localmente

Com Node.js 22 e npm, execute na raiz do projeto

```sh
npm ci
npm run build
npm start -- -p 3128
```

Abra [Órbita](http://127.0.0.1:3128). Use as setas laterais para mover, ↑ para girar, ↓ para descer, espaço para soltar e P para pausar ou continuar. Em telas pequenas, use os botões do jogo. Recarregar a página descarta a partida.

## Desenvolvimento e testes

- `npm run dev` inicia o modo de desenvolvimento.
- `npm test` verifica o motor do jogo.
- `node scripts/orbita-check.mjs` testa três tamanhos de tela com Microsoft Edge instalado e o jogo rodando na porta 3128.
