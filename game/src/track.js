import { TRACKS } from './config.js';
import { clamp, lerp, noise, wrap } from './random.js';

function spline(before, start, end, after, amount) {
  const square = amount * amount;
  const cube = square * amount;
  return .5 * (2 * start + (end - before) * amount + (2 * before - 5 * start + 4 * end - after) * square + (3 * start - before - 3 * end + after) * cube);
}

export function buildTrack(index, seed = 1) {
  const definition = TRACKS[index];
  const closed = index === 0;
  const { points } = definition;
  const get = offset => points[closed ? wrap(offset, points.length) : clamp(offset, 0, points.length - 1)];
  let length = 0;
  const samples = [];
  const pieces = closed ? points.length : points.length - 1;
  for (let piece = 0; piece < pieces; piece++) {
    for (let sub = 0; sub < 32 + Number(piece === pieces - 1); sub++) {
      const point = [0, 1, 2].map(axis => spline(get(piece - 1)[axis], get(piece)[axis], get(piece + 1)[axis], get(piece + 2)[axis], sub / 32));
      const last = samples.at(-1);
      if (last) length += Math.hypot(point[0] - last.x, point[1] - last.y);
      samples.push({ x: point[0], y: point[1], h: point[2], distance: length, section: get(piece)[3] });
    }
  }
  const at = distance => {
    const local = closed ? wrap(distance, length) : clamp(distance, 0, length);
    let low = 0;
    let high = samples.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (samples[mid].distance <= local) low = mid;
      else high = mid;
    }
    const start = samples[low];
    const end = samples[high];
    const part = (local - start.distance) / (end.distance - start.distance);
    const extra = closed ? 0 : distance - local;
    const heading = Math.atan2(end.x - start.x, -(end.y - start.y));
    const section = part === 1 ? end.section : start.section;
    const bridgeWeight = clamp(Math.min(Math.abs(local - sectionStart.bridge), Math.abs(local - sectionEnd.bridge)) / 22, 0, 1);
    return { x: lerp(start.x, end.x, part) + Math.sin(heading) * extra,
      y: lerp(start.y, end.y, part) - Math.cos(heading) * extra, h: lerp(start.h, end.h, part),
      heading, section, width: section === 'bridge' ? lerp(6.7, 4.65, bridgeWeight) : 6.7 };
  };
  const sectionStart = {};
  const sectionEnd = {};
  for (const sample of samples) {
    sectionStart[sample.section] ??= sample.distance;
    sectionEnd[sample.section] = sample.distance;
  }
  const curve = distance => {
    const change = at(distance + 8).heading - at(distance - 8).heading;
    return clamp(Math.atan2(Math.sin(change), Math.cos(change)) / 16, -.048, .048);
  };
  const items = [];
  const groups = closed ? [[73,-2.25],[249,1.9],[371,-1.7],[540,.5],[706,-2.4],[885,1.25],[1034,-1.1],[1190,1.7]] : [[81,1],[249,-2],[402,.9],[615,-2.4],[800,1.35],[1028,-1.45]];
  for (const [distance, lane] of groups) {
    if (distance + 35 > length) continue;
    items.push({ kind: 'boost', distance, lane, id: items.length });
    for (let coin = 1; coin <= 5; coin++) items.push({ kind: 'coin', distance: distance + coin * 6.3, lane: lane + Math.sin(coin * .7) * .32, id: items.length });
  }
  for (let hazard = 0, distance = 143; distance < length - 42; hazard++, distance += 83 + noise(hazard + seed * 17) * 47) {
    items.push({ kind: hazard % 2 ? 'oil' : 'bale', distance, lane: (hazard % 2 ? 1 : -1) * (1.1 + noise(hazard + seed * 5) * 3), id: items.length });
  }
  items.sort((first, second) => first.distance - second.distance);
  return { ...definition, closed, length, samples, at, curve, items, seed };
}
