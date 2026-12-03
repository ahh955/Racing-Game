import { ellipse, gradient, line, shape } from './ink.js';

function tire(ctx, x, y, radius) {
  ellipse(ctx, '#09131a', x, y, radius, radius);
  ellipse(ctx, '#283440', x, y, radius * .71, radius * .71);
  ellipse(ctx, '#839194', x, y, radius * .49, radius * .49);
  for (let spoke = 0; spoke < 5; spoke++) {
    const angle = spoke * Math.PI * 2 / 5;
    line(ctx, '#d1dbcd', 1.7, [[x, y], [x + Math.cos(angle) * radius * .47, y + Math.sin(angle) * radius * .47]]);
  }
  ellipse(ctx, '#1a2933', x, y, radius * .16, radius * .16);
}

function livery(ctx, model, x, y, width, height, size) {
  ctx.fillStyle = '#10232b';
  ctx.fillRect(x, y, width, height);
  ctx.fillStyle = '#fff4cf';
  ctx.font = `900 ${size}px Arial`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(model.number, x + width / 2, y + height / 2 + 1);
}

export function profileCar(ctx, model) {
  ctx.save();
  ctx.translate(128, 105);
  const paint = gradient(ctx, 0, -49, 0, 19, ['#ffefb0', model.color, model.color, model.dark]);
  const glass = gradient(ctx, -43, -39, 20, 0, ['#b6d5cd', '#436775', '#192f41']);
  ellipse(ctx, '#07191f90', 2, 34, 110, 8);
  if (model.kind === 'bike') {
    tire(ctx, -52, 18, 23);
    tire(ctx, 61, 18, 23);
    line(ctx, '#c3cfbe', 6, [[61,18],[44,-29],[56,-43],[69,-43]]);
    line(ctx, '#586a72', 5, [[-52,18],[-18,12],[18,-11],[28,11],[-52,18]]);
    shape(ctx, model.dark, [[-27,-3],[4,-4],[19,6],[13,22],[-20,22]]);
    shape(ctx, paint, [[-72,-17],[-54,-27],[-21,-22],[-1,-17],[12,-34],[38,-31],[54,-19],[35,4],[5,8],[-17,-8]]);
    shape(ctx, model.stripe, [[-64,-19],[-48,-23],[-20,-17],[0,-12],[-7,-7],[-37,-12]]);
    shape(ctx, '#172d37', [[-51,-27],[-16,-25],[9,-28],[15,-23],[4,-17],[-45,-20]]);
    shape(ctx, '#fff1c4', [[45,-28],[56,-25],[56,-18],[50,-15]]);
    shape(ctx, '#ca4d61', [[-73,-17],[-61,-20],[-62,-14],[-73,-12]]);
    livery(ctx, model, 8, -21, 22, 18, 11);
  } else {
    const van = model.kind === 'van';
    const truck = model.kind === 'truck';
    const roof = van ? -53 : truck ? -47 : -35;
    const body = [[-106,7],[-103,-16],[-96,van ? roof + 5 : -17],[-86,van ? roof : -19],[-49,roof + 2],[-37,roof],[22,roof],[42,roof + 5],[63,-18],[99,-13],[109,-2],[107,16],[95,24],[-96,24],[-106,17]];
    shape(ctx, '#0b2029', body.map(([x, y]) => [x * 1.025, y + 2]));
    shape(ctx, paint, body);
    shape(ctx, model.dark, [[-105,8],[-59,11],[75,11],[107,4],[106,17],[92,23],[-98,23],[-105,16]]);
    shape(ctx, glass, [[truck ? -38 : -87,roof + 7],[21,roof + 6],[40,roof + 11],[56,-17],[truck ? -40 : -91,-16]]);
    if (truck) {
      shape(ctx, '#174952', [[-104,-14],[-43,-16],[-45,-8],[-100,-7]]);
      shape(ctx, '#78aa61', [[-97,-16],[-96,-23],[-89,-27],[-77,-24],[-71,-26],[-58,-25],[-53,-18]]);
      line(ctx, '#b9d982', 1.5, [[-95,-20],[-86,-21],[-76,-18],[-61,-22],[-55,-21]]);
    } else line(ctx, model.dark, 3, [[-49,roof + 6],[-51,-15]]);
    line(ctx, model.dark, 3, [[19,roof + 6],[23,-15]]);
    line(ctx, '#e3f0db88', 1.4, [[truck ? -38 : -85, roof + 8],[19,roof + 7],[39,roof + 12]]);
    shape(ctx, model.stripe, [[-103,-3],[-23,-2],[32,-7],[78,-6],[103,-1],[102,6],[55,3],[12,8],[-102,8]]);
    line(ctx, '#fff2a858', 1.5, [[-95,-13],[-18,-13],[62,-14],[95,-10]]);
    line(ctx, '#162c3588', 1, [[22,-13],[24,13],[-29,14],[-30,-13]]);
    shape(ctx, '#fff3af', [[96,-11],[105,-7],[108,-2],[95,-3]]);
    shape(ctx, '#f6654d', [[-104,-12],[-97,-12],[-96,-2],[-105,-2]]);
    shape(ctx, '#112831', [[-105,15],[-87,16],[-89,21],[-104,20]]);
    tire(ctx, -66, 20, 15);
    tire(ctx, 71, 20, 15);
    livery(ctx, model, -13, -10, 27, 20, 13);
    if (!van && !truck) {
      shape(ctx, model.dark, [[-111,-19],[-77,-21],[-77,-17],[-111,-14]]);
      line(ctx, '#172733', 2.5, [[-95,-17],[-92,-11]]);
    }
  }
  ctx.restore();
}

export function rearCar(ctx, model, x, y, scale, angle = 0, braking = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ellipse(ctx, '#0c1723a8', 0, 1, model.kind === 'bike' ? 24 : 52, 9);
  ctx.transform(1, 0, angle * .24, 1, 0, 0);
  const paint = gradient(ctx, 0, -62, 0, -4, ['#ffedb2', model.color, model.color, model.dark]);
  if (model.kind === 'bike') {
    ellipse(ctx, '#081622', 0, -4, 8, 12);
    shape(ctx, '#172b36', [[-9,-3],[-14,-27],[-9,-38],[9,-38],[14,-27],[9,-3]]);
    shape(ctx, paint, [[-15,-21],[-17,-36],[-6,-43],[6,-43],[17,-36],[15,-21],[7,-16],[-7,-16]]);
    line(ctx, '#b8c6cb', 2.5, [[-23,-34],[-13,-35],[13,-35],[23,-34]]);
    ellipse(ctx, '#152e3d', 0, -50, 10, 11);
    ellipse(ctx, model.color, 0, -52, 9, 9);
    ctx.fillStyle = '#fb5260';
    ctx.fillRect(-9, -24, 18, 5);
    livery(ctx, model, -7, -17, 14, 9, 6);
  } else {
    const van = model.kind === 'van';
    const truck = model.kind === 'truck';
    const roof = van ? -69 : truck ? -60 : -49;
    const deck = van ? -27 : -22;
    shape(ctx, '#111724', [[-44,-24],[-27,-24],[-27,3],[-44,3],[-48,-2]]);
    shape(ctx, '#111724', [[44,-24],[27,-24],[27,3],[44,3],[48,-2]]);
    shape(ctx, '#233240', [[-40,-43],[-57,-47],[-56,-40],[-39,-37],[39,-37],[56,-40],[57,-47],[40,-43]]);
    shape(ctx, '#172a30', [[-48,-5],[-52,-19],[-48,deck-8],[-38,deck-16],[-34,roof + 6],[-24,roof],[22,roof],[34,roof + 6],[40,deck-16],[49,deck-8],[52,-19],[48,-5],[38,0],[-39,0]]);
    shape(ctx, paint, [[-48,-7],[-51,-19],[-47,deck-8],[-38,deck-16],[-33,roof + 6],[-24,roof],[22,roof],[33,roof + 6],[40,deck-16],[48,deck-8],[51,-19],[47,-7],[38,-2],[-39,-2]]);
    const glassBottom = van ? -34 : -30;
    shape(ctx, gradient(ctx, 0, roof + 7, 0, glassBottom, ['#a2bdba', '#52747e', '#1b3546']), [[-26,roof + 7],[25,roof + 7],[30,roof + 11],[34,glassBottom],[-34,glassBottom],[-31,roof + 12]]);
    shape(ctx, '#ffffff28', [[-24,roof+9],[-9,roof+9],[-22,glassBottom-2],[-31,glassBottom-2]]);
    line(ctx, '#fff8bf8c', 1, [[-29,roof + 7],[-22,roof + 3],[22,roof + 3],[28,roof + 6]]);
    if (truck) {
      shape(ctx, '#23404a', [[-42,-29],[-27,-33],[29,-33],[42,-29],[38,-19],[-38,-19]]);
      shape(ctx, '#7b9b58', [[-35,-26],[-25,-29],[-17,-27],[-7,-31],[7,-28],[21,-30],[32,-26],[31,-21],[-30,-21]]);
    }
    shape(ctx, model.stripe, [[-48,-29],[-34,-29],[-24,-25],[22,-25],[34,-29],[48,-29],[49,-21],[33,-21],[23,-17],[-24,-17],[-34,-21],[-49,-21]]);
    shape(ctx, '#452a37', [[-47,-23],[-30,-23],[-27,-14],[-46,-14]]);
    shape(ctx, '#452a37', [[47,-23],[30,-23],[27,-14],[46,-14]]);
    const lamp = braking ? '#ffb3a3' : '#ff4f56';
    if (braking) { ctx.shadowBlur = 13; ctx.shadowColor = '#ff4f56'; }
    shape(ctx, lamp, [[-46,-22],[-32,-22],[-30,-17],[-45,-17]]);
    shape(ctx, lamp, [[46,-22],[32,-22],[30,-17],[45,-17]]);
    ctx.shadowBlur = 0;
    line(ctx, '#ffe8ab', 1, [[-43,-18],[-36,-18]]);
    line(ctx, '#ffe8ab', 1, [[36,-18],[43,-18]]);
    shape(ctx, '#25333b', [[-46,-11],[46,-11],[43,-6],[36,-4],[-39,-4],[-45,-7]]);
    line(ctx, '#b3c7bf', 1, [[-37,-7],[-16,-7],[16,-7],[38,-7]]);
    livery(ctx, model, -12, -28, 24, 16, 11);
    if (van) {
      ctx.font = 'bold 5px Arial';
      ctx.fillStyle = '#e6f1d7';
      ctx.textAlign = 'center';
      ctx.fillText('CIANJUR  ·  KOTA', 0, -40);
    }
  }
  ctx.restore();
}
