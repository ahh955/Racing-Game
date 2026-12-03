import { CARS, RIVALS, WEATHER } from './config.js';
import { clamp, lerp, noise, wrap } from './random.js';
import { buildTrack } from './track.js';

export function createWorld({ track = 0, laps = 3, car = 0, seed = 1 } = {}) {
  const route = buildTrack(track, seed);
  const total = route.closed ? laps : 1;
  return {
    route, car: CARS[car], total, finish: route.length * total, countdown: 3, go: 0, time: 0, clock: 0, lap: 1, lapTimes: [], lapStart: 0,
    weather: 0, weatherTimer: 0, position: route.closed ? 6 : 1, finished: false, coins: 0, points: 0, boosts: 0, drifts: 0, nearMisses: 0,
    player: { distance: -29, lane: 1.65, speed: 0, lateral: 0, steer: 0, boost: 0, spin: 0, drift: false, charge: 0 },
    rivals: route.closed ? RIVALS.map((model, index) => ({ model, distance: -7 - index * 4.2, lane: index % 2 ? 2.1 : -2.1, speed: 0, near: -10, hit: -10 })) : [],
    consumed: new Set(), marks: [], events: [], toast: null,
  };
}

function announce(world, text, type) {
  world.toast = { text, type, life: 1.32 };
  world.events.push(type);
}

function driftExit(world) {
  const player = world.player;
  if (player.charge > .24 && !player.spin) {
    player.boost = Math.max(player.boost, .42 + player.charge * .5);
    world.drifts++;
    announce(world, 'DRIFT EXIT / BOOST', 'drift');
  }
  player.charge = 0;
}

function skid(world, type) {
  const { player, marks } = world;
  if (marks.length && marks.at(-1).distance + 1.3 > player.distance) return;
  marks.push({ distance: player.distance, lane: player.lane, type });
  if (marks.length > 230) marks.shift();
}

function advancePlayer(world, dt, input) {
  const { route, player, car } = world;
  const condition = WEATHER[world.weather];
  const curve = route.curve(player.distance + 3);
  const { width } = route.at(player.distance);
  const offRoad = Math.abs(player.lane) > width - .42;
  player.boost = Math.max(0, player.boost - dt);
  player.spin = Math.max(0, player.spin - dt);
  const canDrift = input.drift && Math.abs(input.steer) > .12 && player.speed > 16 && !player.spin;
  if (player.drift && !canDrift) driftExit(world);
  player.drift = canDrift;
  if (canDrift) {
    player.charge = Math.min(1, player.charge + dt * (Math.abs(curve) > .0025 ? 1.4 : .48));
    skid(world, 'drift');
  } else if (player.spin) skid(world, 'spin');
  const corner = Math.min(1, Math.abs(curve) * 37);
  const drive = input.throttle ? car.acceleration * (1 - .49 * Math.min(1, player.speed / car.max)) : -3.5;
  const limit = (offRoad ? 18 : car.max * (1 - corner * (world.weather === 1 ? .30 : .18))) + Boolean(player.boost) * 12;
  player.speed = clamp(player.speed + (drive - (input.brake ? 25 : 0) + (player.boost ? 17 : 0) - Math.max(0, player.speed - limit) * 3.6 - (offRoad ? 9 : 0) - (player.spin ? 8 : 0)) * dt, 0, car.max + 15);
  const steer = player.spin ? Math.sin(player.spin * 13) * .85 : input.steer;
  player.steer = lerp(player.steer, steer, Math.min(1, dt * 8));
  const motion = Math.min(1, player.speed / 12);
  const steerVelocity = player.steer * motion * (7.5 + player.speed * .074) * car.handling * (canDrift ? 1.23 : 1);
  const push = clamp(curve * player.speed * player.speed * .24 / condition.grip, -8.6, 8.6);
  player.lateral = lerp(player.lateral, steerVelocity - push * (canDrift ? .57 : 1), Math.min(1, dt * (canDrift ? 3.1 : 7.4) * condition.grip));
  player.lane += player.lateral * dt;
  const verge = width + (route.at(player.distance).section === 'bridge' ? .38 : 1.65);
  if (Math.abs(player.lane) > verge) {
    player.lane = Math.sign(player.lane) * verge;
    if (Math.abs(player.lateral) > 2.4 && player.speed > 18) {
      player.speed *= .79;
      announce(world, 'RAIL SCRAPE', 'hit');
    }
    player.lateral *= -.22;
  }
  player.distance += player.speed * dt;
}

function checkItems(world, previous) {
  const { route, player } = world;
  if (player.distance < 0) return;
  const copy = Math.floor(player.distance / route.length);
  for (const item of route.items) {
    const distance = item.distance + copy * route.length;
    const id = item.id + copy * route.items.length;
    if (distance < previous - 1.25 || distance > player.distance + 1.25 || world.consumed.has(id)) continue;
    const gap = Math.abs(item.lane - player.lane);
    if (gap > ({ coin: 1.22, boost: 1.62, oil: 1.19, bale: 1.23 })[item.kind]) continue;
    world.consumed.add(id);
    if (item.kind === 'coin') {
      world.coins++;
      world.points += 100;
      announce(world, '+100 / TEA TOKEN', 'coin');
    } else if (item.kind === 'boost') {
      player.boost = Math.max(player.boost, 1.35);
      world.boosts++;
      announce(world, 'BOOST STRIP', 'boost');
    } else {
      player.speed *= item.kind === 'oil' ? .63 : .52;
      player.spin = .85;
      player.charge = 0;
      announce(world, item.kind === 'oil' ? 'OIL SLICK / SPIN' : 'HAY BALE / IMPACT', 'hit');
    }
  }
}

function advanceRivals(world, dt) {
  const { player, route } = world;
  for (const [index, rival] of world.rivals.entries()) {
    if (rival.distance >= world.finish) continue;
    const { model } = rival;
    const curve = route.curve(rival.distance + 9);
    const gap = rival.distance - player.distance;
    const late = clamp((rival.distance / world.finish - .38) / .62, 0, 1);
    const wave = Math.sin(rival.distance / (34 + index * 5) + index * 1.7);
    const target = model.pace + model.finish * late + wave * 1.2 + (index === 0 ? 3.3 * Math.exp(-world.time / 9) : 0) - Math.min(8, Math.abs(curve) * (world.weather === 1 ? 250 : 170));
    rival.speed = Math.min(rival.speed + model.launch * dt, lerp(rival.speed, target, 1 - Math.exp(-dt * 2.2)) + model.launch * dt * .18);
    let lane = model.lane + wave * (index === 4 ? 1.48 : .64) + clamp(curve * 67, -1, 1);
    if (index === 2 && gap > 3 && gap < 24) lane = clamp(player.lane, -3.15, 3.15);
    const width = route.at(rival.distance).width;
    rival.lane = lerp(rival.lane, clamp(lane, -width + 1, width - 1), dt * (index === 2 ? 1.75 : 1.13));
    rival.distance += rival.speed * dt;
    const lateral = Math.abs(rival.lane - player.lane);
    if (Math.abs(gap) < 2.35 && lateral < 1.17 && player.speed > 9 && world.time - rival.hit > 1.5) {
      rival.hit = world.time;
      player.speed *= .82;
      player.lateral += player.lane < rival.lane ? -2.2 : 2.2;
      announce(world, 'RIVAL CONTACT', 'hit');
    } else if (Math.abs(gap) < 2 && lateral >= 1.17 && lateral < 2.65 && player.speed > rival.speed + 1.5 && world.time - rival.near > 6) {
      rival.near = world.time;
      world.nearMisses++;
      world.points += 50;
      announce(world, '+50 / NEAR MISS', 'near');
    }
  }
  world.position = 1 + world.rivals.filter(rival => rival.distance >= player.distance).length;
}

export function stepWorld(world, dt, input) {
  world.clock += dt;
  world.events.length = 0;
  if (world.finished) return;
  if (world.countdown > 0) {
    const before = Math.ceil(world.countdown);
    world.countdown = Math.max(0, world.countdown - dt);
    if (Math.ceil(world.countdown) !== before) world.events.push(world.countdown ? 'tick' : 'go');
    if (!world.countdown) world.go = .75;
    return;
  }
  world.go = Math.max(0, world.go - dt);
  world.weatherTimer = Math.max(0, world.weatherTimer - dt);
  if (world.toast) world.toast.life -= dt;
  const previous = world.player.distance;
  advancePlayer(world, dt, input);
  checkItems(world, previous);
  const finish = world.player.distance >= world.finish;
  const elapsed = finish ? dt * clamp((world.finish - previous) / (world.player.distance - previous), 0, 1) : dt;
  world.time += elapsed;
  if (finish) world.player.distance = world.finish;
  advanceRivals(world, elapsed);
  if (finish) {
    world.lapTimes.push(world.time - world.lapStart);
    world.finished = true;
    world.events.push('finish');
    return;
  }
  const distance = Math.max(0, world.player.distance);
  if (world.route.closed && distance >= world.lap * world.route.length) {
    const crossing = world.time - dt * (distance - world.lap * world.route.length) / (distance - previous);
    world.lapTimes.push(crossing - world.lapStart);
    world.lapStart = crossing;
    world.lap++;
  }
  const weather = world.route.closed ? world.lap - 1 : Math.min(2, Math.floor(distance / world.finish * 3));
  if (weather !== world.weather) {
    world.weather = weather;
    world.weatherTimer = 2.25;
    world.events.push('weather');
  }
}

export function pilot(world) {
  const { player, route } = world;
  const local = route.closed ? wrap(player.distance, route.length) : player.distance;
  const width = route.at(player.distance + 15).width;
  const upcoming = route.items.filter(item => item.distance > local - 2 && item.distance < local + 47);
  let target = player.distance < 25 ? 1.65 : (noise(Math.floor(player.distance / 77) + 9) - .5) * 2.0;
  const pickup = upcoming.find(item => item.kind === 'boost' || item.kind === 'coin');
  if (pickup) target = pickup.lane;
  const hazard = upcoming.find(item => (item.kind === 'oil' || item.kind === 'bale') && item.distance - local < 20 && Math.abs(item.lane - target) < 2.15);
  if (hazard) target = hazard.lane + (hazard.lane > 0 ? -2.8 : 2.8);
  const rival = world.rivals.find(other => other.distance > player.distance && other.distance < player.distance + 9 && Math.abs(other.lane - target) < 1.35);
  if (rival && (!pickup || pickup.distance - local > 11)) target = rival.lane + (rival.lane > 1.5 ? -1 : 1) * 1.95;
  target = clamp(target, -width + 1.28, width - 1.28);
  const curve = route.curve(player.distance + 2);
  const correction = clamp(curve * player.speed * player.speed * .24 / WEATHER[world.weather].grip, -8.6, 8.6) / (8 + player.speed * .08);
  const steer = clamp((target - player.lane) * .53 - player.lateral * .075 + correction, -1, 1);
  return { throttle: true, brake: false, steer, drift: Math.abs(curve) > .010 && Math.abs(steer) > .43 };
}
