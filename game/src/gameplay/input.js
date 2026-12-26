// Keyboard, mouse and optional gamepad for Sunward Drift.

const MAP = {
  KeyW: 'forward', ArrowUp: 'forward', KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ControlLeft: 'sprint', ControlRight: 'sprint', Space: 'jump',
  KeyE: 'use', KeyF: 'rover', KeyG: 'glider', KeyQ: 'pulse', KeyL: 'quests', KeyM: 'map',
  KeyI: 'inv', Escape: 'pause', KeyH: 'help', KeyP: 'photo', KeyC: 'craft', KeyJ: 'slash', KeyK: 'journal',
  Digit1: 'skimmer', Digit2: 'jet', Digit3: 'dragon', ShiftLeft: 'dodge', ShiftRight: 'dodge',
};

export function createInput(canvas) {
  const down = new Set();
  const pressed = new Set();
  let lookX = 0;
  let lookY = 0;
  let dragging = false;
  let wheel = 0;

  window.addEventListener('keydown', (e) => {
    const a = MAP[e.code];
    if (!a) return;
    e.preventDefault();
    if (!down.has(a)) pressed.add(a);
    down.add(a);
  });
  window.addEventListener('keyup', (e) => {
    const a = MAP[e.code];
    if (a) down.delete(a);
  });
  canvas.addEventListener('mousedown', (e) => { if (e.button === 0) dragging = true; });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === canvas || dragging) {
      if (Math.abs(e.movementX) < 180 && Math.abs(e.movementY) < 180) {
        lookX += e.movementX;
        lookY += e.movementY;
      }
    }
  });
  canvas.addEventListener('wheel', (e) => { wheel += e.deltaY; e.preventDefault(); }, { passive: false });
  canvas.addEventListener('dblclick', () => canvas.requestPointerLock?.());

  function pad() {
    const p = navigator.getGamepads?.()[0];
    if (!p) return { x: 0, y: 0, lookX: 0, lookY: 0 };
    return { x: p.axes[0] || 0, y: p.axes[1] || 0, lookX: p.axes[2] || 0, lookY: p.axes[3] || 0 };
  }

  return {
    held(a) { return down.has(a); },
    take(a) { if (!pressed.has(a)) return false; pressed.delete(a); return true; },
    takeLook() {
      const g = pad();
      const x = lookX + g.lookX * 8;
      const y = lookY + g.lookY * 8;
      lookX = 0; lookY = 0;
      return { x, y };
    },
    takeWheel() { const w = wheel; wheel = 0; return w; },
    axis() {
      const g = pad();
      let x = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0) + g.x;
      let y = (this.held('forward') ? 1 : 0) - (this.held('back') ? 1 : 0) - g.y;
      const l = Math.hypot(x, y);
      if (l > 1) { x /= l; y /= l; }
      return { x, y };
    },
  };
}
