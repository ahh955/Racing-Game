import { HEIGHT, WEATHER, WIDTH } from './config.js';
import { rearCar } from './cars.js';
import { ellipse, gradient, line, shape } from './ink.js';
import { chevron, gate, panorama, pavilion, pennant, teaBush, tree } from './scenery.js';
import { clamp, lerp, noise, wrap } from './random.js';

const NEAR = 14;
const FAR = 304;
const SLICE = 2.5;
const FOCAL = 605;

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
    return { depth, scale, x: lerp(start.x, end.x, fraction) + scale * lane, y: lerp(start.y, end.y, fraction), clip: start.clip, width: lerp(start.width, end.width, fraction), section: start.section };
  }
  return { rows, project, origin, shift: bend * -108 + (cover ? 45 : -45) };
}

function ribbon(ctx, fill, near, far, low, high) {
  shape(ctx, fill, [[near.x + near.half * low, near.y], [near.x + near.half * high, near.y], [far.x + far.half * high, far.y], [far.x + far.half * low, far.y]]);
}

function roadSurface(ctx, scene, world, weather) {
  const { rows } = scene;
  for (let index = rows.length - 2; index > 0; index--) {
    const near = rows[index];
    const far = rows[index + 1];
    if (far.y >= near.clip || near.y <= far.y || far.y > HEIGHT || near.y < 0) continue;
    const bottom = Math.min(near.y, near.clip, HEIGHT + 1);
    const stripe = Math.floor(far.distance / 5);
    const section = near.section;
    const bridge = section === 'bridge';
    const tea = section === 'tea';
    ctx.fillStyle = weather.field[wrap(stripe, 3)];
    ctx.fillRect(0, far.y - .55, WIDTH, bottom - far.y + 1.45);
    if (tea || section === 'village') {
      for (const side of [-1, 1]) {
        for (let terrace = 0; terrace < 6; terrace++) {
          const offset = 1.5 + terrace * .62;
          const left = Math.min(offset * side, (offset + .33) * side);
          const right = Math.max(offset * side, (offset + .33) * side);
          ribbon(ctx, terrace % 2 === 0 ? '#c4d58316' : '#132e2e26', near, far, left, right);
        }
      }
    }
    ribbon(ctx, bridge ? '#93aca4' : '#9aa58a', near, far, -1.14, 1.14);
    ribbon(ctx, weather.road[wrap(stripe, 2)], near, far, -1.005, 1.005);
    for (const side of [-1, 1]) {
      const edge = side === 1 ? [.975, 1.095] : [-1.095, -.975];
      ribbon(ctx, wrap(stripe, 2) ? '#dc6d4e' : weather.line, near, far, ...edge);
      const inner = side === 1 ? [.956, .975] : [-.975, -.956];
      ribbon(ctx, '#f6eed6b8', near, far, ...inner);
      if (bridge || world.weather === 2) {
        const railOffset = side * 1.12;
        const riseNear = (bridge ? .87 : .31) * near.scale;
        const riseFar = (bridge ? .87 : .31) * far.scale;
        line(ctx, world.weather === 2 ? '#ffbe72' : '#dee4cf', Math.min(8, Math.max(1, near.scale * .075)), [[far.x + railOffset * far.half, far.y - riseFar], [near.x + railOffset * near.half, near.y - riseNear]]);
        if (index % 3 === 0) line(ctx, '#32444a', Math.min(8, near.scale * .12 + 1), [[near.x + railOffset * near.half, near.y], [near.x + railOffset * near.half, near.y - riseNear]]);
      }
    }
    if (world.weather === 1 && index % 4 === 0) {
      const ripple = (noise(stripe * 23) - .5) * 1.48;
      ribbon(ctx, '#9bd1db2b', near, far, ripple, ripple + .22);
    }
    if (wrap(stripe, 3) !== 2) ribbon(ctx, world.weather === 1 ? '#c6d9da9c' : '#f0d193b8', near, far, -.014, .014);
  }
}

function surfaceQuad(ctx, scene, distance, lane, length, width, color) {
  const near = scene.project(distance - length / 2, lane);
  const far = scene.project(distance + length / 2, lane);
  if (near.depth < 2.6 || far.depth > FAR || far.y > near.clip + 1) return;
  const half = width / 2;
  shape(ctx, color, [[near.x-near.scale*half,near.y],[near.x+near.scale*half,near.y],[far.x+far.scale*half,far.y],[far.x-far.scale*half,far.y]]);
}

function finishLine(ctx, scene, distance) {
  const width = scene.project(distance).width;
  for (let row = 0; row < 3; row++) for (let square = 0; square < 16; square++) {
    surfaceQuad(ctx, scene, distance + (row - 1) * .78, ((square - 7.5) / 8) * width, .82, width / 8 + .025, (square + row) % 2 ? '#172c37' : '#f8eccd');
  }
}

function roadDetails(ctx, scene, world) {
  for (const mark of world.marks) {
    if (mark.distance < scene.origin + 4 || mark.distance > scene.origin + FAR) continue;
    for (const tire of [-.68, .68]) surfaceQuad(ctx, scene, mark.distance, mark.lane + tire, 1.4, .14, '#1724349c');
  }
  if (world.weather === 2) {
    const { player } = world;
    const near = scene.project(player.distance + 1, player.lane);
    const middle = scene.project(player.distance + 18, player.lane);
    const far = scene.project(player.distance + 40, player.lane * .70);
    const light = gradient(ctx, 0, near.y, 0, far.y - 1, ['#ffe8aa70', '#ffe1a349', '#ffe5ae00']);
    shape(ctx, light, [[near.x-35,near.y],[middle.x-83,middle.y],[far.x-63,far.y],[far.x+64,far.y],[middle.x+83,middle.y],[near.x+35,near.y]]);
  }
  const { route } = world;
  const first = Math.floor(scene.origin / route.length);
  for (let copy = first; copy <= first + 1; copy++) {
    if (route.closed || copy === 0 || copy === 1) {
      const distance = copy * route.length;
      if (distance > scene.origin + 4 && distance < scene.origin + FAR) finishLine(ctx, scene, distance);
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
    if (route.closed || copy === 0 || copy === 1) add(copy * route.length, 0, 'gate', copy === world.total);
    if (copy < 0 || copy >= world.total) continue;
    for (const item of route.items) {
      if (item.kind !== 'coin' && item.kind !== 'bale') continue;
      if (world.consumed.has(item.id + copy * route.items.length)) continue;
      add(item.distance + copy * route.length, item.lane, item.kind, item.id);
    }
  }
  for (let distance = Math.floor(scene.origin / 8) * 8 + 8; distance < scene.origin + FAR; distance += 8) {
    const pose = route.at(distance);
    const local = route.closed ? wrap(distance, route.length) : distance;
    const hash = Math.round(local * 3) + world.route.seed * 51;
    for (const side of [-1, 1]) {
      const chance = noise(hash + side * 14);
      const outer = pose.width + 2.15;
      if (pose.section === 'village') {
        if (Math.round(distance / 8) % 4 === (side > 0 ? 1 : 3)) add(distance, side * (outer + 4.6 + chance * 4), 'house', chance);
        else if (Math.round(distance / 8) % 2 === 0) add(distance, side * (outer + .2), 'flag', side < 0);
      } else if (pose.section === 'forest') {
        add(distance, side * (outer + .9 + chance * 7.5), 'tree', chance);
        if (chance > .52) add(distance + 3, side * (outer + 11.2), 'tree', chance * .6);
      } else if (pose.section === 'tea' || pose.section === 'hairpin') {
        add(distance, side * (outer + chance), 'tea', chance);
        add(distance + 2.8, side * (outer + 5.45 + chance), 'tea', chance);
        if (chance > .62) add(distance + 3.1, side * (outer + 10.4), 'tree', chance);
      }
      const curve = route.curve(distance);
      if (Math.abs(curve) > .010 && Math.sign(curve) !== side && Math.round(distance / 8) % 2 === 0) add(distance, side * (pose.width + 1.18), 'turn', Math.sign(curve));
      else if (pose.section === 'bridge' && Math.round(distance / 8) % 2 === 0) add(distance, side * (pose.width + 1.2), 'lamp', 0);
    }
  }
  for (const rival of world.rivals) add(rival.distance, rival.lane, 'rival', rival);
  props.sort((a, b) => b.depth - a.depth);
  return props;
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
    rearCar(ctx, variant.model, x, y, scale * .069, Math.sin(variant.distance / 9) * .18, world.weather === 1);
    ctx.restore();
    return;
  }
  ctx.translate(x, y);
  const size = scale * ({ gate: .068, house: .14, tree: .105, flag: .078, tea: .077, turn: .061, lamp: .09, coin: .061, bale: .061 })[kind];
  ctx.scale(size, size);
  if (kind === 'gate') gate(ctx, variant, world.weather === 2);
  if (kind === 'house') pavilion(ctx, variant, world.weather);
  if (kind === 'tree') tree(ctx, variant, weather);
  if (kind === 'flag') pennant(ctx, variant);
  if (kind === 'tea') teaBush(ctx, variant, weather);
  if (kind === 'turn') chevron(ctx, variant);
  if (kind === 'lamp') {
    line(ctx, '#82948b', 3, [[0,0],[0,-70],[-8,-73]]);
    ellipse(ctx, '#ffdf9850', -10, -71, 12, 7);
    ellipse(ctx, '#ffe69e', -10, -71, 6, 2.5);
  }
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

function motionEffects(ctx, world, playerPose) {
  const { clock, player } = world;
  if (world.weather === 1) {
    ctx.fillStyle = '#86b3cb13';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    for (let index = 0; index < 135; index++) {
      const x = wrap(noise(index * 17 + 1) * WIDTH - clock * (93 + index % 4 * 12), WIDTH);
      const y = wrap(noise(index * 61 + 5) * HEIGHT + clock * (670 + index % 5 * 67), HEIGHT);
      const length = 7 + index % 6 * 3;
      line(ctx, index % 4 === 0 ? '#ddeff662' : '#cfe7fb37', index % 4 === 0 ? 1.24 : .72, [[x,y],[x- length*.35,y+length]]);
    }
  }
  if (world.weather === 1 || player.drift || player.spin) {
    for (let drop = 0; drop < (world.weather === 1 ? 39 : 19); drop++) {
      const age = wrap(clock * 1.6 + noise(drop * 77 + 7), 1);
      const side = drop % 2 ? 1 : -1;
      const x = playerPose.x + side * (57 + age * (10 + noise(drop * 5) * 71)) - player.steer * age * 23;
      const y = playerPose.y - 13 + age * 70 - noise(drop * 21) * 21;
      ctx.globalAlpha = (1 - age) * .44;
      ellipse(ctx, world.weather === 1 ? '#d2eaf5' : '#dcccb6', x, y, 1.5 + age * 11, 1 + age * 3);
      ctx.globalAlpha = 1;
    }
  }
  if (player.speed > 39 || player.boost) for (let index = 0; index < 24; index++) {
    const side = index % 2 ? 1 : -1;
    const age = wrap(clock * 2.5 + noise(index + 33), 1);
    const x = WIDTH / 2 + side * (365 + noise(index * 19) * 194) * (.74 + age * .69);
    const y = 354 + (75 + noise(index * 31) * 198) * (.42 + age * .82);
    line(ctx, player.boost ? '#b6fff37d' : '#fff0be48', 1 + age * 1.2, [[x,y],[x+side*(17+age*45),y+9+age*24]]);
  }
}

export function paintRace(ctx, world, mode) {
  const scene = camera(world, mode);
  const weather = WEATHER[world.weather];
  panorama(ctx, weather, world.weather, scene.shift, world.route.seed);
  roadSurface(ctx, scene, world, weather);
  roadDetails(ctx, scene, world);
  const playerPose = scene.project(world.player.distance, world.player.lane);
  const props = collectProps(scene, world);
  for (const sprite of props) if (sprite.depth >= NEAR) prop(ctx, sprite, world, weather);
  const player = world.player;
  if (player.boost) {
    const pulse = 5 + Math.sin(world.clock * 56) * 3;
    ellipse(ctx, '#8affdd52', playerPose.x, playerPose.y + 11, 69 + pulse, 12);
    for (const side of [-1, 1]) shape(ctx, '#a9fff2', [[playerPose.x + side * 63,playerPose.y-9],[playerPose.x + side * 78,playerPose.y-8],[playerPose.x + side * 65,playerPose.y+18+pulse]]);
  }
  const angle = player.spin ? Math.sin(player.spin * 14) * 1.8 : player.steer * (player.drift ? 1.25 : .56);
  rearCar(ctx, world.car, playerPose.x, playerPose.y, playerPose.scale * (mode === 'menu' ? .084 : .068), angle, player.spin || world.weather === 1);
  for (const sprite of props) if (sprite.depth < NEAR) prop(ctx, sprite, world, weather);
  motionEffects(ctx, world, playerPose);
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
