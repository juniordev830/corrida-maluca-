# Roteiro de validação do jogo

O jogo principal é `jogo-corrida.html`, com lógica em `game.js` e estilos em `styles.css`. O suporte Android é uma frente em desenvolvimento, detalhada em `docs/ANDROID.md`, e não deve ser anunciado como pacote lançado.

## Executar

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Abrir `http://localhost:8000/jogo-corrida.html`. Também é possível abrir o HTML diretamente, mas um servidor local facilita a depuração.

## Testes manuais

1. Confirmar movimento por setas e A/D e pausa/retomada por Espaço e Esc, inclusive com foco em Continuar; conferir região de status e pontuação final, sem anúncios por quadro. Conferir foco visível no seletor, botão principal e pista; contraste dos rótulos do placar e do botão principal de pelo menos 4,5:1.
2. Testar colisão com carros, coleta de estrelas, pontuação e aumento de velocidade.
3. Repetir em viewport de celular: botões de toque devem responder sem rolagem indevida; após tocar um botão, use setas e A/D sem precisar mudar o foco novamente. Espaço deve preservar a ativação do botão focado.
4. Alternar de aba ou janela e retornar: conferir pausa, tempo e estado da partida. A retomada deve ser explícita; verificar rótulo, símbolo e disponibilidade dos botões antes, durante e após a corrida.
5. Reiniciar após perder e verificar se pontuação e velocidade voltam ao estado inicial.
6. Inspecionar o console do navegador em busca de erros durante uma partida prolongada.

Execute `npm run check`, `npm test` e `npm run build:web`. A suíte verifica 60/144 Hz, colisões, gestos cancelados, foco do teclado, recordes antigos e entradas de recorde inválidas. Para o fluxo em navegador real, instale as dependências com `npm ci`, prepare o ZIP com `python3 scripts/package-web.py corrida.zip`, extraia e sirva os arquivos em `127.0.0.1:42731`. Execute `CHROME_BIN=/caminho/do/chrome node scripts/browser-smoke.cjs`. O teste simula os eventos de perda e retorno do foco no navegador e confirma o estado e os controles; não substitui a troca de aplicativo em um aparelho físico. O teste também verifica contraste dos rótulos do placar e dos extremos do gradiente do botão principal e contorno de foco nos controles selecionados pelo teclado. A CI executa esse teste nas dimensões 320×568, 390×844, 844×390 (toque em paisagem, com pista e botões inteiramente visíveis) e 1280×720.

## Próxima melhoria técnica

A simulação já usa passos fixos de 60 Hz. Restam a validação em aparelho Android físico, a versão de lançamento, a auditoria de distribuição das dependências Android e a resolução dos direitos autorais. A atualização do recorde relê o valor persistido, mas não garante transação simultânea entre abas.
