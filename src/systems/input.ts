export interface InputProfile {
  left: string[];
  right: string[];
  jump: string[];
  down: string[];
  dash: string[];
}

export interface PlayerInputState {
  moveX: number;
  jumpHeld: boolean;
  jumpPressed: boolean;
  downHeld: boolean;
  downPressed: boolean;
  dashPressed: boolean;
}

/**
 * Default input bindings.
 * In single-player mode P1 responds to both WASD and Arrow keys for effortless ergonomics.
 * In multi-player mode P1 uses WASD + Left Shift and P2 uses Arrow keys + Enter/Right Shift.
 */
export const P1_SOLO_PROFILE: InputProfile = {
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  jump: ['Space', 'KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  dash: ['ShiftLeft', 'ShiftRight', 'KeyJ', 'KeyK'],
};

export const P1_COOP_PROFILE: InputProfile = {
  left: ['KeyA'],
  right: ['KeyD'],
  jump: ['KeyW', 'Space'],
  down: ['KeyS'],
  dash: ['ShiftLeft', 'KeyF'],
};

export const P2_COOP_PROFILE: InputProfile = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  jump: ['ArrowUp'],
  down: ['ArrowDown'],
  dash: ['ShiftRight', 'Enter', 'Slash'],
};

const PREVENT_DEFAULT_CODES = new Set([
  'Space',
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'F3',
  'F2',
]);

export class InputSystem {
  private held = new Set<string>();
  private pressedThisTick = new Set<string>();
  private globalPressed = new Set<string>();

  private onKeyDown = (e: KeyboardEvent): void => {
    if (PREVENT_DEFAULT_CODES.has(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat && !this.held.has(e.code)) {
      this.pressedThisTick.add(e.code);
      this.globalPressed.add(e.code);
    }
    this.held.add(e.code);
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.held.delete(e.code);
  };

  private onBlur = (): void => {
    this.held.clear();
    this.pressedThisTick.clear();
  };

  attach(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }

  readProfile(profile: InputProfile): PlayerInputState {
    const left = this.anyHeld(profile.left);
    const right = this.anyHeld(profile.right);
    return {
      moveX: (right ? 1 : 0) - (left ? 1 : 0),
      jumpHeld: this.anyHeld(profile.jump),
      jumpPressed: this.anyPressed(profile.jump),
      downHeld: this.anyHeld(profile.down),
      downPressed: this.anyPressed(profile.down),
      dashPressed: this.anyPressed(profile.dash),
    };
  }

  consumeAction(code: string): boolean {
    if (this.globalPressed.has(code)) {
      this.globalPressed.delete(code);
      return true;
    }
    return false;
  }

  endTick(): void {
    this.pressedThisTick.clear();
    this.globalPressed.clear();
  }

  private anyHeld(codes: string[]): boolean {
    for (const c of codes) {
      if (this.held.has(c)) return true;
    }
    return false;
  }

  private anyPressed(codes: string[]): boolean {
    for (const c of codes) {
      if (this.pressedThisTick.has(c)) return true;
    }
    return false;
  }
}
