import { profile } from '../content/profile';

export type BadgeArt = { front: string; back: string; strap: string };

const INK = '#0E0E10';
const PAPER = '#F2EEE6';
const COBALT = '#2A4BE0';
const WIDTH = 1024;
const HEIGHT = 1440;

const MONO = '"IBM Plex Mono", ui-monospace, monospace';
const SERIF = '"Instrument Serif", Georgia, serif';

async function loadFonts(): Promise<void> {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load(`400 320px ${SERIF}`),
    document.fonts.load(`italic 400 320px ${SERIF}`),
    document.fonts.load(`400 48px ${MONO}`),
    document.fonts.load(`500 48px ${MONO}`),
  ]).catch(() => undefined);
}

function canvasOf(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas is unavailable');
  return [canvas, ctx];
}

function mono(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color: string, align: CanvasTextAlign = 'left', spacing = 3) {
  ctx.font = `500 ${size}px ${MONO}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(text, x, y);
  ctx.letterSpacing = '0px';
}

function frontFace(): string {
  const [canvas, ctx] = canvasOf(WIDTH, HEIGHT);
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = 'rgba(242,238,230,0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, WIDTH - 72, HEIGHT - 72);

  mono(ctx, 'FIELD CARD / 01', 84, 260, 46, 'rgba(242,238,230,0.98)');
  ctx.fillStyle = 'rgba(242,238,230,0.22)';
  ctx.fillRect(84, 290, WIDTH - 168, 3);

  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER;
  ctx.font = `400 320px ${SERIF}`;
  ctx.letterSpacing = '-12px';
  ctx.fillText('Anvi', 76, 610);
  ctx.font = `italic 400 300px ${SERIF}`;
  ctx.fillText('Trivedi', 76, 870, 850);
  ctx.letterSpacing = '0px';

  mono(ctx, 'SOFTWARE · MACHINE LEARNING', 84, 980, 44, 'rgba(242,238,230,0.98)', 'left', 2);
  mono(ctx, 'SELECTED WORK & EXPERIMENTS', 84, 1052, 34, 'rgba(242,238,230,0.86)', 'left', 2);

  ctx.fillStyle = COBALT;
  ctx.fillRect(36, HEIGHT - 36 - 22, WIDTH - 72, 22);
  return canvas.toDataURL('image/png');
}

async function backFace(_siteUrl: string): Promise<string> {
  const [canvas, ctx] = canvasOf(WIDTH, HEIGHT);
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.strokeStyle = 'rgba(14,14,16,0.2)';
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, WIDTH - 72, HEIGHT - 72);

  mono(ctx, 'SAY HELLO', WIDTH / 2, 250, 42, 'rgba(14,14,16,0.78)', 'center');

  mono(ctx, 'A FEW THINGS I CARE ABOUT', WIDTH / 2, 355, 34, 'rgba(14,14,16,0.72)', 'center');
  const entries = [
    ['01', 'SOFTWARE ENGINEERING', 'Thoughtful systems, built to last.'],
    ['02', 'APPLIED MACHINE LEARNING', 'Models made useful in practice.'],
    ['03', 'PRODUCT-MINDED TOOLS', 'Clear details. Human outcomes.'],
  ];
  entries.forEach(([number, title, note], index) => {
    const y = 500 + index * 210;
    mono(ctx, number, 100, y, 34, 'rgba(14,14,16,0.62)', 'left', 2);
    mono(ctx, title, 170, y, 34, INK, 'left', 2);
    ctx.fillStyle = 'rgba(14,14,16,0.58)';
    ctx.font = `400 46px ${SERIF}`;
    ctx.textAlign = 'left';
    ctx.fillText(note, 170, y + 56);
    ctx.fillStyle = 'rgba(14,14,16,0.18)';
    ctx.fillRect(100, y + 112, WIDTH - 200, 2);
  });
  mono(ctx, profile.name.toUpperCase(), WIDTH / 2, 1230, 34, INK, 'center', 4);

  ctx.fillStyle = COBALT;
  ctx.fillRect(36, HEIGHT - 36 - 22, WIDTH - 72, 22);
  return canvas.toDataURL('image/png');
}

function strapBand(): string {
  const unit = 'FIELD NOTES / SOFTWARE / ML';
  const [probe, probeCtx] = canvasOf(8, 8);
  probeCtx.font = `500 44px ${MONO}`;
  probeCtx.letterSpacing = '6px';
  const textWidth = probeCtx.measureText(unit).width;
  const gap = 64;
  const tile = Math.ceil(textWidth + gap);
  probe.remove();

  const repeats = Math.max(2, Math.floor(1536 / tile));
  const [canvas, ctx] = canvasOf(tile * repeats, 128);
  ctx.fillStyle = COBALT;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < repeats; i++) {
    mono(ctx, unit, i * tile + gap / 2 + textWidth / 2, 78, 44, INK, 'center', 6);
    ctx.fillStyle = PAPER;
    ctx.fillRect(i * tile + tile - 5, 60, 10, 10);
  }
  return canvas.toDataURL('image/png');
}

export async function makeBadgeArt(siteUrl: string): Promise<BadgeArt> {
  await loadFonts();
  return { front: frontFace(), back: await backFace(siteUrl), strap: strapBand() };
}
