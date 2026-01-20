import "./style.css";

type Vector = {
  x: number;
  y: number;
};

type GameStatus = "running" | "paused" | "over";

type GameState = {
  gridSize: number;
  cellSize: number;
  snake: Vector[];
  direction: Vector;
  nextDirection: Vector;
  food: Vector;
  score: number;
  status: GameStatus;
};

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Missing #app container");
}

app.innerHTML = `
  <main class="page">
    <header class="hud">
      <h1>Snake Game</h1>
      <div class="scores">
        <span>Score <strong id="score">0</strong></span>
        <span>Best <strong id="best">0</strong></span>
      </div>
      <div class="controls">
        <button type="button" id="toggle">Pause</button>
        <button type="button" id="restart">Restart</button>
      </div>
    </header>
    <canvas id="game" width="480" height="480" aria-label="Snake game board"></canvas>
  </main>
`;

const canvas = document.querySelector<HTMLCanvasElement>("#game");
const toggleButton = document.querySelector<HTMLButtonElement>("#toggle");
const restartButton = document.querySelector<HTMLButtonElement>("#restart");
const scoreText = document.querySelector<HTMLSpanElement>("#score");
const bestText = document.querySelector<HTMLSpanElement>("#best");

if (!canvas || !toggleButton || !restartButton || !scoreText || !bestText) {
  throw new Error("Missing game canvas or controls");
}

const ctx = canvas.getContext("2d");

if (!ctx) {
  throw new Error("Canvas rendering context unavailable");
}

const isOnSnake = (snake: Vector[], cell: Vector) =>
  snake.some((segment) => segment.x === cell.x && segment.y === cell.y);

const createFood = (gridSize: number, snake: Vector[]): Vector => {
  const available: Vector[] = [];
  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      const cell = { x, y };
      if (!isOnSnake(snake, cell)) {
        available.push(cell);
      }
    }
  }

  if (available.length === 0) {
    return snake[0];
  }

  const index = Math.floor(Math.random() * available.length);
  return available[index];
};

const createInitialSnake = (): Vector[] => [
  { x: 10, y: 10 },
  { x: 9, y: 10 },
  { x: 8, y: 10 }
];

let highScore = 0;
const initialSnake = createInitialSnake();
const state: GameState = {
  gridSize: 20,
  cellSize: 24,
  snake: initialSnake,
  direction: { x: 1, y: 0 },
  nextDirection: { x: 1, y: 0 },
  food: createFood(20, initialSnake),
  score: 0,
  status: "running"
};

const stepMs = 180;
let accumulator = 0;
let lastTime = performance.now();

const updateScoreboard = () => {
  scoreText.textContent = String(state.score);
  bestText.textContent = String(highScore);
};

const resetGame = () => {
  const snake = createInitialSnake();
  state.snake = snake;
  state.direction = { x: 1, y: 0 };
  state.nextDirection = { x: 1, y: 0 };
  state.food = createFood(state.gridSize, snake);
  state.score = 0;
  state.status = "running";
  toggleButton.disabled = false;
  toggleButton.textContent = "Pause";
  accumulator = 0;
  lastTime = performance.now();
  updateScoreboard();
};

const update = () => {
  state.direction = state.nextDirection;
  const head = state.snake[0];
  const next = {
    x: head.x + state.direction.x,
    y: head.y + state.direction.y
  };

  if (
    next.x < 0 ||
    next.x >= state.gridSize ||
    next.y < 0 ||
    next.y >= state.gridSize
  ) {
    state.status = "over";
    return;
  }

  const ateFood = next.x === state.food.x && next.y === state.food.y;
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);
  if (isOnSnake(bodyToCheck, next)) {
    state.status = "over";
    return;
  }

  state.snake.unshift(next);
  if (!ateFood) {
    state.snake.pop();
    return;
  }

  state.score += 1;
  if (state.score > highScore) {
    highScore = state.score;
  }
  updateScoreboard();
  state.food = createFood(state.gridSize, state.snake);
};

const palette = {
  background: "#f8f3e3",
  grid: "rgba(70, 60, 32, 0.18)",
  snakeHead: "#1f5f5b",
  snakeBody: "#4aa899",
  food: "#d44b35",
  overlay: "rgba(16, 13, 6, 0.6)",
  text: "#f8f0d6"
};

const render = () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = palette.background;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1;
  for (let i = 0; i <= state.gridSize; i += 1) {
    const pos = i * state.cellSize;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
    ctx.stroke();
  }

  ctx.fillStyle = palette.food;
  ctx.fillRect(
    state.food.x * state.cellSize,
    state.food.y * state.cellSize,
    state.cellSize,
    state.cellSize
  );

  state.snake.forEach((segment, index) => {
    ctx.fillStyle = index === 0 ? palette.snakeHead : palette.snakeBody;
    ctx.fillRect(
      segment.x * state.cellSize,
      segment.y * state.cellSize,
      state.cellSize,
      state.cellSize
    );
  });

  if (state.status === "over") {
    ctx.fillStyle = palette.overlay;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = palette.text;
    ctx.font = "600 28px 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Game Over", canvas.width / 2, canvas.height / 2);
  }
};

const loop = (time: number) => {
  const delta = time - lastTime;
  lastTime = time;

  if (state.status === "running") {
    accumulator += delta;
    while (accumulator >= stepMs) {
      update();
      accumulator -= stepMs;
    }
  }

  toggleButton.disabled = state.status === "over";

  render();
  requestAnimationFrame(loop);
};

toggleButton.addEventListener("click", () => {
  state.status = state.status === "running" ? "paused" : "running";
  toggleButton.textContent = state.status === "running" ? "Pause" : "Resume";
});

restartButton.addEventListener("click", () => {
  resetGame();
});

const directionMap: Record<string, Vector> = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
  W: { x: 0, y: -1 },
  S: { x: 0, y: 1 },
  A: { x: -1, y: 0 },
  D: { x: 1, y: 0 }
};

window.addEventListener("keydown", (event) => {
  if (event.key === "r" || event.key === "R") {
    resetGame();
    return;
  }

  const next = directionMap[event.key];
  if (!next || state.status !== "running") {
    return;
  }

  const isReverse =
    next.x === -state.direction.x && next.y === -state.direction.y;
  if (isReverse) {
    return;
  }

  state.nextDirection = next;
});

updateScoreboard();
requestAnimationFrame(loop);
