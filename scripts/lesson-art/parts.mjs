// What the pictures in the cooking lessons are made of: hands, tools, food and signs. Every picture is
// 320 by 200. The look is that of the food drawings: flat colors and a dark ink outline, 3 thick here.
import { readFileSync } from 'node:fs';
import opentype from 'opentype.js';

const root = new URL('../../', import.meta.url);
const fontFile = readFileSync(new URL('assets/fonts/Gabarito_800ExtraBold.ttf', root));
const { parse } = opentype;
const font = parse(
  fontFile.buffer.slice(fontFile.byteOffset, fontFile.byteOffset + fontFile.byteLength),
);

export const INK = '#17352A';
export const c = {
  skin: '#D9996B',
  skinDark: '#C07F52',
  nail: '#F3CDB0',
  sleeve: '#3FA564',
  steel: '#DCE5E8',
  steelDark: '#B4C3C9',
  iron: '#5B6B66',
  ironDark: '#42514C',
  wood: '#E0AC6B',
  woodDark: '#C98F4B',
  white: '#FFFFFF',
  cream: '#FFF6DF',
  sky: '#BFE4F8',
  blue: '#8CCBF0',
  green: '#4FAE4B',
  forest: '#1E5A3A',
  lime: '#A5CF4C',
  mint: '#D9F0C9',
  red: '#F0452F',
  rose: '#EE7564',
  blush: '#F9B9AC',
  orange: '#F5962F',
  apricot: '#FBB870',
  yellow: '#FFD45E',
  butter: '#FFE9B0',
  brown: '#A9683B',
  toast: '#D08A4A',
  cocoa: '#7A4A35',
  black: '#3A3F3C',
  gray: '#B7C5CE',
  clay: '#A8392A',
};

const n = (value) => String(Math.round(value * 10) / 10);

/* Lines and shapes */

/** A filled shape with an outline. */
export const shape = (d, fill = c.white, width = 3) =>
  `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
/** A shape without an outline. */
export const flat = (d, fill, opacity = 1) =>
  `<path d="${d}" fill="${fill}"${opacity < 1 ? ` fill-opacity="${opacity}"` : ''}/>`;
export const line = (d, color = INK, width = 3, dash = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
export const oval = (x, y, rx, ry = rx) =>
  `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 0 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 0 ${n(-rx * 2)} 0z`;
export const box = (x, y, w, h, r = 0) =>
  `M${n(x + r)} ${n(y)}h${n(w - 2 * r)}q${r} 0 ${r} ${r}v${n(h - 2 * r)}q0 ${r} ${-r} ${r}h${n(2 * r - w)}q${-r} 0 ${-r} ${-r}v${n(2 * r - h)}q0 ${-r} ${r} ${-r}z`;
export const at = (x, y, content, { scale = 1, turn = 0, flip = false } = {}) =>
  `<g transform="translate(${n(x)} ${n(y)})${turn ? ` rotate(${turn})` : ''}${scale !== 1 || flip ? ` scale(${flip ? -scale : scale} ${scale})` : ''}">${content}</g>`;
export const faded = (content, opacity = 0.4) => `<g opacity="${opacity}">${content}</g>`;

/* Food */

/** One of the food drawings, by its file name, around a middle. */
export function food(name, x, y, size = 80, turn = 0) {
  const file = readFileSync(new URL(`assets/foods/${name}.svg`, root), 'utf8');
  const inside = file.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  const scale = size / 48;
  return `<g transform="translate(${n(x)} ${n(y)})${turn ? ` rotate(${turn})` : ''} scale(${Math.round(scale * 100) / 100}) translate(-24 -24)" fill="${INK}">${inside}</g>`;
}
/** Small pieces of one kind. */
export const bits = (points, { r = 5, fill = c.orange, kind = 'cube', width = 2.5 } = {}) =>
  points
    .map(([x, y, turn = 0]) =>
      kind === 'cube'
        ? at(x, y, shape(box(-r, -r, 2 * r, 2 * r, 2), fill, width), { turn })
        : shape(oval(x, y, r), fill, width),
    )
    .join('');

/* Words and signs */

const outline = (text, size) => {
  const path = font.getPath(text, 0, 0, size);
  return { d: path.toPathData(1), width: font.getAdvanceWidth(text, size) };
};
export function words(text, x, y, size = 18, color = INK) {
  const { d, width } = outline(text, size);
  return at(x - width / 2, y + size * 0.35, flat(d, color));
}
/** A name on a white label. With a point, a line runs to what it names. */
export function label(text, x, y, to = null, { size = 15, fill = c.white } = {}) {
  const { width } = outline(text, size);
  const w = width + 18;
  return (
    (to ? line(`M${x} ${y}L${to[0]} ${to[1]}`, INK, 2.5) + flat(oval(to[0], to[1], 4), INK) : '') +
    shape(box(x - w / 2, y - 13, w, 26, 12), fill, 2.5) +
    words(text, x, y, size)
  );
}
/** Which way something moves. A bend above 0 curves to the left of the way it goes. */
export function arrow(x1, y1, x2, y2, bend = 0, color = c.clay) {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const length = Math.hypot(dx, dy);
  const [mx, my] = [(x1 + x2) / 2 + (dy / length) * bend, (y1 + y2) / 2 - (dx / length) * bend];
  const angle = Math.atan2(y2 - my, x2 - mx);
  const tip = (turn) =>
    `${n(x2 - 13 * Math.cos(angle + turn))} ${n(y2 - 13 * Math.sin(angle + turn))}`;
  const d = `M${x1} ${y1}Q${n(mx)} ${n(my)} ${x2} ${y2}M${tip(0.6)}L${x2} ${y2}L${tip(-0.6)}`;
  return line(d, c.white, 9) + line(d, color, 4.5);
}
export const yes = (x, y, r = 14) =>
  shape(oval(x, y, r), c.forest, 2.5) +
  line(`M${x - r * 0.45} ${y}l${r * 0.33} ${r * 0.38}l${r * 0.6} ${-r * 0.75}`, c.white, r * 0.26);
export const not = (x, y, r = 14) =>
  shape(oval(x, y, r), c.clay, 2.5) +
  line(
    `M${x - r * 0.38} ${y - r * 0.38}l${r * 0.76} ${r * 0.76}m0 ${-r * 0.76}l${-r * 0.76} ${r * 0.76}`,
    c.white,
    r * 0.26,
  );
/** A clock with a slice for the time that passes, in parts of a turn. */
export function clock(x, y, r = 30, part = 0.25) {
  const end = part * 2 * Math.PI - Math.PI / 2;
  const inner = r - 7;
  const [ex, ey] = [x + inner * Math.cos(end), y + inner * Math.sin(end)];
  return (
    shape(oval(x, y, r), c.white) +
    (part >= 1
      ? flat(oval(x, y, inner), c.orange)
      : flat(
          `M${x} ${y}V${y - inner}A${inner} ${inner} 0 ${part > 0.5 ? 1 : 0} 1 ${n(ex)} ${n(ey)}z`,
          c.orange,
        )) +
    line(
      `M${x} ${y - inner + 3}V${y}L${n(x + (inner - 5) * Math.cos(end))} ${n(y + (inner - 5) * Math.sin(end))}`,
    ) +
    flat(oval(x, y, 3), INK)
  );
}
export const steam = (x, y, h = 30) =>
  line(`M${x} ${y}q-8 ${-h / 4} 0 ${-h / 2}t0 ${-h / 2}`, c.gray, 4);
export const steams = (x, y, h = 30, gap = 20) =>
  [-gap, 0, gap].map((dx) => steam(x + dx, y, h)).join('');
export const drop = (x, y, r = 7, fill = c.blue) =>
  shape(
    `M${x} ${n(y - r * 1.7)}q${n(r * 1.2)} ${n(r * 1.4)} ${n(r)} ${n(r * 2)}a${n(r)} ${n(r)} 0 0 1 ${n(-2 * r)} 0q${n(-r * 0.2)} ${n(-r * 0.6)} ${n(r)} ${n(-r * 2)}z`,
    fill,
    2.5,
  );
export const sparkle = (x, y, r = 8, fill = c.yellow) =>
  shape(
    `M${x} ${y - r}q${r * 0.2} ${r * 0.8} ${r} ${r}q${-r * 0.8} ${r * 0.2} ${-r} ${r}q${-r * 0.2} ${-r * 0.8} ${-r} ${-r}q${r * 0.8} ${-r * 0.2} ${r} ${-r}z`,
    fill,
    2,
  );
export const grains = (x, y, spread = 22, fill = c.white) =>
  [
    [-1, 0],
    [-0.5, 0.7],
    [0, 0.1],
    [0.45, 0.8],
    [0.9, 0.2],
    [-0.2, 1.3],
    [0.6, 1.5],
  ]
    .map(([dx, dy]) => shape(oval(x + dx * spread, y + dy * 18, 2.6), fill, 1.8))
    .join('');

/* Hands. A finger is a thick line with round ends, bent where the joints are. */

export const finger = (d, width = 17) => line(d, INK, width + 6) + line(d, c.skin, width);
const nail = (x, y, turn = 0) => at(x, y, flat(box(-4, -5, 8, 10, 4), c.nail), { turn });
const cuff = (d) => shape(d, c.sleeve);

/** Pinching the blade of `knife` from the same spot: thumb on the near side, three fingers around the handle. */
export function pinchGrip({ arm = true } = {}) {
  const behind =
    (arm ? cuff('M92 -34L150 -44L150 22L104 30z') : '') +
    shape(
      'M-16 -14C-14 -34 6 -46 34 -46C62 -47 84 -42 104 -36L112 26C92 34 70 36 52 32L10 24z',
      c.skin,
    ) +
    finger('M6 -28L-18 -20L-24 4', 15);
  const front =
    finger('M34 40L33 14', 15) +
    finger('M53 40L52 15', 15) +
    finger('M71 37L70 15', 14) +
    nail(33, 14) +
    nail(52, 15) +
    nail(70, 15) +
    // The thumb and its base lie over the top of the handle.
    line('M46 -25L12 -12L-20 12', INK, 25) +
    line('M46 -25L12 -12L-20 12', c.skin, 19) +
    flat('M20 -40C50 -44 78 -38 98 -30L92 -2C70 6 44 -2 30 -8z', c.skin) +
    line('M34 -8C52 0 72 2 90 -4', c.skinDark, 2.5) +
    nail(-17, 10, 52);
  return { behind, front };
}
/** Side view, its heel at 0,0 and pointing left. The edge is at the bottom. */
export const knife = (length = 150) =>
  shape(`M-4 -12H92Q104 -12 104 0T92 12H-4z`, c.cocoa) +
  flat(oval(24, 0, 3), c.steel) +
  flat(oval(52, 0, 3), c.steel) +
  flat(oval(80, 0, 3), c.steel) +
  shape(
    `M0 -14H${-length * 0.55}Q${-length * 0.9} -12 ${-length} 16Q${-length * 0.65} 30 0 32z`,
    c.steel,
  ) +
  line(`M-8 23Q${-length * 0.6} 23 ${-length + 14} 14`, c.steelDark, 2.5);
export const heldKnife = (length = 150, options) => {
  const { behind, front } = pinchGrip(options);
  return behind + knife(length) + front;
};

/** From the side, fingertips tucked away. The knuckles are at 0,0 and the food's top is 44 below. */
export const claw = () =>
  cuff('M118 -78L150 -58L128 -8L96 -28z') +
  finger('M70 -22L52 12L34 36', 17) +
  shape('M12 -40C40 -62 84 -66 116 -48L100 -10C80 4 56 8 40 0z', c.skin) +
  finger('M42 -28L17 -6L31 32', 17) +
  finger('M34 -32L10 -2L20 34', 19) +
  flat('M26 -44C50 -56 80 -56 100 -46L84 -16C66 -6 50 -8 38 -14z', c.skin) +
  line('M3 -6q-1 5 1 9', c.skinDark, 2.5);

/** Fingers and thumb held together, pointing down. The tips meet at 0,0. */
export const pinch = () =>
  cuff('M44 -112L92 -92L76 -54L30 -76z') +
  finger('M44 -58L40 -34L22 -16', 15) +
  finger('M34 -62L26 -34L12 -10', 16) +
  shape('M10 -66C18 -90 40 -98 66 -84C78 -72 72 -50 54 -42C34 -36 14 -46 10 -66z', c.skin) +
  finger('M18 -66L6 -36L2 -8', 17) +
  finger('M20 -56L-10 -34L-6 -8', 16) +
  flat('M16 -70C24 -86 44 -90 60 -78C66 -66 56 -52 44 -50C32 -46 22 -52 16 -62z', c.skin);

/** A fist around a handle that runs straight up and down through 0,0. Put the tool behind it. */
export const fist = () =>
  cuff('M44 -28L88 -20L84 30L40 26z') +
  shape('M-4 -30C20 -36 46 -30 52 -22L50 24C36 34 12 36 -4 30z', c.skin) +
  finger('M16 -20L-10 -19', 14) +
  finger('M16 -3L-13 -2', 14) +
  finger('M16 14L-12 15', 14) +
  finger('M14 28L-7 29', 11) +
  flat('M12 -26C28 -32 42 -28 47 -20L45 22C36 28 22 30 14 28z', c.skin) +
  finger('M30 -26L4 -37', 15);

/** A flat hand from the side, reaching to the left. The fingertips are at 0,0. */
export const reach = () =>
  cuff('M104 -26L150 -34L154 12L108 14z') +
  finger('M50 6L22 20', 14) +
  shape('M44 -16C64 -26 92 -28 112 -24L114 12C92 18 66 18 48 10z', c.skin) +
  finger('M60 -4L30 -4L4 4', 16) +
  finger('M64 -10L34 -12L6 -4', 16) +
  flat('M52 -14C70 -22 92 -24 109 -21L111 9C92 14 70 12 56 6z', c.skin);

/* Tools. Those that stand on something have the middle of their bottom at x,y. */

export const board = (x, y, w = 260) => shape(box(x - w / 2, y - 14, w, 14, 6), c.wood);
/** A board from above, which holds whatever is cut on it. */
export const boardTop = (x = 160, y = 100, w = 250, h = 150) =>
  shape(box(x - w / 2, y - h / 2, w, h, 18), c.wood) +
  shape(oval(x + w / 2 - 20, y - h / 2 + 20, 6), c.butter, 2.5);
/** A pan from the side, with its handle to the right. `inside` is drawn behind the rim. */
export const pan = (x, y, { w = 140, inside = '', body = c.iron } = {}) =>
  inside +
  shape(`M${x + w / 2 - 6} ${y - 22}l84 -14q8 0 7 7l-86 17z`, c.ironDark) +
  shape(
    `M${x - w / 2} ${y - 26}H${x + w / 2}L${x + w / 2 - 12} ${y - 5}Q${x + w / 2 - 16} ${y} ${x + w / 2 - 24} ${y}H${x - w / 2 + 24}Q${x - w / 2 + 16} ${y} ${x - w / 2 + 12} ${y - 5}z`,
    body,
  );
/** A pan from above. */
export const panTop = (x, y, r, inside = '', handle = 110) =>
  shape(box(x + r - 6, y - 9, handle, 18, 8), c.ironDark) +
  shape(oval(x, y, r), c.iron) +
  shape(oval(x, y, r - 10), c.ironDark, 2) +
  inside;
/** A pot you can look into from the side. `level` is how full it is. */
export function pot(x, y, { w = 130, h = 84, level = 0.65, liquid = c.sky, inside = '' } = {}) {
  const top = y - 8 - (h - 16) * level;
  return (
    line(`M${x - w / 2 - 14} ${y - h + 22}h${w + 28}`, INK, 15) +
    line(`M${x - w / 2 - 14} ${y - h + 22}h${w + 28}`, c.ironDark, 9) +
    shape(box(x - w / 2, y - h, w, h, 12), c.steel) +
    flat(box(x - w / 2 + 9, y - h + 4, w - 18, h - 13, 6), c.white) +
    (level ? flat(box(x - w / 2 + 9, top, w - 18, y - 9 - top, 6), liquid) : '') +
    inside +
    line(`M${x - w / 2 - 4} ${y - h}h${w + 8}`, INK, 6)
  );
}
export const lid = (x, y, w = 130) =>
  shape(oval(x, y - 26, 8, 6), c.ironDark) +
  shape(
    `M${x - w / 2 - 4} ${y}Q${x - w / 2 + 4} ${y - 21} ${x} ${y - 21}T${x + w / 2 + 4} ${y}z`,
    c.steelDark,
  );
/** The stove. Its flames are low, medium or high: 1, 2 or 3. */
export const stove = (x, y = 168, level = 2, w = 190) =>
  shape(box(x - w / 2, y, w, 40, 6), c.steel) +
  (level
    ? [-44, -22, 0, 22, 44]
        .map((dx) => {
          const h = 5 + level * 6;
          return (
            shape(
              `M${x + dx} ${n(y - h)}q9 ${n(h * 0.45)} 7 ${n(h * 0.72)}q-1 ${n(h * 0.28)} -7 ${n(h * 0.28)}t-7 ${n(-h * 0.28)}q-1 ${n(-h * 0.3)} 7 ${n(-h * 0.72)}z`,
              c.orange,
              2,
            ) + flat(oval(x + dx, y - h * 0.24, 2.6, h * 0.18), c.yellow)
          );
        })
        .join('')
    : '') +
  line(`M${x - 62} ${y - 5 - level * 6}h124`, INK, 4);
/** Where things stand on the stove, for a flame. */
export const onStove = (level, y = 168) => y - 6 - level * 6;
/** The knob of a stove. 0 is off, 1 is high. */
export function dial(x, y, part, r = 34) {
  const angle = Math.PI * (0.75 + 1.5 * part);
  const mark = (t) => {
    const a = Math.PI * (0.75 + 1.5 * t);
    return `M${n(x + (r + 7) * Math.cos(a))} ${n(y + (r + 7) * Math.sin(a))}L${n(x + (r + 13) * Math.cos(a))} ${n(y + (r + 13) * Math.sin(a))}`;
  };
  return (
    line([0, 0.25, 0.5, 0.75, 1].map(mark).join('')) +
    shape(oval(x, y, r), c.white) +
    line(
      `M${x} ${y}L${n(x + (r - 9) * Math.cos(angle))} ${n(y + (r - 9) * Math.sin(angle))}`,
      c.clay,
      7,
    )
  );
}
export const bowl = (x, y, { w = 80, color = c.blue, inside = '' } = {}) =>
  inside +
  shape(
    `M${x - w / 2} ${n(y - w * 0.46)}H${x + w / 2}Q${n(x + w * 0.46)} ${y - 4} ${n(x + w * 0.2)} ${y}H${n(x - w * 0.2)}Q${n(x - w * 0.46)} ${y - 4} ${x - w / 2} ${n(y - w * 0.46)}z`,
    color,
  );
/** What shows above the rim of a bowl. */
export const heap = (x, y, w, fill, h = 20) =>
  shape(
    `M${x - w / 2} ${y}Q${x - w / 4} ${y - h * 1.3} ${x} ${y - h}T${x + w / 2} ${y}z`,
    fill,
    2.5,
  );
export const plate = (x, y, r = 60, fill = c.white) =>
  shape(oval(x, y, r), fill) + line(oval(x, y, r - 13), c.gray, 2.5);
/** A plate from the side. */
export const plateSide = (x, y, w = 140) =>
  shape(
    `M${x - w / 2} ${y - 12}H${x + w / 2}Q${x + w / 2 - 14} ${y} ${x + w / 4} ${y}H${x - w / 4}Q${x - w / 2 + 14} ${y} ${x - w / 2} ${y - 12}z`,
    c.white,
  );
export const tray = (x, y, w, h, inside = '') =>
  shape(box(x - w / 2, y - h / 2, w, h, 14), c.steelDark) +
  shape(box(x - w / 2 + 9, y - h / 2 + 9, w - 18, h - 18, 8), c.steel, 2) +
  inside;
/** A box with a lid that you can see into. */
export const container = (
  x,
  y,
  { w = 90, h = 46, fill = c.apricot, level = 0.7, cover = true } = {},
) =>
  shape(`M${x - w / 2} ${y - h}H${x + w / 2}L${x + w / 2 - 6} ${y}H${x - w / 2 + 6}z`, c.white) +
  flat(
    `M${x - w / 2 + 5} ${n(y - h * level)}H${x + w / 2 - 5}L${x + w / 2 - 9} ${y - 3}H${x - w / 2 + 9}z`,
    fill,
  ) +
  (cover ? shape(box(x - w / 2 - 5, y - h - 9, w + 10, 11, 4), c.blue) : '');
export const glass = (x, y, { h = 60, w = 44, level = 0.6, liquid = c.sky } = {}) =>
  shape(`M${x - w / 2} ${y - h}H${x + w / 2}L${x + w / 2 - 5} ${y}H${x - w / 2 + 5}z`, c.white) +
  flat(
    `M${n(x - w / 2 + 3)} ${n(y - h * level)}H${n(x + w / 2 - 3)}L${x + w / 2 - 7} ${y - 3}H${x - w / 2 + 7}z`,
    liquid,
  );
/** A bag that closes at the top, lying flat or standing in water. */
export const bag = (x, y, w, h, inside = '') =>
  shape(box(x - w / 2, y - h / 2, w, h, 9), '#EAF5FB') +
  inside +
  line(`M${x - w / 2 + 3} ${y - h / 2 + 11}h${w - 6}`, c.blue, 5);
/** A wooden spoon standing on its head, which is at 0,0. */
export const spoon = (length = 120) =>
  shape(`M-4 -18V${-length}q4 -6 8 0V-18z`, c.wood) + shape(oval(0, -6, 11, 17), c.wood);
/** The same with a hand at the top. */
export const heldSpoon = (x, y, turn = 0, length = 118) =>
  at(x, y, spoon(length) + at(0, -length + 34, fist(), { scale: 0.85 }), { turn });
/** A small metal spoon with its bowl at 0,0, handle to the right. */
export const teaspoon = (content = '') =>
  shape('M12 -4L88 -20q6 0 5 6L14 5z', c.steel) + shape(oval(0, 0, 18, 11), c.steel) + content;
export const spatula = (length = 120) =>
  shape(`M-4 -30V${-length}q4 -6 8 0V-30z`, c.cocoa) + shape('M-13 -34H13L17 0H-17z', c.steelDark);
export const fork = (length = 110) =>
  shape(
    `M-4 -36V${-length}q4 -6 8 0V-36Q14 -34 13 -20V0H8V-18H3V0H-3V-18H-8V0H-13V-20Q-14 -34 -4 -36z`,
    c.steel,
    2.5,
  );
export const whisk = (length = 120) =>
  line('M0 -52Q-26 -10 0 0Q26 -10 0 -52M0 -52Q-10 -12 0 0Q10 -12 0 -52', INK, 3) +
  shape(`M-5 -50V${-length}q5 -6 10 0V-50z`, c.cocoa);
/** A thermometer whose tip is at 0,0. */
export const thermometer = (text, { length = 90, fill = c.white } = {}) =>
  line(`M0 0V${-length}`, INK, 7) +
  line(`M0 -1V${-length}`, c.steel, 2.5) +
  shape(oval(0, -length - 26, 32), fill) +
  words(text, 0, -length - 26, 19);
export const broth = (x, y, h = 72) =>
  shape(
    `M${x - h * 0.3} ${n(y - h * 0.76)}L${n(x - h * 0.2)} ${y - h}H${n(x + h * 0.2)}L${n(x + h * 0.3)} ${n(y - h * 0.76)}V${y}H${n(x - h * 0.3)}z`,
    c.apricot,
  ) +
  line(`M${n(x - h * 0.3)} ${n(y - h * 0.76)}h${n(h * 0.6)}`) +
  words('Broth', x, y - h * 0.38, h * 0.2);
export const towel = (x, y, w = 200) =>
  shape(`M${x - w / 2} ${y}q${w / 8} -13 ${w / 4} -8t${w / 4} 0t${w / 4} 0t${w / 4} 8z`, c.blue);
/** Comes out of the wall at x. The water leaves it at x + 70, y. */
export const faucet = (x, y) =>
  shape(`M${x + 30} ${y - 62}v-12h-14v-10h42v10h-14v12z`, c.steelDark) +
  shape(
    `M${x - 40} ${y - 62}H${x + 66}Q${x + 80} ${y - 62} ${x + 80} ${y - 48}V${y}h-20V${y - 40}H${x - 40}z`,
    c.steel,
  );
export const water = (x, y, h, w = 14) =>
  flat(box(x - w / 2, y, w, h, 5), c.blue) + line(`M${x - 2} ${y + 8}v${h - 18}`, c.white, 3);
/** A page of paper with lines, in a frame of x, y, w and h. */
export const paper = (x, y, w, h, inside = '') => shape(box(x, y, w, h, 8), c.white) + inside;
export const rule = (x, y, w, color = c.gray, width = 5) => line(`M${x} ${y}h${w}`, color, width);
/** A refrigerator, closed or with its shelves showing. */
export const fridge = (x, y, { w = 100, h = 150, open = false, inside = '' } = {}) =>
  shape(box(x - w / 2, y - h, w, h, 12), open ? '#E3F1F4' : c.green) +
  (open
    ? line(
        `M${x - w / 2 + 6} ${y - h * 0.62}h${w - 12}M${x - w / 2 + 6} ${y - h * 0.3}h${w - 12}`,
        c.steelDark,
        4,
      )
    : line(`M${x - w / 2} ${y - h * 0.62}h${w}`) +
      line(`M${x - w / 2 + 14} ${y - h * 0.86}v16M${x - w / 2 + 14} ${y - h * 0.52}v24`, INK, 5)) +
  inside;
export const snow = (x, y, r = 12, color = c.white) =>
  [0, 60, 120]
    .map((a) =>
      at(x, y, line(`M0 ${-r}V${r}M-4 ${-r + 2}l4 5l4 -5M-4 ${r - 2}l4 -5l4 5`, color, 3), {
        turn: a,
      }),
    )
    .join('');
export const moon = (x, y, r = 16) =>
  shape(
    `M${x} ${y - r}a${r} ${r} 0 1 0 ${r} ${r * 1.3}a${r * 0.9} ${r * 0.9} 0 0 1 ${-r} ${-r * 1.3}z`,
    c.yellow,
    2.5,
  );
/** Bubbles in a pot, from left to right. */
export const bubbles = (points, r = 5) =>
  points.map(([x, y, size = r]) => shape(oval(x, y, size), c.white, 2)).join('');
/** A slice of bread. */
export const slice = (x, y, size = 60, fill = c.butter, crust = c.toast) =>
  at(
    x,
    y,
    shape('M-22 -6C-34 -12 -28 -28 -10 -27H10C28 -28 34 -12 22 -6V26H-22z', crust) +
      flat('M-17 -9C-25 -13 -21 -22 -9 -22H9C21 -22 25 -13 17 -9V21H-17z', fill),
    { scale: size / 60 },
  );
/** A steak from above, with the lines of the meat running across it. */
export const steak = (x, y, size = 100, fill = c.brown, lines = true) =>
  at(
    x,
    y,
    shape(
      'M-50 -6C-50 -34 -18 -36 8 -32C36 -30 54 -20 50 4C46 28 18 34 -8 30C-34 30 -50 20 -50 -6z',
      fill,
    ) + (lines ? line('M-36 -12H30M-38 0H38M-34 12H32', c.cocoa, 2.5) : ''),
    { scale: size / 100 },
  );
/** A piece of chicken breast or fish from the side, lying on 0,0. */
export const fillet = (w = 80, fill = c.butter, h = 22) =>
  shape(
    `M${-w / 2} -3Q${-w / 2} ${-h} ${-w / 6} ${-h}Q${w / 3} ${-h} ${w / 2} -5Q${w / 2} 0 ${w / 2 - 6} 0H${-w / 2 + 6}Q${-w / 2} 0 ${-w / 2} -3z`,
    fill,
  );
/** Half an onion from above, cut side down. The root is at the left. */
export const halfOnion = (x, y, r = 50) => {
  const curve = (k) =>
    `M${x - r + 3} ${y}C${n(x - r * 0.5)} ${n(y - r * k)} ${n(x + r * 0.5)} ${n(y - r * k)} ${x + r + 4} ${y}`;
  return (
    line(
      `M${x - r + 2} ${y - 5}l-15 -9M${x - r + 2} ${y - 2}l-19 -3M${x - r + 2} ${y + 2}l-19 4M${x - r + 2} ${y + 5}l-14 10`,
      c.brown,
      3,
    ) +
    shape(
      `M${x - r - 5} ${y - 7}Q${n(x - r * 0.6)} ${n(y - r * 0.95)} ${x} ${y - r}C${n(x + r * 0.6)} ${y - r} ${n(x + r * 0.75)} ${n(y - r * 0.3)} ${x + r + 10} ${y - 8}V${y + 8}C${n(x + r * 0.75)} ${n(y + r * 0.3)} ${n(x + r * 0.6)} ${y + r} ${x} ${y + r}Q${n(x - r * 0.6)} ${n(y + r * 0.95)} ${x - r - 5} ${y + 7}z`,
      c.white,
    ) +
    line(curve(1.05) + curve(0.55) + curve(-0.55) + curve(-1.05), c.lime, 2.5)
  );
};
/* The wall and the counter behind everything, in the color of the topic. */

const walls = {
  start: ['#FFE9B0', '#FFD988'],
  knife: ['#CDE8F8', '#AED6EE'],
  heat: ['#FFDFC6', '#FFC79C'],
  flavor: ['#FFEFC4', '#FFDE94'],
  safe: ['#D9F0C9', '#BCE0A5'],
  staples: ['#FFDAD2', '#FFC0B3'],
  free: ['#E2EEDC', '#C4DDB9'],
};
export const side = (topic, ...parts) =>
  flat('M0 0H320V200H0z', walls[topic][0]) +
  flat('M0 168H320V200H0z', walls[topic][1]) +
  parts.join('');
export const above = (topic, ...parts) => flat('M0 0H320V200H0z', walls[topic][1]) + parts.join('');
/** Two pictures beside each other. Each has its middle at 80 and 240. */
export const halves = (topic, left, right) =>
  flat('M0 0H320V200H0z', walls[topic][0]) + left + line('M160 14V186', c.white, 4) + right;
