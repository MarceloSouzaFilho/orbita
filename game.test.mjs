import test from "node:test";
import assert from "node:assert/strict";
import { create, landing, step } from "./game.mjs";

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
