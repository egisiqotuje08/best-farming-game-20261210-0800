const TOOL_KEYS = new Map([
  ['Digit1', 'hoe'],
  ['Digit2', 'seed'],
  ['Digit3', 'water'],
  ['Digit4', 'hand'],
]);

const MOVE_KEYS = new Set([
  'KeyW', 'KeyA', 'KeyS', 'KeyD',
  'ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight',
]);

export function createInput(canvas) {
  const held = new Set();
  let click = null;
  let tool = null;
  let seedCycle = false;
  let sell = false;
  let confirm = false;
  let pause = false;

  function onKeyDown(event) {
    const code = event.code;
    if (MOVE_KEYS.has(code)) {
      held.add(code);
      event.preventDefault();
      return;
    }

    if (event.repeat) return;

    if (TOOL_KEYS.has(code)) {
      tool = TOOL_KEYS.get(code);
    } else if (code === 'KeyQ') {
      seedCycle = true;
    } else if (code === 'KeyE') {
      sell = true;
    } else if (code === 'Enter' || code === 'Space') {
      confirm = true;
    } else if (code === 'KeyP' || code === 'Escape') {
      pause = true;
    } else {
      return;
    }

    event.preventDefault();
  }

  function onKeyUp(event) {
    held.delete(event.code);
  }

  function onBlur() {
    held.clear();
  }

  function onPointerDown(event) {
    if (event.button !== 0) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
    confirm = true;
    canvas.focus?.();
    event.preventDefault();
  }

  window.addEventListener('keydown', onKeyDown, { passive: false });
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    poll() {
      let mx = 0;
      let my = 0;

      if (held.has('KeyA') || held.has('ArrowLeft')) mx -= 1;
      if (held.has('KeyD') || held.has('ArrowRight')) mx += 1;
      if (held.has('KeyW') || held.has('ArrowUp')) my -= 1;
      if (held.has('KeyS') || held.has('ArrowDown')) my += 1;

      if (mx !== 0 && my !== 0) {
        const scale = Math.SQRT1_2;
        mx *= scale;
        my *= scale;
      }

      const result = {
        mx,
        my,
        click,
        tool,
        seedCycle,
        sell,
        confirm,
        pause,
      };

      click = null;
      tool = null;
      seedCycle = false;
      sell = false;
      confirm = false;
      pause = false;

      return result;
    },
  };
}
