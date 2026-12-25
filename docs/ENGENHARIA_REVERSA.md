# Engenharia reversa e estudo — Corrida Maluca

## Objetivo e fluxo

Corrida em pistas no navegador. Em game.js, a geometria de pista e os pontos de criação de obstáculos alimentam o ciclo do Canvas. A dificuldade e o recorde têm tratamento separado.

**Tecnologias identificadas** · JavaScript.

**Referência** · Versão experimental 0.1.1.

## Mapa do código

| Caminho | Papel de leitura | Símbolos selecionados |
| --- | --- | --- |
| [game.js](../game.js) | Implementação | `resizeCanvas`, `laneX`, `localStorage_get`, `localStorage_set`, `highScoreKey`, `validRecord`, `readHighScore`, `selectedDifficulty`, `spawnObstacle`, `spawnStar` |
| [scripts/build-web.mjs](../scripts/build-web.mjs) | Implementação | — |
| [scripts/package-web.py](../scripts/package-web.py) | Pacote web privado reproduzível | `build` |
| [scripts/browser-smoke.cjs](../scripts/browser-smoke.cjs) | Teste em navegador real da cópia extraída | — |
| [jogo-corrida.html](../jogo-corrida.html) | Marcação ou estilos da interface | — |
| [styles.css](../styles.css) | Marcação ou estilos da interface | — |

## Configuração e referências

Ambiente e dependências: [package.json](../package.json).

Referências existentes: [docs/GUIA_DE_VALIDACAO.md](GUIA_DE_VALIDACAO.md).

## Roteiro de estudo e desenvolvimento

1. Comece pelo fluxo descrito acima e localize seus pontos de entrada no mapa. Acompanhe uma entrada válida até a transformação ou a resposta.
2. Abra um teste relacionado ao fluxo e descreva qual regra ele protege. Compare o tratamento esperado para entradas válidas, inválidas e nos limites.
3. Ao adicionar uma regra, determine qual módulo controla o dado e cubra o caso nesse nível. Em seguida, confira o efeito no comando, na API ou na interface de entrada.

**Pergunta de entrevista**

Como usaria delta time para preservar a mesma velocidade em telas com taxas de quadro diferentes?

## Testes versionados

Arquivos para começar a leitura dos cenários de teste: [tests/frame-rate.test.js](../tests/frame-rate.test.js), [tests/game.test.mjs](../tests/game.test.mjs).

Os comandos e versões de runtime usados no CI ficam em [.github/workflows/ci.yml](../.github/workflows/ci.yml), [.github/workflows/portfolio-checks.yml](../.github/workflows/portfolio-checks.yml).

[Voltar ao README](../README.md).
