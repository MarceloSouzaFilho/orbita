import test from "node:test";
import assert from "node:assert/strict";
import { createAudio } from "./app/audio.mjs";
import { defaults } from "./storage.mjs";

test("audio is lazy, bounded and stops while muted or paused", (t) => {
  let count = 0,
    active = 0,
    gain;
  let context;
  class AudioContext {
    constructor() {
      count++;
      context = this;
    }
    state = "suspended";
    async resume() {}
    currentTime = 1;
    createGain() {
      const node = {
        connect() {},
        disconnect() {},
        gain: { setValueAtTime() {}, linearRampToValueAtTime() {} },
      };
      gain ??= node.gain;
      return node;
    }
    createOscillator() {
      return {
        frequency: { setValueAtTime() {} },
        connect() {},
        disconnect() {},
        start() {
          active++;
        },
        stop(time) {
          if (time === undefined) {
            active--;
            this.onended();
          }
        },
      };
    }
    async close() {}
  }
  globalThis.window = { AudioContext };
  t.after(() => delete globalThis.window);
  t.mock.timers.enable({ apis: ["setInterval"] });
  const audio = createAudio();
  audio.configure(defaults);
  audio.play("menu");
  assert.equal(count, 0);
  audio.unlock();
  audio.unlock();
  assert.equal(count, 1);
  assert.equal(gain.value, 0.6);
  audio.play("menu");
  assert.equal(active, 1);
  audio.play("start");
  assert.equal(active, 1);
  context.state = "running";
  for (let n = 0; n < 20; n++) audio.play("rotate");
  assert.equal(active, 6);
  audio.configure({ ...defaults, muted: true });
  assert.equal(active, 0);
  assert.equal(gain.value, 0);
  audio.configure({ ...defaults, volume: 25, music: true, effects: false });
  audio.play("start");
  assert.equal(active, 0);
  assert.equal(gain.value, 0.25);
  audio.setPlaying(true);
  t.mock.timers.tick(430);
  assert.equal(active, 1);
  audio.setPlaying(false);
  t.mock.timers.tick(500);
  assert.equal(active, 0);
  audio.dispose();
});

test("missing audio support does not interrupt play", () => {
  const audio = createAudio();
  audio.configure(defaults);
  audio.unlock();
  audio.play("record");
  audio.dispose();
});
