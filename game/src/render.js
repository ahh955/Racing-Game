import { HEIGHT, WEATHER, WIDTH } from './config.js';
import { motionWeather, roadWeather, tireWake, vehicleShadow } from './atmosphere.js';
import { rearCar } from './cars.js';
import { box, ellipse, glow, gradient, line, shape } from './ink.js';
import { barrier, chevron, crowd, daylightGlare, estateSign, gate, panorama, pavilion, pennant, teaBush, tree } from './scenery.js';
import { clamp, lerp, noise, wrap } from './random.js';

const NEAR = 14;
const FAR = 304;
const SLICE = 2.5;
const FOCAL = 605;
const COURSE_INK = [
  { terrace: ['#214a3d', '#4b784e', '#658e56', '#719450', '#b6bf75'], gravel: '#aa9873', curb: ['#eddec0', '#c85b43'], line: '#f6e2ad', grain: '#f3e4b839' },
  { terrace: ['#1d4148', '#3b6c61', '#4c8072', '#4a7363', '#91ad85'], gravel: '#76877b', curb: ['#d5e1d8', '#bc5950'], line: '#e3f0e5', grain: '#d6ede83a' },
  { terrace: ['#172f3b', '#315856', '#415d60', '#3f6258', '#829075'], gravel: '#6b6c64', curb: ['#dbc7a5', '#98605a'], line: '#fae2ad', grain: '#d6c1a132' },
];
const PROP_SIZE = {
  gate: .068, house: .14, tree: .105, flag: .078, tea: .077, turn: .061, lamp: .09,
  coin: .061, bale: .061, crowd: .074, barrier: .069, sign: .073,
};

function camera(world, mode) {
  const { route, player } = world;
  const cover = mode === 'menu';
  const origin = player.distance - NEAR;
  const screenX = cover ? 912 : WIDTH / 2;
  const horizon = cover ? 300 : 299;
  const elevation = route.at(player.distance).h + (cover ? 6.7 : 6.35);
  const cameraLane = cover ? player.lane * .37 : player.lane * .70;
  const rows = [];
  let bend = 0;
  let lateral = 0;
  let floor = HEIGHT + 2;
  for (let depth = 0; depth <= FAR + SLICE; depth += SLICE) {
    const distance = origin + depth;
    const pose = route.at(distance);
    const scale = FOCAL / Math.max(.5, depth);
    if (depth > 0) {
      bend = clamp(bend + route.curve(distance) * SLICE * .54, -.87, .87);
      lateral += bend * SLICE;
    }
    const x = screenX + (lateral - cameraLane) * scale - (cover ? Math.min(1, depth / 240) * 74 : 0);
    const y = horizon + (elevation - pose.h) * scale;
    const clip = floor;
    if (depth > SLICE) floor = Math.min(floor, y);
    rows.push({ x, y, scale, clip, width: pose.width, half: pose.width * scale, section: pose.section, distance });
  }
  function project(distance, lane = 0) {
    const depth = distance - origin;
    const offset = clamp(depth / SLICE, 0, rows.length - 1.001);
    const start = rows[Math.floor(offset)];
    const end = rows[Math.floor(offset) + 1];
    const fraction = offset % 1;
    const scale = FOCAL / Math.max(.5, depth);
    return {
      depth, scale, x: lerp(start.x, end.x, fraction) + scale * lane, y: lerp(start.y, end.y, fraction),
      clip: start.clip, width: lerp(start.width, end.width, fraction), section: start.section,
    };
  }
  return { rows, project, origin, shift: bend * -108 + (cover ? 45 : -45) };
}

function ribbon(ctx, fill, near, far, low, high, farLow = low, farHigh = high) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(near.x + near.half * low, near.y);
  ctx.lineTo(near.x + near.half * high, near.y);
  ctx.lineTo(far.x + far.half * farHigh, far.y - .24);
  ctx.lineTo(far.x + far.half * farLow, far.y - .24);
  ctx.closePath();
  ctx.fill();
}

function sideBand(ctx, fill, near, far, side, low, high, farLow = low, farHigh = high) {
  if (side === 1) ribbon(ctx, fill, near, far, low, high, farLow, farHigh);
  else ribbon(ctx, fill, near, far, -high, -low, -farHigh, -farLow);
}

function visibleSegments(rows) {
  const segments = [];
  for (let index = rows.length - 2; index > 0; index--) {
    const near = rows[index];
    const far = rows[index + 1];
    if (far.y >= near.clip || near.y <= far.y || far.y > HEIGHT || near.y < 0) continue;
    const bottom = Math.min(near.y, near.clip, HEIGHT + 1);
    if (bottom === near.y) segments.push([near, far]);
    else {
      const part = (bottom - far.y) / (near.y - far.y);
      segments.push([{
        ...near, y: bottom, x: lerp(far.x, near.x, part), half: lerp(far.half, near.half, part),
        scale: lerp(far.scale, near.scale, part), distance: lerp(far.distance, near.distance, part),
      }, far]);
    }
  }
  return segments;
}

function terraceOffset(distance, side, row) {
  return 1.32 + row * .63 + row * row * .018 + Math.sin(distance / 27 + row * .42 + side) * (.105 + row * .023)
    + Math.cos(distance / 13 + row * .90) * .034;
}

function fieldRows(ctx, near, far, ink, weather, seed) {
  const terrain = near.section;
  const bridge = terrain === 'bridge';
  const key = Math.round(far.distance * 4) + seed * 61;
  const floor = bridge ? ink.terrace[0] : weather.field[0];
  box(ctx, floor, 0, far.y - .24, WIDTH, near.y - far.y + .45);
  if (terrain === 'tea' || terrain === 'hairpin') {
    const [dirt, leaf, young, old, tip] = ink.terrace;
    for (const side of [-1, 1]) {
      for (let row = 0; row < 8; row++) {
        const offset = terraceOffset(near.distance, side, row);
        const distant = terraceOffset(far.distance, side, row);
        const width = .42 + row * .028;
        const lengthwise = noise(key + row * 41 + side * 7);
        sideBand(ctx, dirt, near, far, side, offset - .06, offset + width + .06, distant - .06, distant + width + .06);
        sideBand(ctx, [leaf, old, young][row % 3], near, far, side, offset, offset + width * .88, distant, distant + width * .88);
        if (row % 3 !== 1 || lengthwise > .63) {
          const gleam = .025 + lengthwise * .049;
          sideBand(ctx, tip, near, far, side, offset + .12, offset + .12 + gleam, distant + .12, distant + .14 + gleam);
        }
      }
    }
  } else if (terrain === 'village') {
    for (const side of [-1, 1]) {
      sideBand(ctx, '#776e5275', near, far, side, 1.12, 1.43);
      sideBand(ctx, '#c9b28648', near, far, side, 1.15, 1.31);
      sideBand(ctx, '#c6d09524', near, far, side, 1.58, 2.4);
    }
  }
}

function asphaltFlecks(ctx, near, far, ink, key) {
  if (near.scale < 7 || near.y - far.y < 1.2) return;
  ctx.beginPath();
  ctx.strokeStyle = ink.grain;
  ctx.lineWidth = Math.min(1.25, near.scale * .041);
  for (let fleck = 0; fleck < 13; fleck++) {
    const dust = key + fleck * 11;
    const depth = noise(dust);
    const lane = noise(dust + 1) * 1.91 - .95;
    const x = lerp(near.x + lane * near.half, far.x + lane * far.half, depth);
    const y = lerp(near.y, far.y, depth);
    const dash = Math.min(9, near.scale * (.028 + noise(dust + 2) * .13));
    ctx.moveTo(x, y);
    ctx.lineTo(x + dash, y - dash * .19);
  }
  ctx.stroke();
}

function bridgeRail(ctx, near, far, side, stripe, night) {
  const offset = side * 1.15;
  const nearX = near.x + near.half * offset;
  const farX = far.x + far.half * offset;
  const nearY = near.y - near.scale * .88;
  const farY = far.y - far.scale * .88;
  const stroke = clamp(near.scale * .092, 1, 9);
  if (wrap(stripe, 4) === 0) {
    line(ctx, '#263e43', stroke * 1.8, [[nearX,near.y],[nearX,nearY]]);
    line(ctx, night ? '#ffcf85' : '#a8b2a1', stroke * .54, [[nearX - 1,near.y - 2],[nearX - 1,nearY]]);
  }
  line(ctx, '#2c434b', stroke * 1.28, [[farX,farY + 1],[nearX,nearY + 1]]);
  line(ctx, night ? '#e8ac77' : '#bacac0', stroke * .73, [[farX,farY],[nearX,nearY]]);
  line(ctx, '#9da6a2', stroke * .6, [[farX,far.y - far.scale * .46],[nearX,near.y - near.scale * .46]]);
}

function roadSurface(ctx, segments, world, weather) {
  const ink = COURSE_INK[world.weather];
  const night = world.weather === 2;
  for (const [near, far] of segments) fieldRows(ctx, near, far, ink, weather, world.route.seed);
  for (const [near, far] of segments) {
    const distance = (near.distance + far.distance) * .5;
    const stripe = Math.floor(distance / SLICE);
    const curb = wrap(Math.floor(distance / 5), 2);
    const bridge = near.section === 'bridge';
    const village = near.section === 'village';
    ribbon(ctx, bridge ? '#516268' : ink.gravel, near, far, -1.155, 1.155);
    ribbon(ctx, weather.road[0], near, far, -1.003, 1.003);
    ribbon(ctx, world.weather === 1 ? '#a7c6cd1f' : '#c4bdad13', near, far, -.30, .30);
    for (const side of [-1, 1]) {
      sideBand(ctx, '#122e3929', near, far, side, .31, .50);
      sideBand(ctx, '#122e3922', near, far, side, .70, .82);
      sideBand(ctx, '#17293095', near, far, side, .968, 1.102);
      sideBand(ctx, ink.curb[curb], near, far, side, .981, 1.083);
      sideBand(ctx, curb ? '#f8b085a0' : '#fff8dca5', near, far, side, 1.046, 1.077);
      sideBand(ctx, '#3042464a', near, far, side, 1.082, 1.156);
      sideBand(ctx, weather.line, near, far, side, .934, .951);
      if (village) sideBand(ctx, '#e7d4a34e', near, far, side, 1.14, 1.18);
      if (bridge) bridgeRail(ctx, near, far, side, stripe, night);
      else if (night && wrap(stripe, 3) === 0) {
        const x = near.x + near.half * side * 1.063;
        ellipse(ctx, '#ffc58982', x, near.y, Math.max(1, near.scale * .105), Math.max(.45, near.scale * .033));
      }
    }
    asphaltFlecks(ctx, near, far, ink, stripe * 71 + world.route.seed * 123);
    if (bridge) {
      ribbon(ctx, ink.line, near, far, -.029, -.015);
      ribbon(ctx, ink.line, near, far, .015, .029);
    } else if (wrap(Math.floor(distance / 5), 3) < 2) {
      ribbon(ctx, ink.line, near, far, -.0105, .0105);
    }
  }
}

function surfaceQuad(ctx, scene, distance, lane, length, width, color) {
  const near = scene.project(distance - length / 2, lane);
  const far = scene.project(distance + length / 2, lane);
  if (near.depth < 2.6 || far.depth > FAR || far.y > near.clip + 1) return;
  const half = width / 2;
  shape(ctx, color, [[near.x-near.scale*half,near.y],[near.x+near.scale*half,near.y],[far.x+far.scale*half,far.y],[far.x-far.scale*half,far.y]]);
}

function finishLine(ctx, scene, distance, night) {
  const width = scene.project(distance).width;
  const paint = night ? '#e4c694' : '#f8eccd';
  for (let row = 0; row < 3; row++) {
    for (let square = 0; square < 16; square++) {
      const color = (square + row) % 2 ? '#172c37' : paint;
      surfaceQuad(ctx, scene, distance + (row - 1) * .78, ((square - 7.5) / 8) * width, .82, width / 8 + .025, color);
    }
  }
  for (const offset of [-1.58, 1.58]) surfaceQuad(ctx, scene, distance + offset, 0, .13, width * 1.91, paint);
  for (let slot = 0; slot < 6; slot++) {
    const station = distance - 6.3 - slot * 4.2;
    const lane = slot % 2 ? -2.24 : 2.24;
    const fill = '#f7ead477';
    surfaceQuad(ctx, scene, station, lane, .15, 2.35, fill);
    for (const side of [-1, 1]) surfaceQuad(ctx, scene, station - .6, lane + side * 1.1, 1.24, .14, fill);
  }
}

function roadDetails(ctx, scene, world) {
  for (const mark of world.marks) {
    if (mark.distance < scene.origin + 4 || mark.distance > scene.origin + FAR) continue;
    for (const tire of [-.68, .68]) surfaceQuad(ctx, scene, mark.distance, mark.lane + tire, 1.4, .14, '#1724349c');
  }
  const { route } = world;
  const first = Math.floor(scene.origin / route.length);
  for (let copy = first; copy <= first + 1; copy++) {
    if (route.closed || copy === 0 || copy === 1) {
      const distance = copy * route.length;
      if (distance > scene.origin + 4 && distance < scene.origin + FAR) finishLine(ctx, scene, distance, world.weather === 2);
    }
    if (copy < 0 || copy >= world.total) continue;
    for (const item of route.items) {
      const distance = item.distance + copy * route.length;
      if (distance < scene.origin + 6 || distance > scene.origin + FAR) continue;
      if (item.kind === 'boost') {
        const active = !world.consumed.has(item.id + copy * route.items.length);
        surfaceQuad(ctx, scene, distance, item.lane, 7, 3.9, active ? '#4de2cd42' : '#84bec331');
        surfaceQuad(ctx, scene, distance, item.lane, 5.7, 3.12, active ? '#69f4d9' : '#447b83');
        surfaceQuad(ctx, scene, distance, item.lane, 4.7, 2.72, active ? '#207d82' : '#394c5b');
        for (let arrow = -1; arrow <= 1; arrow++) {
          const near = scene.project(distance + arrow * 1.32 - .5, item.lane);
          const far = scene.project(distance + arrow * 1.32 + .50, item.lane);
          line(ctx, active ? '#c8fff1' : '#83a7ae', clamp(near.scale * .10, 1, 7), [[near.x-near.scale,near.y],[far.x,far.y],[near.x+near.scale,near.y]]);
        }
      } else if (item.kind === 'oil') {
        const pose = scene.project(distance, item.lane);
        if (pose.y < pose.clip + 1) {
          ellipse(ctx, '#202037', pose.x, pose.y, pose.scale * 1.13, Math.max(1, pose.scale * .31));
          ellipse(ctx, '#6b577c8c', pose.x - pose.scale*.21, pose.y - 1, pose.scale * .74, Math.max(1,pose.scale * .18));
        }
      }
    }
  }
}

function collectProps(scene, world) {
  const { route } = world;
  const props = [];
  const add = (distance, lane, kind, variant = 0) => {
    if (distance <= scene.origin + 7 || distance > scene.origin + FAR - 1) return;
    const pose = scene.project(distance, lane);
    if (pose.y > HEIGHT + 85 || pose.x < -375 || pose.x > WIDTH + 375) return;
    props.push({ ...pose, kind, variant });
  };
  const first = Math.floor(scene.origin / route.length);
  for (let copy = first; copy <= first + 1; copy++) {
    if (route.closed || copy === 0 || copy === 1) {
      const distance = copy * route.length;
      add(distance, 0, 'gate', copy === world.total);
      for (const side of [-1, 1]) {
        for (const [group, offset] of [-17, -8, 8, 18].entries()) {
          const outside = route.at(distance + offset).width + 3.5 + group % 2 * 1.4;
          add(distance + offset, side * outside, 'crowd', group * 2 + Number(side > 0));
          add(distance + offset - 2.5, side * (outside - 1.6), 'flag', side < 0 ? 1 : 0);
        }
      }
    }
    if (copy < 0 || copy >= world.total) continue;
    for (const item of route.items) {
      if (item.kind !== 'coin' && item.kind !== 'bale') continue;
      if (world.consumed.has(item.id + copy * route.items.length)) continue;
      add(item.distance + copy * route.length, item.lane, item.kind, item.id);
    }
  }
  for (let copy = first; copy <= first + 1; copy++) {
    const start = copy * route.length;
    const lower = Math.max(0, Math.floor((scene.origin - start) / 8) * 8);
    const upper = Math.min(route.length, scene.origin + FAR - start);
    for (let local = lower; local < upper; local += 8) {
      const distance = local + start;
      const pose = route.at(distance);
      const station = local / 8;
      const hash = station * 37 + route.seed * 51;
      const curve = route.curve(distance);
      for (const side of [-1, 1]) {
        const chance = noise(hash + side * 14);
        const outer = pose.width + 2.15;
        const phase = side < 0 ? 3 : 1;
        if (pose.section === 'village') {
          if (station % 4 === phase) {
            const style = Math.floor(chance * 3);
            add(distance, side * (outer + 5.7 + chance * 4.4), 'house', { style, side });
          } else if (station % 2 === 0) {
            add(distance, side * (outer + .32), 'flag', side < 0 ? 1 : 0);
            if (chance > .43) add(distance + 2.8, side * (outer + 11 + chance * 5), 'tree', chance);
          }
        } else if (pose.section === 'forest') {
          add(distance, side * (outer + 1.2 + chance * 7.8), 'tree', chance);
          if (chance > .40) add(distance + 3, side * (outer + 12.2), 'tree', noise(hash + side * 31));
        } else if (pose.section === 'tea' || pose.section === 'hairpin') {
          add(distance, side * (outer + 1.1 + chance * .78), 'tea', chance);
          add(distance + 2.8, side * (outer + 5.15 + chance * 1.3), 'tea', noise(hash + side * 28));
          if (station % 2 === 0) add(distance + 5.1, side * (outer + 9.8 + chance * 2), 'tea', chance);
          if (chance > .54) add(distance + 3.1, side * (outer + 11.5 + chance * 4), 'tree', chance * .94);
          if (pose.section === 'tea' && station % 13 === 6 && side > 0) add(distance + 2, side * (outer + .63), 'sign');
          if (pose.section === 'hairpin' && station % 3 !== 1) {
            add(distance + 4.2, side * (pose.width + 1.88), 'barrier', station % 2);
          }
        }
        if (Math.abs(curve) > .010 && Math.sign(curve) !== side && station % 2 === 0) {
          add(distance, side * (pose.width + 1.20), 'turn', Math.sign(curve));
        } else if (pose.section === 'bridge' && station % 2 === 0) {
          add(distance, side * (pose.width + 1.32), 'lamp', side);
        }
      }
    }
  }
  for (const rival of world.rivals) add(rival.distance, rival.lane, 'rival', rival);
  props.sort((first, second) => second.depth - first.depth);
  return props;
}

function bridgeLamp(ctx, side, weather) {
  ctx.scale(-side, 1);
  line(ctx, '#263e46', 5.6, [[0,0],[0,-65],[-7,-70],[-15,-70]]);
  line(ctx, '#95a39a', 1.3, [[-1,-1],[-1,-64],[-7,-68],[-13,-68]]);
  box(ctx, '#596c6b', -5, -9, 9, 9, 1);
  shape(ctx, '#31464d', [[-22,-73],[-8,-73],[-6,-68],[-22,-68]]);
  if (weather) glow(ctx, -16, -67, 21, 15, [[0, '#ffd98b84'], [1, '#ffd98b00']]);
  box(ctx, weather ? '#ffe5a8' : '#d6d4b4', -21, -69, 13, 2.4, 1);
}

function prop(ctx, sprite, world, weather) {
  const { kind, x, y, scale, variant, clip } = sprite;
  if (y > clip + .9 && (kind === 'coin' || kind === 'bale' || y - clip > 70)) return;
  ctx.save();
  if (y > clip + .65) {
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, clip + 1);
    ctx.clip();
  }
  if (kind === 'rival') {
    const size = scale * .069;
    const angle = Math.sin(variant.distance / 9) * .18;
    vehicleShadow(ctx, sprite, size, variant.model, world.weather, angle);
    tireWake(ctx, sprite, size, variant, variant.model, world, angle);
    rearCar(ctx, variant.model, x, y, size, angle, world.weather);
    ctx.restore();
    return;
  }
  ctx.translate(x, y);
  const size = scale * PROP_SIZE[kind];
  ctx.scale(size, size);
  if (kind === 'gate') gate(ctx, variant, world.weather === 2);
  if (kind === 'house') pavilion(ctx, variant, world.weather);
  if (kind === 'tree') tree(ctx, variant, weather);
  if (kind === 'flag') pennant(ctx, variant, world.clock);
  if (kind === 'tea') teaBush(ctx, variant, world.weather);
  if (kind === 'turn') chevron(ctx, variant);
  if (kind === 'lamp') bridgeLamp(ctx, variant, world.weather);
  if (kind === 'crowd') crowd(ctx, variant, world.weather);
  if (kind === 'barrier') barrier(ctx, variant, world.weather);
  if (kind === 'sign') estateSign(ctx, world.weather);
  if (kind === 'coin') {
    const radius = 6.2 + Math.abs(Math.cos(world.clock * 3.7 + variant * .45)) * 5.6;
    ellipse(ctx, '#11233180', 0, 0, 10, 3);
    ellipse(ctx, '#ffcc5630', 0, -18, radius + 7, 20);
    ellipse(ctx, '#a96630', 0, -17, radius + 1, 14);
    ellipse(ctx, '#ffd565', 0, -19, radius, 13);
    ellipse(ctx, '#b87234', 0, -19, radius * .69, 9.7);
    ellipse(ctx, '#ffe393', 0, -19, radius * .58, 8.7);
    shape(ctx, '#916733', [[0,-25],[3.8,-21],[2.8,-17],[0,-13.9],[-2.8,-17],[-3.8,-21]]);
  }
  if (kind === 'bale') {
    shape(ctx, '#72523d', [[-18,0],[-20,-13],[-14,-20],[17,-20],[22,-14],[19,0]]);
    shape(ctx, '#c58a4b', [[-18,-3],[-18,-15],[19,-15],[19,-3]]);
    shape(ctx, '#eac182', [[-18,-15],[-12,-20],[14,-20],[19,-15]]);
    for (let row = -13; row < -3; row += 3) line(ctx, '#f1d18d', 1, [[-16,row],[16,row + 1]]);
    line(ctx, '#705449', 1.5, [[-8,-19],[-8,-2]]);
    line(ctx, '#705449', 1.5, [[9,-19],[9,-2]]);
  }
  ctx.restore();
}

export function paintRace(ctx, world, mode) {
  const scene = camera(world, mode);
  const weather = WEATHER[world.weather];
  panorama(ctx, weather, world.weather, scene.shift, world.route.seed);
  const segments = visibleSegments(scene.rows);
  roadSurface(ctx, segments, world, weather);
  roadWeather(ctx, scene, world, segments);
  roadDetails(ctx, scene, world);
  const { player } = world;
  const playerPose = scene.project(player.distance, player.lane);
  const props = collectProps(scene, world);
  for (const sprite of props) if (sprite.depth >= NEAR) prop(ctx, sprite, world, weather);
  const angle = player.spin ? Math.sin(player.spin * 14) * 1.8 : player.steer * (player.drift ? 1.25 : .56);
  const size = playerPose.scale * (mode === 'menu' ? .084 : .068);
  vehicleShadow(ctx, playerPose, size, world.car, world.weather, angle);
  tireWake(ctx, playerPose, size, player, world.car, world, angle);
  if (player.boost) {
    const pulse = 5 + Math.sin(world.clock * 56) * 3;
    ellipse(ctx, '#8affdd52', playerPose.x, playerPose.y + 11, 69 + pulse, 12);
    for (const side of [-1, 1]) {
      shape(ctx, '#a9fff2', [[playerPose.x + side * 63,playerPose.y - 9],[playerPose.x + side * 78,playerPose.y - 8],[playerPose.x + side * 65,playerPose.y + 18 + pulse]]);
    }
  }
  rearCar(ctx, world.car, playerPose.x, playerPose.y, size, angle, world.weather);
  for (const sprite of props) if (sprite.depth < NEAR) prop(ctx, sprite, world, weather);
  if (world.weather === 0) daylightGlare(ctx, scene.shift);
  motionWeather(ctx, world);
  const fade = gradient(ctx, 0, HEIGHT, 0, HEIGHT - 173, ['#0a151fb0','#0c1d2700']);
  ctx.fillStyle = fade;
  ctx.fillRect(0, HEIGHT - 173, WIDTH, 173);
}

export function paintMap(ctx, route, player, rivals = []) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  const xs = route.samples.map(sample => sample.x);
  const ys = route.samples.map(sample => sample.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const spanX = Math.max(...xs) - left;
  const spanY = Math.max(...ys) - top;
  const scale = Math.min((width - 32) / spanX, (height - 24) / spanY);
  const place = pose => [(width - spanX * scale) / 2 + (pose.x - left) * scale, (height - spanY * scale) / 2 + (pose.y - top) * scale];
  const points = route.samples.filter((sample, index) => index % 3 === 0 || index === route.samples.length - 1).map(place);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  line(ctx, '#0a1d24', 9, points);
  line(ctx, '#698d84', 3.8, points);
  if (player) {
    const local = route.closed ? wrap(player.distance, route.length) : player.distance;
    const completed = route.samples.filter(sample => sample.distance <= local).map(place);
    if (completed.length > 1 && player.distance > 0) line(ctx, '#a0c997', 3.8, completed);
  }
  const [startX, startY] = place(route.at(0));
  ctx.fillStyle = '#eee6c6';
  ctx.fillRect(startX - 4, startY - 4, 8, 8);
  if (!route.closed) {
    const [endX, endY] = place(route.at(route.length));
    ctx.fillStyle = '#f6a466';
    ctx.fillRect(endX - 4, endY - 4, 8, 8);
  }
  for (const rival of rivals) {
    const [x, y] = place(route.at(rival.distance));
    ellipse(ctx, '#122a31', x, y, 4.5, 4.5);
    ellipse(ctx, rival.model.color, x, y, 2.7, 2.7);
  }
  if (player) {
    const [x, y] = place(route.at(player.distance));
    ellipse(ctx, '#102832', x, y, 7, 7);
    ellipse(ctx, '#d9f778', x, y, 4.8, 4.8);
  }
}
