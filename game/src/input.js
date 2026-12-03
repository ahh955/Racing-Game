const DRIVE_KEYS = new Set(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space']);

export function bindInput(onPause, onBlur, acceptsDrive) {
  const down = new Set();
  addEventListener('keydown', event => {
    if (event.code === 'Escape' || event.code === 'KeyP') {
      if (!event.repeat && onPause()) event.preventDefault();
      return;
    }
    if (!DRIVE_KEYS.has(event.code) || !acceptsDrive()) return;
    event.preventDefault();
    down.add(event.code);
  });
  addEventListener('keyup', event => down.delete(event.code));
  addEventListener('blur', () => {
    down.clear();
    onBlur();
  });
  return {
    sample: () => ({
      steer: Number(down.has('ArrowRight') || down.has('KeyD')) - Number(down.has('ArrowLeft') || down.has('KeyA')),
      throttle: down.has('ArrowUp') || down.has('KeyW'),
      brake: down.has('ArrowDown') || down.has('KeyS'),
      drift: down.has('Space'),
    }),
    clear: () => down.clear(),
  };
}

export function createSound() {
  let context;
  let motor;
  let output;
  let enabled = false;
  const notes = { tick: [322,.09], go: [655,.18], coin: [970,.10], boost: [490,.27], drift: [530,.19], hit: [84,.23], near: [730,.16], weather: [228,.35], finish: [880,.45] };
  return {
    async toggle() {
      try {
        if (!context) {
          if (!window.AudioContext) return false;
          context = new AudioContext();
          motor = context.createOscillator();
          motor.type = 'triangle';
          output = context.createGain();
          output.gain.value = 0;
          motor.connect(output).connect(context.destination);
          motor.start();
        }
        if (!enabled) await context.resume();
        enabled = !enabled;
        if (!enabled) output.gain.setTargetAtTime(0, context.currentTime, .08);
      } catch {
        enabled = false;
      }
      return enabled;
    },
    engine(speed, racing, boost) {
      if (!enabled) return;
      const now = context.currentTime;
      motor.frequency.setTargetAtTime(48 + speed * 2.2 + (boost ? 17 : 0), now, .075);
      output.gain.setTargetAtTime(racing ? .030 + speed * .00032 : 0, now, .08);
    },
    effect(name) {
      if (!enabled || !notes[name]) return;
      const [pitch, duration] = notes[name];
      const now = context.currentTime;
      const chime = context.createOscillator();
      const gain = context.createGain();
      chime.type = name === 'hit' || name === 'boost' ? 'sawtooth' : 'sine';
      chime.frequency.setValueAtTime(pitch, now);
      chime.frequency.exponentialRampToValueAtTime(pitch * (name === 'hit' ? .46 : 1.55), now + duration);
      gain.gain.setValueAtTime(.001, now);
      gain.gain.exponentialRampToValueAtTime(.13, now + .015);
      gain.gain.exponentialRampToValueAtTime(.001, now + duration);
      chime.connect(gain).connect(context.destination);
      chime.start(now);
      chime.stop(now + duration + .02);
    },
  };
}
