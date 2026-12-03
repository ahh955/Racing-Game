export function shape(ctx, fill, points) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [index, point] of points.entries()) {
    if (index) ctx.lineTo(...point);
    else ctx.moveTo(...point);
  }
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  for (const [index, point] of points.entries()) {
    if (index) ctx.lineTo(...point);
    else ctx.moveTo(...point);
  }
  ctx.stroke();
}

export function ellipse(ctx, fill, x, y, radiusX, radiusY) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function gradient(ctx, x0, y0, x1, y1, colors) {
  const paint = ctx.createLinearGradient(x0, y0, x1, y1);
  colors.forEach((color, index) => paint.addColorStop(index / (colors.length - 1), color));
  return paint;
}

export function glow(ctx, x, y, radiusX, radiusY, stops) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(radiusX, radiusY);
  const paint = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [offset, color] of stops) paint.addColorStop(offset, color);
  ellipse(ctx, paint, 0, 0, 1, 1);
  ctx.restore();
}

export function box(ctx, fill, x, y, width, height, radius = 0) {
  ctx.fillStyle = fill;
  if (radius && ctx.roundRect) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, width, height);
  }
}
