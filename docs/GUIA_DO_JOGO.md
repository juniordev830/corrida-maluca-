# Guia do Jogo — Corrida Maluca

Jogo de corrida em HTML5 Canvas + JavaScript puro, sem dependências externas. Desvie dos carros, colete estrelas e tente bater seu recorde.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/depend%C3%AAncias-zero-brightgreen)

## 🎮 Sobre o jogo

Você controla um carro em uma pista de 3 faixas. Carros adversários aparecem vindo em sua direção e você precisa desviar trocando de faixa. Estrelas amarelas aparecem pelo caminho e valem pontos extras. A velocidade aumenta conforme a pontuação sobe, deixando o jogo progressivamente mais difícil.

## ✨ Funcionalidades

- Movimento fluido entre 3 faixas
- Dificuldade progressiva (velocidade e frequência de obstáculos aumentam com a pontuação)
- Sistema de pontuação com recorde por dificuldade, salvo localmente quando disponível
- Efeito de partículas ao coletar estrelas e ao colidir
- Suporte a controles por teclado, toque (swipe) e botões na tela
- Pausa/retomar durante a corrida; perda de foco da janela ou aba oculta exige retomada explícita
- Layout responsivo validado em quatro tamanhos simulados, sem necessidade de instalação

## 🕹️ Como jogar

| Ação | Teclado | Toque |
|---|---|---|
| Mudar de faixa | `←` `→` ou `A` `D` | Arrastar (swipe) para os lados, ou botões ◀ ▶ |
| Pausar/continuar | `Espaço` ou `Esc` | Botão ⏸ / ▶ (ação atual) |

Com foco nos controles da corrida, as setas e A/D continuam dirigindo; Espaço ativa o botão focado. Esc pausa ou retoma mesmo com foco em Continuar, sem repetição automática. As teclas do seletor de dificuldade mantêm o comportamento nativo. Uma região de status informa as transições e a pontuação final sem atualizações por quadro. O placar utiliza fundo opaco e o botão principal usa texto escuro para manter contraste; o foco por teclado tem contorno explícito. O jogo ainda depende da visualização da pista.

**Objetivo:** desvie dos carros o máximo de tempo possível e colete estrelas para aumentar sua pontuação.

## 🚀 Como executar

Não é necessário instalar dependências para jogar; mantenha o HTML, CSS e JavaScript juntos.

1. Baixe (ou clone) este repositório
2. Abra o arquivo `jogo-corrida.html` diretamente no navegador

```bash
git clone https://github.com/juniordev830/corrida-maluca-.git
cd corrida-maluca-
# depois é só abrir jogo-corrida.html no navegador
```

Ou, para rodar com um servidor local (opcional, útil para evitar restrições de alguns navegadores):

```bash
python -m http.server 8000 --bind 127.0.0.1
# acesse http://localhost:8000/jogo-corrida.html
```

## 🗂️ Estrutura do projeto

```
.
├── jogo-corrida.html   # estrutura HTML
├── game.js             # lógica e controles
├── styles.css          # estilos responsivos
└── README.md           # este arquivo
```

## 🛠️ Tecnologias

- **HTML5** — estrutura e elemento `<canvas>`
- **CSS3** — layout, gradientes e responsividade
- **JavaScript (Vanilla)** — lógica do jogo, física simples, colisões e renderização via Canvas API

Nenhuma biblioteca ou framework externo é utilizado.

## 🎨 Personalização

Algumas variáveis no arquivo `game.js` podem ser ajustadas facilmente para alterar o comportamento do jogo:

- `baseSpeed` — velocidade inicial dos obstáculos
- `LANES` — número de faixas da pista
- `carColors` — paleta de cores dos carros adversários
- Intervalo de spawn de obstáculos e estrelas (dentro da função `update()`)

## 📌 Possíveis melhorias futuras

- [ ] Sistema de vidas em vez de game over instantâneo
- [ ] Power-ups (escudo, imã de estrelas, redução de velocidade)
- [ ] Efeitos sonoros e música de fundo
- [x] Persistência do recorde entre sessões quando o armazenamento local está disponível
- [ ] Modo noturno / temas visuais alternativos
- [ ] Ranking online

## 📄 Licença

Não há arquivo de licença formal nem verificação dos direitos de distribuição comercial; confirme os termos com o proprietário antes de adaptar ou distribuir, conforme o README.

---

Feito com 🏎️ e JavaScript puro.
