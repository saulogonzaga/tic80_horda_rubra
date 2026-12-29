# Horda Rubra

Jogo de tiro em duas pistas para o [TIC-80](https://github.com/nesbox/TIC-80), com visual inspirado nos jogos de NES. O Esquadrão Azul atravessa cinco frentes tomadas pela Horda Rubra até a fundição onde ela fabrica suas máquinas.

©2026 by GonzagaBrothers

## Como jogar

- **No TIC-80:** abra `horda-rubra.tic`.
- **No navegador:** abra `web/index.html`, no celular ou no PC.

Arraste o dedo ou o mouse, ou use as setas. O tiro é automático. Na tela inicial, toque nos lados do nome da fase para treinar qualquer uma.

## Regras

- São 5 fases de 5 minutos, com um chefe por minuto e um chefão no final.
- A horda vem pela pista da esquerda. Cada inimigo que encosta ou passa tira um soldado.
- Pela direita vêm portais e caixas. Atirar num portal aumenta o número dele, e quebrar uma caixa dá a arma mostrada.
- O esquadrão vai até 20 soldados. O que passar disso vira tiro acelerado, por até 4 segundos.
- O corredor (fase 2 em diante) é rápido e frágil, e ataca no respiro entre as ondas.
- O escudeiro (fase 3 em diante) para as balas e protege quem vem atrás. A explosão do foguete passa pelo escudo.
- Entre as fases ficam a arma e metade dos soldados. Quem perde volta à primeira fase.

## Pastas

| Pasta | Conteúdo |
|---|---|
| `horda-rubra.tic` | o jogo pronto |
| `web/` | a versão para navegador |
| `fonte/` | código, desenhos, sons e ferramentas |

## Como alterar

Os ajustes de dificuldade ficam no começo de `fonte/game.lua`, na tabela `STG`. Os desenhos são gerados por `assets.py`, `bosses.py` e `nes.py`, e os sons por `sound.py`. Para remontar o jogo e a página (Python 3 com `numpy` e `Pillow`):

```
cd fonte
python3 build.py
```

`simular.py` joga fases inteiras com jogadores automáticos para medir a dificuldade, por exemplo `python3 simular.py 20 135` (20 partidas das fases 1, 3 e 5). Ele precisa do programa `run`, feito de `run.c` com o núcleo do TIC-80 compilado:

```
gcc -O2 run.c -I$TIC/include -I$TIC/src -I$TIC/vendor/lua -I$TIC/vendor/blip-buf -o run \
  -Wl,--start-group $LIBS/*.a -Wl,--end-group -lm -ldl
```

`$TIC` é a pasta do código do TIC-80 e `$LIBS` a pasta das bibliotecas compiladas. `web/engine.js` é o mesmo núcleo compilado para navegador.

## Licença de terceiros

`web/engine.js` contém o TIC-80, sob licença MIT (`web/LICENSE-TIC-80.txt`).
