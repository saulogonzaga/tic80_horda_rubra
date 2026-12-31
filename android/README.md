# Horda Rubra para Android

Versão em 3D do Horda Rubra, em pé, para celular. Por enquanto tem a fase 1, com as mesmas regras e a mesma dificuldade do jogo do TIC-80.

O jogo é feito com [three.js](https://threejs.org) (licença MIT) e roda dentro de um aplicativo Android sem acesso à internet. O mesmo arquivo, `dist/index.html`, também abre no navegador.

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
gradle assembleRelease     # APK (precisa do Android SDK)
```

A cada envio para a branch `android`, o GitHub monta o APK sozinho: aba Actions, "Aplicativo Android", arquivo `horda-rubra-apk`.

A chave em `app/teste.keystore` é só para testes. A versão da loja precisa de outra, fora do repositório.
