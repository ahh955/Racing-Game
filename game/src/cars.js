import { box, ellipse, glow, gradient, line, shape } from './ink.js';

function lettering(ctx, text, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.font = `900 ${size}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function plate(ctx, model, x, y, width, height, size) {
  box(ctx, '#12242e', x, y, width, height, 1.3);
  box(ctx, '#f8e7ad58', x + 1.4, y + 1, width - 2.8, .7);
  lettering(ctx, model.number, x + width / 2, y + height / 2 + .4, size, '#fff4d7');
}

function rim(ctx, x, y, radius, squash, angle = 0) {
  ellipse(ctx, '#62747c', x, y, radius * squash, radius);
  ellipse(ctx, '#273744', x, y, radius * .83 * squash, radius * .83);
  for (let spoke = 0; spoke < 5; spoke++) {
    const turn = angle + spoke * Math.PI * 2 / 5;
    const spokeX = Math.cos(turn) * radius * squash;
    const spokeY = Math.sin(turn) * radius;
    line(ctx, spoke % 2 ? '#a4b7bb' : '#e2e3cb', radius * .18,
      [[x + spokeX * .18, y + spokeY * .18], [x + spokeX * .77, y + spokeY * .77]]);
  }
  ellipse(ctx, '#d5d3b7', x, y, radius * .23 * squash, radius * .23);
  ellipse(ctx, '#324653', x, y, radius * .11 * squash, radius * .11);
}

function tire(ctx, x, y, radius) {
  ellipse(ctx, '#08151d', x, y, radius + .8, radius + .8);
  ellipse(ctx, gradient(ctx, x - radius, y - radius, x + radius, y + radius, ['#4c5251', '#242f39', '#111e27']), x, y, radius, radius);
  ctx.beginPath();
  ctx.strokeStyle = '#aeb5a25b';
  ctx.lineWidth = 1.2;
  ctx.arc(x, y, radius * .83, Math.PI * 1.07, Math.PI * 1.78);
  ctx.stroke();
  rim(ctx, x, y, radius * .59, 1, .24);
}

function paintwork(ctx, model, top, bottom, weather = 0) {
  const fill = ctx.createLinearGradient(-8, top, 4, bottom);
  fill.addColorStop(0, weather === 1 ? '#dbe7d1' : '#fff0c5');
  fill.addColorStop(.22, model.color);
  fill.addColorStop(.67, model.color);
  fill.addColorStop(1, model.dark);
  return fill;
}

function glasswork(ctx, top, bottom, weather = 0) {
  const tone = weather === 2 ? ['#b1adac', '#4c6270', '#203045'] : ['#bde1d5', '#628b96', '#203b50'];
  return gradient(ctx, -32, top, 32, bottom, tone);
}

function studio(ctx, model) {
  glow(ctx, 127, 71, 133, 65, [[0, `${model.color}27`], [.61, `${model.color}0d`], [1, `${model.color}00`]]);
  lettering(ctx, model.number, 126, 52, 76, `${model.color}12`);
  for (let stripe = 0; stripe < 3; stripe++) {
    const x = 24 + stripe * 8;
    shape(ctx, `${model.color}31`, [[x,35],[x + 3,35],[x - 3,48],[x - 6,48]]);
  }
  line(ctx, `${model.color}4d`, .85, [[16,116],[38,116],[47,119],[224,119],[240,116]]);
  line(ctx, `${model.color}37`, .8, [[206,38],[230,38],[240,47]]);
}

function profileBike(ctx, model) {
  tire(ctx, -55, 16, 21);
  tire(ctx, 61, 16, 22);
  line(ctx, '#899e9e', 5, [[-55,16],[-16,11],[14,-14],[25,10],[-55,16]]);
  line(ctx, '#d9d7b3', 5.1, [[61,16],[44,-27],[55,-43],[69,-43]]);
  line(ctx, '#778d94', 1.9, [[60,15],[46,-27],[56,-42]]);
  line(ctx, '#25343c', 3, [[60,-43],[72,-44]]);
  box(ctx, gradient(ctx, 0, 1, 0, 20, ['#b4b9a7','#647679','#293b47']), -24, 2, 40, 20, 3);
  for (let rib = 0; rib < 4; rib++) box(ctx, '#2a4550', -16 + rib * 7, 8, 3, 8);
  line(ctx, '#c6d1bd', 4, [[15,5],[20,18],[13,23],[-37,23],[-52,19]]);
  shape(ctx, '#172938', [[-76,-17],[-55,-29],[-26,-23],[-2,-18],[12,-35],[38,-32],[55,-20],[34,6],[4,12],[-19,-7],[-47,-11]]);
  shape(ctx, paintwork(ctx, model, -35, 14), [[-75,-18],[-55,-27],[-26,-21],[-2,-16],[13,-33],[37,-30],[53,-19],[33,4],[4,9],[-18,-8],[-47,-12]]);
  shape(ctx, model.stripe, [[-67,-20],[-54,-25],[-28,-19],[-3,-13],[-11,-7],[-39,-14]]);
  shape(ctx, '#442f40', [[17,-28],[50,-20],[33,1],[24,4],[31,-16]]);
  shape(ctx, '#192b34', [[-55,-27],[-26,-25],[-5,-26],[12,-30],[16,-23],[0,-16],[-36,-20],[-57,-21]]);
  line(ctx, '#81928b', 1.2, [[-53,-26],[-29,-23],[-6,-24],[10,-28]]);
  shape(ctx, '#fff3b5', [[46,-29],[57,-26],[57,-19],[50,-16],[47,-19]]);
  box(ctx, '#ff6370', -75, -17, 9, 3.8, 1);
  plate(ctx, model, 7, -22, 22, 18, 11);
}

function profileLivery(ctx, model) {
  if (model.kind === 'van') {
    shape(ctx, model.stripe, [[-105,-3],[-63,-3],[-21,3],[25,3],[53,-6],[77,-7],[104,-2],[104,6],[74,3],[55,5],[27,13],[-24,13],[-66,7],[-105,7]]);
    line(ctx, '#ffe397c9', 1.35, [[-102,-5],[-64,-5],[-20,1],[25,1],[52,-8],[76,-9],[98,-5]]);
    lettering(ctx, 'C I A N J U R', -64, -5, 5.6, '#632d31');
  } else if (model.kind === 'truck') {
    shape(ctx, '#1d655f', [[-104,6],[-18,7],[51,-1],[100,-3],[107,4],[107,11],[53,6],[-18,15],[-104,13]]);
    line(ctx, model.stripe, 2.8, [[-103,4],[-30,5],[54,-3],[96,-4]]);
    lettering(ctx, 'PASAR / SAYUR', -69, 1, 5.2, '#225b58');
  } else {
    shape(ctx, model.stripe, [[-105,-4],[1,-2],[39,-10],[61,-9],[30,-1],[11,5],[-105,3]]);
    line(ctx, '#534b98', 2.25, [[-104,6],[10,8],[43,0],[101,0]]);
    lettering(ctx, 'B U P A T I', 51, 1, 5.3, '#f2e8de');
  }
}

function profileBody(ctx, model) {
  const van = model.kind === 'van';
  const truck = model.kind === 'truck';
  const roof = van ? -55 : truck ? -48 : -35;
  const rearGlass = truck ? -36 : -87;
  const body = [[-106,7],[-104,-17],[-96,van ? roof + 5 : -17],[-85,van ? roof : -19],[-49,roof + 2],
    [-37,roof],[22,roof],[42,roof + 5],[64,-18],[99,-13],[108,-4],[110,6],[106,17],[95,23],[-96,23],[-105,16]];
  shape(ctx, '#0e222e', body.map(([x, y]) => [x * 1.018, y + 1.9]));
  shape(ctx, paintwork(ctx, model, roof, 24), body);
  if (truck) {
    box(ctx, '#28554f', -101, -22, 53, 13);
    for (let crate = 0; crate < 3; crate++) {
      const x = -98 + crate * 15.5;
      box(ctx, '#b88e50', x, -24 + crate % 2, 15, 7, 1);
      shape(ctx, crate % 2 ? '#81ab64' : '#538653', [[x,-24],[x + 3,-28],[x + 7,-27],[x + 10,-31],[x + 13,-28],[x + 16,-24]]);
      line(ctx, '#d1d58b8f', .9, [[x + 1,-25],[x + 9,-27],[x + 12,-25]]);
    }
    line(ctx, '#71bda8', 2.4, [[-104,-17],[-44,-17]]);
  }
  shape(ctx, '#142f40', [[rearGlass - 2,roof + 5],[22,roof + 4],[42,roof + 10],[59,-16],[rearGlass - 6,-16]]);
  shape(ctx, glasswork(ctx, roof + 7, -14), [[rearGlass,roof + 7],[21,roof + 6],[40,roof + 12],[54,-18],[rearGlass - 4,-18]]);
  const reflection = rearGlass + 14;
  shape(ctx, '#f2f7df37', [[reflection,roof + 7],[reflection + 22,roof + 7],[reflection + 1,-18],[reflection - 10,-18]]);
  shape(ctx, '#fff5d11b', [[16,roof + 7],[21,roof + 7],[25,-18],[16,-18]]);
  if (!truck) line(ctx, model.dark, 3.15, [[-50,roof + 6],[-51,-17]]);
  line(ctx, '#223641', 3.3, [[18,roof + 6],[23,-17]]);
  line(ctx, '#fff5cdac', 1.45, [[rearGlass,roof + 3],[21,roof + 2],[40,roof + 7],[60,-16]]);
  shape(ctx, model.dark, [[-105,10],[-61,12],[77,12],[108,6],[106,17],[92,23],[-98,23],[-105,16]]);
  profileLivery(ctx, model);
  line(ctx, '#ffefb88a', 1.2, [[-97,-12],[-20,-11],[62,-14],[94,-10]]);
  line(ctx, '#17343c70', .95, [[22,-14],[24,13],[-29,14],[-30,-14]]);
  box(ctx, '#243744', 36, -17, 7, 3, 1);
  box(ctx, '#eff0cc93', -22, -8, 11, 1.5, .5);
  shape(ctx, '#393d40', [[94,-13],[106,-8],[109,-2],[93,-3]]);
  shape(ctx, '#fff3b7', [[96,-11],[105,-7],[108,-3],[96,-4]]);
  box(ctx, '#ff6063', -105, -11, 7, 7, 1);
  line(ctx, '#ffe4a7', 1, [[-104,-9],[-99,-9]]);
  box(ctx, '#1b3540', -105, 15, 15, 4, 1.5);
  box(ctx, '#1b3540', 91, 15, 15, 4, 1.5);
  for (const x of [-66, 71]) {
    ellipse(ctx, '#192c35', x, 18, 17.7, 16.1);
    tire(ctx, x, 20, 14.3);
  }
  plate(ctx, model, -12, -8, 26, 19, 12);
  if (!van && !truck) {
    shape(ctx, '#32334f', [[-112,-21],[-76,-23],[-75,-18],[-111,-16]]);
    line(ctx, '#a1b4e1', 1.1, [[-111,-21],[-76,-23]]);
    line(ctx, '#142834', 2.7, [[-95,-17],[-92,-11]]);
  }
}

export function profileCar(ctx, model) {
  ctx.save();
  studio(ctx, model);
  ctx.translate(128, 96);
  glow(ctx, 0, 32, 116, 9, [[0, '#081722bc'], [.58, '#0a192678'], [1, '#0a192600']]);
  if (model.kind === 'bike') profileBike(ctx, model);
  else profileBody(ctx, model);
  ctx.restore();
}

function rearTire(ctx, side, x, width, angle) {
  const y = -8;
  shape(ctx, gradient(ctx, 0, -23, 0, 6, ['#0b171f','#36414a','#0b171e']),
    [[x - width,-24],[x + width,-24],[x + width + 1,0],[x + width - 2,5],[x - width + 2,5],[x - width - 1,0]]);
  for (let tread = 0; tread < 4; tread++) {
    line(ctx, tread % 2 ? '#64737969' : '#101e29', 1.2, [[x + tread * 4 - 6,-5],[x + tread * 4 - 5,3]]);
  }
  const rimWidth = .37 + Math.abs(angle) * .13;
  rim(ctx, x + side * (width - 1.8), y, 8.1, rimWidth);
}

function rearBike(ctx, model, weather) {
  rearTire(ctx, 1, 0, 6.5, .35);
  line(ctx, '#a9bcb6', 2.5, [[-8,-3],[-10,-18],[-16,-29],[14,-29],[10,-14],[8,-3]]);
  shape(ctx, '#253746', [[-13,-14],[-15,-29],[-10,-39],[-10,-49],[10,-49],[13,-39],[15,-26],[12,-14]]);
  shape(ctx, paintwork(ctx, model, -43, -16, weather), [[-19,-33],[-12,-40],[-6,-37],[7,-37],[12,-41],[20,-33],[15,-20],[9,-15],[-9,-15],[-16,-22]]);
  shape(ctx, model.stripe, [[-17,-32],[-12,-36],[-6,-31],[-7,-26],[-12,-28],[11,-28],[8,-33],[12,-37],[17,-32],[13,-24],[-13,-24]]);
  line(ctx, '#aabbbc', 2.4, [[-24,-32],[-15,-33],[15,-33],[24,-32]]);
  ellipse(ctx, '#1d3039', 0, -49, 11.7, 12.3);
  ellipse(ctx, gradient(ctx, -6, -60, 7, -39, ['#f3c7a2', model.color, model.dark]), 0, -50, 10.7, 10.8);
  shape(ctx, '#452f43', [[-9,-49],[-5,-45],[5,-45],[9,-49],[8,-44],[4,-41],[-5,-41],[-8,-44]]);
  line(ctx, '#fff3c4a1', 1.1, [[-7,-55],[-4,-58],[3,-59]]);
  box(ctx, '#572c39', -11, -26, 22, 6.5, 2);
  box(ctx, weather ? '#ff877c' : '#ff5862', -9.5, -25, 19, 3.4, 1);
  plate(ctx, model, -7.7, -18, 15.4, 8.5, 6.7);
}

function rearWindow(ctx, model, roof, bottom, weather) {
  const glass = [[-26,roof + 8],[25,roof + 8],[30,roof + 12],[34,bottom],[-34,bottom],[-31,roof + 12]];
  shape(ctx, '#152a38', glass.map(([x, y]) => [x * 1.045, y + 1]));
  shape(ctx, glasswork(ctx, roof + 8, bottom, weather), glass);
  shape(ctx, '#17384272', [[-32,bottom],[-29,bottom - 8],[-18,bottom - 9],[-14,bottom - 6],[12,bottom - 6],[16,bottom - 9],[24,bottom - 9],[30,bottom - 5],[32,bottom]]);
  shape(ctx, '#eaf4e048', [[-26,roof + 10],[-10,roof + 10],[-25,bottom - 1],[-32,bottom - 1]]);
  shape(ctx, '#fff4ce26', [[-6,roof + 10],[1,roof + 10],[-18,bottom - 1],[-22,bottom - 1]]);
  line(ctx, '#d9efd980', 1, [[-26,roof + 9],[25,roof + 9],[30,roof + 12]]);
  if (model.kind === 'van') {
    for (let heater = 1; heater < 3; heater++) {
      const y = bottom - heater * 7;
      line(ctx, '#e2e8cf28', .45, [[-30,y],[30,y]]);
    }
    lettering(ctx, 'CIANJUR  ·  KOTA', 0, bottom - 7, 5.25, '#fff0c7');
    line(ctx, '#233748', 1, [[13,bottom - 1],[-6,bottom - 3]]);
  }
}

function tailgate(ctx, model, deck) {
  if (model.kind === 'truck') {
    shape(ctx, '#183c45', [[-43,-31],[-28,-37],[28,-37],[43,-31],[38,-20],[-38,-20]]);
    for (let crate = -1; crate <= 1; crate++) {
      const x = crate * 20;
      box(ctx, '#816047', x - 9, -33, 18, 9, 1);
      shape(ctx, crate ? '#609363' : '#83a757', [[x - 9,-31],[x - 7,-36],[x - 1,-34],[x + 3,-39],[x + 7,-36],[x + 10,-31]]);
      line(ctx, '#dbb775', 1.25, [[x - 8,-29],[x + 8,-29]]);
    }
    line(ctx, '#f3daa1', 1, [[-40,-28],[-25,-26],[25,-26],[40,-28]]);
    shape(ctx, model.dark, [[-43,-25],[43,-25],[39,-12],[-39,-12]]);
    line(ctx, model.stripe, 2.1, [[-42,-25],[42,-25]]);
    lettering(ctx, 'SAYUR', 26, -18.5, 3.9, '#fbdfaa');
  } else if (model.kind === 'van') {
    shape(ctx, model.stripe, [[-49,-28],[-34,-29],[-23,-25],[23,-25],[34,-29],[49,-28],[50,-20],[34,-20],[23,-16],[-23,-16],[-34,-20],[-50,-20]]);
    line(ctx, '#ffdd8caa', 1.05, [[-47,-29],[-34,-30],[-24,-26],[24,-26],[34,-30],[47,-29]]);
    line(ctx, '#70383770', .85, [[-39,deck - 5],[-37,-12],[37,-12],[39,deck - 5]]);
    box(ctx, '#602f34', -5, -31.8, 10, 1.75, .5);
    box(ctx, '#ffd373a3', -4, -31.7, 8, .7);
  } else {
    for (const side of [-1, 1]) {
      const x = side * 10;
      shape(ctx, model.stripe, [[x - 2,-27],[x + 2,-27],[x + 4,-11],[x - 4,-11]]);
    }
    shape(ctx, '#272b45', [[-50,-32],[-25,-34],[25,-34],[50,-32],[48,-29],[-48,-29]]);
    line(ctx, '#c5ceef9e', 1, [[-48,-32],[-25,-34],[25,-34],[48,-32]]);
    box(ctx, '#4a394e', -33, -20.6, 66, 3.5, 1.5);
    line(ctx, '#fb8c8b', 1.1, [[-31,-19.2],[31,-19.2]]);
  }
}

function rearBody(ctx, model, angle, weather) {
  const van = model.kind === 'van';
  const truck = model.kind === 'truck';
  const roof = van ? -70 : truck ? -61 : -49;
  const deck = van ? -28 : -22;
  const bottom = van ? -35 : truck ? -36 : -30;
  const silhouette = [[-49,-6],[-52,-18],[-48,deck - 7],[-38,deck - 15],[-33,roof + 6],[-24,roof],[23,roof],
    [34,roof + 6],[40,deck - 15],[49,deck - 7],[52,-18],[49,-6],[39,-1],[-39,-1]];
  for (const side of [-1, 1]) {
    rearTire(ctx, side, side * (van ? 42 : 43), 8, angle);
    shape(ctx, '#1f3643', [[side * 38,deck - 12],[side * 56,deck - 17],[side * 56,deck - 12],[side * 41,deck - 8]]);
    line(ctx, '#bdd2c78c', 1.1, [[side * 43,deck - 13],[side * 55,deck - 16]]);
  }
  shape(ctx, '#132732', silhouette.map(([x, y]) => [x * 1.018, y + 1]));
  shape(ctx, paintwork(ctx, model, roof, 1, weather), silhouette);
  for (const side of [-1, 1]) {
    shape(ctx, side > 0 ? '#27304141' : '#fff0c033', [[side * 28,roof + 4],[side * 34,roof + 6],[side * 48,deck - 7],[side * 51,-18],[side * 47,-7],[side * 40,-11],[side * 41,-23],[side * 34,deck - 9]]);
  }
  rearWindow(ctx, model, roof, bottom, weather);
  line(ctx, '#fff5c1bf', 1.2, [[-31,roof + 6],[-23,roof + 2.4],[22,roof + 2.4],[31,roof + 6]]);
  tailgate(ctx, model, deck);
  for (const side of [-1, 1]) {
    const inner = van ? 29 : truck ? 37 : 26;
    shape(ctx, '#452c3c', [[side * 47,-23.5],[side * inner,-23.5],[side * (inner - 2.4),-14],[side * 45,-14]]);
    const lamp = weather ? ['#ffe7b4','#ff9180','#d64e58'] : ['#ffc49c','#f97665','#bf4052'];
    shape(ctx, gradient(ctx, 0, -23.5, 0, -14, lamp), [[side * 46,-22],[side * (inner + 1),-22],[side * (inner - .8),-16],[side * 44.3,-16]]);
    line(ctx, '#ffe4b8', 1, [[side * 43.5,-17.5],[side * (inner + 1.8),-17.5]]);
  }
  shape(ctx, gradient(ctx, 0, -14, 0, -3, ['#52646a','#293d47','#172631']), [[-46,-12],[46,-12],[45,-6],[38,-3.8],[-39,-3.8],[-45,-6]]);
  line(ctx, '#c4d2bfba', 1.1, [[-42,-10.5],[-31,-9.1],[31,-9.1],[42,-10.5]]);
  box(ctx, '#0c202a', 28, -5, 9, 2.5, 1);
  box(ctx, '#647987', 29, -4.8, 7, .8);
  plate(ctx, model, -11, van ? -25 : -23.8, 22, 14.2, 10.2);
}

export function rearCar(ctx, model, x, y, scale, angle = 0, weather = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.transform(1, 0, angle * .24, 1, 0, 0);
  if (model.kind === 'bike') rearBike(ctx, model, weather);
  else rearBody(ctx, model, angle, weather);
  ctx.restore();
}
