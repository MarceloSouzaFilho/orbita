const width = 9;
const height = 16;
const shapes = [
  [
    [0, 0],
    [0, 1],
    [1, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
  ],
  [
    [0, 0],
    [1, 0],
  ],
  [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  [
    [0, 0],
    [2, 0],
    [0, 1],
    [1, 1],
    [2, 1],
  ],
  [
    [1, 0],
    [0, 1],
    [1, 1],
    [2, 1],
    [1, 2],
  ],
];

function spawn(index) {
  const cells = shapes[index].map(([x, y]) => [x, y]);
  const columns = 1 + Math.max(...cells.map(([x]) => x));
  return {
    cells,
    x: Math.floor((width - columns) / 2),
    y: 0,
    color: index + 1,
  };
}

function emptyRow() {
  return Array(width).fill(0);
}

export function create(seed = Math.random() * 2 ** 32) {
  return {
    board: Array.from({ length: height }, emptyRow),
    active: spawn(0),
    next: spawn(1),
    seed: seed >>> 0,
    score: 0,
    lines: 0,
    over: false,
  };
}

function fits(board, { cells, x, y }) {
  return cells.every(([dx, dy]) => board[y + dy]?.[x + dx] === 0);
}

export function landing({ board, active }) {
  let y = active.y;
  while (fits(board, { ...active, y: y + 1 })) y++;
  return y;
}

export function levelFor(lines) {
  return 1 + Math.floor(lines / 5);
}

export function delayFor(lines) {
  return Math.max(140, 850 - 75 * (levelFor(lines) - 1));
}

function lock(state, y) {
  const { active, next } = state;
  const filled = state.board.map((row) => row.slice());
  // Os efeitos usam as coordenadas anteriores ao deslocamento das linhas.
  const locked = active.cells.map(([dx, dy]) => [active.x + dx, y + dy]);
  for (const [column, row] of locked) filled[row][column] = active.color;
  const cleared = [];
  const board = filled.filter((row, index) => {
    if (row.includes(0)) return true;
    cleared.push(index);
    return false;
  });
  while (board.length < height) board.unshift(emptyRow());

  // A semente no estado permite repetir a mesma jogada no React sem trocar a peça.
  const seed = (Math.imul(state.seed, 1664525) + 1013904223) >>> 0;
  const game = {
    board,
    active: next,
    next: spawn(Math.floor((seed / 2 ** 32) * shapes.length)),
    seed,
    score: state.score + 100 * cleared.length ** 2,
    lines: state.lines + cleared.length,
    over: !fits(board, next),
  };
  return {
    game,
    locked,
    cleared,
    levelUp: levelFor(game.lines) > levelFor(state.lines),
  };
}

function movement(game) {
  return { game, locked: [], cleared: [], levelUp: false };
}

export function transition(state, action) {
  if (state.over) return movement(state);
  const { active, board } = state;
  const moved = { ...active };
  switch (action) {
    case "left":
      moved.x--;
      break;
    case "right":
      moved.x++;
      break;
    case "down":
      moved.y++;
      if (!fits(board, moved)) return lock(state, active.y);
      break;
    case "rotate": {
      const bottom = Math.max(...active.cells.map(([, y]) => y));
      moved.cells = active.cells.map(([x, y]) => [bottom - y, x]);
      break;
    }
    case "drop":
      return lock(state, landing(state));
    default:
      return movement(state);
  }
  return movement(fits(board, moved) ? { ...state, active: moved } : state);
}

export function step(state, action) {
  return transition(state, action).game;
}
