import { STEP } from './config.js';
import { clamp } from './random.js';
import { createWorld, pilot, stepWorld } from './world.js';

export const SHOTS = new Set(['menu', 'garage', 'race', 'results']);

function cameraCar(world) {
  const control = pilot(world);
  const defender = world.rivals[2];
  const gap = defender.distance - world.player.distance;
  const wanted = clamp(defender.speed + (gap - 21) * .69, 12, 53);
  const local = world.player.distance - world.route.length;
  const cameraLine = local > 318 && local < 349;
  const steer = cameraLine ? clamp((3.7 - world.player.lane) * .72 - world.player.lateral * .10 - .39, -1, 1) : control.steer;
  return { ...control, steer, throttle: world.player.speed < wanted, brake: world.player.speed > wanted + 1.8 };
}

export function stageShot(name, seed) {
  const world = createWorld({ seed });
  const driving = name === 'race' || name === 'results';
  const limit = Math.round((driving ? 160 : 1.25) / STEP);
  for (let index = 0; index < limit; index++) {
    stepWorld(world, STEP, name === 'race' ? cameraCar(world) : pilot(world));
    if (name === 'race' && world.lap === 2 && world.player.distance >= world.route.length + 348) break;
    if (world.finished) break;
  }
  if ((name === 'race' && world.lap !== 2) || (name === 'results' && !world.finished)) throw new Error(`Could not stage ${name}`);
  return world;
}
