# Corrida Maluca

**Navegação** · [Como jogar](#como-jogar) · [Executar localmente](#executar-localmente) · [Tecnologias](#tecnologias) · [Código e estudo](docs/ENGENHARIA_REVERSA.md)

Versão experimental local 0.1.1: jogo de corrida para navegador desenvolvido com HTML5 Canvas, CSS e JavaScript puro, com adaptação Android em desenvolvimento.

## Mapa da arquitetura

<!-- mapa-arquitetura: referencia-2026-12-17 -->

Abra [`jogo-corrida.html`](jogo-corrida.html) no navegador. A lógica, a renderização no Canvas e os recordes locais pertencem à versão web; este mapa não apresenta um app Android publicado.

```mermaid
flowchart TD
  subgraph MAPA["Fluxo do projeto"]
    A("Página de jogo<br/>jogo-corrida.html")
    B("Tela, contraste e foco visível<br/>styles.css")
    C("Teclado, toque e interrupção de foco<br/>game.js")
    D("Loop, movimento e colisões<br/>loop e update em game.js")
    E("Desenho da corrida<br/>draw em game.js")
    F("Recorde por dificuldade<br/>localStorage")
    G("Estado acessível<br/>gameStatus")
    A -->|"carrega"| B
    A -->|"inicializa"| C
    C -->|"controla"| D
    D -->|"fornece estado para"| E
    C -->|"anuncia início, pausa e retomada"| G
    D -->|"anuncia resultado final"| G
    D -->|"relê e salva o máximo ao terminar em"| F
  end
  classDef card fill:#f1f3ff,stroke:#8b80ad,color:#222440
  classDef output fill:#e6f4ea,stroke:#82a993,color:#20362b
  class A,B,C,D,E card
  class F,G output
  style MAPA fill:#e4e8fb,stroke:#9b8cba,color:#232642
```

## Como jogar

- Desvie dos carros adversários mudando de faixa.
- Colete estrelas para aumentar a pontuação.
- Tente sobreviver enquanto a velocidade e a dificuldade aumentam.
- Use as setas ou A/D para mudar de faixa e Espaço ou Esc para pausar e retomar; em telas sensíveis ao toque, use os controles na tela ou deslize um dedo na pista. Um gesto cancelado ou interrompido pela pausa não muda de faixa. Segurar Espaço não alterna a pausa repetidamente; solte a tecla e pressione outra vez para continuar. Ocultar a aba ou perder o foco da janela pausa a corrida sem avançar a simulação; voltar não retoma automaticamente. Os botões de mudança de faixa ficam inativos durante a pausa e antes/depois da corrida. O controle de pausa anuncia e mostra a ação disponível. Em telas baixas na horizontal, a pista e os controles ficam lado a lado para que os botões não sejam cortados. Ao iniciar ou continuar, o foco volta à pista para que o teclado funcione sem clique extra. Setas e A/D também funcionam com foco nos três botões da corrida, permitindo alternar toque e teclado; Espaço mantém a ativação nativa do botão focado. Esc funciona também com foco nos botões da corrida, inclusive Continuar, sem interferir no seletor de dificuldade nem repetir enquanto pressionado. A região de status anuncia início, pausa, retomada e pontuação final sem anunciar cada quadro; os pontos e o recorde têm fundo opaco para leitura sobre a pista, o botão principal usa texto escuro de alto contraste e o foco por teclado tem contorno explícito. Isso não torna a pista visual totalmente jogável por leitores de tela. O recorde é relido antes da gravação e registros malformados são rejeitados; gravações exatamente simultâneas em abas diferentes não são uma transação.

## Executar localmente

Não é necessário instalar dependências.

1. Clone ou baixe este repositório.
2. Abra `jogo-corrida.html` em um navegador moderno.

Opcionalmente, inicie um servidor local na raiz:

```bash
python -m http.server 8000 --bind 127.0.0.1
```

Acesse `http://localhost:8000/jogo-corrida.html`.

> **Acesso pela internet:** abrir o arquivo ou iniciar um servidor local não publica o jogo na internet. Para disponibilizá-lo publicamente, configure uma hospedagem de site estático, por exemplo GitHub Pages.

## Tecnologias

- HTML5 e Canvas API
- CSS3
- JavaScript sem framework externo

Para detalhes adicionais de controles, pontuação e personalização, consulte o [Guia do Jogo](docs/GUIA_DO_JOGO.md).

## Estrutura

- `jogo-corrida.html`: estrutura da interface e elementos do jogo.
- `styles.css`: estilos responsivos da interface.
- `game.js`: lógica, renderização, controles e estado da partida.
- `docs/GUIA_DO_JOGO.md`: guia complementar.
- `README.md`: documentação principal.

## Próximas melhorias

- Testar a experiência em aparelhos e emuladores Android.
- Melhorar a acessibilidade e o feedback para diferentes dispositivos.
- Preparar ícone, identidade visual e versão de lançamento.

Projeto experimental em desenvolvimento.


## Android — primeira etapa

O projeto inclui preparação para Android por Capacitor. A versão web já tem cones, barreiras e buracos, além de layout responsivo.

Antes de cada corrida, escolha Tranquilo, Normal ou Desafio. Cada nível guarda
seu próprio recorde no dispositivo. O recorde anterior permanece no modo Normal.

O projeto usa Capacitor 8 para reaproveitar HTML, CSS e JavaScript como app Android.
Consulte [o passo a passo do Android Studio](docs/ANDROID.md).
O GitHub Actions gera um APK de depuração para testes; ele ainda não foi
validado em aparelhos reais. Não há AAB de lançamento nem publicação na Play Store.

## Validação e manutenção

Com Node.js 22+ instalado, valide a versão web sem instalar os pacotes Android:

```bash
npm run check
npm test
npm run build:web
python -m http.server 8000 --bind 127.0.0.1 --directory www
```

Abra `http://127.0.0.1:8000/`. O gerador copia os três
arquivos web para `www/` depois de verificar as origens, evitando substituir
a versão anterior se algum estiver ausente. Os testes incluem regras do
jogo, comandos de toque e tempo de simulação. Não substituem o teste do APK
em aparelho real.

Para validar uma cópia web privada e reproduzível:

```bash
python3 scripts/package-web.py corrida-maluca-0.1.1.zip
```

O pacote contém apenas os três arquivos web, README e SHA256SUMS. Não há dependências de execução na versão navegador e não é necessário instalar Capacitor para jogar. A CI compara duas construções, verifica os hashes e joga a versão extraída em Chromium, com teclado e toque em quatro tamanhos de tela simulados, incluindo 844×390 na horizontal; também verifica foco por teclado e contraste mínimo de 4,5:1 do texto do botão principal (em ambos os extremos do gradiente) e dos rótulos do placar. O ZIP é somente para validação local: não há licença autoral explícita neste repositório, portanto não distribua comercialmente antes da decisão do proprietário. Não há validação de Android físico nem pacote de lançamento.


Para revisar alterações neste projeto, consulte o [guia técnico de validação](docs/GUIA_DE_VALIDACAO.md), com comandos, cenários de regressão e próximos incrementos.

## Código e roteiro de estudo

Como usaria delta time para preservar a mesma velocidade em telas com taxas de quadro diferentes? O [guia de engenharia reversa](docs/ENGENHARIA_REVERSA.md) reúne o mapa dos módulos e uma pergunta técnica baseada no projeto.

Mantido por [João Junior](https://github.com/juniordev830).
