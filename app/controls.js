import { useLayoutEffect, useRef } from "react";

const repeatable = new Set(["left", "right", "down"]);

export default function Controls({ controls, labels, move }) {
  const held = useRef(null);
  const command = useRef(move);

  useLayoutEffect(() => {
    command.current = move;
  }, [move]);

  function stop(event) {
    if (event?.pointerId != null && event.pointerId !== held.current?.id)
      return;
    clearTimeout(held.current?.timer);
    held.current = null;
  }

  useLayoutEffect(() => {
    window.addEventListener("blur", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      stop();
      window.removeEventListener("blur", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, []);

  function press(event, action) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    stop();
    if (repeatable.has(action)) {
      const hold = { id: event.pointerId };
      function repeat() {
        if (held.current !== hold) return;
        hold.timer = setTimeout(repeat, 80);
        command.current(action);
      }
      hold.timer = setTimeout(repeat, 260);
      held.current = hold;
    }
    move(action);
  }

  return (
    <nav aria-label={labels.commands} onContextMenu={(e) => e.preventDefault()}>
      {controls.map(([action, icon]) => (
        <button
          key={action}
          className={action}
          aria-label={labels[action]}
          aria-description={action === "drop" ? labels.instant : undefined}
          onPointerDown={(event) => press(event, action)}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
          onClick={(event) => {
            // Teclado e tecnologia assistiva podem gerar apenas o clique.
            if (event.detail === 0) move(action);
          }}
        >
          {icon}
        </button>
      ))}
    </nav>
  );
}
