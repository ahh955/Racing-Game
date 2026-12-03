import { HEIGHT, WIDTH } from './config.js';
import { box, ellipse, glow, gradient, line, shape } from './ink.js';
import { clamp, noise, wrap } from './random.js';

function clipRoad(ctx, segments) {
  ctx.beginPath();
  for (const [near, far] of segments) {
    ctx.moveTo(near.x - near.half, near.y + .25);
    ctx.lineTo(near.x + near.half, near.y + .25);
    ctx.lineTo(far.x + far.half, far.y - .25);
    ctx.lineTo(far.x - far.half, far.y - .25);
    ctx.closePath();
  }
  ctx.clip();
}

function trail(ctx, scene, start, end, step, crossSection, stops) {
  if (end - start < 2) return;
  const left = [];
  const right = [];
  const count = Math.ceil((end - start) / step);
  for (let index = 0; index <= count; index++) {
    const distance = start + (end - start) * index / count;
    const [lane, spread] = crossSection(distance);
    const pose = scene.project(distance, lane);
    left.push([pose.x - pose.scale * spread, pose.y]);
    right.unshift([pose.x + pose.scale * spread, pose.y]);
  }
  const [, bottom] = left[0];
  const [, top] = right[0];
  if (Math.abs(bottom - top) < .5) return;
  const fill = ctx.createLinearGradient(0, bottom, 0, top);
  for (const [offset, color] of stops) fill.addColorStop(offset, color);
  shape(ctx, fill, [...left, ...right]);
}

function beam(ctx, scene, vehicle, trackCurve, side, endOfView) {
  const start = Math.max(scene.origin + 3, vehicle.distance + 1.6);
  const end = Math.min(endOfView, vehicle.distance + 65);
  if (end <= start) return;
  const lamp = side * 1.08;
  const aim = (vehicle.steer || 0) * .048 - trackCurve * 3.9;
  const section = (distance, width) => {
    const reach = distance - vehicle.distance;
    const lane = vehicle.lane + lamp + clamp(reach * aim, -3.8, 3.8) + side * reach * .022;
    return [lane, .30 + Math.min(reach * width, 7.2)];
  };
  trail(ctx, scene, start, end, 3, distance => section(distance, .24),
    [[0, '#ffcf8164'], [.22, '#ffd68c58'], [.55, '#ffd48c27'], [1, '#ffc27700']]);
  trail(ctx, scene, start, end, 3, distance => section(distance, .104),
    [[0, '#fff4c388'], [.18, '#ffe7b385'], [.46, '#ffdfab43'], [1, '#ffdfab00']]);
}

function mirrorPatches(ctx, scene, world, endOfView) {
  const glaze = gradient(ctx, 0, 294, 0, 695, ['#d3e7de14', '#91c7c818', '#a1d0d230', '#6796ad08']);
  box(ctx, glaze, 0, 0, WIDTH, HEIGHT);
  for (let distance = Math.ceil((scene.origin + 7) / 7) * 7; distance < endOfView - 7; distance += 7) {
    const key = Math.floor(distance * 9) + world.route.seed * 761;
    if (noise(key + 4) < .25) continue;
    const middle = distance + noise(key + 2) * 3.3;
    const lane = (noise(key) - .5) * world.route.at(middle).width * 1.75;
    const length = 2 + noise(key + 3) * 5.1;
    const width = .28 + noise(key + 1) * 1.65;
    const near = scene.project(middle, lane - width * .3);
    const center = scene.project(middle + length * .36, lane);
    const far = scene.project(middle + length, lane + width * .2);
    if (near.y < 290 || near.y > HEIGHT + 15 || near.y > near.clip + .8) continue;
    const color = gradient(ctx, 0, far.y, 0, near.y, ['#bfdedb00', '#b5e0df38', '#79b3c45f', '#91cbd116']);
    shape(ctx, color, [[near.x - near.scale * width * .8,near.y],[near.x + near.scale * width * .62,near.y],
      [center.x + center.scale * width,center.y],[far.x + far.scale * width * .4,far.y],
      [far.x - far.scale * width * .53,far.y],[center.x - center.scale * width,center.y]]);
    if (near.scale > 9) {
      line(ctx, '#def6eb42', .9, [[near.x - near.scale * width * .64,near.y - 1],[near.x - near.scale * width * .14,near.y - .64]]);
    }
  }
}

function tailReflection(ctx, scene, vehicle, model, endOfView, boost) {
  const spread = model.kind === 'bike' ? [0] : [-1, 1];
  const offset = model.kind === 'truck' ? 2.8 : 2.6;
  const start = Math.max(scene.origin + 3, vehicle.distance - 12);
  const end = Math.min(endOfView, vehicle.distance + .75);
  for (const side of spread) {
    const section = (distance, width) => {
      const noiseKey = Math.round(distance * 5) + Number(model.number) * 97;
      const lane = vehicle.lane + side * offset + (noise(noiseKey) - .5) * .32;
      return [lane, width * (.43 + noise(noiseKey + 1) * .7)];
    };
    trail(ctx, scene, start, end, 1.25, distance => section(distance, 1.09),
      [[0, '#fe7c6500'], [.23, '#fe776a18'], [.62, '#ff866553'], [1, '#ffb38a8a']]);
    trail(ctx, scene, start + 2, end, 1.1, distance => section(distance, .31),
      [[0, '#ffa08400'], [.41, '#ffa08434'], [1, '#ffd39db0']]);
  }
  if (boost) {
    trail(ctx, scene, start, end, 2, () => [vehicle.lane, .52],
      [[0, '#7bf8e900'], [.58, '#7bf8e942'], [1, '#8bffeb8f']]);
  }
}

function surfaceRain(ctx, scene, world, endOfView) {
  const { clock, player } = world;
  for (let drop = 0; drop < 45; drop++) {
    const key = drop * 37 + 79;
    const age = wrap(clock * (1.7 + noise(key + 1)) + noise(key + 2), 1);
    const distance = scene.origin + 9 + noise(key) ** 2 * (endOfView - scene.origin - 9);
    const lane = (noise(key + 3) - .5) * 14;
    const pose = scene.project(distance, lane);
    if (age > .77 || pose.y > HEIGHT || pose.y > pose.clip + .7) continue;
    const radius = clamp(pose.scale * (.04 + age * .13), .55, 8);
    const rise = radius * (.5 + noise(key + 4));
    ctx.globalAlpha = (1 - age) * .70;
    ellipse(ctx, '#badce16d', pose.x, pose.y, radius, radius * .28);
    if (age < .47 && radius > 1.6) {
      line(ctx, '#f0ffffb0', .8, [[pose.x - radius * .65,pose.y - rise],[pose.x,pose.y],[pose.x + radius * .72,pose.y - rise * 1.18]]);
    }
  }
  ctx.globalAlpha = 1;
  if (player.speed < 8) return;
  const foreground = gradient(ctx, 0, HEIGHT - 80, 0, HEIGHT, ['#a7d1dc00', '#b7d9e324']);
  box(ctx, foreground, 0, HEIGHT - 80, WIDTH, 80);
}

export function roadWeather(ctx, scene, world, segments) {
  if (!world.weather || !segments.length) return;
  const { player, rivals, route } = world;
  const endOfView = segments[0][1].distance;
  ctx.save();
  clipRoad(ctx, segments);
  if (world.weather === 1) {
    mirrorPatches(ctx, scene, world, endOfView);
    for (const rival of rivals) tailReflection(ctx, scene, rival, rival.model, endOfView, false);
    tailReflection(ctx, scene, player, world.car, endOfView, player.boost);
    surfaceRain(ctx, scene, world, endOfView);
  } else {
    ctx.globalCompositeOperation = 'screen';
    for (const driver of [...rivals, player]) {
      if (driver.distance + 65 < scene.origin + 4 || driver.distance > endOfView) continue;
      const model = driver.model || world.car;
      const curve = route.curve(driver.distance + 7);
      for (const side of model.kind === 'bike' ? [0] : [-1, 1]) beam(ctx, scene, driver, curve, side, endOfView);
    }
  }
  ctx.restore();
}

export function vehicleShadow(ctx, pose, size, model, weather, angle) {
  const width = size * (model.kind === 'bike' ? 23 : 53);
  const cast = weather === 0 ? -1 : weather === 2 ? -1.35 : -.24;
  const direction = cast * (.75 + (WIDTH * .52 - pose.x) / WIDTH) + angle * .25;
  const x = pose.x + width * direction * .40;
  const y = pose.y + size * (weather === 1 ? 3.2 : 7.5);
  glow(ctx, x, y, width * (weather === 2 ? 1.46 : 1.24), size * (weather === 1 ? 7 : 12),
    [[0, '#101b27a3'], [.54, '#15233167'], [1, '#15233100']]);
  ellipse(ctx, '#0c1b27a4', pose.x + angle * width * .13, pose.y + size * 1.8, width * .91, size * 4.75);
  for (const side of model.kind === 'bike' ? [0] : [-1, 1]) {
    const wheel = side * width * .79;
    ellipse(ctx, '#0b1a24b3', pose.x + wheel, pose.y + size * 4.05, size * 10.3, size * 3.15);
    if (weather !== 0) {
      glow(ctx, pose.x + wheel, pose.y - size * 17, size * 13, size * 8,
        [[0, '#fe686c5c'], [.56, '#f0686e29'], [1, '#f0686e00']]);
    }
  }
}

export function tireWake(ctx, pose, size, driver, model, world, angle = 0) {
  const wet = world.weather === 1;
  const skid = Boolean(driver.drift || driver.spin);
  const verge = Math.abs(driver.lane) > pose.width - .65;
  if (driver.speed < 8 || (!wet && !skid && world.weather !== 0)) return;
  const wheels = model.kind === 'bike' ? [0] : [-1, 1];
  const amount = wet ? 20 : skid ? 15 : verge ? 13 : 5;
  const speed = clamp(driver.speed / 42, .23, 1.34);
  const color = wet ? '#bbdde9' : skid ? '#ccd6d3' : '#d8bd91';
  const seed = Number(model.number) * 2753;
  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.scale(size, size);
  for (const side of wheels) {
    const center = side * 41;
    if (size > .40) {
      glow(ctx, center + side * 6, 5.1, wet ? 19 : 14, wet ? 11 : 7.5,
        [[0, wet ? '#bbdce75c' : skid ? '#c9d4d43a' : '#c9ad802b'], [1, `${color}00`]]);
    }
    for (let particle = 0; particle < amount; particle++) {
      const key = seed + particle * 7 + side * 13;
      const age = wrap(world.clock * (wet ? 2.15 : 1.42) + noise(key), 1);
      const spread = 3 + age * (5 + noise(key + 1) * (wet ? 22 : 18));
      const x = center + (side * spread * .59 + (noise(key + 2) - .46) * spread) * speed - angle * age * 12;
      const y = 3 + age * (8 + noise(key + 3) * 14) - Math.sin(age * Math.PI) * (5 + noise(key + 4) * 14);
      const weight = wet ? .68 : skid ? .49 : verge ? .38 : .22;
      ctx.globalAlpha = (1 - age) ** 1.5 * weight * speed;
      if (wet && particle % 3 === 0) {
        line(ctx, '#d9f2f6', .45 + noise(key + 5) * .54, [[x - side * 2,y + 2],[x,y],[x + side * 1.2,y - 2 - age * 3]]);
      } else {
        ellipse(ctx, color, x, y, (wet ? .8 : 1.8) + age * spread * .35, .6 + age * (wet ? 3.15 : 5.2));
      }
    }
  }
  ctx.restore();
}

function rain(ctx, clock) {
  box(ctx, gradient(ctx, 0, 110, 0, 540, ['#92a7c00a', '#adced822', '#b3d8e200']), 0, 0, WIDTH, HEIGHT);
  const layers = [
    [101, 6, .61, '#d2eaff44', 424],
    [82, 12, .94, '#e2f3fe5e', 641],
    [31, 22, 1.28, '#d4f2ff64', 857],
  ];
  for (const [layer, [count, length, width, color, speed]] of layers.entries()) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    for (let drop = 0; drop < count; drop++) {
      const key = drop * 27 + layer * 422;
      const streak = length * (.66 + noise(key + 3) * .8);
      const x = wrap(noise(key + 1) * WIDTH - clock * speed * .30, WIDTH);
      const y = wrap(noise(key + 2) * HEIGHT + clock * (speed + drop % 5 * 62), HEIGHT);
      ctx.moveTo(x, y);
      ctx.lineTo(x - streak * .36, y + streak);
    }
    ctx.stroke();
  }
}

export function motionWeather(ctx, world) {
  const { clock, player } = world;
  if (world.weather === 1) rain(ctx, clock);
  if (player.speed <= 39 && !player.boost) return;
  for (let streak = 0; streak < 22; streak++) {
    const side = streak % 2 ? 1 : -1;
    const age = wrap(clock * 2.5 + noise(streak + 33), 1);
    const x = WIDTH / 2 + side * (365 + noise(streak * 19) * 194) * (.74 + age * .69);
    const y = 354 + (75 + noise(streak * 31) * 198) * (.42 + age * .82);
    const fill = player.boost ? '#b8fff095' : world.weather === 1 ? '#d0ebff52' : '#fff0be50';
    line(ctx, fill, .82 + age * 1.22, [[x,y],[x + side * (17 + age * 45),y + 9 + age * 24]]);
  }
}
