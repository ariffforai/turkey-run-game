// Gobble's Great Escape — keyboard and mouse, one job: turn presses into
// named actions the game reads once per frame.

export class Input {
  constructor(canvas) {
    this.jumpPressed = false;
    this.jumpHeld = false;
    this.duckHeld = false;
    this.restartPressed = false;
    this.mutePressed = false;
    this.anyPressed = false;
    this._keys = new Set();
    this._canvas = canvas;

    window.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
      this._keys.add(event.code);
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpPressed = true;
        this.jumpHeld = true;
        this.anyPressed = true;
      }
      if (event.code === 'ArrowDown' || event.code === 'KeyS') {
        this.duckHeld = true;
        this.anyPressed = true;
      }
      if (event.code === 'KeyR' || event.code === 'Enter') {
        this.restartPressed = true;
        this.anyPressed = true;
      }
      if (event.code === 'KeyM') this.mutePressed = true;
    });
    window.addEventListener('keyup', (event) => {
      this._keys.delete(event.code);
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') this.jumpHeld = false;
      if (event.code === 'ArrowDown' || event.code === 'KeyS') this.duckHeld = false;
    });
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.jumpPressed = true;
      this.jumpHeld = true;
      this.anyPressed = true;
      this.restartPressed = true;
    });
    canvas.addEventListener('pointerup', () => {
      this.jumpHeld = false;
    });
    window.addEventListener('blur', () => {
      this._keys.clear();
      this.jumpHeld = false;
      this.duckHeld = false;
    });
  }

  // Called at the end of each frame: edge-triggered presses are consumed.
  endFrame() {
    this.jumpPressed = false;
    this.restartPressed = false;
    this.mutePressed = false;
    this.anyPressed = false;
  }
}
