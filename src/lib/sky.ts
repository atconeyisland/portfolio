import { clamp, smoothstep } from './archiveMath';

type Rgb = [number, number, number];

const MOSS: Rgb = [157, 176, 74];
const FIELD: Rgb = [115, 130, 51];
const SOIL: Rgb = [105, 75, 53];
const SOIL_LIGHT: Rgb = [143, 105, 72];
const CLOUD: Rgb = [242, 238, 230];

const SKY_STOPS: Array<{ hour: number; top: Rgb; low: Rgb }> = [
  { hour: 0, top: [17, 29, 59], low: [60, 76, 113] },
  { hour: 5, top: [73, 91, 135], low: [214, 145, 117] },
  { hour: 7, top: [104, 166, 212], low: [246, 205, 158] },
  { hour: 10, top: [50, 145, 220], low: [167, 218, 244] },
  { hour: 13, top: [42, 135, 213], low: [186, 224, 241] },
  { hour: 15, top: [70, 151, 213], low: [229, 205, 179] },
  { hour: 16, top: [244, 164, 104], low: [255, 211, 153] },
  { hour: 17, top: [242, 123, 76], low: [255, 186, 123] },
  { hour: 18, top: [205, 99, 104], low: [245, 171, 140] },
  { hour: 19, top: [83, 80, 137], low: [225, 139, 121] },
  { hour: 21, top: [28, 38, 82], low: [91, 94, 151] },
  { hour: 24, top: [17, 29, 59], low: [60, 76, 113] },
];

function skyAt(hour: number): { top: Rgb; low: Rgb } {
  const stop = SKY_STOPS.findIndex((point) => point.hour >= hour);
  const next = SKY_STOPS[Math.max(1, stop)];
  const previous = SKY_STOPS[Math.max(0, stop - 1)];
  const amount = clamp((hour - previous.hour) / (next.hour - previous.hour), 0, 1);
  return { top: mix(previous.top, next.top, amount), low: mix(previous.low, next.low, amount) };
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function valueNoise(width: number, height: number, cell: number, random: () => number): (x: number, y: number) => number {
  const cols = Math.ceil(width / cell) + 2;
  const rows = Math.ceil(height / cell) + 2;
  const grid = Float32Array.from({ length: cols * rows }, () => random());
  return (x, y) => {
    const gx = x / cell;
    const gy = y / cell;
    const x0 = Math.floor(gx);
    const y0 = Math.floor(gy);
    const fx = smoothstep(0, 1, gx - x0);
    const fy = smoothstep(0, 1, gy - y0);
    const at = (i: number, j: number) => grid[j * cols + i] ?? 0;
    const top = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * fx;
    const bottom = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * fx;
    return top + (bottom - top) * fy;
  };
}

/**
 * A pixelated sky, grass, and soil texture sized to keep its source pixels square when it fills the page.
 */
export function makeSkyTexture(variant: 'sandbox' | 'bliss', width = 96, height = 54, time = new Date()): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const random = mulberry32(variant === 'bliss' ? 41 : 17);
  const broad = valueNoise(width, height, 18, random);
  const fine = valueNoise(width, height, 6, random);
  const detail = valueNoise(width, height, 2.5, random);
  const grass = valueNoise(width, height, 3, random);
  const bright = variant === 'bliss';
  const timeSky = skyAt(time.getHours() + time.getMinutes() / 60);
  const skyTop = timeSky.top;
  const skyLow = timeSky.low;
  const clouds = [
    { x: 0.66, y: 0.08, width: 0.24, height: 8 },
    { x: 0.2, y: 0.3, width: 0.17, height: 4 },
    { x: 0.9, y: 0.21, width: 0.14, height: 4 },
    { x: 0.46, y: 0.42, width: 0.18, height: 5 },
  ];
  const puffs = [[-0.46,-0.07,0.14,0.34],[-0.3,-0.39,0.23,0.64],[-0.08,-0.6,0.17,0.52],[0.12,-0.31,0.28,0.66],[0.35,-0.19,0.2,0.43],[0.43,-0.02,0.12,0.3]] as const;
  const field: Rgb = bright ? MOSS : FIELD;
  const soil: Rgb = bright ? [126, 91, 63] : SOIL;
  const soilLight: Rgb = bright ? [163, 117, 78] : SOIL_LIGHT;
  const image = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const horizon = height * (variant === 'bliss' ? 0.62 : 0.56) + Math.sin(x * 0.09) * 2.2 + (broad(x, 40) - 0.5) * 5;
      const transitionStart = height * 0.66 + (broad(x + 13, y * 0.12) - 0.5) * height * 0.08;
      const transitionEnd = height * 0.94 + (broad(x + 29, y * 0.12) - 0.5) * height * 0.08;
      let color: Rgb;
      if (y < horizon) {
        color = mix(skyTop, skyLow, clamp(y / horizon, 0, 1) ** 1.4);
        const cloudNoise = broad(x + 30, y * 1.7) * .48 + fine(x, y * 1.6) * .32 + detail(x + 7, y * 1.8) * .2;
        let coverage = 0;
        let cloudBottom = 0;
        for (const cloud of clouds) {
          const localX = (x - cloud.x * width) / (cloud.width * width) + (fine(x + 11, y + 3) - .5) * .2 + (detail(x * 1.3, y * 1.2) - .5) * .08;
          const localY = (y - horizon * cloud.y) / cloud.height + (broad(x + 17, y + 9) - .5) * .22 + (fine(x + 5, y * 1.4) - .5) * .12;
          let puff = 0;
          puffs.forEach(([cx, cy, rx, ry], index) => {
            const sx = cloud.x * width + index * 11;
            const sy = horizon * cloud.y + index * 7;
            const dx = (localX - cx - (fine(sx, sy) - .5) * .12) / (rx * (.86 + detail(sx, sy + 5) * .28));
            const dy = (localY - cy - (broad(sx + 13, sy) - .5) * .1) / (ry * (.82 + fine(sx + 17, sy + 3) * .36));
            puff = Math.max(puff, Math.exp(-.5 * (dx * dx + dy * dy)));
          });
          const amount = smoothstep(.24, .7, puff + (cloudNoise - .5) * .38);
          if (amount > coverage) { coverage = amount; cloudBottom = smoothstep(-.14, .16, localY); }
        }
        if (coverage > 0) {
          const pixel = Math.round(coverage * 4) / 4;
          color = mix(color, mix(CLOUD, skyLow, cloudBottom * .12), pixel * (.6 + cloudNoise * .18));
        }
      } else {
        const grassColor = mix(field, MOSS, grass(x, y) * 0.7);
        const earth = grass(x * 0.7, y * 0.8) * 0.45 + broad(x, y * 0.6) * 0.55;
        const soilColor = mix(soil, soilLight, earth);
        const soilBlend = smoothstep(transitionStart, transitionEnd, y);
        color = mix(grassColor, soilColor, soilBlend);
        color = mix(color, [0, 0, 0], clamp((y - horizon) / height, 0, 1) * 0.12);
      }
      const i = (y * width + x) * 4;
      image.data[i] = color[0];
      image.data[i + 1] = color[1];
      image.data[i + 2] = color[2];
      image.data[i + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
}
