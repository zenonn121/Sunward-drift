// Keyboard and mouse for Sunward Drift. Pointer lock is optional: drag also looks.

const KEY_ALIAS = {
  KeyW: 'forward', ArrowUp: 'forward',
  KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint',
  Space: 'jump',
  KeyE: 'use',
  KeyF: 'vehicle',
  KeyQ: 'quests',
  KeyM: 'map',
  Escape: 'pause',
  KeyH: 'help',
};

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  let lookX = 0;
  let lookY = 0;
  let dragging = false;
  let wheel = 0;
  let click = false;

  function onKey(e, isDown) {
    const action = KEY_ALIAS[e.code];
    if (!action) return;
    e.preventDefault();
    if (isDown) {
      if (!down.has(action)) pressed.add(action);
      down.add(action);
    } else {
      down.delete(action);
    }
  }

  window.addEventListener('keydown', (e) => onKey(e, true));
  window.addEventListener('keyup', (e) => onKey(e, false));
  canvas.addEventListener('mousedown', (e) => {
    if (e.button === 0) {
      dragging = true;
      click = true;
    }
  });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas || dragging) {
      lookX += e.movementX;
      lookY += e.movementY;
    }
  });
  canvas.addEventListener('wheel', (e) => {
    wheel += e.deltaY;
    e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('click', () => {
    if (document.pointerLockElement !== canvas) {
      canvas.requestPointerLock?.();
    }
  });

  return {
    held(action) { return down.has(action); },
    take(action) {
      if (!pressed.has(action)) return false;
      pressed.delete(action);
      return true;
    },
    takeLook() {
      const x = lookX;
      const y = lookY;
      lookX = 0;
      lookY = 0;
      return { x, y };
    },
    takeWheel() {
      const w = wheel;
      wheel = 0;
      return w;
    },
    takeClick() {
      const c = click;
      click = false;
      return c;
    },
  };
}
