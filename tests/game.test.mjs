import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const source = readFileSync(new URL('../game.js', import.meta.url), 'utf8');

function createGame(randomValues = [0.5], storage = new Map(), failWrites = false) {
  const listeners = new Map();
  const elements = new Map();
  function element(id) {
    if (!elements.has(id)) {
      elements.set(id, {
        style: {},
        setAttribute(name, value) { this[name] = value; },
        focus() { this.focused = true; },
        textContent: '',
        value: id === 'difficulty' ? 'normal' : '',
        addEventListener(type, callback) {
          listeners.set(id + ':' + type, callback);
        }
      });
    }
    return elements.get(id);
  }
  const ctx = new Proxy({}, {
    get: (_, name) => name === 'createLinearGradient'
      ? () => ({ addColorStop() {} })
      : () => {}
  });
  const canvas = Object.assign(element('canvas'), {
    parentElement: { getBoundingClientRect: () => ({ width: 480, height: 640 }) },
    getContext: () => ctx
  });
  const doc = {
    hidden: false,
    getElementById: id => id === 'canvas' ? canvas : element(id),
    addEventListener(type, callback) {
      listeners.set('document:' + type, callback);
    }
  };
  const math = Object.create(Math);
  let index = 0;
  math.random = () => randomValues[index++ % randomValues.length];
  const sandbox = {
    document: doc,
    window: { addEventListener(type, callback) { listeners.set("window:" + type, callback); }, localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => {
        if (failWrites) throw new Error('storage unavailable');
        storage.set(key, value);
      }
    } },
    Math: math,
    requestAnimationFrame() {},
    setTimeout() {}
  };
  runInNewContext(source + '\nglobalThis.__game = { spawnObstacle, startGame, endGame, update, draw, loop, rectsOverlap, getObstacles: () => obstacles, getLane: () => player.lane, getFrame: () => frame, getHigh: () => highScore, isPaused: () => paused, getSpeed: () => baseSpeed, setScore: value => { score = value; } };', sandbox);
  return {
    game: sandbox.__game,
    click: id => listeners.get(id + ':click')(),
    change: id => listeners.get(id + ':change')(),
    keydown: event => listeners.get('document:keydown')(event),
    blur: () => listeners.get('window:blur')?.(),
    touch: (type, event) => listeners.get('canvas:' + type)?.(event),
    setHidden(hidden) {
      doc.hidden = hidden;
      listeners.get('document:visibilitychange')();
    },
    element
  };
}

test('gera carros, cones, barreiras e buracos dentro das faixas', () => {
  const { game } = createGame([
    0.5, 0.1, 0.5,
    0.5, 0.6, 0.5,
    0.5, 0.8, 0.5,
    0.5, 0.99, 0.5
  ]);
  for (let i = 0; i < 4; i++) game.spawnObstacle();
  const obstacles = game.getObstacles();
  assert.deepEqual(Array.from(obstacles, o => o.kind), ['car', 'cone', 'barrier', 'pothole']);
  for (const o of obstacles) {
    assert.equal(o.lane, 1);
    assert.ok(o.x >= 160 && o.x + o.w <= 320);
    assert.ok(o.w > 0 && o.h > 0);
  }
  assert.doesNotThrow(() => game.draw());
});

test('controles de toque respeitam limites das três faixas', () => {
  const { game, click } = createGame();
  game.startGame();
  click('btnRight');
  click('btnRight');
  assert.equal(game.getLane(), 2);
  click('btnLeft');
  click('btnLeft');
  click('btnLeft');
  assert.equal(game.getLane(), 0);
});

test('colisão considera tamanho real do obstáculo', () => {
  const { game } = createGame();
  assert.equal(game.rectsOverlap({ x: 10, y: 10, w: 20, h: 20 }, { x: 25, y: 25, w: 20, h: 20 }), true);
  assert.equal(game.rectsOverlap({ x: 10, y: 10, w: 20, h: 20 }, { x: 30, y: 10, w: 20, h: 20 }), false);
});

test('pausa ao ocultar e aguarda o jogador continuar sem avançar o tempo em segundo plano', () => {
  const { game, click, setHidden, element } = createGame();
  game.startGame();
  game.loop(0);
  game.loop(50);
  const beforePause = game.getFrame();
  assert.ok(beforePause > 0);

  setHidden(true);
  assert.equal(game.isPaused(), true);
  assert.equal(element('overlayTitle').textContent, 'Pausado');
  game.loop(10000);
  assert.equal(game.getFrame(), beforePause);

  setHidden(false);
  assert.equal(game.isPaused(), true);
  click('startBtn');
  assert.equal(game.isPaused(), false);
  game.loop(20000);
  assert.equal(game.getFrame(), beforePause);
  game.loop(20017);
  assert.equal(game.getFrame(), beforePause + 1);
});

test('ocultar a página antes de iniciar não pausa ou inicia uma partida', () => {
  const { game, setHidden } = createGame();
  setHidden(true);
  assert.equal(game.isPaused(), false);
  assert.equal(game.getFrame(), 0);
});

test('níveis alteram a velocidade e a frequência de obstáculos', () => {
  const easy = createGame();
  easy.element('difficulty').value = 'tranquilo';
  easy.game.startGame();
  const hard = createGame();
  hard.element('difficulty').value = 'desafio';
  hard.game.startGame();
  assert.equal(easy.game.getSpeed(), 3);
  assert.equal(hard.game.getSpeed(), 5);
  for (let i = 0; i < 50; i++) {
    easy.game.update();
    hard.game.update();
  }
  assert.equal(easy.game.getObstacles().length, 0);
  assert.equal(hard.game.getObstacles().length, 1);
});

test('recordes são separados por nível e preservam o recorde antigo do normal', () => {
  const storage = new Map([['corridaMalucaHighScore', '40']]);
  const { game, element, change } = createGame([0.5], storage);
  assert.equal(element('highScore').textContent, 40);
  element('difficulty').value = 'tranquilo';
  change('difficulty');
  assert.equal(element('highScore').textContent, 0);
  game.startGame();
  game.setScore(30);
  game.endGame();
  assert.equal(storage.get('corridaMalucaHighScore:tranquilo'), '30');
  assert.equal(storage.get('corridaMalucaHighScore'), '40');
  element('difficulty').value = 'normal';
  change('difficulty');
  assert.equal(element('highScore').textContent, 40);
});

test('mantém o recorde da sessão se a gravação local falhar', () => {
  const storage = new Map([['corridaMalucaHighScore', '40']]);
  const { game, element } = createGame([0.5], storage, true);
  game.startGame();
  game.setScore(70);
  game.endGame();
  game.startGame();
  assert.equal(element('highScore').textContent, 70);
  assert.equal(storage.get('corridaMalucaHighScore'), '40');
});

test('seletor fica oculto durante a pausa e espaço preserva controles focados', () => {
  const { game, click, element, keydown } = createGame();
  game.startGame();
  let prevented = false;
  keydown({ code: 'Space', target: { tagName: 'BUTTON' }, preventDefault() { prevented = true; } });
  assert.equal(prevented, false);
  assert.equal(game.isPaused(), false);
  click('btnPause');
  assert.equal(game.isPaused(), true);
  assert.equal(element('difficultyPicker').hidden, true);
});

test('um deslize cancelado não vira comando e um novo gesto continua funcionando', () => {
  const { game, touch } = createGame();
  game.startGame();
  touch('touchstart', { touches: [{ identifier: 1, clientX: 120 }] });
  touch('touchcancel', { changedTouches: [{ identifier: 1, clientX: 180 }] });
  touch('touchend', { changedTouches: [{ identifier: 1, clientX: 180 }] });
  assert.equal(game.getLane(), 1);
  touch('touchstart', { touches: [{ identifier: 2, clientX: 120 }] });
  touch('touchend', { changedTouches: [{ identifier: 2, clientX: 180 }] });
  assert.equal(game.getLane(), 2);
});

test('só o dedo que iniciou o deslize pode concluí-lo', () => {
  const { game, touch } = createGame();
  game.startGame();
  touch('touchstart', { touches: [{ identifier: 1, clientX: 120 }] });
  touch('touchend', { changedTouches: [{ identifier: 2, clientX: 180 }] });
  assert.equal(game.getLane(), 1);
  touch('touchend', { changedTouches: [{ identifier: 1, clientX: 60 }] });
  assert.equal(game.getLane(), 0);
});

test('pausar invalida um deslize que ainda estava em andamento', () => {
  const { game, touch, click } = createGame();
  game.startGame();
  touch('touchstart', { touches: [{ identifier: 1, clientX: 120 }] });
  click('btnPause');
  click('startBtn');
  touch('touchend', { changedTouches: [{ identifier: 1, clientX: 180 }] });
  assert.equal(game.getLane(), 1);
});

test('manter Espaço pressionado não alterna pausa repetidamente', () => {
  const { game, keydown } = createGame();
  game.startGame();
  const space = {code: 'Space', target: {tagName: 'BODY'}, preventDefault() {}};
  keydown({...space, repeat: false});
  assert.equal(game.isPaused(), true);
  for (let i = 0; i < 5; i++) keydown({...space, repeat: true});
  assert.equal(game.isPaused(), true);
  keydown({...space, repeat: false});
  assert.equal(game.isPaused(), false);
  keydown({...space, ctrlKey: true, repeat: false});
  assert.equal(game.isPaused(), false);
});


test('starting or resuming puts keyboard focus on the track', () => {
  const { game, click, element } = createGame();
  click('startBtn');
  assert.equal(element('canvas').focused, true);
  click('btnPause');
  assert.equal(element('startBtn').focused, true);
  click('startBtn');
  assert.equal(element('canvas').focused, true);
});

test('a stale session never lowers a record written by another completed session', () => {
  const storage = new Map();
  const first = createGame([0.5], storage);
  const second = createGame([0.5], storage);
  first.game.startGame();
  second.game.startGame();
  first.game.setScore(150);
  first.game.endGame();
  second.game.setScore(50);
  second.game.endGame();
  assert.equal(storage.get('corridaMalucaHighScore'), '150');
  assert.equal(second.element('highScore').textContent, 150);
});

test('corrupted record values are rejected rather than parsed partially', () => {
  for (const value of ['42pts', '-1', '4.2', '1e5', 'Infinity', '9007199254740992']) {
    const { element } = createGame([0.5], new Map([['corridaMalucaHighScore', value]]));
    assert.equal(element('highScore').textContent, 0, value);
  }
});

test('perder foco fora da janela pausa uma única vez e não retoma automaticamente', () => {
  const { game, click, blur, setHidden, touch } = createGame();
  blur();
  assert.equal(game.isPaused(), false);
  game.startGame();
  game.loop(0);
  game.loop(50);
  const before = game.getFrame();
  touch('touchstart', { touches: [{ identifier: 1, clientX: 120 }] });
  blur();
  assert.equal(game.isPaused(), true);
  setHidden(true);
  blur();
  setHidden(false);
  assert.equal(game.isPaused(), true);
  game.loop(20000);
  assert.equal(game.getFrame(), before);
  click('startBtn');
  touch('touchend', { changedTouches: [{ identifier: 1, clientX: 180 }] });
  assert.equal(game.getLane(), 1);
  game.loop(30000);
  game.loop(30017);
  assert.equal(game.getFrame(), before + 1);
});

test('botões indicam a disponibilidade e o estado da corrida', () => {
  const { game, click, element } = createGame();
  assert.equal(element('btnLeft').disabled, true);
  assert.equal(element('btnRight').disabled, true);
  assert.equal(element('btnPause').disabled, true);
  game.startGame();
  assert.equal(element('btnLeft').disabled, false);
  assert.equal(element('btnPause').disabled, false);
  assert.equal(element('btnPause').textContent, '⏸');
  click('btnPause');
  assert.equal(element('btnRight').disabled, true);
  assert.equal(element('btnPause').disabled, false);
  assert.equal(element('btnPause').textContent, '▶');
  click('btnPause');
  assert.equal(element('btnRight').disabled, false);
  game.endGame();
  assert.equal(element('btnPause').disabled, true);
  assert.equal(element('btnLeft').disabled, true);
});

test('teclado continua dirigindo após o foco passar para um botão de movimento', () => {
  const { game, click, keydown } = createGame();
  game.startGame();
  click('btnRight');
  assert.equal(game.getLane(), 2);
  let prevented = false;
  keydown({ code: 'ArrowLeft', target: { id: 'btnRight', tagName: 'BUTTON' }, preventDefault() { prevented = true; } });
  assert.equal(game.getLane(), 1);
  assert.equal(prevented, true);
  keydown({ code: 'KeyA', target: { id: 'btnPause', tagName: 'BUTTON' }, preventDefault() {} });
  assert.equal(game.getLane(), 0);
  prevented = false;
  keydown({ code: 'ArrowRight', target: { id: 'difficulty', tagName: 'SELECT' }, preventDefault() { prevented = true; } });
  assert.equal(game.getLane(), 0);
  assert.equal(prevented, false);
  keydown({ code: 'ArrowRight', ctrlKey: true, target: { id: 'btnLeft', tagName: 'BUTTON' }, preventDefault() {} });
  assert.equal(game.getLane(), 0);
  click('btnPause');
  keydown({ code: 'ArrowRight', target: { id: 'btnPause', tagName: 'BUTTON' }, preventDefault() {} });
  assert.equal(game.getLane(), 0);
});

test('Escape pausa e retoma a corrida sem repetir ou interferir no seletor', () => {
  const { game, keydown, element } = createGame();
  let prevented = false;
  const press = (target, extras = {}) => {
    prevented = false;
    keydown({ code: 'Escape', target, preventDefault() { prevented = true; }, ...extras });
    return prevented;
  };
  const track = { id: 'canvas', tagName: 'CANVAS' };
  assert.equal(press(track), false);
  game.startGame();
  assert.equal(press(track), true);
  assert.equal(game.isPaused(), true);
  assert.equal(element('startBtn').focused, true);
  assert.equal(press({ id: 'startBtn', tagName: 'BUTTON' }, { repeat: true }), true);
  assert.equal(game.isPaused(), true);
  assert.equal(press({ id: 'startBtn', tagName: 'BUTTON' }, { ctrlKey: true }), false);
  assert.equal(press({ id: 'difficulty', tagName: 'SELECT' }), false);
  assert.equal(game.isPaused(), true);
  assert.equal(press({ id: 'startBtn', tagName: 'BUTTON' }), true);
  assert.equal(game.isPaused(), false);
  assert.equal(element('canvas').focused, true);
  game.endGame();
  assert.equal(press(track), false);
});

test('mensagens acessíveis mudam somente nas transições e incluem a pontuação final', () => {
  const { game, click, element, blur } = createGame();
  game.startGame();
  assert.equal(element('gameStatus').textContent, 'Corrida iniciada.');
  for (let i = 0; i < 12; i++) game.update();
  assert.equal(element('gameStatus').textContent, 'Corrida iniciada.');
  blur();
  assert.equal(element('gameStatus').textContent, 'Corrida pausada.');
  click('startBtn');
  assert.equal(element('gameStatus').textContent, 'Corrida retomada.');
  game.setScore(42.9);
  game.endGame();
  assert.equal(element('gameStatus').textContent, 'Corrida encerrada. Pontuação final: 42.');
});
