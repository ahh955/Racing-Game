import { HEIGHT, WIDTH } from './config.js';
import { box, ellipse, glow, gradient, line, shape } from './ink.js';
import { noise, wrap } from './random.js';

const PAD = 96;
const MASSIF = [
  [-110, 266], [32, 245], [143, 224], [207, 230], [293, 202], [337, 213], [406, 193],
  [460, 195], [512, 164], [568, 119], [608, 109], [635, 126], [674, 141], [703, 118],
  [727, 104], [746, 94], [772, 101], [799, 125], [822, 132], [851, 165], [888, 186],
  [925, 221], [988, 235], [1043, 225], [1148, 200], [1232, 207], [1402, 250],
];
const FACES = [
  [[608,109],[590,142],[566,157],[558,172],[515,191],[464,207],[459,195],[512,164],[568,119]],
  [[635,126],[652,136],[674,141],[637,167],[603,175],[575,199],[536,222],[463,237],[538,200],[587,154],[591,142],[608,109]],
  [[746,94],[746,120],[725,142],[717,163],[679,182],[640,200],[575,221],[527,228],[617,183],[658,150],[674,141],[703,118],[727,104]],
  [[746,94],[772,101],[799,125],[822,132],[851,165],[888,186],[925,221],[968,231],[1006,255],[926,250],[880,226],[813,198],[779,165],[766,143],[755,133]],
  [[725,142],[746,120],[755,133],[754,162],[733,189],[727,207],[672,234],[608,250],[667,220],[695,189],[719,177]],
  [[767,124],[787,141],[805,152],[829,182],[859,193],[879,216],[841,204],[808,181],[804,174],[786,157]],
  [[747,170],[768,186],[789,208],[849,224],[870,243],[820,234],[772,216],[734,209]],
  [[433,210],[458,208],[448,224],[415,241],[348,246],[299,260],[333,233],[384,224]],
  [[1148,200],[1232,207],[1310,228],[1274,238],[1242,230],[1203,225],[1173,229],[1143,216],[1087,222]],
];
const SKY = [
  ['#317c94', '#6aadaf', '#bad5a6', '#f9d394'],
  ['#263954', '#405875', '#6d879d', '#acd2ce'],
  ['#282044', '#534261', '#a66075', '#f5ad7d'],
];
const FURROWS = [
  ['#173f39b0', '#5a9467', '#9ebd77a8'],
  ['#183b44c0', '#497f73', '#7ea99c99'],
  ['#122d3ec0', '#446563', '#8094807d'],
];
const SUN = [[1086, 145, 43], null, [1055, 208, 42]];
const panoramas = new Map();

function clouds(ctx, index, seed) {
  for (let band = 0; band < 12; band++) {
    const key = seed * 43 + band * 23;
    const x = noise(key) * 1500 - 170;
    const y = 24 + noise(key + 1) * 196;
    const width = 110 + noise(key + 2) * 390;
    const height = index === 1 ? 9 + noise(key + 3) * 22 : 2 + noise(key + 3) * 10;
    const tones = index === 1 ? ['#1c2c4949', '#42557418'] : ['#f9f0c948', '#f5cab314'];
    const fill = gradient(ctx, x, y, x + width, y + height, tones);
    shape(ctx, fill, [
      [x,y + height * .46], [x + width * .16,y + height * .22], [x + width * .29,y - height * .23],
      [x + width * .46,y - height * .30], [x + width * .64,y], [x + width * .76,y + height * .31],
      [x + width,y + height * .55], [x + width * .64,y + height], [x + width * .28,y + height * .79],
    ]);
    if (band % 3 === 0) {
      line(ctx, index === 1 ? '#bad5de1f' : '#fff4cd43', 1.4,
        [[x + width * .13,y + height], [x + width * .42,y + height * 1.13], [x + width * .75,y + height * .77]]);
    }
  }
  if (index === 1) {
    const front = gradient(ctx, 0, 15, 0, 151, ['#19294070', '#23364f36', '#30415c00']);
    shape(ctx, front, [[-100,0],[1400,0],[1400,67],[1160,61],[954,79],[772,71],[621,91],[428,76],[275,93],[65,75],[-100,87]]);
  }
}

function mountain(ctx, weather, index, seed) {
  const farRidge = [[-110,222],[25,209],[103,177],[152,196],[194,204],[303,166],[344,186],[396,171],[454,205],[538,233],
    [661,235],[773,220],[859,205],[911,174],[962,193],[1002,177],[1065,184],[1146,165],[1203,191],[1400,168]];
  shape(ctx, gradient(ctx, 0, 145, 0, 290, [weather.hill[0], weather.haze]), [...farRidge, [1440,338],[-120,338]]);
  const rock = gradient(ctx, 0, 80, 0, 291, [weather.hill[0], weather.hill[1], weather.haze]);
  shape(ctx, rock, [...MASSIF, [1410,354],[-115,354]]);
  const light = index === 2 ? '#ffbf9b50' : index === 1 ? '#beebee43' : '#fce4a755';
  const shade = index === 2 ? '#29274e8a' : index === 1 ? '#20385588' : '#1c44498c';
  for (const [face, points] of FACES.entries()) {
    const color = [light, shade, light, shade, '#2039452e', light, shade, shade, light][face];
    shape(ctx, gradient(ctx, 0, 112, 0, 270, [color, `${color.slice(0, 7)}00`]), points);
  }
  const ash = index === 1 ? '#d9e9e6ad' : index === 2 ? '#ffd0b69b' : '#fff0c7de';
  shape(ctx, ash, [[746,94],[772,101],[787,114],[775,111],[770,117],[759,106],[755,114],[749,109],[741,119],[729,121],[718,133],[704,133],[686,146],[703,118],[727,104]]);
  shape(ctx, '#fff4dd8c', [[746,94],[772,101],[756,103],[746,100],[737,108],[720,115],[727,104]]);
  shape(ctx, '#eee6cc6f', [[608,109],[631,124],[615,119],[607,122],[601,117],[580,126],[568,133],[568,119]]);
  for (let gully = 0; gully < 23; gully++) {
    const key = seed * 31 + gully * 11;
    const start = 524 + gully * 15;
    const y = 180 + noise(key) * 37 + Math.abs(start - 730) * .18;
    const side = start < 746 ? -1 : 1;
    const length = 9 + noise(key + 1) * 31;
    line(ctx, gully % 3 ? '#203b4a35' : '#e4e8c54a', .8 + noise(key + 2), [
      [start,y], [start + side * length * .28,y + 8], [start + side * length * .58,y + 12], [start + side * length,y + 15],
    ]);
  }
  for (const [x, y, width] of [[146,238,430], [465,213,400], [669,249,526], [935,223,364]]) {
    const mist = ctx.createLinearGradient(x, 0, x + width, 0);
    mist.addColorStop(0, `${weather.haze}00`);
    mist.addColorStop(.37, `${weather.haze}72`);
    mist.addColorStop(1, `${weather.haze}00`);
    shape(ctx, mist, [[x,y + 5],[x + width * .22,y],[x + width * .45,y + 2],[x + width * .75,y - 3],[x + width,y],[x + width * .78,y + 7],[x + width * .33,y + 10]]);
  }
  glow(ctx, 718, 257, 560, 46, [[0, `${weather.haze}79`], [.67, `${weather.haze}39`], [1, `${weather.haze}00`]]);
}

function foothills(ctx, weather, index, seed) {
  const [furrow, tea, tip] = FURROWS[index];
  for (let layer = 0; layer < 3; layer++) {
    const terrain = [];
    for (let x = -PAD - 7; x <= WIDTH + PAD + 7; x += 13) {
      const y = 253 + layer * 24 + Math.sin(x / (101 - layer * 12) + layer * 1.85) * (14 + layer * 7)
        + Math.cos(x / (53 + layer * 7) - layer * .6) * (9 + layer * 3);
      terrain.push([x, y]);
    }
    const fill = gradient(ctx, 0, 230 + layer * 20, 0, 425, [weather.hill[layer + 1], weather.field[layer === 2 ? 1 : 0]]);
    shape(ctx, fill, [...terrain, [WIDTH + PAD + 8,HEIGHT],[-PAD - 8,HEIGHT]]);
    line(ctx, layer ? '#d7dfb01e' : '#d1e6d64a', 1.4, terrain);
    if (layer === 0) continue;
    for (let row = 0; row < 13; row++) {
      const stride = 2 + row * (3.05 + row * .13);
      const stripe = terrain.map(([x, y]) => [x, y + stride + (2 + row * .33) * Math.sin(x / (53 + row) + row / 9)]);
      line(ctx, furrow, 1.5 + row * .40, stripe);
      line(ctx, row % 4 === 0 ? tip : tea, .65 + row * .17, stripe.map(([x, y]) => [x, y - 1.12 - row * .12]));
    }
    for (let index = 0; index < terrain.length; index += 2) {
      const [x, y] = terrain[index];
      const key = seed + layer * 97 + index * 3;
      const height = 1 + noise(key) * (layer + 3);
      if (noise(key + 1) > .52) {
        shape(ctx, weather.hill[layer + 1], [[x - height * .6,y + 3],[x,y - height],[x + height * .67,y + 3]]);
      }
    }
  }
}

function drawPanorama(ctx, weather, index, seed) {
  box(ctx, gradient(ctx, 0, 0, 0, 322, SKY[index]), -PAD, 0, WIDTH + PAD * 2, HEIGHT);
  if (SUN[index]) {
    const [x, y, radius] = SUN[index];
    glow(ctx, x, y, 267, 176, [[0, '#fff0ad88'], [.39, index === 0 ? '#ffe19d55' : '#ffaf8063'], [1, '#ffc98f00']]);
    glow(ctx, x, y, radius * 1.65, radius * 1.65, [[0, '#fffbe6'], [.56, '#fff3be'], [.64, '#ffe8a8b0'], [1, '#ffd78100']]);
    ellipse(ctx, gradient(ctx, 0, y - radius, 0, y + radius, ['#fffbe4', index === 0 ? '#fff0b2' : '#ffcb8b']), x, y, radius, radius);
  }
  clouds(ctx, index, seed);
  mountain(ctx, weather, index, seed);
  foothills(ctx, weather, index, seed);
  for (let fleck = 0; fleck < 2100; fleck++) {
    const key = fleck * 5 + seed * 83;
    const x = noise(key) * (WIDTH + PAD * 2) - PAD;
    const y = noise(key + 1) * 365;
    box(ctx, fleck % 3 ? '#eeedd511' : '#102c4416', x, y, .7 + noise(key + 2) * 1.55, .65);
  }
}

export function panorama(ctx, weather, index, shift, seed) {
  const parallax = shift * .38;
  if (typeof OffscreenCanvas !== 'undefined') {
    const key = `${seed}:${index}`;
    if (!panoramas.has(key)) {
      if (panoramas.size >= 6) panoramas.delete(panoramas.keys().next().value);
      const canvas = new OffscreenCanvas(WIDTH + PAD * 2, HEIGHT);
      const artwork = canvas.getContext('2d', { alpha: false });
      artwork.translate(PAD, 0);
      drawPanorama(artwork, weather, index, seed);
      panoramas.set(key, canvas);
    }
    ctx.drawImage(panoramas.get(key), parallax - PAD, 0);
    return;
  }
  ctx.save();
  ctx.translate(parallax, 0);
  drawPanorama(ctx, weather, index, seed);
  ctx.restore();
}

export function daylightGlare(ctx, shift) {
  const [sunX, sunY] = SUN[0];
  const x = sunX + shift * .38;
  glow(ctx, x, sunY, 222, 125, [[0, '#fff7ce3d'], [.31, '#ffeba526'], [1, '#ffe6a200']]);
  glow(ctx, x - 61, sunY + 35, 260, 9, [[0, '#fff5cf2b'], [.34, '#fff5cf19'], [1, '#fff5cf00']]);
  glow(ctx, x - 158, sunY + 86, 27, 27, [[0, '#e0f1a216'], [.78, '#d5ee831c'], [1, '#ccf08a00']]);
  glow(ctx, x - 276, sunY + 152, 55, 55, [[0, '#ffd78712'], [.81, '#ffd9781a'], [1, '#ffd97800']]);
}

export function tree(ctx, variation, weather) {
  const size = .84 + variation * .31;
  ctx.scale(size, size);
  ellipse(ctx, '#112f38a0', 4, 1, 29, 4);
  shape(ctx, '#51463d', [[-5,0],[-2,-72],[3,-74],[5,0]]);
  line(ctx, '#ceae7159', 1.8, [[-2,0],[0,-62]]);
  if (variation < .46) {
    for (let tier = 0; tier < 5; tier++) {
      const y = -62 + tier * 10;
      const width = 11 + tier * 4.6;
      const peak = y - 28 + variation * 13;
      shape(ctx, weather.hill[3], [[-width,y + 13],[-width * .65,y + 2],[2,peak],[width * .56,y],[width,y + 14],[9,y + 10],[2,y + 15],[-10,y + 10]]);
      shape(ctx, weather.hill[2], [[-width,y + 13],[-width * .59,y + 2],[2,peak],[.5,y + 9],[-8,y + 11]]);
      line(ctx, '#c0d58f4d', 1.3, [[-width * .91,y + 9],[-width * .42,y + 2],[-2,y - 8]]);
    }
  } else if (variation < .83) {
    line(ctx, '#614f41', 3.6, [[0,-14],[0,-36],[-19,-56]]);
    line(ctx, '#866e54', 2.5, [[2,-19],[7,-42],[26,-58]]);
    for (const [x, y, radius] of [[-22,-51,17],[12,-49,25],[-12,-61,24],[19,-64,21],[1,-75,20]]) {
      ellipse(ctx, weather.hill[3], x + 2, y + 3, radius, radius * .59);
      ellipse(ctx, weather.hill[2], x - 5, y - 1, radius * .82, radius * .47);
      ellipse(ctx, '#afc97e51', x - 6, y - radius * .23, radius * .59, radius * .15);
    }
  } else {
    for (const direction of [-1, 1]) {
      for (let leaf = 0; leaf < 3; leaf++) {
        const end = direction * (36 - leaf * 8);
        const y = -44 - leaf * 20;
        shape(ctx, weather.hill[2], [[1,-63],[end * .44,y - 9],[end * .79,y - 6],[end,y],[end * .68,y + 8],[end * .24,y + 3]]);
        line(ctx, '#ced68a70', 1.35, [[1,-63],[end * .53,y - 2],[end,y]]);
      }
    }
  }
}

export function teaBush(ctx, variation, index) {
  const [shade, leaf, tip] = FURROWS[index];
  const width = 18 + variation * 7;
  ellipse(ctx, '#193737a8', 1, .8, width * 1.12, 3.1);
  shape(ctx, shade, [[-width,0],[-width,-6],[-width * .62,-13],[-3,-15],[5,-12],[width * .61,-15],[width,-7],[width,0]]);
  shape(ctx, leaf, [[-width,-7],[-width * .64,-14],[-width * .33,-17],[-3,-15],[5,-18],[width * .56,-16],[width * .79,-13],[width,-7],[width * .4,-9],[0,-7],[-width * .34,-10]]);
  line(ctx, tip, 1.45, [[-width * .88,-9],[-width * .55,-13],[-width * .28,-14],[-4,-13],[5,-15],[width * .57,-14],[width * .87,-10]]);
  if (variation > .28) line(ctx, '#e9df9d68', .85, [[-width * .60,-10],[-width * .45,-11],[-width * .33,-10],[0,-11],[width * .19,-10]]);
}

function windowPane(ctx, x, y, width, height, index) {
  box(ctx, '#283943', x - 2, y - 2, width + 4, height + 4);
  box(ctx, gradient(ctx, x, y, x + width, y + height, index === 2 ? ['#fff1ab', '#db9158'] : ['#a4c6bb', '#41656e']), x, y, width, height);
  line(ctx, '#22383ac4', 1.7, [[x + width * .5,y],[x + width * .5,y + height]]);
  line(ctx, '#304749c4', 1.2, [[x,y + height * .49],[x + width,y + height * .49]]);
  box(ctx, '#f1d3a177', x - 3, y + height + 2, width + 6, 2);
}

export function pavilion(ctx, { style, side }, index) {
  const walls = [['#e6ba84','#ac7350'], ['#bdd0a7','#688575'], ['#dcb59b','#987070']];
  const roofs = [['#ac624b','#693945'], ['#456b6a','#29434a'], ['#b68c56','#6d6458']];
  const [wall, trim] = walls[style];
  const [tile, tileShade] = roofs[style];
  const top = style === 1 ? -51 : -45;
  const peak = style === 0 ? -82 : style === 1 ? -91 : -71;
  const outer = style === 2 ? 62 : 54;
  ctx.scale(-side, 1);
  ellipse(ctx, '#172e37af', 2, 4, 58, 8);
  shape(ctx, '#314747', [[-44,0],[39,0],[52,-6],[54,-1],[39,6],[-44,6]]);
  shape(ctx, gradient(ctx, 0, top, 0, 0, [trim, wall, wall]), [[-40,1],[-40,top],[34,top],[35,1]]);
  shape(ctx, '#475b55', [[34,top],[50,top - 8],[49,-7],[35,1]]);
  shape(ctx, '#132e35', [[-outer,top + 5],[-30,peak],[26,peak - 3],[outer,top - 3],[47,top + 4],[20,top + 8]]);
  shape(ctx, gradient(ctx, 0, peak, 0, top + 4, [tile, tile, tileShade]), [[-outer + 3,top + 2],[-29,peak + 2],[23,peak],[40,top + 1]]);
  shape(ctx, tileShade, [[23,peak],[outer - 3,top - 4],[40,top + 1]]);
  line(ctx, '#ffdfac80', 1.12, [[-28,peak + 2],[23,peak],[outer - 4,top - 4]]);
  for (let row = 1; row <= 6; row++) {
    const factor = row / 7;
    const left = -29 + (-outer + 32) * factor;
    const right = 23 + 17 * factor;
    const y = peak + 2 + (top - peak) * factor;
    line(ctx, '#efcfa65c', 1.1, [[left,y],[right,y - (2 - factor)]]);
    for (let tile = 1; tile < 7; tile++) {
      const x = left + (right - left) * (tile + (row % 2) * .4) / 8;
      line(ctx, '#1a323640', 1.05, [[x,y],[x + 1.6,y + (top - peak) / 8]]);
    }
  }
  box(ctx, '#243638', -8, -30, 18, 31);
  box(ctx, '#566251', -5, -27, 12, 26);
  box(ctx, '#dfc997', 3, -13, 2, 2);
  windowPane(ctx, -34, -30, 16, 16, index);
  windowPane(ctx, 17, -29, 12, 14, index);
  if (style === 2) {
    for (let stripe = 0; stripe < 4; stripe++) {
      const x = -39 + stripe * 10;
      shape(ctx, stripe % 2 ? '#d16953' : '#eee1b9', [[x,-36],[x + 10,-36],[x + 9,-29],[x - 3,-29]]);
    }
  }
  line(ctx, '#56625689', 1.4, [[-39,-5],[-9,-5],[2,-9],[10,-5],[34,-5]]);
  box(ctx, '#955b45', 23, -6, 10, 7, 1);
  shape(ctx, '#60865a', [[27,-6],[22,-11],[24,-15],[28,-11],[31,-17],[34,-13],[31,-6]]);
  if (index) {
    const tint = index === 1 ? '#3e708048' : '#31325250';
    shape(ctx, tint, [[-outer + 3,top + 2],[-29,peak + 2],[23,peak],[outer - 3,top - 4],[49,-7],[35,1],[-40,1],[-40,top + 1]]);
    if (index === 2) glow(ctx, 23, -24, 15, 12, [[0, '#ffc87550'], [1, '#ffc87500']]);
  }
}

export function pennant(ctx, variant, clock) {
  const wave = Math.sin(clock * 8 + variant) * 4;
  ellipse(ctx, '#132b354b', 4, 1, 10, 2.4);
  line(ctx, '#243d43', 3.6, [[0,0],[0,-68]]);
  line(ctx, '#cbd2bc', .95, [[-1,0],[-1,-66]]);
  shape(ctx, variant ? '#fff2c4' : '#f2eee2', [[1,-65],[11,-67],[23,-64],[33,-66 + wave],[27,-55 + wave],[32,-48 + wave],[22,-46],[11,-49],[1,-47]]);
  shape(ctx, '#ec5850', [[1,-65],[11,-67],[23,-64],[33,-66 + wave],[27,-55 + wave],[23,-55],[12,-58],[1,-56]]);
  line(ctx, '#fff4db7d', .8, [[4,-64],[11,-66],[22,-63],[30,-65 + wave]]);
  box(ctx, '#73918b', -4, -7, 8, 7);
}

export function chevron(ctx, direction) {
  line(ctx, '#a4b9aa', 3.4, [[-12,0],[-12,-22],[13,-22],[13,0]]);
  box(ctx, '#172e39', -26, -43, 52, 29, 2);
  box(ctx, '#b49157', -25, -42, 50, 1.5);
  for (let mark = -1; mark < 2; mark++) {
    const x = mark * 14;
    shape(ctx, '#ffcf6a', [[x-5*direction,-37],[x+1*direction,-37],[x+8*direction,-29],[x+1*direction,-21],[x-5*direction,-21],[x+2*direction,-29]]);
  }
}

export function barrier(ctx, variant, index) {
  ellipse(ctx, '#26393a80', 4, 1, 22, 4);
  shape(ctx, '#3c5353', [[-19,0],[-22,-7],[-17,-17],[17,-17],[22,-7],[19,0]]);
  shape(ctx, index === 2 ? '#a98163' : '#c5ae89', [[-22,-7],[-17,-17],[17,-17],[22,-7]]);
  for (let panel = -1; panel <= 1; panel++) {
    box(ctx, (panel + variant) % 2 ? '#e8d8af' : '#c65b46', panel * 11 - 5, -9, 11, 6);
  }
  box(ctx, '#fff0aa', variant ? 14 : -17, -15, 3, 3, 1);
}

export function estateSign(ctx, index) {
  line(ctx, '#695b4b', 3.8, [[-20,0],[-20,-40],[20,-40],[20,0]]);
  box(ctx, index === 2 ? '#385055' : '#31574b', -34, -49, 68, 31, 2);
  box(ctx, '#d6c48d', -32, -47, 64, 1.2);
  label(ctx, 'KEBUN TEH', 1, -36, 8, '#faf1cd');
  label(ctx, '·  G E D E  ·', 1, -25, 5.8, '#d3cf91');
}

const SPECTATORS = ['#eacc76', '#76bfa6', '#cf6c56', '#6fa0aa', '#e2dbc7', '#ad8ba8'];

export function crowd(ctx, variation, index) {
  ellipse(ctx, '#142d3983', 1, 1, 41, 5);
  for (let person = 0; person < 6; person++) {
    const key = variation * 37 + person * 5;
    const x = -33 + person * 13;
    const y = -25 - noise(key) * 12;
    const shirt = SPECTATORS[wrap(person + variation, SPECTATORS.length)];
    const skin = person % 3 ? '#bc8965' : '#966750';
    line(ctx, '#26353e', 3.1, [[x - 3,0],[x - 2,y + 15],[x + 3,y + 15],[x + 4,0]]);
    shape(ctx, shirt, [[x - 4,y],[x + 4,y],[x + 6,y + 17],[x - 6,y + 17]]);
    if (person % 2) {
      line(ctx, shirt, 2.8, [[x - 3,y + 3],[x - 9,y - 5],[x - 10,y - 11]]);
      box(ctx, skin, x - 11, y - 12, 2.6, 3);
    }
    ellipse(ctx, skin, x, y - 4, 3.5, 4.3);
    if (person % 3 === 0) line(ctx, '#f1dbac', 2.4, [[x - 4,y - 6],[x + 5,y - 7]]);
  }
  line(ctx, '#375058', 3.7, [[-42,1],[-42,-14],[42,-14],[42,1]]);
  box(ctx, index === 2 ? '#985f52' : '#c3624e', -32, -13, 64, 10);
  label(ctx, 'GEDE TEA   /   RALLY CLUB', 0, -8, 4.1, '#f9e4b8');
}

function label(ctx, text, x, y, size, color) {
  ctx.font = `900 ${size}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

function checkers(ctx, x, y, columns, rows, size, lit) {
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const color = (row + column) % 2 ? '#29434a' : lit ? '#ffe0a6' : '#f5ead0';
      box(ctx, color, x + column * size, y + row * size, size, size);
    }
  }
}

export function gate(ctx, final, night) {
  for (const side of [-1, 1]) {
    const x = side * 103;
    ellipse(ctx, '#192f37a7', x, 2, 13, 3);
    box(ctx, '#233b45', x - 4, -106, 8, 107);
    box(ctx, '#87948a', x - 4, -105, 2, 105);
    for (let rung = 0; rung < 7; rung++) {
      const y = -15 - rung * 10;
      line(ctx, '#aeb4a373', 1.3, [[x - 2,y],[x + 3,y - 5],[x - 2,y - 9]]);
    }
    box(ctx, '#c9654d', x - 6, -15, 12, 14);
    line(ctx, '#f5d8a28c', 1.25, [[x - 6,-9],[x + 5,-14]]);
    box(ctx, '#e8cb8d', x - 10, -76, 20, 2);
    box(ctx, '#374346', x - 9, -74, 18, 12);
    label(ctx, side < 0 ? 'TEH' : 'GP', x, -68, 6.4, '#fff1bf');
  }
  box(ctx, '#192c38', -115, -113, 230, 34, 2);
  box(ctx, gradient(ctx, 0, -110, 0, -82, ['#416766', '#16343d']), -112, -110, 224, 28);
  box(ctx, '#e6c57d', -115, -113, 230, 2);
  box(ctx, '#ce674d', -115, -83, 230, 4);
  checkers(ctx, -107, -104, 5, 3, 4.5, night);
  checkers(ctx, 84.5, -104, 5, 3, 4.5, night);
  label(ctx, final ? 'CIANJUR / FINISH' : 'CIANJUR  GRAND  PRIX', 0, -100, 12, night ? '#ffe6aa' : '#fff4d8');
  label(ctx, final ? 'GEDE TEA  ·  HIGHLAND SERIES' : 'GEDE TEA  /  START–FINISH  /  PUNCAK TYRES', 0, -89, 5.5, '#d9ce99');
  if (night) {
    for (const x of [-77, 0, 77]) {
      glow(ctx, x, -80, 22, 14, [[0, '#ffcb6caa'], [1, '#ffcb6c00']]);
      box(ctx, '#ffe8ad', x - 5, -81, 10, 2, 1);
    }
  }
}
