import { Context, Point, Random, disc, glow, seededRandom, sprite } from './drawing';

export type Light = Point & { radius: number; phase: number };

// Paint small reusable sprigs at twice their display size. Needles on the
// upper surface catch blue skylight, the undersides stay in deep shadow.
function sprig(random: Random, lit: boolean, frost: number) {
  return sprite(200, 124, ctx => {
    ctx.translate(8, 63);
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    const colors = lit
      ? ['#061f1e', '#0d3d32', '#1d5742', '#37785a', '#76a583']
      : ['#020e16', '#041c20', '#092f2e', '#17443d', '#2d5a50'];

    function twig(x: number, y: number, length: number, angle: number) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = colors[1];
      ctx.fillRect(0, -1, length, 2);
      for (let i = 0; i < length * 4; i++) {
        const t = i / (length * 4);
        const side = i % 2 ? 1 : -1;
        const a = side * (0.25 + random() * 1.15) * (1 - 0.63 * t);
        const size = 5 + random() * 7;
        const base = (random() - 0.5) * 2;
        const snow = side < 0 && random() < frost;
        const shade = Math.floor(random() ** 2 * 4) + (side < 0 ? 1 : 0);
        ctx.strokeStyle = snow ? (random() > 0.5 ? '#dcecff' : '#93b3cc') : colors[shade];
        ctx.lineWidth = snow ? 1.6 : random() + 0.45;
        ctx.beginPath();
        ctx.moveTo(t * length, base);
        ctx.lineTo(t * length + Math.cos(a) * size, base + Math.sin(a) * size);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (let i = 0; i < 10; i++) {
      twig(i * 5, 0, 27 - i + random() * 6, (i % 2 ? 1 : -1) * (0.32 + random() * 0.41));
    }
    twig(3, 0, 72, -0.07);
  });
}

function foliage(ctx: Context, random: Random) {
  const tips = [0, 0, 0.04, 0.12, 0.25, 0.5].map((snow, i) => sprig(random, i > 1, snow));
  ctx.fillStyle = '#061818';
  ctx.fillRect(-6, 86, 12, 693);

  // Project whorls of boughs around the trunk, from the ground to the crown.
  for (let row = 28; row >= 0; row--) {
    const t = row / 28;
    const count = 8 + Math.floor(12 * t);
    for (let b = 0; b < count; b++) {
      const a = Math.PI * ((b + random()) / count - 0.5);
      const side = Math.sign(a);
      const length = (12 + 272 * t) * (0.8 + random() * 0.26);
      const dx = Math.sin(a) * length;
      const dy = (45 + Math.cos(a) * length * 0.19) * (0.55 + random() * 0.52);
      const origin = 124 + t * 556 + (random() - 0.5) * 26;
      const steps = 4 + Math.floor(length / 15);

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = u * dx;
        const y = origin + dy * (1.32 * u - 0.32 * u * u);
        const size = (0.35 + t * 0.65) * (0.72 + random() * 0.45);
        const tilt = Math.atan2(dy, Math.abs(dx)) - 0.7 * u + random() * 0.54;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(side * size, size);
        ctx.rotate(tilt);
        ctx.drawImage(tips[0], -28, -19, 94, 58);
        ctx.rotate(-0.45 - random() * 0.4);
        const level = Math.min(5, Math.floor(random() * 2.8 + 3.2 * u));
        ctx.drawImage(tips[level], -26, -33, 95, 59);
        ctx.restore();
      }
    }
  }
  ctx.save();
  ctx.translate(0, 136);
  ctx.rotate(-Math.PI / 2);
  ctx.drawImage(tips[3], -12, -22, 72, 44);
  ctx.restore();
}

function bauble(ctx: Context, x: number, y: number, r: number, red: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(r, r);
  glow(ctx, 0.22, 0.3, 1.44, '#000000dd');
  ctx.fillStyle = '#c99a4d';
  ctx.fillRect(-0.024, -1.7, 0.048, 0.7);
  ctx.fillRect(-0.23, -1.15, 0.46, 0.23);
  ctx.fillStyle = '#ffefac';
  ctx.fillRect(-0.15, -1.15, 0.09, 0.21);
  const surface = ctx.createRadialGradient(-0.36, -0.5, 0.03, -0.08, -0.05, 1.08);
  const shades = red
    ? ['#ffb997', '#ee351b', '#a1060f', '#40020b', '#7a0910', '#fb7551']
    : ['#fffdeb', '#ffdb78', '#d08019', '#6b3006', '#d19a41', '#ffe6ad'];
  [0, 0.18, 0.45, 0.77, 0.93, 1].forEach((stop, i) => surface.addColorStop(stop, shades[i]));
  disc(ctx, 0, 0, 1, surface);
  disc(ctx, -0.4, -0.55, 0.12, '#fffce2ef');
  disc(ctx, 0.56, -0.31, 0.072, '#ffefae');
  disc(ctx, 0.71, -0.22, 0.045, '#ffe4a6');
  glow(ctx, -0.08, 0.68, 0.37, '#ffb94364');
  ctx.restore();
}

function star(ctx: Context) {
  ctx.save();
  ctx.translate(0, 52);
  glow(ctx, 0, 0, 138, '#ffab3d65');
  glow(ctx, 0, 0, 73, '#ffbc49cb');
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = i * Math.PI / 5;
    const r = i % 2 ? 21 : 51;
    return { x: r * Math.sin(angle), y: -r * Math.cos(angle) };
  });
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    const metal = ctx.createLinearGradient(0, 0, p.x + q.x, p.y + q.y);
    metal.addColorStop(0, '#fffbc4');
    metal.addColorStop(0.45, i % 2 ? '#f1991d' : '#fff49f');
    metal.addColorStop(0.8, i % 2 ? '#ffdb75' : '#fffde8');
    ctx.fillStyle = metal;
    ctx.strokeStyle = '#fff6b8';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(p.x, p.y);
    ctx.lineTo(q.x, q.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

export function paintTree(ctx: Context) {
  const random = seededRandom(2026);
  foliage(ctx, random);
  const lights: Light[] = [];
  function bulb(x: number, y: number, radius: number) {
    lights.push({ x, y, radius, phase: random() * 2 * Math.PI });
    glow(ctx, x, y, radius * 9, '#ffaf3559');
    glow(ctx, x, y, radius * 3, '#ffbc49cb');
    disc(ctx, x, y, radius, '#ffface');
  }

  // Scatter tiny lights among the needles, behind the ornaments.
  for (let i = 0; i < 340; i++) {
    const t = Math.sqrt(random());
    bulb((random() - 0.5) * (t * 570 + 40), 117 + t * 614, 0.6 + random() * 1.65);
  }

  for (let row = 0; row < 7; row++) {
    const width = 33 + row * 38;
    const y = 148 + row * 85;
    const bulbs = Math.round(width / 7);
    const slope = row % 2 ? 1 : -1;
    for (let i = 0; i <= bulbs; i++) {
      const u = i * 2 / bulbs - 1;
      const drop = Math.sqrt(1 - u * u) * (19 + row * 7) + slope * u * 19;
      const swag = Math.sin(u * 7 + row) * (3 + row * 1.5);
      bulb(u * width, y + drop + swag + random() * 8, 1.6 + random() * 1.9);
    }

    const ornaments = row + 2;
    for (let i = 0; i < ornaments; i++) {
      const x = ((i + 0.24 + random() * 0.52) / ornaments * 2 - 1) * (width + 20);
      const drop = Math.sqrt(1 - (x / (width + 20)) ** 2) * (18 + row * 7);
      const r = 8 + random() * 9 + row * 0.76;
      bauble(ctx, x, y + drop + 26 + random() * 37, r, (row + i) % 3 !== 0);
    }
  }
  star(ctx);
  return lights;
}
