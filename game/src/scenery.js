import { ellipse, gradient, line, shape } from './ink.js';
import { noise } from './random.js';

const RIDGE = [[-80,285],[65,254],[164,219],[248,242],[337,210],[413,240],[477,230],[541,188],[605,192],[658,154],[710,111],[756,88],[794,104],[838,151],[870,169],[926,225],[1009,247],[1086,210],[1171,210],[1320,252]];

export function panorama(ctx, weather, index, shift, seed) {
  ctx.fillStyle = gradient(ctx, 0, 0, 0, 332, weather.sky);
  ctx.fillRect(0, 0, 1280, 720);
  ctx.save();
  ctx.translate(shift * .38, 0);
  if (index !== 1) {
    const sun = index === 0 ? [1082,154,65] : [1054,210,44];
    const glow = ctx.createRadialGradient(sun[0],sun[1],sun[2] * .5,sun[0],sun[1],sun[2] * 2.2);
    glow.addColorStop(0, index ? '#ffc18b95' : '#ffedb4b5');
    glow.addColorStop(1, '#ffebad00');
    ellipse(ctx, glow, sun[0], sun[1], sun[2] * 2.2, sun[2] * 2.2);
    ellipse(ctx, index ? '#ffd2a1' : '#fff1bd', ...sun, sun[2]);
  }
  for (let band = 0; band < 15; band++) {
    const start = noise(seed * 7 + band * 19) * 1340 - 30;
    const y = 45 + noise(band * 23 + 32) * 194;
    const width = 45 + noise(band * 43 + 1) * 240;
    shape(ctx, index === 1 ? '#ccdae523' : '#fff0c637', [[start,y+3],[start+width*.21,y],[start+width*.38,y-5],[start+width*.67,y-5],[start+width*.83,y-2],[start+width,y+1],[start+width*.71,y+5],[start+width*.18,y+6]]);
  }
  shape(ctx, gradient(ctx,0,95,0,307,[weather.hill[0],weather.hill[1],weather.haze]), [...RIDGE, [1420,370],[-150,370]]);
  shape(ctx, index ? '#222a4931' : '#1d4d4d47', [[756,88],[797,105],[838,151],[870,169],[926,225],[985,243],[936,262],[838,215],[808,181],[772,150],[795,163],[774,125]]);
  shape(ctx, index ? '#f5c6b329' : '#f7eac557', [[756,88],[792,104],[776,107],[764,98],[748,105],[731,127],[709,128],[678,158],[694,133],[710,111]]);
  shape(ctx, '#ffffff35', [[753,88],[774,83],[800,78],[834,75],[855,78],[822,82],[790,87],[775,93],[763,94]]);
  line(ctx, '#f5e3bd37', 1.6, [[529,204],[584,202],[632,187],[675,173],[720,163],[742,129]]);
  line(ctx, '#14343842', 2, [[651,202],[672,198],[706,186],[725,169],[751,157]]);
  line(ctx, '#fff1c139', 1.7, [[789,121],[805,147],[842,172],[849,188],[882,202]]);
  for (let layer = 0; layer < 3; layer++) {
    const terrain = [];
    for (let x = -96; x <= 1400; x += 16) {
      const y = 249 + layer * 22 + Math.sin(x / (103 - layer * 8) + layer * 1.7) * (11 + layer * 6) + Math.cos(x / (48 + layer * 7) - layer) * 10;
      terrain.push([x, y]);
    }
    const fill = gradient(ctx, 0, 229 + layer * 15, 0, 365, [weather.hill[layer + 1], weather.field[0]]);
    shape(ctx, fill, [...terrain, [1400,720], [-110,720]]);
    if (layer > 0) for (let row = 0; row < 10; row++) {
      const stripe = terrain.map(([x, y]) => [x, y + 5 + row * (4 + layer * .8) + 4 * Math.sin(x / 55 + row / 7)]);
      line(ctx, index === 0 ? '#bfd28a38' : '#d0dfcb20', 1 + row * .08, stripe);
    }
  }
  ctx.restore();
}

export function tree(ctx, variation, weather) {
  shape(ctx, '#213a36', [[-3,0],[-2,-82],[2,-82],[5,0]]);
  for (let tier = 0; tier < 4; tier++) {
    const y = -47 + tier * 11;
    const w = 11 + tier * 6;
    shape(ctx, tier % 2 ? weather.hill[2] : weather.hill[3], [[-w,y+15],[-w*.8,y+6],[1,y-34 + variation*8],[w*.69,y+2],[w,y+14],[9,y+11],[2,y+17],[-9,y+12]]);
    shape(ctx, '#a4bb773b', [[-w,y+15],[1,y-31 + variation*8],[0,y+12],[-9,y+12]]);
  }
}

export function teaBush(ctx, variation, weather) {
  const width = 21 + variation * 5;
  shape(ctx, weather.hill[3], [[-width,0],[-width,-8],[-15,-15],[-5,-17],[3,-15],[12,-18],[width,-10],[width,0]]);
  line(ctx, '#b6d28857', 1.3, [[-width,-7],[-16,-12],[-6,-14],[4,-12],[13,-14],[width,-8]]);
}

export function pavilion(ctx, variation, index) {
  const wall = index === 0 ? '#f6d3a0' : index === 1 ? '#a1b9b5' : '#b99a95';
  const roof = variation > .5 ? '#994b3d' : '#3d635c';
  shape(ctx, '#142e35', [[-43,2],[47,2],[49,8],[-47,8]]);
  shape(ctx, wall, [[-38,1],[-38,-46],[32,-46],[36,1]]);
  shape(ctx, '#1b3940', [[32,-46],[49,-51],[49,-7],[36,1]]);
  shape(ctx, '#1c3940', [[-56,-42],[-32,-77],[19,-82],[56,-53],[50,-44]]);
  shape(ctx, roof, [[-55,-45],[-30,-74],[19,-78],[51,-49]]);
  for (let slat = 0; slat < 5; slat++) line(ctx, '#f5ca9a49', 1, [[-49+slat*4,-48-slat*5],[46-slat*6,-51-slat*5]]);
  ctx.fillStyle = '#293f46';
  ctx.fillRect(-12,-29,19,30);
  ctx.fillRect(-32,-30,13,15);
  ctx.fillRect(15,-30,13,15);
  ctx.fillStyle = index === 2 ? '#fed189' : '#a3c2ad';
  ctx.fillRect(-30,-28,9,10);
  ctx.fillRect(17,-28,9,10);
  line(ctx, '#e8c69c75', 1, [[-39,-4],[34,-4]]);
}

export function pennant(ctx, variant) {
  line(ctx, '#183843', 3, [[0,0],[0,-67]]);
  line(ctx, '#c2cabc', .8, [[-1,0],[-1,-65]]);
  shape(ctx, variant ? '#fbd265' : '#f3eee0', [[1,-65],[28,-65],[22,-56],[28,-47],[1,-47]]);
  shape(ctx, '#f35d54', [[1,-65],[28,-65],[22,-56],[1,-56]]);
  shape(ctx, '#5b7877', [[-5,0],[-4,-8],[4,-8],[5,0]]);
}

export function chevron(ctx, direction) {
  line(ctx, '#9dbaaa', 3, [[-12,0],[-12,-19],[13,-19],[13,0]]);
  shape(ctx, '#182d35', [[-24,-16],[-24,-41],[24,-41],[24,-16]]);
  for (let mark = -1; mark < 2; mark++) {
    const x = mark * 14;
    shape(ctx, '#ffcf6a', [[x-5*direction,-36],[x+1*direction,-36],[x+8*direction,-29],[x+1*direction,-22],[x-5*direction,-22],[x+2*direction,-29]]);
  }
}

export function gate(ctx, final, night) {
  for (const x of [-105, 100]) {
    ctx.fillStyle = '#263b43';
    ctx.fillRect(x, -99, 7, 100);
    ctx.fillStyle = '#d4bea0';
    ctx.fillRect(x, -99, 2, 100);
    ctx.fillStyle = '#f47a51';
    ctx.fillRect(x - 2, -17, 11, 13);
  }
  ctx.fillStyle = '#143138';
  ctx.fillRect(-112, -110, 224, 30);
  ctx.fillStyle = '#e8c879';
  ctx.fillRect(-112, -110, 224, 2);
  ctx.fillStyle = '#f16849';
  ctx.fillRect(-112, -84, 224, 4);
  for (const x of [-108, 84]) for (let square = 0; square < 8; square++) {
    ctx.fillStyle = square % 2 === Math.floor(square / 4) ? '#f4e6c8' : '#29434b';
    ctx.fillRect(x + (square % 4) * 6, -101 + Math.floor(square / 4) * 6, 6, 6);
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = night ? '#ffdc96' : '#fff3d0';
  ctx.font = '900 12px Arial';
  ctx.fillText(final ? 'CIANJUR  /  FINISH' : 'CIANJUR  /  START–FINISH', 0, -94);
}
