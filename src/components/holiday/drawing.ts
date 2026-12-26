export type Context = CanvasRenderingContext2D;
export type Point = { x: number; y: number };
export type Random = () => number;

// Reuse the same landscape and decoration placement after a resize.
export function seededRandom(seed: number): Random {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function disc(ctx: Context, x: number, y: number, radius: number, fill: string | CanvasGradient) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export function glow(ctx: Context, x: number, y: number, radius: number, color: string) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, color.slice(0, 7) + '00');
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
}

export function sprite(width: number, height: number, paint: (ctx: Context) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) paint(ctx);
  return canvas;
}

// A spruce in silhouette, built from whorls that sag under the weight of the snow.
function pine(ctx: Context, x: number, y: number, height: number, random: Random) {
  ctx.beginPath();
  ctx.moveTo(x, y - height);
  for (const sign of [-1, 1]) {
    const spread = height * (0.13 + random() * 0.1) * sign;
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - height);
    for (let tier = 1; tier <= 21; tier++) {
      const t = tier / 24;
      const length = (0.7 + random() * 0.5) * spread * t;
      const top = y + (t - 1) * height;
      for (let twig = 0; twig < 9; twig++) {
        const u = twig / 9;
        const dy = (0.09 * t * u + random() * 0.03) * height;
        ctx.lineTo(x + length * (u + random() * 0.22), top + dy);
      }
      ctx.lineTo(x + length * 0.24, top + height * 0.06);
    }
    ctx.lineTo(x, y);
    ctx.closePath();
  }
  ctx.fill();
}

export function landscape(ctx: Context, w: number, h: number, cx: number, floor: number, scale: number) {
  const random = seededRandom(12);
  const sky = ctx.createLinearGradient(0, 0, 0, floor);
  sky.addColorStop(0, '#030e20');
  sky.addColorStop(0.65, '#0b223d');
  sky.addColorStop(1, '#355577');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  glow(ctx, cx, floor - 330 * scale, 620 * scale, '#4581b665');
  glow(ctx, cx, floor - 80 * scale, 430 * scale, '#8ebbd994');

  for (let i = 0; i < w * h / 1800; i++) {
    const x = random() * w;
    const y = random() * floor;
    const r = random() ** 3;
    if (r > 0.94) glow(ctx, x, y, 8, '#b4dcff46');
    disc(ctx, x, y, 0.3 + r, '#d6edff7a');
  }

  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = ['#243f5cc7', '#112941e8', '#06182df7'][layer];
    for (let i = 0; i < 80 - layer * 22; i++) {
      const x = (i + random()) / (80 - layer * 22) * w;
      const edges = Math.pow(Math.abs(x / w * 2 - 1), 5);
      const height = scale * (70 + 175 * edges + 90 * Math.sin(x / w * Math.PI * 2 - 0.5) ** 2);
      pine(ctx, x, floor + (layer * 27 - 48) * scale, height * (0.5 + random() * 0.7), random);
    }
    glow(ctx, cx, floor, 530 * scale, '#c6e7ff35');
  }

  const snow = ctx.createLinearGradient(0, floor - 54 * scale, 0, h);
  snow.addColorStop(0, '#709abf');
  snow.addColorStop(0.4, '#46688a');
  snow.addColorStop(1, '#162c4c');
  ctx.fillStyle = snow;
  ctx.beginPath();
  for (let x = 0; x <= w + 1; x++) {
    const dy = -27 + 8 * Math.sin(x * 0.013) + 14 * Math.sin(x * 0.003) + random() * 2;
    ctx.lineTo(x, floor + dy * scale);
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.fill();
  ctx.save();
  ctx.translate(cx, floor);
  ctx.scale(scale, scale * 0.2);
  glow(ctx, 0, 20, 395, '#facc89e6');
  glow(ctx, 0, -70, 315, '#0a1422ff');
  ctx.restore();
  for (let i = 0; i < w * 2; i++) {
    ctx.fillStyle = i % 2 ? '#f5faff36' : '#08152c26';
    ctx.fillRect(random() * w, floor + random() * (h - floor), random() * 4, 0.75);
  }
  const shade = ctx.createLinearGradient(0, 0, w, 0);
  shade.addColorStop(0, '#000b1d67');
  shade.addColorStop(0.6, '#000b1d00');
  shade.addColorStop(1, '#000b1d40');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
}
