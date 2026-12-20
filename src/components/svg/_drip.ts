// Géométrie déterministe des coulures (cahier 5.3). Aucune valeur aléatoire au rendu.
export interface Drip { x: number; w: number; h: number; d: string; drop: boolean; shine: boolean }

const BASE_X = [90, 260, 410, 600, 720, 880, 1010, 1190, 1330];
const BASE_W = [22, 30, 18, 34, 24, 20, 28, 18, 32];
const BASE_H = [64, 96, 44, 80, 56, 40, 88, 50, 72];

export function dripPath(x: number, w: number, h: number, top = 20): string {
  const r = w / 2;
  return `M${x - r},${top} L${x - r},${h - r} A${r},${r} 0 0 0 ${x + r},${h - r} L${x + r},${top} Z`;
}

/** 9 coulures : seed 1 = table de référence, les autres décalées de (seed - 1) x 37 modulo 1440. */
export function dividerDrips(seed: number): Drip[] {
  const s = Math.max(1, Math.min(9, Math.round(seed)));
  const shift = ((s - 1) * 37) % 1440;
  const items = BASE_X.map((bx, i) => {
    const x = (bx + shift) % 1440;
    const w = BASE_W[(i + s - 1) % 9];
    const h = BASE_H[(i + 2 * (s - 1)) % 9];
    return { x, w, h };
  });
  const byLength = [...items].map((it, i) => ({ i, h: it.h })).sort((a, b) => b.h - a.h);
  const drops = new Set(byLength.slice(0, 3).map((o) => o.i));
  const shines = new Set(byLength.slice(0, 2).map((o) => o.i));
  return items.map((it, i) => ({ ...it, d: dripPath(it.x, it.w, it.h), drop: drops.has(i), shine: shines.has(i) }));
}

/** Bord ondulé : n demi-ondulations entre x0 et x1, amplitude amp autour de y. */
export function wave(y: number, amp: number, n: number, x0: number, x1: number, phase = 0): string {
  const step = (x1 - x0) / n;
  let d = `M${x0},${y}`;
  for (let i = 0; i < n; i++) {
    const cx = x0 + step * i + step / 2;
    const sign = (i + phase) % 2 === 0 ? 1 : -1;
    d += ` Q${cx.toFixed(1)},${y + sign * amp} ${(x0 + step * (i + 1)).toFixed(1)},${y}`;
  }
  return d;
}
