import { useEffect, useRef } from 'react';
import { Context, disc, glow, landscape, seededRandom, sprite } from './drawing';
import { Light, paintTree } from './tree';
import styles from './holiday.module.css';

function snowField(width: number, height: number) {
  const random = seededRandom(2027);
  const flakes = Array.from({ length: Math.min(560, Math.floor(width * height / 2350)) }, () => {
    const depth = random() ** 2;
    return {
      x: random() * (width + 100),
      y: random() * (height + 30),
      phase: random() * 6.28,
      speed: 19 + depth * 65,
      radius: 0.6 + depth * 2.2,
      blurred: depth > 0.91,
    };
  });

  const soft = sprite(32, 32, ctx => glow(ctx, 16, 16, 16, '#ebf8ffcc'));
  const sharp = sprite(32, 32, ctx => {
    glow(ctx, 16, 16, 16, '#ebf8ff99');
    disc(ctx, 16, 16, 8, '#ebf8ff');
  });

  return (ctx: Context, time: number) => {
    for (const f of flakes) {
      const wind = 19 * Math.sin(time * 0.36 + f.phase) + 10 * Math.cos(time + f.phase);
      const x = (f.x + time * f.speed * 0.17) % (width + 100) - 50 + wind;
      const y = (f.y + time * f.speed) % (height + 30) - 15;
      const r = f.radius * (f.blurred ? 3.2 : 1.65);
      ctx.globalAlpha = 0.55 + 0.28 * Math.sin(f.phase * 4 + time * 0.85);
      ctx.drawImage(f.blurred ? soft : sharp, x - r, y - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
  };
}

function twinkle(ctx: Context, lights: Light[], time: number, halo: HTMLCanvasElement) {
  ctx.globalCompositeOperation = 'lighter';
  for (const { x, y, radius, phase } of lights) {
    const pulse = (0.5 + 0.5 * Math.sin(time * (1.45 + phase * 0.15) + phase * 11)) ** 4;
    if (pulse < 0.03) continue;
    const r = radius * 9;
    ctx.globalAlpha = pulse * 0.9;
    ctx.drawImage(halo, x - r, y - r, 2 * r, 2 * r);
    if (radius > 2.8 && pulse > 0.8) {
      ctx.globalAlpha = (pulse - 0.8) * 2;
      ctx.fillStyle = '#fff0bd';
      ctx.fillRect(x - r * 0.4, y, r * 0.8, 0.9);
      ctx.fillRect(x, y - r * 0.4, 0.9, r * 0.8);
    }
  }
  ctx.globalAlpha = 0.5 + 0.33 * Math.sin(time * 1.65);
  ctx.drawImage(halo, -95, -43, 190, 190);
}

function prepare(canvas: HTMLCanvasElement, w: number, h: number, maxRatio: number) {
  const ratio = Math.min(Math.max(window.devicePixelRatio, 1.25), maxRatio, Math.sqrt(3_200_000 / (w * h)));
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  const ctx = canvas.getContext('2d');
  ctx?.scale(ratio, ratio);
  return ctx;
}

export default function WinterScene({ paused }: { paused: boolean }) {
  const backdrop = useRef<HTMLCanvasElement>(null);
  const effects = useRef<HTMLCanvasElement>(null);
  const treeArea = useRef<HTMLDivElement>(null);
  const animate = useRef<(play: boolean) => void>(() => {});

  useEffect(() => {
    const base = backdrop.current!;
    const overlay = effects.current!;
    const area = treeArea.current!;
    const halo = sprite(80, 80, ctx => {
      glow(ctx, 40, 40, 40, '#ff890089');
      glow(ctx, 40, 40, 17, '#ffb334e6');
      glow(ctx, 40, 40, 9, '#fffacaef');
    });

    let frame = 0;
    let playing = false;
    let elapsed = 0;
    let last = 0;
    let render: () => void;

    function tick(now: number) {
      if (now - last >= 1000 / 30 - 1) {
        elapsed += Math.min(100, now - last) / 1000;
        last = now;
        render?.();
      }
      frame = requestAnimationFrame(tick);
    }

    animate.current = play => {
      playing = play;
      cancelAnimationFrame(frame);
      if (playing && !document.hidden) frame = requestAnimationFrame(tick);
    };
    const onVisibility = () => animate.current(playing);
    document.addEventListener('visibilitychange', onVisibility);

    // Keep the expensive foliage layer fixed when only the lights and snow move.
    const resize = new ResizeObserver(() => {
      const { width: w, height: h, left, top } = base.getBoundingClientRect();
      if (!w || !h) return;
      const background = prepare(base, w, h, 2);
      const ctx = prepare(overlay, w, h, 1.5);
      if (!background || !ctx) return;
      const bounds = area.getBoundingClientRect();
      const scale = Math.min(bounds.height / 800, bounds.width / 670);
      const x = bounds.left - left + bounds.width / 2;
      const y = bounds.bottom - top - scale * 800;
      landscape(background, w, h, x, bounds.bottom - top, scale);
      background.translate(x, y);
      background.scale(scale, scale);
      const lights = paintTree(background);
      const snow = snowField(w, h);
      render = () => {
        ctx.clearRect(0, 0, w, h);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        twinkle(ctx, lights, elapsed, halo);
        ctx.restore();
        snow(ctx, elapsed);
      };
      render();
    });
    resize.observe(base);
    resize.observe(area);
    return () => {
      resize.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => animate.current(!paused), [paused]);

  return (
    <>
      <div className={styles.tree} ref={treeArea} aria-hidden />
      <canvas ref={backdrop} aria-hidden />
      <canvas ref={effects} aria-hidden />
    </>
  );
}
