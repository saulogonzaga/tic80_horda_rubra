# Horda Rubra para Android

Versão em 3D do Horda Rubra, em pé, para celular. Por enquanto tem a fase 1, com as regras do jogo do TIC-80. A horda anda reto e chega em blocos que trocam de lado, então quem fica parado perde.

O jogo é feito com [three.js](https://threejs.org) (licença MIT) e roda dentro de um aplicativo Android sem acesso à internet. A fonte é a [Geo](https://fonts.google.com/specimen/Geo), de Ben Weiner, sob a licença SIL Open Font License (`LICENCA-GEO.txt`). O mesmo arquivo, `dist/index.html`, também abre no navegador.

| Arquivo | Conteúdo |
|---|---|
| `web/regras.js` | regras e ajustes de dificuldade (no começo do arquivo) |
| `web/cena.js`, `cidade.js`, `modelos.js` | desenho em 3D: efeitos, cenário e bonecos |
| `web/som.js` | sons, gerados na hora |
| `web/jogo.js`, `index.html` | telas, placar e controle |
| `app/` | o aplicativo Android |
| `testes/` | jogadores automáticos, partida pelo toque, fotos e ícone |

## Montar

```
npm ci
npm run build              # dist/index.html
npm run simular            # mede a dificuldade
node testes/parado.mjs     # quanto resiste quem fica parado
gradle assembleRelease     # APK (precisa do Android SDK)
```

A cada envio para a branch `android`, o GitHub monta o APK sozinho: aba Actions, "Aplicativo Android", arquivo `horda-rubra-apk`.

A chave em `app/teste.keystore` é só para testes. A versão da loja precisa de outra, fora do repositório.
