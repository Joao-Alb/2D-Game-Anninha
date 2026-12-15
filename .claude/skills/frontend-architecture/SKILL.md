---
name: frontend-architecture
description: Arquitetura padrão de front-end em camadas (Three.js + Vite, JavaScript puro, sem comentários). Use SEMPRE que for criar, alterar, organizar ou revisar código de front-end, criar um projeto Vite/Three.js, decidir onde colocar um arquivo ou função de front, ou revisar a estrutura de um front-end. Espelha a arquitetura de 6 camadas do back-end (middleware, app, resource, controller, repository/connectors/DTO, models).
---

# Arquitetura de Front-end: Three.js + Vite

Esta é a arquitetura **obrigatória** para todo front-end feito neste computador.
Ela é a tradução direta da arquitetura de 6 camadas usada no back-end.

## Princípios (valem acima de tudo)

1. **Cada camada tem um único trabalho.** Se uma função faz duas coisas, ela está na camada errada ou precisa ser dividida.
2. **Regra de negócio fica SÓ no controller.** Nenhum `if` de regra de negócio em screen, object, repository, mapper ou model.
3. **As dependências descem, nunca sobem.** Uma camada só importa a camada logo abaixo, de acordo com a tabela de imports permitidos.
4. **Código que um júnior entende.** Funções curtas, nomes descritivos em inglês, nada de truque, nada de abstração "esperta". Na dúvida, escolha o jeito mais óbvio.
5. **JavaScript puro, sem TypeScript**, a não ser que o projeto já use.
6. **Zero comentários no código.** Nem `//`, nem `/* */`, nem JSDoc. O código tem que se explicar sozinho pelos nomes de arquivos, funções, variáveis e constantes. Se parece que precisa de um comentário, o código não está claro o bastante: renomeie, extraia uma função com nome descritivo ou crie uma constante.

## Tabela de tradução Back-end → Front-end

| # | Back-end | Front-end | Pasta | Trabalho |
|---|----------|-----------|-------|----------|
| 1 | middleware | **config** | `vite.config.js`, `src/config/` | Configurações: Vite, variáveis de ambiente, URL da API, constantes do renderer, câmera e cores. |
| 2 | app.py | **main.js** | `src/main.js` | Ponto de entrada. Cria o renderer e o loop de animação, registra as screens e liga tudo. |
| 3 | resource | **screens** (+ **objects**) | `src/screens/`, `src/objects/` | Screens são finas: montam a cena, recebem eventos do usuário e repassam ao controller. Depois aplicam o resultado nos objetos 3D. Zero regra. |
| 4 | controller | **controllers** | `src/controllers/` | 100% da regra de negócio e do estado da aplicação. Não conhece Three.js nem o DOM. |
| 5a | repository | **repositories** | `src/repositories/` | Uma função por chamada à NOSSA API (`fetch`) ou por asset carregado (GLTF, textura). Só aqui existe `fetch`/loader. |
| 5b | connectors | **connectors** | `src/connectors/` | Chamadas HTTP a sistemas EXTERNOS (APIs de terceiros). |
| 5c | DTOs | **mappers** | `src/mappers/` | Convertem JSON da API ⇄ models. Nenhuma outra lógica. |
| 6 | models | **models** | `src/models/` | Classes simples, só com campos. Nenhuma função. Usadas pelos mappers. |

### Por que existe `objects/` junto com `screens/`?
No Three.js, criar uma malha 3D (geometria + material) é código visual. Ele não é regra de negócio nem é a "rota" da tela.
`objects/` guarda **funções construtoras visuais**: `createPlayerMesh()`, `updatePlayerMesh(mesh, player)`.
Elas só desenham. Quem chama é **somente** a screen.

## Estrutura de pastas

```
projeto/
├── index.html
├── vite.config.js              # (1) config do Vite
├── .env                        # (1) VITE_API_URL=...
├── package.json
├── public/
│   └── assets/                 # modelos .glb, texturas, sons
├── tests/                      # espelha src/: controllers e mappers
└── src/
    ├── main.js                 # (2) ponto de entrada
    ├── config/                 # (1)
    │   ├── env.js              #     lê import.meta.env (único lugar!)
    │   ├── renderer.js         #     constantes do renderer/câmera
    │   └── constants.js        #     cores, tamanhos, velocidades
    ├── screens/                # (3) uma por tela/cena
    │   └── gameScreen.js
    ├── objects/                # (3) construtores visuais Three.js
    │   └── playerMesh.js
    ├── controllers/            # (4) regra de negócio
    │   └── playerController.js
    ├── repositories/           # (5a) nossa API + assets
    │   ├── playerRepository.js
    │   └── assetRepository.js
    ├── connectors/             # (5b) APIs externas
    │   └── weatherConnector.js
    ├── mappers/                # (5c) JSON ⇄ model
    │   └── playerMapper.js
    └── models/                 # (6) só campos
        └── player.js
```

**Nomes de arquivo:** `camelCase` + sufixo da camada (`playerController.js`, `playerRepository.js`). Models não têm sufixo (`player.js`).

## Imports permitidos (a regra mais importante)

| Camada | Pode importar | NUNCA importa |
|--------|---------------|---------------|
| main.js | config, screens, `three` | controllers, repositories, mappers, models |
| screens | controllers, objects, config, `three` | repositories, connectors, mappers, models (direto) |
| objects | config, `three` | todo o resto |
| controllers | repositories, connectors, mappers, config | `three`, DOM (`document`/`window`), screens, objects |
| repositories | mappers, config, loaders do `three` (só `assetRepository`) | controllers, screens |
| connectors | mappers, config | controllers, screens, repositories |
| mappers | models | todo o resto |
| models | nada | tudo |
| config | nada (só `import.meta.env` em `env.js`) | tudo |

O fluxo de dados é sempre:
```
usuário → screen → controller → repository/connector → mapper → model
                ←  (dados/estado)  ←                ←        ←
screen pega o estado do controller → chama objects para atualizar a cena
```

## Regras por camada, com exemplo

### 1. config (= middleware)

`src/config/env.js` (o único arquivo que lê `import.meta.env`)
```js
export const API_URL = import.meta.env.VITE_API_URL;
```
`src/config/constants.js`
```js
export const PLAYER_SPEED = 5;
export const PLAYER_COLOR = 0x44aa88;
```
- Nada de lógica. Só valores.
- Nenhum outro arquivo do projeto lê `import.meta.env`.

### 2. main.js (= app.py)

`src/main.js`
```js
import * as THREE from 'three';
import { CAMERA_FOV, CAMERA_NEAR, CAMERA_FAR } from './config/renderer.js';
import { createGameScreen } from './screens/gameScreen.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(CAMERA_FOV, window.innerWidth / window.innerHeight, CAMERA_NEAR, CAMERA_FAR);
const clock = new THREE.Clock();

const screen = await createGameScreen(camera);

function animate() {
  const delta = clock.getDelta();
  screen.update(delta);
  renderer.render(screen.scene, camera);
}
renderer.setAnimationLoop(animate);
```
- Só declara e conecta. Não cria malhas, não tem regra, não faz `fetch`.
- O loop de animação existe em UM lugar só: aqui.

### 3a. screens (= resource)

`src/screens/gameScreen.js`
```js
import * as THREE from 'three';
import { createPlayerMesh, updatePlayerMesh } from '../objects/playerMesh.js';
import { loadPlayer, movePlayer, getPlayer } from '../controllers/playerController.js';

export async function createGameScreen(camera) {
  const scene = new THREE.Scene();
  await loadPlayer();

  const playerMesh = createPlayerMesh();
  scene.add(playerMesh);

  function onKeyDown(event) {
    movePlayer(event.key);
  }
  window.addEventListener('keydown', onKeyDown);

  function update(delta) {
    updatePlayerMesh(playerMesh, getPlayer());
  }

  function dispose() {
    window.removeEventListener('keydown', onKeyDown);
    playerMesh.geometry.dispose();
    playerMesh.material.dispose();
  }

  return { scene, update, dispose };
}
```
- Funções pequenas: recebe evento → chama controller (só repassa; quem decide é o controller). Pega estado → chama object.
- **Toda screen tem `dispose()`**, que remove os listeners e libera geometrias, materiais e texturas. Sem isso o projeto vaza memória e não escala.
- Proibido: `if (player.life <= 0)`. Isso é regra e vai para o controller.

### 3b. objects (construtores visuais)

`src/objects/playerMesh.js`
```js
import * as THREE from 'three';
import { PLAYER_COLOR } from '../config/constants.js';

export function createPlayerMesh() {
  const geometry = new THREE.BoxGeometry(1, 1, 1);
  const material = new THREE.MeshStandardMaterial({ color: PLAYER_COLOR });
  return new THREE.Mesh(geometry, material);
}

export function updatePlayerMesh(mesh, player) {
  mesh.position.set(player.x, player.y, player.z);
}
```
- Só desenham ou atualizam visual a partir de dados recebidos. Não decidem nada.

### 4. controllers (= controller) — TODA a regra de negócio

`src/controllers/playerController.js`
```js
import { fetchPlayer, savePlayerPosition } from '../repositories/playerRepository.js';
import { PLAYER_SPEED } from '../config/constants.js';

let player = null;

export async function loadPlayer() {
  player = await fetchPlayer();
}

export function getPlayer() {
  return player;
}

function isPlayerDead() {
  return player.life <= 0;
}

export function movePlayer(key) {
  if (isPlayerDead()) {
    return;
  }
  if (key === 'ArrowRight') {
    player.x = player.x + PLAYER_SPEED;
  }
  if (key === 'ArrowLeft') {
    player.x = player.x - PLAYER_SPEED;
  }
  savePlayerPosition(player);
}
```
- Pode ser grande, com muitas funções. Mesmo assim, **cada função faz uma coisa**.
- **Não importa `three` e não usa `document`/`window`.** Trabalha com números e models, então dá para testar sem navegador.
- O estado da aplicação mora aqui (variáveis do módulo ou um objeto de estado simples).

### 5a. repositories (= repository)

`src/repositories/playerRepository.js`
```js
import { API_URL } from '../config/env.js';
import { toPlayer, toPlayerPositionPayload } from '../mappers/playerMapper.js';

export async function fetchPlayer() {
  const response = await fetch(`${API_URL}/player`);
  const json = await response.json();
  return toPlayer(json);
}

export async function savePlayerPosition(player) {
  await fetch(`${API_URL}/player/position`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(toPlayerPositionPayload(player)),
  });
}
```
`src/repositories/assetRepository.js` (carregamento de modelos e texturas)
```js
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const gltfLoader = new GLTFLoader();

export async function loadShipModel() {
  const gltf = await gltfLoader.loadAsync('/assets/ship.glb');
  return gltf.scene;
}
```
- **Uma função por endpoint ou por asset.** `fetch` e loaders só existem nesta camada.
- Sempre devolve **model** (via mapper), nunca o JSON cru.

### 5b. connectors (= connectors)

`src/connectors/weatherConnector.js`
```js
import { WEATHER_API_URL } from '../config/env.js';
import { toWeather } from '../mappers/weatherMapper.js';

export async function fetchWeather(city) {
  const response = await fetch(`${WEATHER_API_URL}?city=${city}`);
  return toWeather(await response.json());
}
```
- Igual ao repository, mas para sistemas **de fora**.

### 5c. mappers (= DTO)

`src/mappers/playerMapper.js`
```js
import { Player } from '../models/player.js';

export function toPlayer(json) {
  const player = new Player();
  player.id = json.id;
  player.name = json.player_name;
  player.x = json.position_x;
  player.y = json.position_y;
  player.z = json.position_z;
  player.life = json.life;
  return player;
}

export function toPlayerPositionPayload(player) {
  return { position_x: player.x, position_y: player.y, position_z: player.z };
}
```
- Só traduzem nomes e formatos (`snake_case` da API ⇄ `camelCase` do front). Nenhum `if` de regra.

### 6. models (= models)

`src/models/player.js`
```js
export class Player {
  id = 0;
  name = '';
  x = 0;
  y = 0;
  z = 0;
  life = 100;
}
```
- Uma classe por entidade que vem da API. **Só campos, nenhum método.** O valor inicial de cada campo já mostra o tipo (`0` é número, `''` é texto).
- Quem cria models: **somente os mappers**. As outras camadas apenas leem e passam adiante.

## Regras de clareza (para qualquer júnior entender)

- Uma função tem no máximo cerca de 30 linhas. Se passou disso, divida.
- Arquivo de screen, object, repository, mapper ou model passou de cerca de 150 linhas? Divida. Controller pode ser maior, mas divida por assunto (`playerController`, `enemyController`).
- Nomes descritivos em inglês: `movePlayer`, `fetchPlayer`, `createPlayerMesh`. Nada de `doIt`, `handle2`, `tmp`, `x1`.
- Prefira `if` simples a ternários aninhados, `reduce` complexo ou encadeamentos longos.
- Sem "números mágicos": valores fixos vão para `config/constants.js`.
- Sem classes onde uma função resolve, exceto nos models.
- Sem herança, decorators, metaprogramação ou padrões rebuscados.
- Sem bibliotecas extras sem necessidade clara. A base é `three` + `vite`.
- **Proibido qualquer comentário** (`//`, `/* */`, JSDoc). Em vez de comentar:
  - valor fixo sem explicação → constante com nome (`PLAYER_SPEED`, não `5 // velocidade`);
  - bloco que precisa de explicação → função com nome que diga o que faz (`isPlayerDead(player)`, não `// verifica se morreu`);
  - variável confusa → nome melhor (`elapsedSeconds`, não `t // tempo`).
- `async/await` em vez de `.then()` encadeado.

## Testes (Vitest)

Testamos o que tem lógica: **controllers** (regra de negócio) e **mappers** (conversão JSON ⇄ model). Como o controller não usa `three` nem `document`, o teste roda sem navegador. Screens e objects não têm teste unitário: são verificados abrindo o jogo (`npm run dev`).

- Instalação: `npm install -D vitest` e, no `package.json`, `"test": "vitest run"`.
- A pasta `tests/` espelha `src/`: `tests/controllers/playerController.test.js`, `tests/mappers/playerMapper.test.js`.
- No teste do controller, o repository é trocado por um falso com `vi.mock`. O teste nunca chama a API de verdade.
- Um `it` por comportamento, com nome que descreve a regra: `it('does not move a dead player')`.
- Teste também segue as regras de clareza: zero comentários, nomes claros, sem números mágicos soltos.

`tests/controllers/playerController.test.js`
```js
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { loadPlayer, getPlayer, movePlayer } from '../../src/controllers/playerController.js';
import { fetchPlayer, savePlayerPosition } from '../../src/repositories/playerRepository.js';
import { Player } from '../../src/models/player.js';
import { PLAYER_SPEED } from '../../src/config/constants.js';

vi.mock('../../src/repositories/playerRepository.js');

function buildPlayer(life) {
  const player = new Player();
  player.life = life;
  return player;
}

describe('movePlayer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('moves a living player to the right', async () => {
    fetchPlayer.mockResolvedValue(buildPlayer(100));
    await loadPlayer();
    movePlayer('ArrowRight');
    expect(getPlayer().x).toBe(PLAYER_SPEED);
    expect(savePlayerPosition).toHaveBeenCalledOnce();
  });

  it('does not move a dead player', async () => {
    fetchPlayer.mockResolvedValue(buildPlayer(0));
    await loadPlayer();
    movePlayer('ArrowRight');
    expect(getPlayer().x).toBe(0);
    expect(savePlayerPosition).not.toHaveBeenCalled();
  });
});
```

## Escalabilidade e desempenho no Three.js

- **Sempre chame `dispose()`** em geometrias, materiais e texturas quando um objeto sai de cena. Cada screen tem `dispose()`.
- Reutilize geometrias e materiais iguais em vez de criar um por objeto (crie uma vez em `objects/` e compartilhe).
- Para muitos objetos iguais (centenas ou mais), use `THREE.InstancedMesh`.
- Nunca crie `new THREE.Vector3()`, geometrias ou materiais **dentro do loop de animação**. Crie fora e reutilize.
- Use `renderer.setAnimationLoop` (só em `main.js`) e passe `delta` para tudo que se move. Assim a velocidade não depende do FPS.
- Trate o redimensionamento da janela (`resize`) em `main.js`.
- Assets grandes: `.glb` comprimido em `public/assets/`, carregado só pelo `assetRepository`.

## Vite

- `npm create vite@latest nome -- --template vanilla` e depois `npm install three`.
- Variáveis de ambiente começam com `VITE_` e são lidas **apenas** em `src/config/env.js`.
- `.env` fica fora do git. Crie um `.env.example` com as chaves sem valores.
- Use caminhos relativos simples nos imports (`../controllers/x.js`), sempre com a extensão `.js`.

## Garantia automática (ESLint)

Para que as regras de import não dependam de memória, todo projeto deve ter este bloqueio no `eslint.config.js`:

`eslint.config.js`
```js
export default [
  {
    files: ['src/controllers/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['three', 'three/*', '../screens/*', '../objects/*'] }],
      'no-restricted-globals': ['error', 'document', 'window'],
    },
  },
  {
    files: ['src/screens/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['../repositories/*', '../connectors/*', '../mappers/*', '../models/*'] }],
    },
  },
  {
    files: ['src/objects/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['../controllers/*', '../repositories/*', '../connectors/*', '../mappers/*', '../screens/*'] }],
    },
  },
  {
    files: ['src/mappers/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['three', '../controllers/*', '../repositories/*', '../connectors/*', '../screens/*', '../objects/*'] }],
    },
  },
  {
    files: ['src/models/**/*.js'],
    rules: {
      'no-restricted-imports': ['error', { patterns: ['*'] }],
    },
  },
];
```

## Checklist de revisão

Use esta lista ao revisar qualquer código de front:

- [ ] Cada arquivo está na pasta da camada correta?
- [ ] Algum `if` de regra de negócio fora de `controllers/`?
- [ ] Algum `fetch` ou loader fora de `repositories/` e `connectors/`?
- [ ] Algum `import.meta.env` fora de `config/env.js`?
- [ ] Controller importa `three` ou usa `document`/`window`?
- [ ] Screen importa repository, mapper ou model direto?
- [ ] Model tem algum método?
- [ ] Repository devolve JSON cru em vez de model?
- [ ] Screens têm `dispose()` que remove listeners e libera recursos?
- [ ] Algum objeto Three.js criado dentro do loop de animação?
- [ ] Funções curtas, nomes claros, sem números mágicos?
- [ ] Algum comentário no código (`//`, `/* */`, JSDoc)? Deve ser zero.
- [ ] Toda regra nova de controller e todo mapper novo têm teste em `tests/`? `npm test` passa?
- [ ] Um júnior entenderia este arquivo lendo de cima para baixo?
