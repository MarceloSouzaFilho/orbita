import test from "node:test";
import assert from "node:assert/strict";
import {
  create,
  delayFor,
  landing,
  levelFor,
  step,
  transition,
} from "./game.mjs";

test("starts with an empty 9 by 16 board, a corner and a bar", () => {
  const state = create();
  assert.equal(state.board.length, 16);
  assert.ok(
    state.board.every((row) => row.length === 9 && row.every((v) => v === 0)),
  );
  assert.deepEqual(state.active.cells, [
    [0, 0],
    [0, 1],
    [1, 1],
  ]);
  assert.deepEqual(state.next.cells, [
    [0, 0],
    [1, 0],
    [2, 0],
  ]);
  assert.equal(state.active.color, 1);
  assert.equal(state.next.color, 2);
});

test("blocks walls, occupied cells and unknown actions", () => {
  let state = create();
  for (let i = 0; i < 3; i++) state = step(state, "left");
  assert.equal(state.active.x, 0);
  assert.equal(step(state, "left"), state);
  for (let i = 0; i < 7; i++) state = step(state, "right");
  assert.equal(state.active.x, 7);
  assert.equal(step(state, "right"), state);
  state.board[1][6] = 3;
  assert.equal(step(state, "left"), state);
  assert.equal(step(state, null), state);
});

test("rotates clockwise unless another block interferes", () => {
  const state = create();
  let rotated = step(state, "rotate");
  assert.deepEqual(rotated.active.cells, [
    [1, 0],
    [0, 0],
    [0, 1],
  ]);
  for (let i = 0; i < 3; i++) rotated = step(rotated, "rotate");
  assert.deepEqual(rotated, state);
  state.board[0][4] = 4;
  assert.equal(step(state, "rotate"), state);
});

test("drop and repeated descent agree without mutating previous state", () => {
  const state = create(42);
  state.board[10][4] = 3;
  const original = structuredClone(state);
  assert.equal(landing(state), 8);
  const dropped = step(state, "drop");
  let falling = state;
  for (let i = 0; i < 9; i++) falling = step(falling, "down");
  assert.deepEqual(falling, dropped);
  assert.deepEqual(state, original);
  assert.deepEqual(dropped.active, original.next);
  assert.equal(dropped.board[9][4], 1);
  assert.equal(dropped.score, 0);
});

test("one line yields 100 and shifts remaining blocks down", () => {
  const state = create();
  state.board[15].fill(6).fill(0, 3, 5);
  const result = step(state, "drop");
  assert.equal(result.lines, 1);
  assert.equal(result.score, 100);
  assert.equal(result.board[15][3], 1);
  assert.equal(result.board.flat().filter(Boolean).length, 1);
});

test("two simultaneous lines add 400 to the previous score", () => {
  const state = step(create(), "rotate");
  state.score = 100;
  state.lines = 1;
  state.board[15].fill(5)[3] = 0;
  state.board[14].fill(5).fill(0, 3, 5);
  const result = step(state, "drop");
  assert.equal(result.lines, 3);
  assert.equal(result.score, 500);
  assert.deepEqual(result.board, create().board);
});

test("blocked spawn ends play until restart", () => {
  const state = step(create(), "left");
  state.board[0][5] = 5;
  const result = step(state, "drop");
  assert.equal(result.over, true);
  for (const action of ["left", "right", "rotate", "down", "drop"]) {
    assert.equal(step(result, action), result);
  }
  assert.equal(create().over, false);
});

test("difficulty increases every five lines and stops at 140 ms", () => {
  for (const [lines, level, delay] of [
    [0, 1, 850],
    [4, 1, 850],
    [5, 2, 775],
    [6, 2, 775],
    [49, 10, 175],
    [50, 11, 140],
    [100, 21, 140],
  ]) {
    assert.equal(levelFor(lines), level);
    assert.equal(delayFor(lines), delay);
  }
});

test("movement keeps the state identity only when blocked", () => {
  const start = create(0);
  for (const action of ["left", "right", "rotate", "down"]) {
    const event = transition(start, action);
    assert.notEqual(event.game, start);
    assert.deepEqual(event.locked, []);
    assert.deepEqual(event.cleared, []);
    assert.equal(event.levelUp, false);
  }
  start.active.x = 0;
  assert.equal(transition(start, "left").game, start);
  start.board[0][1] = 1;
  assert.equal(transition(start, "rotate").game, start);
});

test("automatic and instant locks report the same pre-collapse coordinates", () => {
  const state = step(create(42), "rotate");
  state.lines = 4;
  state.score = 400;
  state.board[15].fill(2)[3] = 0;
  state.board[14].fill(2).fill(0, 3, 5);
  const event = transition(state, "drop");
  assert.deepEqual(event.locked, [
    [4, 14],
    [3, 14],
    [3, 15],
  ]);
  assert.deepEqual(event.cleared, [14, 15]);
  assert.equal(event.levelUp, true);
  assert.equal(event.game.score, 800);
  assert.equal(event.game.lines, 6);
  state.active.y = 14;
  assert.deepEqual(transition(state, "down"), event);
  const next = transition(event.game, "left");
  assert.equal(next.levelUp, false);
  assert.deepEqual(next.cleared, []);
  assert.deepEqual(next.locked, []);
});

test("a terminal lock is emitted once and a fresh game resets all counters", () => {
  const state = step(create(), "left");
  state.board[0][5] = 5;
  const { game, locked } = transition(state, "drop");
  assert.equal(game.over, true);
  assert.equal(locked.length, 3);
  const after = transition(game, "drop");
  assert.equal(after.game, game);
  assert.deepEqual(after.locked, []);
  const reset = create();
  assert.equal(reset.score, 0);
  assert.equal(reset.lines, 0);
  assert.equal(reset.board.flat().some(Boolean), false);
});
