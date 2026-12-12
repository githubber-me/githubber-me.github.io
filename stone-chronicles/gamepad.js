(() => {
  'use strict';

  const movement = ['left', 'right', 'jump'];
  const playMode = Symbol('playing');
  const titleMode = Symbol('title');

  function controls(pad) {
    const down = new Set();
    function pressed(i) {
      const button = pad.buttons[i];
      return button?.pressed || button?.value > 0.5;
    }
    if (pressed(14) || pad.axes[0] < -0.45) down.add('left');
    if (pressed(15) || pad.axes[0] > 0.45) down.add('right');
    if (pressed(12) || pad.axes[1] < -0.55) down.add('up');
    if (pressed(13) || pad.axes[1] > 0.55) down.add('down');
    if (pressed(0)) down.add('jump');
    if (pressed(1)) down.add('back');
    if (pressed(2)) down.add('study');
    if (pressed(8)) down.add('journal');
    if (pressed(9)) down.add('pause');
    return down;
  }

  function menuItems(root) {
    return Array.from(root.querySelectorAll('button:enabled, select:enabled, [role="button"][tabindex="0"], summary, a[href]'))
      .filter(el => el.getClientRects().length && !el.closest('[inert]') && (!el.checkVisibility || el.checkVisibility()));
  }

  function moveFocus(items, active, direction) {
    if (!items.length) return;
    const next = active < 0 ? (direction > 0 ? 0 : items.length - 1)
      : (active + direction + items.length) % items.length;
    items[next].focus({focusVisible: true});
    items[next].scrollIntoView({block: 'nearest'});
  }

  function titleInput(tapped) {
    if (!tapped.size) return;
    const start = document.querySelector('.hero-actions .primary');
    if (!start) return;
    if (tapped.has('pause')) { start.click(); return; }
    if (tapped.has('journal')) { document.getElementById('navJournal')?.click(); return; }
    if (tapped.has('left') || tapped.has('right')) {
      const cards = Array.from(document.querySelectorAll('#chapterGrid button[data-chapter]:enabled'));
      if (!cards.length || (tapped.has('left') && tapped.has('right'))) return;
      const index = cards.findIndex(card => card.getAttribute('aria-pressed') === 'true');
      const offset = tapped.has('right') ? 1 : -1;
      cards[(Math.max(0, index) + offset + cards.length) % cards.length].click();
      return;
    }
    if (!tapped.has('jump') && !tapped.has('down') && !tapped.has('up')) return;
    const items = menuItems(document);
    const active = items.indexOf(document.activeElement);
    if (tapped.has('jump')) { (items[active] || start).click(); return; }
    const from = active < 0 ? items.indexOf(start) : active;
    moveFocus(items, from, tapped.has('down') ? 1 : -1);
  }

  function menuInput(dialog, tapped) {
    if (tapped.has('back') || tapped.has('pause')) {
      if (dialog.requestClose) dialog.requestClose();
      else if (dialog.dispatchEvent(new Event('cancel', {cancelable: true}))) dialog.close();
      return;
    }
    const focused = document.activeElement;
    // Native select popups cannot be driven by synthesized gamepad input.
    // Change the value through the same change event as the keyboard picker.
    if (focused instanceof HTMLSelectElement && dialog.contains(focused) &&
      (tapped.has('left') || tapped.has('right') || tapped.has('jump'))) {
      const choices = Array.from(focused.options).filter(option =>
        !option.disabled && !option.closest('optgroup:disabled'));
      if (choices.length > 1) {
        const current = choices.indexOf(focused.selectedOptions[0]);
        const direction = tapped.has('left') ? -1 : 1;
        const next = (current + direction + choices.length) % choices.length;
        focused.selectedIndex = choices[next].index;
        focused.dispatchEvent(new Event('input', {bubbles: true}));
        focused.dispatchEvent(new Event('change', {bubbles: true}));
      }
      return;
    }
    if (!tapped.has('jump') && !tapped.has('up') && !tapped.has('down')) return;
    const items = menuItems(dialog);
    if (!items.length) return;
    const active = items.indexOf(document.activeElement);
    if (tapped.has('jump')) {
      const choice = items[active] || items.find(el => el.classList.contains('primary')) || items[0];
      if (typeof choice.click === 'function') choice.click();
      else choice.dispatchEvent(new MouseEvent('click', {bubbles: true}));
      return;
    }
    moveFocus(items, active, tapped.has('down') ? 1 : -1);
  }

  class TrailPad {
    constructor({onInput, onPause, onJournal, onStudy, onConnection} = {}) {
      this.onInput = onInput;
      this.onPause = onPause;
      this.onJournal = onJournal;
      this.onStudy = onStudy;
      this.onConnection = onConnection;
      this.playing = false;
      this.connected = false;
      this.foreground = !document.hidden;
      this.frame = null;
      this.mode = null;
      this.inputs = new Set();
      this.history = new Map();
      this.poll = this.poll.bind(this);
      this.connect = () => this.refresh();
      this.blur = () => {
        this.foreground = false;
        this.reset();
      };
      this.focus = () => {
        this.foreground = true;
        this.refresh();
      };
      this.visibility = () => document.hidden ? this.blur() : this.focus();
      window.addEventListener('gamepadconnected', this.connect);
      window.addEventListener('gamepaddisconnected', this.connect);
      window.addEventListener('blur', this.blur);
      window.addEventListener('focus', this.focus);
      document.addEventListener('visibilitychange', this.visibility);
      this.refresh();
    }

    setPlaying(playing) {
      if (this.playing === Boolean(playing)) return;
      this.playing = Boolean(playing);
      this.reset();
      this.refresh();
    }

    refresh() {
      if (this.frame !== null) cancelAnimationFrame(this.frame);
      this.poll();
    }

    send(next) {
      for (const key of movement) {
        if (this.inputs.has(key) !== next.has(key)) this.onInput?.(key, next.has(key));
      }
      this.inputs = next;
    }

    reset() {
      if (this.frame !== null) cancelAnimationFrame(this.frame);
      this.frame = null;
      this.mode = null;
      this.history.clear();
      this.send(new Set());
    }

    poll() {
      this.frame = null;
      let pads = [];
      try {
        pads = Array.from(navigator.getGamepads?.() || [])
          .filter(pad => pad && pad.connected !== false && pad.mapping === 'standard');
      } catch {
        // Some embedded pages disable Gamepad through Permissions Policy.
      }
      if (this.connected !== Boolean(pads.length)) {
        this.connected = Boolean(pads.length);
        this.onConnection?.(this.connected);
      }
      const titleStart = this.playing ? null : document.getElementById('startButton');
      if (!this.connected || (!this.playing && !titleStart) || !this.foreground || document.hidden) {
        this.reset();
        return;
      }
      this.frame = requestAnimationFrame(this.poll);
      const dialog = document.querySelector('dialog[open]');
      const mode = dialog ? (dialog.id === 'panel' ? dialog : null)
        : this.playing ? playMode : !titleStart.closest('[hidden]') ? titleMode : null;
      const held = new Set(), tapped = new Set(), history = new Map();
      for (const pad of pads) {
        const down = controls(pad), last = this.history.get(pad.index);
        // A button already held on connection, resume, or menu entry is neutral
        // until that controller releases it. Another controller stays independent.
        const blocked = last?.id === pad.id && mode === this.mode ? last.blocked : new Set(down);
        for (const key of blocked) if (!down.has(key)) blocked.delete(key);
        for (const key of down) {
          if (blocked.has(key)) continue;
          held.add(key);
          if (!last?.down.has(key)) tapped.add(key);
        }
        history.set(pad.index, {id: pad.id, down, blocked});
      }
      this.history = history;
      this.mode = mode;
      if (mode !== playMode) {
        this.send(new Set());
        if (mode === titleMode) titleInput(tapped);
        else if (mode) menuInput(mode, tapped);
      } else if (tapped.has('pause') || tapped.has('journal')) {
        this.send(new Set());
        if (tapped.has('pause')) this.onPause?.();
        else this.onJournal?.();
      } else if (tapped.has('study') && this.onStudy?.()) {
        this.send(new Set());
      } else this.send(held);
    }

    destroy() {
      this.playing = false;
      this.reset();
      window.removeEventListener('gamepadconnected', this.connect);
      window.removeEventListener('gamepaddisconnected', this.connect);
      window.removeEventListener('blur', this.blur);
      window.removeEventListener('focus', this.focus);
      document.removeEventListener('visibilitychange', this.visibility);
    }
  }

  window.TrailPad = TrailPad;
})();
