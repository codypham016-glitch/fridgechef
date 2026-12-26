// The first half of the lessons: getting started, knife skills, heat and flavor.
import {
  above,
  arrow,
  at,
  bits,
  board,
  boardTop,
  bowl,
  broth,
  box,
  bubbles,
  c,
  claw,
  clock,
  dial,
  drop,
  faded,
  fillet,
  finger,
  fist,
  flat,
  food,
  glass,
  grains,
  halfOnion,
  halves,
  heap,
  heldKnife,
  heldSpoon,
  INK,
  knife,
  label,
  line,
  not,
  onStove,
  oval,
  pan,
  panTop,
  paper,
  pinch,
  plate,
  plateSide,
  pot,
  reach,
  rule,
  shape,
  side,
  sparkle,
  spatula,
  spoon,
  steak,
  steam,
  steams,
  stove,
  teaspoon,
  towel,
  words,
  yes,
} from './parts.mjs';

/** A blade seen from its tip, standing on its edge, which is at 0,0. */
const bladeOn = (h = 120) =>
  shape(`M-5 ${-h}H5L1.5 0H-1.5z`, c.steel) + shape(box(-11, -h - 20, 22, 26, 9), c.cocoa);
/** Carrot from the side, on a board whose top is at y: whole on the right, sliced on the left. */
const carrotLog = (x, y, w = 130, h = 40) =>
  shape(
    `M${x} ${y - h}H${x + w - 20}Q${x + w} ${y - h + 6} ${x + w} ${y - h / 2}T${x + w - 20} ${y}H${x}z`,
    c.orange,
  ) +
  line(
    `M${x + 30} ${y - h + 2}q5 6 2 14M${x + 66} ${y - 2}q-5 -6 -2 -14M${x + 92} ${y - h + 3}q5 6 2 12`,
    c.brown,
    2.5,
  );
const coins = (points) => points.map(([x, y]) => shape(oval(x, y, 9, 20), c.orange, 2.5)).join('');
const cubes = (x, y, fill, rows = 3, size = 6) =>
  bits(
    Array.from({ length: rows * 4 }, (_, i) => [
      x + ((i % 4) - 1.5) * size * 2.6 + (Math.floor(i / 4) % 2) * 5,
      y + (Math.floor(i / 4) - (rows - 1) / 2) * size * 2.5,
      (i * 37) % 30,
    ]),
    { r: size, fill },
  );
const mushrooms = (points, size = 34) =>
  points.map(([x, y, t = 0]) => food('mushroom', x, y, size, t)).join('');

export const scenes = {
  'read-the-recipe': [
    [
      'A recipe with one line marked: chill for one hour',
      side(
        'start',
        paper(
          70,
          18,
          130,
          160,
          words('Recipe', 135, 40, 20) +
            rule(86, 62, 96) +
            rule(86, 80, 80) +
            flat(box(82, 92, 106, 30, 6), c.yellow) +
            words('Chill 1 hour', 135, 107, 16) +
            rule(86, 138, 96) +
            rule(86, 156, 60),
        ),
        clock(250, 100, 36, 1),
        arrow(192, 106, 210, 102, 0),
      ),
    ],
    [
      'Onion, tomato, garlic and pasta on the counter. One place is empty',
      side(
        'start',
        food('onion', 50, 136, 66),
        food('tomato', 112, 138, 62),
        food('garlic', 170, 140, 56),
        line(box(206, 108, 58, 58, 12), INK, 3, '7 8'),
        words('?', 235, 137, 34),
        yes(50, 84),
        yes(112, 84),
        yes(170, 84),
        label('To buy', 235, 80),
      ),
    ],
    [
      'A board, a knife, a pan and a wooden spoon, ready on the counter',
      above(
        'start',
        boardTop(92, 100, 156, 150),
        at(116, 92, knife(84), { scale: 0.8, turn: -90 }),
        at(56, 152, spoon(100)),
        panTop(236, 84, 46, '', 40),
      ),
    ],
    [
      'Three bowls with chopped onion, carrot and tomato, in the order they are needed',
      side(
        'start',
        ...[
          [62, c.cream],
          [160, c.orange],
          [258, c.red],
        ].map(
          ([x, fill], i) =>
            bowl(x, 168, { w: 78, color: c.sky, inside: cubes(x, 126, fill, 2, 6) }) +
            label(String(i + 1), x, 88),
        ),
        arrow(84, 60, 236, 60, 22),
      ),
    ],
    [
      'A cleared board with a bowl for scraps beside it. A hand sweeps the peels in',
      side(
        'start',
        board(90, 168, 160),
        bits(
          [
            [70, 146],
            [86, 142, 20],
            [102, 147],
            [84, 128, 8],
          ],
          { r: 6 },
        ),
        at(196, 116, reach(), { scale: 0.7, flip: true, turn: 14 }),
        bowl(262, 168, {
          w: 92,
          color: c.green,
          inside:
            line('M232 128q8 -26 18 -4t18 -6t20 8', INK, 11) +
            line('M232 128q8 -26 18 -4t18 -6t20 8', c.orange, 6),
        }),
        label('Scraps', 262, 82),
        arrow(128, 64, 206, 78, 20),
      ),
    ],
  ],
  'hold-a-knife': [
    [
      'A folded damp towel under a cutting board',
      side(
        'knife',
        board(160, 156, 250),
        towel(160, 168, 230),
        drop(56, 138, 6),
        drop(264, 138, 6),
        label('Board', 90, 92, [110, 146]),
        label('Damp towel', 220, 92, [214, 164]),
      ),
    ],
    [
      'Thumb and first finger pinch the blade where it meets the handle',
      side(
        'knife',
        at(196, 118, heldKnife(160)),
        label('Thumb', 74, 58, [172, 126]),
        label('Finger behind', 120, 26, [176, 86]),
      ),
    ],
    [
      'Left: three fingers wrapped around the handle. Right: a finger along the top of the blade, crossed out',
      halves(
        'knife',
        at(64, 92, heldKnife(76, { arm: false }), { scale: 0.62 }) + yes(80, 172),
        at(
          232,
          92,
          finger('M60 -26L30 -30', 15) +
            shape('M20 -14C24 -44 60 -46 104 -36L112 26C92 34 60 34 40 24z', c.skin) +
            knife(76) +
            finger('M34 40L33 14', 15) +
            finger('M53 40L52 15', 15) +
            finger('M71 37L70 15', 14) +
            finger('M62 -20L14 -20L-40 -20', 15) +
            flat('M44 -30C70 -38 90 -34 98 -30L92 -4C76 4 58 0 48 -10z', c.skin),
          { scale: 0.62 },
        ) + not(240, 172),
      ),
    ],
    [
      'A hand like a claw on a carrot, with its fingertips tucked under',
      side(
        'knife',
        board(160, 168, 280),
        carrotLog(60, 154, 210),
        at(132, 74, claw()),
        label('Fingertips under', 76, 34, [148, 106]),
      ),
    ],
    [
      'The flat of the blade stands against the knuckles while it cuts a carrot',
      side(
        'knife',
        board(160, 168, 280),
        coins([
          [46, 134],
          [70, 134],
          [94, 134],
        ]),
        carrotLog(130, 154, 150),
        at(152, 74, claw()),
        at(140, 154, bladeOn(118)),
        label('Knuckles', 64, 60, [150, 66]),
      ),
    ],
    [
      'The tip of the knife stays on the board while the handle rocks down',
      side(
        'knife',
        board(160, 168, 290),
        shape('M104 112H176V154H104z', c.orange),
        at(196, 116, heldKnife(150), { turn: -12, scale: 0.94 }),
        arrow(286, 34, 286, 74, 0),
        label('Tip stays down', 78, 84, [56, 150]),
      ),
    ],
  ],
  'dice-an-onion': [
    [
      'An onion cut in half from top to root',
      above(
        'knife',
        boardTop(),
        food('onion', 106, 100, 116),
        line('M106 24V178', c.clay, 4, '9 8'),
        label('Cut here', 214, 60, [110, 60]),
        label('Root', 214, 142, [110, 152]),
      ),
    ],
    [
      'Half an onion lying flat, peeled, with the root end still on',
      above(
        'knife',
        boardTop(),
        halfOnion(170, 104, 58),
        line('M250 70q14 -10 22 4t-4 26', INK, 9),
        line('M250 70q14 -10 22 4t-4 26', c.wood, 5),
        label('Leave the root', 96, 46, [104, 104]),
      ),
    ],
    [
      'Cuts from the side toward the root, that stop before it',
      above(
        'knife',
        boardTop(),
        halfOnion(150, 104, 58),
        line('M118 76H200M116 90H207M116 104H208M116 118H207M118 132H200', c.clay, 3, '8 6'),
        arrow(270, 104, 222, 104),
        label('Stop here', 84, 46, [114, 90]),
      ),
    ],
    [
      'Cuts across the first ones, and small squares fall off',
      above(
        'knife',
        boardTop(),
        halfOnion(132, 104, 58),
        line('M104 76H172M98 90H182M98 104H188M98 118H182M104 132H172', c.gray, 2.5),
        line('M124 58V150M140 57V151M156 60V148M172 68V140', c.clay, 3.5, '8 6'),
        cubes(236, 104, c.white, 5, 6),
      ),
    ],
    [
      'The root end is left over, beside a heap of diced onion',
      above(
        'knife',
        boardTop(),
        cubes(116, 88, c.white, 4, 7),
        cubes(128, 128, c.white, 3, 7),
        shape('M226 78q-22 22 0 48l14 -6q8 -18 0 -36z', c.white),
        shape('M218 92q-10 9 0 20l6 -3v-14z', c.brown, 2.5),
        label('Throw away', 222, 156),
      ),
    ],
  ],
  'cut-the-same-size': [
    [
      'A bowl of raw big pieces beside small burned ones, crossed out, and even pieces, ticked',
      halves(
        'knife',
        panTop(
          66,
          90,
          50,
          bits(
            [
              [50, 76],
              [84, 82],
              [62, 112],
            ],
            { r: 13, fill: c.butter },
          ) +
            bits(
              [
                [78, 56],
                [38, 98],
                [90, 106],
                [76, 100],
              ],
              { r: 5, fill: c.black },
            ),
          36,
        ) + not(66, 170),
        plate(240, 90, 60) +
          bits(
            [
              [216, 72],
              [240, 66],
              [264, 74],
              [212, 98],
              [238, 94],
              [264, 100],
              [240, 120],
            ],
            { r: 9, fill: c.apricot },
          ) +
          yes(240, 170),
      ),
    ],
    [
      'Potato and carrot need long, bell pepper and zucchini need little time',
      side(
        'knife',
        food('potato', 46, 130, 62),
        food('carrot', 112, 128, 64),
        food('zucchini', 212, 128, 66),
        food('bell-pepper', 276, 130, 60),
        clock(80, 58, 30, 0.6),
        clock(244, 58, 30, 0.2),
      ),
    ],
    [
      'A potato with a thin slice cut off lies flat on the board',
      side(
        'knife',
        board(160, 168, 280),
        shape('M66 154Q42 92 104 88T168 154z', c.wood),
        line('M84 110l4 4M112 104l4 3M140 126l4 4', INK),
        shape('M196 154q44 -14 84 0z', c.butter),
        label('Flat side down', 130, 50, [118, 152]),
      ),
    ],
    [
      'A potato becomes slabs, then sticks, then cubes of an inch',
      above(
        'knife',
        shape(box(20, 44, 70, 24, 8), c.butter),
        shape(box(20, 76, 70, 24, 8), c.butter),
        shape(box(20, 108, 70, 24, 8), c.butter),
        ...[44, 68, 92, 116].map((y) => shape(box(130, y, 68, 14, 3), c.butter, 2.5)),
        bits(
          [
            [244, 58],
            [274, 58],
            [244, 88],
            [274, 88],
            [244, 118],
            [274, 118],
          ],
          { r: 11, fill: c.butter },
        ),
        arrow(96, 88, 122, 88),
        arrow(204, 88, 228, 88),
        words('Slabs', 55, 160, 16),
        words('Sticks', 164, 160, 16),
        words('Cubes', 259, 160, 16),
      ),
    ],
    [
      'Carrots go into the pan first, zucchini a few minutes later',
      side(
        'knife',
        stove(170, 168, 2, 210),
        pan(160, onStove(2), {
          w: 150,
          inside: bits(
            [
              [116, 122, 10],
              [136, 126, 30],
              [156, 121],
              [178, 126, 20],
              [200, 122, 8],
            ],
            { r: 9 },
          ),
        }),
        food('carrot', 92, 50, 58),
        food('zucchini', 246, 50, 58),
        label('1', 52, 34),
        label('2', 288, 34),
        arrow(112, 74, 134, 100, 0),
        arrow(228, 74, 204, 100, 0),
      ),
    ],
  ],
  'hot-pan-first': [
    [
      'An empty pan on a medium flame, with a clock',
      side(
        'heat',
        stove(130, 168, 2, 200),
        pan(130, onStove(2)),
        clock(264, 58, 32, 0.12),
        label('1 to 2 minutes', 100, 60),
      ),
    ],
    [
      'Oil is poured into the hot pan',
      side(
        'heat',
        stove(150, 168, 2, 200),
        pan(150, onStove(2), { inside: flat(box(92, 118, 116, 10, 3), c.yellow) }),
        line('M116 72Q138 80 140 118', c.yellow, 6),
        food('olive-oil', 76, 60, 84, 24),
        arrow(232, 64, 206, 104, -8, c.forest),
        label('Pan first, then oil', 226, 44),
      ),
    ],
    [
      'Oil in a pan, thick and still on the left, thin with ripples on the right',
      halves(
        'heat',
        panTop(64, 88, 50, flat(oval(64, 88, 18), c.yellow), 36) + label('Not yet', 72, 168),
        panTop(
          226,
          88,
          50,
          flat(oval(226, 88, 36, 35), c.yellow) +
            line('M202 78q8 -7 16 0t16 0t16 0M206 96q8 -7 16 0t16 0', c.white, 3.5) +
            sparkle(246, 64, 8, c.white),
          36,
        ) + label('Ready', 236, 168),
      ),
    ],
    [
      'A hand lays chicken into the pan, away from the body',
      side(
        'heat',
        stove(130, 168, 2, 200),
        pan(130, onStove(2), { inside: at(112, 130, fillet(84), { turn: -10 }) }),
        at(148, 104, reach(), { scale: 0.86, turn: -18 }),
        arrow(150, 56, 82, 66, 14),
        label('Away from you', 104, 32),
      ),
    ],
    [
      'A smoking pan is moved off the flame',
      side(
        'heat',
        stove(80, 168, 2, 140),
        pan(204, 168, { w: 104 }),
        steam(180, 130, 44),
        steam(204, 134, 52),
        steam(228, 130, 44),
        arrow(98, 112, 146, 112, 16),
        label('Off the heat', 92, 60),
      ),
    ],
  ],
  'brown-is-flavor': [
    [
      'A paper towel pats a piece of chicken dry',
      side(
        'heat',
        board(160, 168, 260),
        at(150, 154, fillet(130, c.blush, 34)),
        shape('M88 118q30 -16 60 -6t62 0l4 16q-34 10 -64 0t-62 4z', c.white),
        at(150, 106, reach(), { scale: 0.8, turn: -14 }),
        drop(62, 122, 6),
        drop(46, 144, 6),
        label('Paper towel', 84, 58, [112, 114]),
      ),
    ],
    [
      'Pieces with room between them are golden. A crowded pan steams',
      halves(
        'heat',
        panTop(
          64,
          88,
          54,
          mushrooms(
            [
              [44, 72, -20],
              [84, 72, 14],
              [46, 108, 8],
              [86, 106, -12],
            ],
            28,
          ),
          32,
        ) + yes(68, 168),
        panTop(
          224,
          88,
          54,
          faded(
            mushrooms(
              [
                [196, 66],
                [214, 58],
                [234, 62],
                [252, 76],
                [192, 88],
                [210, 82],
                [230, 84],
                [250, 96],
                [200, 108],
                [220, 106],
                [238, 114],
              ],
              28,
            ),
            0.75,
          ),
          32,
        ) +
          steams(224, 60, 40) +
          not(230, 168),
      ),
    ],
    [
      'Hands off: the food stays where it is for three minutes',
      side(
        'heat',
        stove(130, 168, 2, 200),
        pan(130, onStove(2), {
          inside: at(96, 134, fillet(56, c.apricot)) + at(160, 134, fillet(56, c.apricot)),
        }),
        clock(262, 60, 34, 0.35),
        at(56, 56, spatula(70), { turn: -60 }),
        not(88, 48, 18),
      ),
    ],
    [
      'A spatula lifts a piece. Its underside is brown and lets go of the pan',
      side(
        'heat',
        stove(170, 168, 2, 210),
        pan(170, onStove(2)),
        at(150, 96, fillet(96, c.butter, 28) + shape(box(-48, -5, 96, 9, 4), c.brown), {
          turn: -8,
        }),
        at(214, 84, shape('M-104 6L-14 4L70 -36L74 -28L-10 14L-104 12z', c.steelDark)),
        arrow(66, 120, 66, 74),
        label('Brown crust', 84, 34, [116, 102]),
      ),
    ],
    [
      'Half of the food in the pan, the other half waits on a plate',
      side(
        'heat',
        stove(94, 168, 2, 160),
        pan(84, onStove(2), {
          w: 100,
          inside: at(64, 132, fillet(38, c.apricot)) + at(106, 132, fillet(38, c.apricot)),
        }),
        at(268, 158, fillet(40, c.blush)) +
          at(268, 142, fillet(40, c.blush)) +
          plateSide(268, 168, 90),
        label('Round 1', 84, 76),
        label('Round 2', 262, 92),
      ),
    ],
  ],
  'low-and-slow': [
    [
      'Three knobs: high for boiling and searing, medium for most cooking, low for simmering',
      above(
        'heat',
        dial(58, 84, 0.95, 32),
        dial(160, 84, 0.5, 32),
        dial(262, 84, 0.18, 32),
        label('High', 58, 152),
        label('Medium', 160, 152),
        label('Low', 262, 152),
      ),
    ],
    [
      'Bread that is dark outside and cold inside, and the flame turned down',
      side(
        'heat',
        stove(112, 168, 1, 170),
        pan(104, onStove(1), {
          w: 120,
          inside:
            shape(box(60, 124, 88, 13, 5), c.brown) +
            shape(box(62, 114, 84, 10, 2), c.yellow) +
            shape(box(60, 102, 88, 13, 5), c.butter),
        }),
        dial(262, 84, 0.3, 30),
        arrow(290, 30, 232, 32, -10),
      ),
    ],
    [
      'A simmer has a few small bubbles. A boil has big ones everywhere',
      halves(
        'heat',
        pot(80, 150, {
          w: 100,
          inside: bubbles([
            [58, 116, 4],
            [84, 124, 3.5],
            [102, 112, 4],
            [70, 98, 3.5],
          ]),
        }) + label('Simmer', 80, 176),
        pot(240, 150, {
          w: 100,
          inside: bubbles([
            [212, 124, 8],
            [232, 108, 9],
            [254, 122, 9],
            [270, 104, 8],
            [214, 100, 8],
            [246, 92, 9],
            [226, 130, 6],
            [268, 130, 6],
          ]),
        }) +
          steams(240, 58, 34) +
          label('Boil', 240, 176),
      ),
    ],
    [
      'Garlic, butter and spices go in once the flame is small',
      side(
        'heat',
        stove(160, 168, 1, 200),
        pan(150, onStove(1)),
        food('garlic', 82, 72, 58),
        food('butter', 156, 66, 66),
        food('paprika', 232, 72, 58),
        arrow(150, 98, 150, 122),
        label('Low heat', 48, 184, [108, 162]),
      ),
    ],
  ],
  'let-meat-rest': [
    [
      'A steak moves from the pan to a clean board',
      side(
        'heat',
        stove(66, 168, 0, 124),
        pan(52, 164, { w: 76 }),
        board(250, 168, 126),
        at(250, 154, fillet(92, c.brown, 26)),
        arrow(66, 118, 196, 112, 40),
        label('Clean board', 236, 76),
      ),
    ],
    [
      'Five minutes for a steak, fifteen for a whole chicken',
      halves(
        'heat',
        steak(80, 74, 92) + clock(56, 146, 26, 0.084) + label('5 min', 116, 146),
        food('turkey', 240, 72, 100) + clock(212, 146, 26, 0.25) + label('15 min', 276, 146),
      ),
    ],
    [
      'Foil lies over the meat like a tent, open at the sides',
      side(
        'heat',
        board(160, 168, 240),
        at(160, 154, fillet(120, c.brown, 32)),
        shape(
          'M74 142L120 88L160 100L204 84L248 142L238 138L202 98L160 113L122 101L84 140z',
          c.steel,
        ),
        steam(56, 124, 34),
        steam(268, 124, 34),
        label('Loose foil', 160, 52, [160, 98]),
      ),
    ],
    [
      'Slices are cut across the lines in the meat',
      above(
        'heat',
        boardTop(),
        steak(150, 104, 170),
        line('M104 44V160M134 40V168M164 42V168M194 48V164', c.white, 4, '9 8'),
        label('Lines', 268, 58, [204, 92]),
        label('Cuts', 268, 158, [194, 146]),
      ),
    ],
  ],
  'salt-as-you-go': [
    [
      'A pinch of salt falls from high above the pot',
      side(
        'flavor',
        stove(140, 168, 1, 200),
        pot(140, onStove(1), { w: 124, h: 72, liquid: c.rose }),
        at(138, 44, pinch(), { scale: 0.62 }),
        grains(136, 52, 20),
        label('From up high', 252, 108),
        arrow(224, 88, 224, 44, 0),
      ),
    ],
    [
      'Salt goes in with the onions, then with the tomatoes, then with the broth',
      side(
        'flavor',
        ...[
          ['onion', 58],
          ['tomato', 160],
          ['', 262],
        ].map(
          ([name, x]) =>
            (name ? food(name, x, 122, 74) : broth(x, 156, 70)) +
            at(x + 26, 40, food('salt', 0, 0, 38), { turn: -130 }) +
            grains(x + 4, 56, 9),
        ),
        arrow(90, 146, 126, 146),
        arrow(194, 146, 230, 146),
      ),
    ],
    [
      'A clean spoon with a little soup, tasted after each addition',
      side(
        'flavor',
        pot(100, 168, { w: 120, h: 78, liquid: c.orange }),
        at(204, 72, teaspoon(flat(oval(0, 0, 12, 6), c.orange))),
        steam(204, 52, 26),
        arrow(140, 74, 184, 56, 18),
        label('Clean spoon', 236, 122),
      ),
    ],
    [
      'Soy sauce, parmesan and broth bring their own salt',
      side(
        'flavor',
        food('soy-sauce', 58, 124, 90),
        food('parmesan', 160, 130, 86),
        broth(262, 168, 84),
        label('Salty already', 160, 48),
      ),
    ],
    [
      'Too salty: a potato and cream go into the pot',
      side(
        'flavor',
        stove(160, 168, 1, 190),
        pot(160, onStove(1), { w: 124, h: 74, liquid: c.apricot }),
        food('potato', 86, 48, 62),
        food('cream', 234, 48, 60),
        arrow(112, 44, 146, 74, 12),
        arrow(208, 44, 174, 74, -12),
      ),
    ],
  ],
  'sour-wakes-it-up': [
    [
      'A spoon of soup taken out of the pot, with two drops of lemon',
      side(
        'flavor',
        pot(74, 168, { w: 100, h: 70, liquid: c.apricot }),
        at(196, 128, teaspoon(flat(oval(0, 0, 12, 6), c.apricot))),
        food('lemon', 196, 50, 72),
        drop(188, 96, 5, c.yellow),
        drop(204, 104, 5, c.yellow),
        label('2 drops', 268, 90),
      ),
    ],
    [
      'The first taste and the second: the one with lemon is brighter',
      halves(
        'flavor',
        bowl(80, 140, { w: 96, inside: heap(80, 96, 84, c.apricot, 8) }) + label('Before', 80, 168),
        bowl(240, 140, { w: 96, inside: heap(240, 96, 84, c.orange, 8) }) +
          sparkle(204, 62, 11) +
          sparkle(240, 48, 14) +
          sparkle(278, 64, 10) +
          label('With lemon', 240, 168),
      ),
    ],
    [
      'Lemon is squeezed into the pot, drop by drop',
      side(
        'flavor',
        pot(150, 168, { w: 130, h: 80, liquid: c.orange }),
        at(
          166,
          46,
          shape('M-30 -4Q-28 28 0 30T30 -4z', c.yellow) + shape(oval(0, -4, 30, 8), c.butter),
        ),
        at(172, 40, fist(), { scale: 0.8 }),
        drop(166, 96, 5, c.yellow),
        drop(158, 112, 5, c.yellow),
        label('Drop by drop', 72, 54),
      ),
    ],
    [
      'The flame is off. Lemon goes in at the end',
      side(
        'flavor',
        stove(160, 168, 0, 200),
        pot(160, 164, { w: 126, h: 80, liquid: c.orange }),
        food('lemon', 160, 42, 66),
        arrow(160, 70, 160, 96),
        dial(272, 80, 0, 26),
        label('Off', 272, 136),
      ),
    ],
  ],
  'garlic-timing': [
    [
      'White onion on the left, soft and see-through onion on the right',
      halves(
        'flavor',
        panTop(64, 88, 50, cubes(64, 88, c.white, 4, 6), 36) + label('At first', 74, 168),
        panTop(224, 88, 50, faded(cubes(224, 88, c.butter, 4, 6), 0.7), 36) +
          label('5 minutes', 236, 168),
      ),
    ],
    [
      'Onion pushed to one side of the pan, garlic in the free space',
      above(
        'flavor',
        panTop(
          130,
          100,
          82,
          cubes(100, 86, c.butter, 4, 7) +
            cubes(100, 122, c.butter, 2, 7) +
            bits(
              [
                [164, 84],
                [176, 96],
                [162, 104],
                [180, 112],
                [168, 120],
                [184, 84],
              ],
              { r: 4, fill: c.white, width: 2 },
            ),
        ),
        label('Garlic', 258, 44, [174, 96]),
        label('Onion', 44, 24, [90, 72]),
      ),
    ],
    [
      'A spoon stirs for thirty seconds, until it smells good',
      side(
        'flavor',
        stove(130, 168, 1, 200),
        pan(130, onStove(1), { inside: heldSpoon(120, 144, 18, 112) }),
        steam(76, 116, 30),
        steam(96, 108, 34),
        clock(268, 62, 32, 0.5),
        words('30 sec', 268, 110, 17),
      ),
    ],
    [
      'Tomatoes go into the pan right after',
      side(
        'flavor',
        stove(140, 168, 1, 200),
        pan(140, onStove(1), { inside: heap(140, 138, 106, c.red, 12) }),
        food('tomato', 92, 54, 62),
        food('tomato', 164, 44, 62),
        broth(262, 108, 70),
        arrow(108, 86, 120, 114),
        arrow(166, 78, 158, 112),
      ),
    ],
    [
      'Pale gold garlic is good. Dark brown garlic is bitter',
      halves(
        'flavor',
        plate(80, 90, 56) +
          bits(
            [
              [60, 80],
              [80, 74],
              [98, 84],
              [68, 100],
              [90, 104],
              [80, 90],
            ],
            { r: 6, fill: c.butter },
          ) +
          yes(80, 170),
        plate(240, 90, 56) +
          bits(
            [
              [220, 80],
              [240, 74],
              [258, 84],
              [228, 100],
              [250, 104],
              [240, 90],
            ],
            { r: 6, fill: c.cocoa },
          ) +
          not(240, 170),
      ),
    ],
  ],
  'dried-and-fresh-herbs': [
    [
      'Dried herbs go into the pot at the start',
      side(
        'flavor',
        stove(140, 168, 2, 200),
        pot(140, onStove(2), { w: 126, h: 72, liquid: c.rose }),
        at(138, 38, pinch(), { scale: 0.6 }),
        grains(136, 46, 20, c.green),
        clock(270, 60, 30, 0.02),
        label('At the start', 258, 112),
      ),
    ],
    [
      'Rosemary and thyme cook along from the beginning',
      side(
        'flavor',
        pot(110, 168, {
          w: 130,
          h: 90,
          liquid: c.apricot,
          inside: food('rosemary', 84, 122, 56, 20) + food('thyme', 138, 126, 48),
        }),
        food('rosemary', 226, 96, 74),
        food('thyme', 278, 104, 64),
        label('Woody', 250, 40),
      ),
    ],
    [
      'Fresh basil is torn over a finished plate of pasta',
      side(
        'flavor',
        food('pasta', 140, 124, 116),
        food('basil', 90, 40, 44, -20),
        food('basil', 140, 60, 34, 30),
        at(180, 62, pinch(), { scale: 0.8 }),
        label('At the end', 258, 126),
      ),
    ],
    [
      'One teaspoon of dried herbs does the work of a tablespoon of fresh ones',
      halves(
        'flavor',
        at(56, 92, teaspoon(flat(oval(0, 0, 12, 7), c.forest)), { scale: 0.8 }) +
          label('1 tsp dried', 80, 148),
        at(202, 92, teaspoon(food('parsley', 0, -8, 34)), { scale: 1.12 }) +
          label('1 tbsp fresh', 240, 148) +
          shape(oval(160, 92, 17), c.white) +
          words('=', 160, 91, 24),
      ),
    ],
  ],
  'clean-the-pan-with-sauce': [
    [
      'The meat rests on a plate. Most of the fat is poured off',
      side(
        'flavor',
        at(66, 156, fillet(70, c.brown, 24)) + plateSide(66, 168, 110),
        at(206, 84, pan(0, 0, { w: 110 }), { turn: -24 }),
        line('M166 86Q152 96 150 128', c.yellow, 6),
        glass(150, 168, { h: 40, w: 40, level: 0.4, liquid: c.yellow }),
      ),
    ],
    [
      'Broth is poured into the hot pan and steams',
      side(
        'flavor',
        stove(170, 168, 2, 200),
        pan(160, onStove(2), { inside: flat(box(102, 118, 116, 10, 3), c.apricot) }),
        line('M112 66Q134 74 136 118', c.apricot, 7),
        at(84, 62, glass(0, 24, { h: 54, w: 46, liquid: c.apricot }), { turn: 62 }),
        steams(196, 112, 34, 16),
        label('Half a cup', 246, 44),
      ),
    ],
    [
      'A wooden spoon scrapes the brown bits from the bottom of the pan',
      above(
        'flavor',
        panTop(
          124,
          100,
          84,
          flat(oval(124, 100, 66), c.apricot) +
            bits(
              [
                [84, 78],
                [98, 66],
                [80, 104],
                [92, 126],
                [110, 142],
              ],
              { r: 4, fill: c.cocoa, kind: 'dot', width: 1.5 },
            ) +
            line('M134 54Q176 92 142 146', c.butter, 12),
        ),
        at(140, 112, spoon(110), { turn: 62 }),
        at(218, 70, fist(), { turn: 62, scale: 0.85 }),
        label('Brown bits', 60, 22, [86, 76]),
      ),
    ],
    [
      'The sauce boils down to half',
      halves(
        'flavor',
        pot(80, 146, {
          w: 104,
          level: 0.8,
          liquid: c.apricot,
          inside: bubbles([
            [60, 96],
            [84, 90],
            [102, 100],
          ]),
        }) + label('Thin', 80, 174),
        pot(240, 146, {
          w: 104,
          level: 0.4,
          liquid: c.toast,
          inside: bubbles([
            [222, 118],
            [252, 120],
          ]),
        }) +
          steams(240, 54, 34) +
          label('Half', 240, 174),
      ),
    ],
    [
      'Off the heat, a spoon of butter is stirred in',
      side(
        'flavor',
        stove(150, 168, 0, 210),
        pan(140, 164, {
          inside:
            flat(box(82, 131, 116, 10, 3), c.toast) +
            bits([[118, 130, 12]], { r: 9, fill: c.yellow }) +
            heldSpoon(160, 148, 16, 112),
        }),
        food('butter', 44, 56, 58),
        food('mustard', 100, 50, 50),
        arrow(78, 84, 104, 110, 8),
      ),
    ],
  ],
};
