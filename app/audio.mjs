// Frases originais em semitons relativos a Lá 4. Uma voz por efeito.
const cues = {
  menu: [3, 7],
  start: [-9, -2, 3, 7],
  move: [-15],
  rotate: [-2, 5],
  drop: [0, -7, -14],
  lock: [-21],
  line: [0, 4, 7],
  multi: [0, 4, 7, 12, 16],
  level: [-5, 0, 4, 7, 12],
  pause: [4, 0, -5],
  resume: [-5, 0, 4],
  over: [0, -4, -7, -12, -16],
  record: [0, 7, 12, 16, 14, 19, 24],
};
const orbit = [
  -24, -17, -12, -9, -19, -12, -5, -12, -21, -14, -9, -5, -17, -10, -5, -10,
];

export function createAudio() {
  let context, master, settings, beat;
  let playing = false,
    index = 0,
    lastMove = -1;
  const voices = new Map();

  function stop(kind) {
    for (const [osc, type] of voices) {
      if (kind && kind !== type) continue;
      try {
        osc.stop();
      } catch {
        /* A voz pode ter terminado. */
      }
      voices.delete(osc);
    }
  }

  function tone(notes, seconds, type, gain, kind) {
    if (!context || context.state === "closed" || !master) return;
    // Durante resume(), o relógio do contexto ainda pode estar parado.
    // Agende só a última frase de cada tipo para o primeiro instante audível.
    if (context.state !== "running") stop(kind);
    try {
      if (voices.size >= 6) return;
      const osc = context.createOscillator();
      const envelope = context.createGain();
      const now = context.currentTime;
      osc.type = type;
      notes.forEach((note, i) => {
        const t = now + seconds * i;
        osc.frequency.setValueAtTime(440 * 2 ** (note / 12), t);
        envelope.gain.setValueAtTime(0, t);
        envelope.gain.linearRampToValueAtTime(gain, t + 0.006);
        envelope.gain.linearRampToValueAtTime(0, t + seconds * 0.98);
      });
      osc.connect(envelope);
      envelope.connect(master);
      osc.onended = () => {
        voices.delete(osc);
        osc.disconnect();
        envelope.disconnect();
      };
      voices.set(osc, kind);
      osc.start(now);
      osc.stop(now + seconds * notes.length);
    } catch {
      /* Áudio opcional. */
    }
  }

  function sync() {
    const audible = settings && !settings.muted && settings.volume > 0;
    if (master) master.gain.value = audible ? settings.volume / 100 : 0;
    if (!audible || !settings.effects) stop("effect");
    if (!audible || !playing || !settings.music || !master) {
      clearInterval(beat);
      beat = undefined;
      stop("music");
    } else if (beat === undefined) {
      beat = setInterval(() => {
        tone([orbit[index]], 0.52, "triangle", 0.085, "music");
        index = (index + 1) % orbit.length;
      }, 420);
    }
  }

  return {
    unlock() {
      try {
        if (!context) {
          const Audio = window.AudioContext || window.webkitAudioContext;
          if (!Audio) return;
          context = new Audio();
          master = context.createGain();
          master.connect(context.destination);
          sync();
        }
        if (context.state !== "running") context.resume().catch(() => {});
      } catch {
        /* O jogo continua mesmo sem saída de áudio. */
      }
    },
    configure(value) {
      settings = value;
      sync();
    },
    setPlaying(value) {
      playing = value;
      sync();
    },
    play(name) {
      if (!settings?.effects || settings.muted || !settings.volume || !context)
        return;
      const quick = ["move", "rotate", "drop", "lock", "menu"].includes(name);
      if (name === "move") {
        if (context.currentTime - lastMove < 0.055) return;
        lastMove = context.currentTime;
      }
      if (name === "record" || name === "over") stop("effect");
      tone(
        cues[name],
        quick ? 0.04 : 0.095,
        quick ? "triangle" : "square",
        quick ? 0.12 : 0.055,
        "effect",
      );
    },
    dispose() {
      playing = false;
      sync();
      stop();
      context?.close().catch(() => {});
      context = master = undefined;
    },
  };
}
