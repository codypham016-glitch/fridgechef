// The second half of the lessons: safe food, everyday staples and cooking freely.
import {
  above,
  arrow,
  at,
  bag,
  bits,
  board,
  bowl,
  box,
  broth,
  bubbles,
  c,
  clock,
  container,
  drop,
  faded,
  faucet,
  fillet,
  fist,
  flat,
  food,
  fork,
  fridge,
  glass,
  grains,
  halves,
  heap,
  heldSpoon,
  INK,
  knife,
  label,
  lid,
  line,
  moon,
  not,
  onStove,
  oval,
  pan,
  panTop,
  paper,
  plate,
  plateSide,
  pot,
  reach,
  rule,
  shape,
  side,
  slice,
  snow,
  sparkle,
  spatula,
  spoon,
  steak,
  steam,
  steams,
  stove,
  teaspoon,
  thermometer,
  tray,
  water,
  whisk,
  words,
  yes,
} from './parts.mjs';

/** A bowl of something, from above. */
const round = (x, y, r, fill, inside = '') =>
  shape(oval(x, y, r), c.white) + shape(oval(x, y, r - 9), fill, 2) + inside;
const tortilla = (x, y, r) => shape(`M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}z`, c.butter);
const strands = (x, y, w = 60) =>
  [0, 1, 2]
    .map((i) => {
      const d = `M${x - w / 2} ${y + i * 7}q${w / 8} -9 ${w / 4} 0t${w / 4} 0t${w / 4} 0t${w / 4} 0`;
      return line(d, INK, 7) + line(d, c.yellow, 4);
    })
    .join('');
const cup = (x, y, w = 70, h = 52, fill = c.white, level = 1) =>
  line(`M${x + w / 2} ${y - h * 0.7}h40`, INK, 12) +
  line(`M${x + w / 2} ${y - h * 0.7}h40`, c.steelDark, 6) +
  shape(`M${x - w / 2} ${y - h}H${x + w / 2}L${x + w / 2 - 6} ${y}H${x - w / 2 + 6}z`, c.steel) +
  (level
    ? flat(
        `M${x - w / 2 + 5} ${y - h * level + 3}H${x + w / 2 - 5}L${x + w / 2 - 9} ${y - 4}H${x - w / 2 + 9}z`,
        fill,
      )
    : '');
const day = (x, y, name, inside = '', on = false) =>
  shape(box(x - 38, y, 76, 104, 10), on ? c.white : c.cream) +
  words(name, x, y + 17, 15) +
  line(`M${x - 38} ${y + 32}h76`, INK, 2) +
  inside;

export const scenes = {
  'clean-hands-and-boards': [
    [
      'Lettuce and bread are cut first, raw chicken last, on a board of its own',
      halves(
        'safe',
        board(80, 140, 130) +
          food('lettuce', 56, 96, 60) +
          slice(106, 100, 44) +
          label('1. First', 80, 168),
        board(240, 140, 130) + at(240, 126, fillet(86, c.blush, 30)) + label('2. Last', 240, 168),
      ),
    ],
    [
      'Raw chicken under a running faucet, crossed out',
      side(
        'safe',
        faucet(70, 72),
        water(140, 72, 14),
        bowl(150, 176, { w: 150, color: c.steel, inside: at(150, 114, fillet(100, c.blush, 32)) }),
        drop(70, 96, 5),
        drop(214, 112, 5),
        drop(232, 90, 5),
        drop(196, 88, 5),
        not(268, 60, 24),
      ),
    ],
    [
      'Two hands with soap under water, for twenty seconds',
      side(
        'safe',
        faucet(30, 92),
        water(100, 92, 78),
        at(84, 134, reach(), { scale: 0.9 }),
        at(116, 118, reach(), { scale: 0.86, flip: true, turn: 8 }),
        ...[
          [76, 104, 7],
          [112, 98, 9],
          [132, 142, 7],
          [94, 152, 6],
          [64, 142, 5],
        ].map(([x, y, r]) => shape(oval(x, y, r), c.white, 2)),
        clock(268, 64, 32, 0.33),
        words('20 sec', 268, 114, 17),
      ),
    ],
    [
      'The board and the knife are washed in hot, soapy water',
      side(
        'safe',
        at(130, 132, shape(box(-46, -84, 92, 110, 12), c.wood), { turn: -12 }),
        at(214, 74, knife(70), { turn: 78, scale: 0.8 }),
        shape('M40 122H284V178Q284 188 272 188H52Q40 188 40 178z', c.steel),
        flat(box(50, 130, 224, 48, 8), c.blue),
        ...[
          [70, 126, 9],
          [92, 120, 12],
          [120, 126, 9],
          [160, 122, 12],
          [184, 128, 8],
          [236, 122, 11],
          [258, 127, 8],
        ].map(([x, y, r]) => shape(oval(x, y, r), c.white, 2)),
        steam(60, 96, 34),
        steam(272, 98, 34),
      ),
    ],
    [
      'A plate for raw meat, and a clean one for when it is cooked',
      halves(
        'safe',
        plate(80, 88, 60) + steak(80, 88, 72, c.blush, false) + label('Raw', 80, 170),
        plate(240, 88, 60) + steak(240, 88, 72) + sparkle(288, 40, 11) + label('Cooked', 240, 170),
      ),
    ],
  ],
  'use-a-thermometer': [
    [
      'A thermometer goes into the thickest part, away from the bone',
      side(
        'safe',
        board(160, 168, 260),
        at(150, 154, fillet(170, c.toast, 56)),
        shape('M196 132h30q4 -8 10 -3q5 5 -1 9q6 5 0 9q-7 4 -9 -4h-30z', c.white, 2.5),
        at(134, 126, thermometer('?', { length: 66 })),
        label('Thickest part', 58, 72, [130, 124]),
        label('Bone', 270, 88, [226, 134]),
      ),
    ],
    [
      'Chicken and turkey: 165 degrees Fahrenheit',
      side(
        'safe',
        food('turkey', 124, 122, 134),
        at(124, 104, thermometer('165°', { length: 44, fill: c.yellow })),
        label('74°C', 226, 62),
        yes(270, 62),
      ),
    ],
    [
      'Ground meat: 160 degrees Fahrenheit',
      side(
        'safe',
        plateSide(126, 168, 170),
        shape(box(66, 130, 120, 28, 12), c.brown),
        at(126, 144, thermometer('160°', { length: 62, fill: c.yellow })),
        label('71°C', 226, 62),
        yes(270, 62),
      ),
    ],
    [
      'Steaks, chops and fish: 145 degrees Fahrenheit. Meat rests for three minutes',
      side(
        'safe',
        food('steak-beef', 62, 134, 84),
        at(66, 134, thermometer('145°', { length: 52, fill: c.yellow })),
        food('salmon', 156, 134, 76),
        at(156, 130, thermometer('145°', { length: 48, fill: c.yellow })),
        clock(262, 62, 30, 0.05),
        label('Rest 3 min', 258, 118),
      ),
    ],
    [
      'Two spots measured in one piece. The lower number counts',
      side(
        'safe',
        board(150, 168, 250),
        at(150, 154, fillet(190, c.toast, 48)),
        at(110, 132, thermometer('168°', { length: 50 })),
        at(190, 132, thermometer('159°', { length: 50, fill: c.yellow })),
        label('Counts', 270, 60, [222, 58]),
      ),
    ],
  ],
  'cool-it-fast': [
    [
      'From the table to the refrigerator within two hours',
      side(
        'safe',
        plateSide(66, 168, 110),
        heap(66, 156, 80, c.apricot, 26),
        steam(66, 120, 26),
        fridge(262, 168, { w: 84, h: 142 }),
        clock(156, 68, 34, 0.999),
        arrow(118, 132, 210, 132, 10),
        label('2 hours', 156, 164),
      ),
    ],
    [
      'A deep pot stays warm in the middle. Shallow boxes cool quickly',
      halves(
        'safe',
        pot(80, 146, {
          w: 96,
          h: 96,
          level: 0.8,
          liquid: c.apricot,
          inside: flat(oval(80, 104, 22), c.red, 0.75),
        }) + not(80, 172),
        container(240, 92, { w: 108, h: 32 }) +
          container(240, 144, { w: 108, h: 32 }) +
          yes(240, 172),
      ),
    ],
    [
      'A box with a label for the date, good for three to four days',
      side(
        'safe',
        container(104, 160, { w: 150, h: 70, fill: c.rose }),
        shape(box(66, 106, 76, 32, 4), c.yellow, 2.5),
        words('Dec 26', 104, 121, 17),
        ...[1, 2, 3, 4].map(
          (d, i) =>
            shape(
              box(196 + (i % 2) * 52, 46 + Math.floor(i / 2) * 54, 44, 46, 8),
              i === 3 ? c.orange : c.white,
            ) + words(String(d), 218 + (i % 2) * 52, 70 + Math.floor(i / 2) * 54, 22),
        ),
      ),
    ],
    [
      'What you will not eat in time goes into the freezer',
      side(
        'safe',
        container(76, 168, { w: 100, h: 48, fill: c.apricot }),
        arrow(132, 118, 196, 104, 14),
        fridge(256, 168, { w: 92, h: 148 }),
        snow(262, 48, 14),
      ),
    ],
    [
      'Soup steams all the way through at 165 degrees Fahrenheit',
      side(
        'safe',
        stove(130, 168, 2, 200),
        pot(130, onStove(2), {
          w: 130,
          h: 72,
          liquid: c.apricot,
          inside: bubbles([
            [92, 122],
            [118, 130],
            [150, 120],
            [168, 131],
          ]),
        }),
        at(150, 116, thermometer('165°', { length: 52, fill: c.yellow })),
        steam(80, 68, 34),
        steam(104, 62, 36),
        label('74°C', 246, 48),
      ),
    ],
  ],
  'thaw-safely': [
    [
      'In the refrigerator, on a plate on the lowest shelf, for a day',
      side(
        'safe',
        fridge(100, 180, {
          w: 130,
          h: 166,
          open: true,
          inside:
            food('milk', 70, 50, 42) +
            food('lettuce', 126, 52, 44) +
            at(100, 160, fillet(70, c.blush, 24)) +
            plateSide(100, 172, 96),
        }),
        moon(232, 52, 18),
        clock(232, 112, 30, 0.999),
        label('1 day for 5 lb', 246, 164),
      ),
    ],
    [
      'In a closed bag in cold water, changed every thirty minutes',
      side(
        'safe',
        pot(116, 172, {
          w: 176,
          h: 112,
          level: 0.86,
          liquid: c.blue,
          inside: bag(
            116,
            118,
            124,
            76,
            food('shrimp', 88, 124, 48) + food('shrimp', 144, 124, 48, 40),
          ),
        }),
        clock(268, 58, 32, 0.5),
        label('New water', 262, 118),
      ),
    ],
    [
      'In the microwave on defrost, and then straight into the pan',
      side(
        'safe',
        shape(box(24, 72, 162, 96, 12), c.steel) +
          shape(box(38, 86, 98, 68, 8), '#46524C') +
          at(87, 142, fillet(56, c.blush, 22)) +
          shape(oval(161, 104, 11), c.white) +
          line('M161 104v-6M152 132h18M152 144h18'),
        words('Defrost', 105, 52, 17),
        arrow(192, 116, 226, 116),
        pan(252, 168, { w: 74, body: c.iron, inside: at(252, 148, fillet(46, c.apricot, 18)) }),
      ),
    ],
    [
      'Straight from the freezer into the pan. It takes half as long again',
      side(
        'safe',
        stove(110, 168, 2, 180),
        pan(102, onStove(2), { w: 124, inside: at(102, 134, fillet(84, c.sky, 26)) }),
        snow(74, 78, 11, c.blue),
        snow(128, 72, 11, c.blue),
        clock(220, 40, 26, 0.66),
        clock(284, 40, 26, 0.999),
        words('Fresh', 220, 82, 15),
        words('Frozen', 284, 82, 15),
      ),
    ],
    [
      'On the counter: the outside is warm while the middle is ice. Crossed out',
      side(
        'safe',
        plateSide(130, 168, 200),
        shape('M54 154Q50 92 124 92T204 154z', c.rose),
        shape('M92 154Q88 118 124 118T162 154z', c.sky),
        snow(127, 138, 11, c.white),
        label('Warm', 46, 72, [74, 118]),
        label('Still ice', 220, 68, [142, 126]),
        not(272, 130, 22),
      ),
    ],
  ],
  'store-vegetables': [
    [
      'Leafy greens in a box with a paper towel',
      side(
        'safe',
        container(160, 168, { w: 200, h: 78, fill: c.mint, level: 0.94, cover: false }),
        food('spinach', 112, 128, 64),
        food('lettuce', 208, 126, 64),
        shape('M74 152q22 -10 44 0t44 0t44 0t40 0v10h-172z', c.white, 2.5),
        label('Paper towel', 160, 48, [160, 154]),
      ),
    ],
    [
      'Potatoes in one dark place, onions in another',
      halves(
        'safe',
        flat('M8 32H150V146H8z', c.woodDark, 0.45) +
          food('potato', 52, 108, 54) +
          food('potato', 100, 112, 54, 30) +
          food('potato', 78, 80, 50, -20) +
          label('Dark and cool', 80, 170),
        flat('M170 32H312V146H170z', c.woodDark, 0.45) +
          food('onion', 212, 108, 54) +
          food('onion', 262, 108, 54) +
          food('onion', 238, 76, 50) +
          label('Apart', 240, 170),
      ),
    ],
    [
      'Tomatoes and bananas on the counter',
      side(
        'safe',
        shape(box(188, 24, 104, 78, 6), c.sky) + line('M240 24v78M188 62h104'),
        food('tomato', 70, 136, 66),
        food('tomato', 122, 140, 58),
        food('banana', 210, 138, 74),
        label('On the counter', 90, 62),
      ),
    ],
    [
      'Herbs stand in a glass of water, like flowers',
      side(
        'safe',
        food('parsley', 128, 74, 92, -6),
        food('parsley', 164, 70, 92, 8),
        faded(glass(146, 168, { h: 72, w: 62, level: 0.55 }), 0.86),
        label('Stems in water', 252, 120, [160, 142]),
      ),
    ],
    [
      'A refrigerator at 40 degrees Fahrenheit or colder',
      side(
        'safe',
        fridge(104, 176, {
          w: 120,
          h: 158,
          open: true,
          inside:
            food('milk', 74, 54, 40) +
            food('eggs', 128, 58, 42) +
            food('carrot', 76, 108, 40) +
            food('yogurt', 130, 106, 40) +
            food('spinach', 104, 152, 42),
        }),
        shape(oval(238, 92, 46), c.white) + words('40°F', 238, 82, 24) + words('4°C', 238, 108, 18),
      ),
    ],
  ],
  'freeze-well': [
    [
      'Good bread today goes into the freezer, old bread does not',
      halves(
        'safe',
        slice(80, 86, 86) + label('Today', 80, 150) + yes(128, 40),
        slice(240, 86, 86, '#DDD8B4', c.woodDark) +
          bits(
            [
              [222, 74],
              [250, 88],
              [236, 98],
            ],
            { r: 6, fill: c.lime, kind: 'dot', width: 1.5 },
          ) +
          label('Too late', 240, 150) +
          not(288, 40),
      ),
    ],
    [
      'Bags lie flat and full, with the air pressed out',
      side(
        'safe',
        ...[0, 1, 2].map(
          (i) =>
            shape(box(40, 142 - i * 26, 170, 24, 10), [c.apricot, c.rose, c.lime][i]) +
            line(`M200 ${146 - i * 26}v16`, c.blue, 5),
        ),
        at(96, 82, reach(), { scale: 0.8, turn: -10 }),
        arrow(222, 122, 266, 112, 8),
        label('Air out', 268, 84),
      ),
    ],
    [
      'Berries and banana slices frozen on a tray, not touching',
      above(
        'safe',
        tray(
          156,
          100,
          260,
          156,
          [
            [70, 66],
            [118, 62],
            [166, 68],
            [214, 62],
            [256, 68],
            [92, 104],
            [142, 104],
            [190, 106],
            [238, 106],
            [70, 140],
            [118, 142],
            [166, 142],
            [214, 144],
            [256, 140],
          ]
            .map(([x, y], i) =>
              i % 2
                ? shape(oval(x, y, 13), c.butter) + flat(oval(x, y, 3), c.woodDark)
                : food('strawberry', x, y, 32),
            )
            .join(''),
        ),
        snow(303, 24, 11, c.white),
      ),
    ],
    [
      'Lettuce, cucumber and whole potatoes turn to mush in the freezer',
      side(
        'safe',
        food('lettuce', 62, 122, 82),
        food('cucumber', 160, 122, 80),
        food('potato', 260, 126, 76),
        not(62, 52),
        not(160, 52),
        not(260, 52),
      ),
    ],
    [
      'A label with the name of the food and the date',
      side(
        'safe',
        bag(
          130,
          104,
          170,
          116,
          flat(box(52, 92, 156, 62, 8), c.rose) +
            shape(box(76, 74, 108, 52, 5), c.yellow, 2.5) +
            words('Chili', 130, 90, 18) +
            words('Dec 26', 130, 111, 16),
        ),
        at(
          200,
          104,
          shape('M0 0L10 -16L70 -76L82 -64L22 -4z', c.clay) +
            shape('M0 0L10 -16L22 -4z', c.cream, 2.5),
        ),
      ),
    ],
  ],
  'better-pasta': [
    [
      'A big pot of boiling water with a tablespoon of salt',
      side(
        'staples',
        stove(120, 168, 3, 200),
        pot(120, onStove(3), {
          w: 150,
          h: 92,
          level: 0.75,
          inside: bubbles([
            [72, 94, 7],
            [100, 108, 8],
            [132, 92, 8],
            [160, 106, 7],
            [118, 124, 6],
          ]),
        }),
        at(218, 52, teaspoon(flat(oval(0, 0, 13, 7), c.white)), { scale: 0.9 }),
        grains(190, 66, 9),
        label('1 tbsp', 266, 100),
      ),
    ],
    [
      'Pasta stirred right away so that it does not stick',
      side(
        'staples',
        stove(150, 168, 3, 200),
        pot(150, onStove(3), { w: 150, h: 82, level: 0.75, inside: strands(130, 104, 70) }),
        heldSpoon(176, 126, 14, 112),
        arrow(92, 40, 134, 40, 16),
      ),
    ],
    [
      'A piece of pasta cut through: a thin pale dot in the middle means a little bite',
      halves(
        'staples',
        shape(oval(80, 86, 46), c.yellow) +
          flat(oval(80, 86, 8), c.cream) +
          label('A little bite', 80, 164) +
          yes(128, 34),
        shape(oval(240, 86, 52), c.butter) + label('Too soft', 240, 164) + not(296, 34),
      ),
    ],
    [
      'A cup of the cloudy cooking water is kept',
      side(
        'staples',
        pot(86, 168, { w: 126, h: 86, liquid: c.butter, inside: strands(86, 128, 70) }),
        arrow(130, 60, 208, 94, 22),
        cup(224, 168, 72, 60, c.butter, 0.8),
        label('Save a cup', 252, 50),
      ),
    ],
    [
      'Pasta finished in the sauce with a splash of water',
      side(
        'staples',
        stove(150, 168, 2, 210),
        pan(140, onStove(2), {
          w: 160,
          inside: heap(140, 128, 124, c.red, 12) + strands(140, 108, 80),
        }),
        at(238, 60, glass(0, 24, { h: 46, w: 40, liquid: c.butter }), { turn: -64 }),
        line('M206 66Q184 74 180 104', c.butter, 6),
        label('1 minute', 72, 52),
      ),
    ],
  ],
  'fluffy-rice': [
    [
      'Rice rinsed in a bowl: the water goes from cloudy to nearly clear',
      halves(
        'staples',
        round(80, 86, 56, '#F3F1E4', grains(80, 72, 22)) + label('Cloudy', 80, 168),
        round(240, 86, 56, c.sky, grains(240, 72, 22)) + label('Clear enough', 240, 168),
      ),
    ],
    [
      'One cup of rice, one and a half to two cups of water',
      side(
        'staples',
        cup(66, 160, 66, 54, c.cream),
        cup(196, 160, 66, 54, c.blue),
        words('1', 66, 82, 30),
        words('1½ to 2', 196, 82, 26),
      ),
    ],
    [
      'The pot boils, then the lid goes on and the flame goes down',
      halves(
        'staples',
        stove(80, 168, 3, 130) +
          pot(80, onStove(3), {
            w: 92,
            h: 70,
            inside: bubbles([
              [56, 112, 6],
              [78, 104, 7],
              [102, 114, 6],
            ]),
          }) +
          label('Boil', 80, 34),
        stove(240, 168, 1, 130) +
          pot(240, onStove(1), { w: 92, h: 70, level: 0.55, liquid: c.cream }) +
          lid(240, onStove(1) - 72, 92) +
          label('Lowest heat', 240, 34),
      ),
    ],
    [
      'The lid stays on while it cooks',
      side(
        'staples',
        stove(120, 168, 1, 200),
        pot(120, onStove(1), { w: 130, h: 76, level: 0.6, liquid: c.cream }),
        lid(120, onStove(1) - 78, 130),
        at(182, 58, reach(), { scale: 0.7, turn: -10 }),
        not(246, 104, 20),
      ),
    ],
    [
      'Ten minutes off the heat, then a fork loosens the grains',
      side(
        'staples',
        bowl(130, 168, { w: 140, inside: heap(130, 106, 122, c.white, 34) }),
        at(150, 92, fork(90) + at(0, -76, fist(), { scale: 0.7 }), { turn: 34 }),
        clock(268, 132, 28, 0.17),
        label('10 min', 268, 84),
      ),
    ],
  ],
  'soft-eggs': [
    [
      'Eggs beaten in a bowl with a pinch of salt',
      side(
        'staples',
        bowl(130, 168, {
          w: 150,
          inside:
            heap(130, 100, 132, c.yellow, 8) +
            at(142, 128, whisk(112) + at(0, -84, fist(), { scale: 0.8 }), { turn: 18 }),
        }),
        food('eggs', 52, 58, 66),
        food('salt', 270, 124, 60),
      ),
    ],
    [
      'Butter foams in the pan. Brown butter means it is too hot',
      halves(
        'staples',
        panTop(
          64,
          88,
          50,
          flat(oval(64, 88, 34), c.yellow) +
            bubbles([
              [48, 76, 5],
              [70, 70, 6],
              [84, 90, 5],
              [58, 100, 6],
              [74, 108, 4],
            ]),
          36,
        ) + yes(70, 168),
        panTop(
          224,
          88,
          50,
          flat(oval(224, 88, 34), c.brown) +
            bits(
              [
                [212, 80],
                [236, 92],
                [222, 104],
              ],
              { r: 3, fill: c.black, kind: 'dot', width: 1 },
            ),
          36,
        ) +
          steam(224, 40, 24) +
          not(230, 168),
      ),
    ],
    [
      'The spatula pushes the eggs slowly from the edge to the middle',
      above(
        'staples',
        panTop(
          120,
          100,
          84,
          shape('M60 96Q58 44 118 42T186 92T126 160T60 96z', c.yellow, 2.5) +
            line('M96 78q20 -16 40 0M92 100q26 -16 52 0M100 122q18 -14 36 0', c.orange, 3),
        ),
        at(74, 126, spatula(120), { turn: 52, scale: 0.9 }),
        arrow(66, 70, 108, 90, 0),
        arrow(172, 134, 138, 112, 0),
      ),
    ],
    [
      'Shiny, soft folds are ready to come off. Dry crumbs are overdone',
      halves(
        'staples',
        panTop(
          64,
          88,
          50,
          shape(
            'M34 92q-4 -22 18 -22q10 -14 26 -4q20 0 18 20q6 20 -16 22q-16 12 -30 0q-16 0 -16 -16z',
            c.yellow,
            2.5,
          ) + line('M48 86q12 -10 22 0M66 100q10 -8 18 0', c.white, 3.5),
          36,
        ) + label('Take it off', 74, 168),
        panTop(
          224,
          88,
          50,
          bits(
            [
              [204, 74, 10],
              [222, 70, 30],
              [242, 78],
              [206, 94],
              [226, 90, 20],
              [244, 98, 10],
              [216, 110],
              [234, 112, 30],
            ],
            { r: 7, fill: c.toast },
          ),
          36,
        ) + label('Too late', 234, 168),
      ),
    ],
    [
      'On a plate right away, with toast',
      above(
        'staples',
        plate(150, 100, 82),
        slice(118, 92, 72),
        shape(
          'M136 100q-2 -24 22 -22q12 -12 28 -2q20 2 16 22q4 20 -18 20q-14 12 -28 2q-20 2 -20 -20z',
          c.yellow,
        ),
        line('M154 92q12 -9 22 0M160 110q10 -8 18 0', c.white, 3.5),
        sparkle(258, 48, 12),
      ),
    ],
  ],
  'roast-anything': [
    [
      'The oven at 425 degrees Fahrenheit',
      side(
        'staples',
        shape(box(70, 22, 180, 156, 12), c.steel) +
          shape(box(90, 74, 140, 86, 10), '#46524C') +
          flat(box(98, 82, 124, 70, 6), c.orange, 0.85) +
          line('M98 122h124', c.steelDark, 5) +
          line('M104 62h112', INK, 7) +
          shape(box(116, 30, 88, 24, 6), c.white, 2.5) +
          words('425°F', 160, 41, 17),
        label('220°C', 284, 42),
      ),
    ],
    [
      'Broccoli and sweet potato tossed with oil and salt until they shine',
      side(
        'staples',
        bowl(140, 168, {
          w: 160,
          inside:
            food('broccoli', 104, 88, 54, -12) +
            food('broccoli', 172, 86, 54, 14) +
            bits(
              [
                [134, 82, 10],
                [140, 100, 30],
                [122, 104],
                [160, 104, 12],
              ],
              { r: 11, fill: c.orange },
            ),
        }),
        food('olive-oil', 266, 122, 78),
        food('salt', 48, 56, 48, 150),
        grains(66, 80, 8),
        sparkle(140, 48, 10),
      ),
    ],
    [
      'Pieces with room between them on the tray',
      above(
        'staples',
        tray(
          160,
          100,
          280,
          160,
          [
            [66, 62],
            [128, 60],
            [190, 64],
            [252, 60],
            [66, 138],
            [128, 140],
            [190, 136],
            [252, 140],
          ]
            .map(([x, y], i) =>
              i % 2 ? food('broccoli', x, y, 48) : bits([[x, y, 14]], { r: 15, fill: c.orange }),
            )
            .join('') +
            arrow(82, 100, 112, 100) +
            arrow(238, 100, 208, 100),
        ),
      ),
    ],
    [
      'A piece is turned over so that its brown side is up, halfway through',
      side(
        'staples',
        shape('M40 150H270L262 168H48z', c.steelDark),
        bits(
          [
            [76, 138],
            [108, 138],
            [214, 138],
            [244, 138],
          ],
          { r: 11, fill: c.orange },
        ),
        at(
          160,
          122,
          shape(box(-13, -13, 26, 26, 3), c.orange) + shape(box(-13, 6, 26, 7, 2), c.brown, 2),
          { turn: 24 },
        ),
        arrow(132, 96, 190, 96, 34),
        clock(278, 56, 28, 0.5),
        label('Halfway', 256, 106),
      ),
    ],
    [
      'Brown edges are done. Pale and soft ones need more time and space',
      halves(
        'staples',
        plate(80, 88, 58) +
          bits(
            [
              [58, 74, 10],
              [96, 70, 30],
              [70, 106],
              [104, 104, 20],
            ],
            { r: 13, fill: c.orange },
          ) +
          line('M46 62l24 4M50 62l-4 22M88 54l20 12M58 118h24M96 116l20 -6', c.cocoa, 5) +
          yes(80, 170),
        plate(240, 88, 58) +
          bits(
            [
              [222, 76, 10],
              [246, 70, 30],
              [262, 90],
              [230, 98, 20],
              [250, 108],
              [214, 92],
            ],
            { r: 13, fill: c.apricot },
          ) +
          not(240, 170),
      ),
    ],
  ],
  'soup-from-anything': [
    [
      'Chopped onion softens in butter for five minutes',
      side(
        'staples',
        stove(130, 168, 1, 190),
        pot(130, onStove(1), {
          w: 130,
          h: 76,
          level: 0,
          inside: bits(
            [
              [84, 142],
              [100, 140, 20],
              [116, 143],
              [132, 140, 30],
              [148, 142],
              [164, 140, 10],
              [176, 143],
            ],
            { r: 6, fill: c.butter },
          ),
        }),
        food('onion', 92, 46, 56),
        food('butter', 156, 44, 60),
        clock(268, 66, 30, 0.084),
        words('5 min', 268, 112, 17),
      ),
    ],
    [
      'Hard vegetables go in first, soft ones later',
      side(
        'staples',
        food('carrot', 44, 74, 56),
        food('potato', 98, 78, 56),
        food('celery', 150, 72, 58),
        food('zucchini', 224, 76, 56),
        food('spinach', 280, 74, 56),
        label('1. Hard', 96, 28),
        label('2. Soft', 252, 28),
        shape('M76 128H244', INK, 6),
        shape('M84 128H236V160Q236 172 224 172H96Q84 172 84 160z', c.steel),
        arrow(98, 104, 118, 122, 0),
        arrow(252, 104, 222, 122, 0),
      ),
    ],
    [
      'Broth just covers the vegetables',
      side(
        'staples',
        pot(130, 168, {
          w: 160,
          h: 108,
          level: 0.66,
          liquid: c.apricot,
          inside: bits(
            [
              [74, 146],
              [100, 146, 20],
              [128, 146],
              [154, 146, 10],
              [182, 146, 24],
              [88, 122, 12],
              [114, 122],
              [142, 122, 30],
              [170, 122, 6],
            ],
            { r: 9 },
          ),
        }),
        broth(270, 168, 74),
        label('Just covered', 232, 50, [186, 102]),
      ),
    ],
    [
      'A fork goes through a piece of carrot easily',
      side(
        'staples',
        stove(120, 168, 1, 190),
        pot(120, onStove(1), {
          w: 130,
          h: 72,
          level: 0.6,
          liquid: c.apricot,
          inside: bits(
            [
              [84, 140],
              [110, 142, 20],
              [140, 140],
              [164, 142, 10],
            ],
            { r: 8 },
          ),
        }),
        at(212, 86, shape(box(-20, -20, 40, 36, 8), c.orange) + at(0, 10, fork(90)), { turn: 16 }),
        clock(284, 62, 24, 0.33),
        label('15 to 25 min', 258, 116),
      ),
    ],
    [
      'Smooth or chunky, with salt and lemon at the end',
      side(
        'staples',
        bowl(86, 168, { w: 120, inside: heap(86, 114, 106, c.orange, 8) }),
        bowl(222, 168, {
          w: 120,
          color: c.green,
          inside:
            heap(222, 114, 106, c.apricot, 8) +
            bits(
              [
                [196, 108],
                [220, 104, 20],
                [246, 108, 10],
              ],
              { r: 8 },
            ),
        }),
        label('Smooth', 86, 58),
        label('Chunky', 222, 58),
        food('lemon', 154, 68, 44),
        food('salt', 290, 60, 40),
      ),
    ],
  ],
  'thicken-a-sauce': [
    [
      'Without a lid: steam leaves, and the sauce gets lower and thicker',
      side(
        'staples',
        stove(130, 168, 2, 200),
        pan(130, onStove(2), { inside: flat(box(72, 118, 116, 10, 3), c.toast) }),
        steams(130, 106, 46, 30),
        lid(262, 72, 90),
        not(262, 92, 13),
      ),
    ],
    [
      'A teaspoon of cornstarch stirred into a little cold water until it is smooth',
      side(
        'staples',
        glass(130, 168, { h: 78, w: 72, level: 0.45, liquid: '#EEF3F0' }),
        at(138, 148, spoon(120), { turn: 16, scale: 0.8 }),
        food('cornstarch', 48, 126, 78),
        drop(236, 60, 9),
        label('Cold water', 240, 98),
        label('1 tsp', 52, 60),
      ),
    ],
    [
      'It goes into the bubbling sauce and thickens in a minute',
      side(
        'staples',
        stove(170, 168, 2, 200),
        pan(170, onStove(2), {
          inside:
            flat(box(112, 118, 116, 10, 3), c.toast) +
            bubbles([
              [130, 118, 5],
              [196, 117, 6],
              [214, 119, 4],
            ]),
        }),
        at(100, 56, glass(0, 24, { h: 50, w: 40, level: 0.5, liquid: '#EEF3F0' }), { turn: 62 }),
        line('M126 66Q148 74 152 116', '#FFFFFF', 6),
        clock(268, 58, 30, 0.02),
        words('1 min', 268, 104, 17),
      ),
    ],
    [
      'Or: butter and flour cooked for a minute, then milk little by little',
      side(
        'staples',
        food('butter', 40, 122, 60),
        words('+', 82, 122, 26),
        food('flour', 122, 118, 62),
        arrow(160, 122, 190, 122),
        pan(236, 168, { w: 72, inside: heap(236, 146, 52, c.butter, 10) }),
        food('milk', 236, 62, 64),
        arrow(236, 98, 236, 126),
        label('Same amount', 82, 58),
      ),
    ],
    [
      'Sauce that is ready coats the back of a spoon, and a finger leaves a line',
      side(
        'staples',
        at(
          150,
          104,
          shape('M44 -9L160 -22q9 1 8 10L46 9z', c.wood) +
            shape(oval(0, 0, 58, 34), c.wood) +
            flat(oval(0, 0, 50, 27), c.toast) +
            line('M-34 -2Q0 6 36 -2', c.wood, 11),
        ),
        yes(84, 48, 16),
        label('A clear line', 210, 48, [160, 104]),
      ),
    ],
  ],
  'measure-flour': [
    [
      'Flour loosened in its bag with a spoon',
      side(
        'staples',
        shape('M76 62L196 62L204 168H68z', c.wood),
        shape('M80 76Q104 54 136 62T192 76z', c.white),
        at(146, 76, spoon(110) + at(0, -80, fist(), { scale: 0.75 }), { turn: 14, scale: 0.9 }),
        words('Flour', 136, 126, 24),
        label('Loosen it', 256, 70),
      ),
    ],
    [
      'Spoon the flour into the cup. Do not scoop with the cup',
      halves(
        'staples',
        cup(64, 146, 66, 50, c.white) +
          heap(64, 98, 58, c.white, 12) +
          at(66, 54, teaspoon(heap(0, 0, 26, c.white, 9)), { scale: 0.8 }) +
          yes(80, 172),
        shape('M190 146V78H292V146z', c.wood) +
          at(232, 86, cup(0, 26, 60, 46, c.white), { turn: 24 }) +
          not(240, 172),
      ),
    ],
    [
      'The back of a knife levels the cup',
      side(
        'staples',
        cup(140, 168, 100, 76, c.white),
        at(210, 78, knife(130), { scale: 0.9 }),
        arrow(92, 48, 176, 48, 14),
        bits(
          [
            [74, 124],
            [66, 146],
            [82, 158],
          ],
          { r: 4, fill: c.white, kind: 'dot', width: 2 },
        ),
        label('Level', 250, 40),
      ),
    ],
    [
      'A scale shows 120 grams for one cup of flour',
      side(
        'staples',
        bowl(130, 130, { w: 120, inside: heap(130, 76, 100, c.white, 22) }),
        shape('M58 132H202L212 168H48z', c.steel),
        shape(box(94, 140, 72, 22, 5), c.white, 2.5),
        words('120 g', 130, 150, 16),
        label('1 cup', 252, 78),
      ),
    ],
    [
      'Batter with a few lumps is right. Stop when the flour is gone',
      side(
        'staples',
        bowl(130, 168, {
          w: 160,
          inside: heap(130, 95, 142, c.butter, 10) + at(152, 124, spoon(110), { turn: 22 }),
        }),
        bits(
          [
            [86, 90],
            [112, 86],
            [138, 90],
          ],
          { r: 5, fill: c.cream, kind: 'dot', width: 1.5 },
        ),
        label('Lumps are fine', 74, 44, [112, 86]),
        yes(272, 132, 18),
      ),
    ],
  ],
  'balance-a-plate': [
    [
      'Something filling: rice, pasta, potatoes or bread',
      side(
        'free',
        food('rice', 50, 122, 72),
        food('pasta', 124, 120, 72),
        food('potato', 200, 124, 66),
        slice(272, 122, 62),
        label('Filling', 160, 46),
      ),
    ],
    [
      'Something with protein: eggs, beans, chicken, fish or tofu',
      side(
        'free',
        food('eggs', 40, 124, 62),
        food('black-beans', 102, 126, 58),
        food('chicken', 164, 122, 62),
        food('salmon', 226, 126, 64),
        food('tofu', 284, 126, 56),
        label('Protein', 160, 46),
      ),
    ],
    [
      'Something green or colorful: broccoli, tomato, bell pepper, spinach',
      side(
        'free',
        food('broccoli', 50, 120, 72),
        food('tomato', 124, 124, 66),
        food('yellow-bell-pepper', 198, 122, 68),
        food('spinach', 272, 122, 68),
        label('Colorful', 160, 46),
      ),
    ],
    [
      'Something loud on top: cheese, lime, herbs, nuts or hot sauce',
      side(
        'free',
        food('parmesan', 42, 126, 62),
        food('lime', 104, 126, 60),
        food('cilantro', 164, 122, 60),
        food('walnuts', 224, 126, 54),
        food('hot-sauce', 282, 118, 72),
        label('Loud', 160, 42),
      ),
    ],
    [
      'A bowl with rice, beans, peppers and avocado, with lime on top',
      above(
        'free',
        round(
          120,
          100,
          86,
          c.cream,
          line('M120 24V176M44 100H196', c.gray) +
            food('rice', 86, 66, 60) +
            food('black-beans', 155, 66, 54) +
            food('bell-pepper', 86, 134, 54) +
            food('avocado', 155, 134, 52) +
            shape(oval(120, 100, 25), c.white, 2.5) +
            food('lime', 120, 100, 36),
        ),
        label('Filling', 268, 44),
        label('Protein', 268, 84),
        label('Colorful', 268, 124),
        label('Loud', 268, 164),
      ),
    ],
  ],
  'swap-with-sense': [
    [
      'Ask what an ingredient does: sour, creamy, crunchy or holding together',
      side(
        'free',
        food('lemon', 52, 88, 62),
        food('sour-cream', 126, 90, 62),
        food('celery', 198, 88, 64),
        food('eggs', 272, 90, 60),
        words('Sour', 52, 140, 16),
        words('Creamy', 126, 140, 16),
        words('Crunchy', 198, 140, 16),
        words('Holds', 272, 140, 16),
      ),
    ],
    [
      'Lemon becomes vinegar or lime',
      side(
        'free',
        food('lemon', 66, 118, 88),
        arrow(118, 118, 160, 118),
        food('white-wine-vinegar', 206, 114, 92),
        food('lime', 272, 124, 72),
        label('Sour', 160, 44),
      ),
    ],
    [
      'Sour cream becomes yogurt',
      side(
        'free',
        food('sour-cream', 80, 118, 92),
        arrow(138, 118, 184, 118),
        food('yogurt', 236, 116, 92),
        label('Creamy', 160, 44),
      ),
    ],
    [
      'Celery becomes bell pepper or carrot',
      side(
        'free',
        food('celery', 66, 116, 92),
        arrow(116, 118, 156, 118),
        food('green-bell-pepper', 202, 118, 78),
        food('carrot', 272, 120, 74),
        label('Crunchy', 160, 44),
      ),
    ],
    [
      'Baking: eggs, flour and baking powder build the cake, so keep to the recipe',
      side(
        'free',
        food('eggs', 38, 126, 56),
        food('flour', 100, 122, 64),
        food('baking-powder', 168, 128, 56),
        label('Keep to the recipe', 116, 50),
        shape('M226 154V112Q226 98 240 98H290Q304 98 304 112V154z', c.toast) +
          shape(
            'M224 116Q222 92 242 92H288Q308 92 306 116q-8 10 -16 0t-16 0t-16 0t-17 0t-17 0z',
            c.blush,
          ) +
          plateSide(265, 168, 104),
      ),
    ],
  ],
  'use-it-up': [
    [
      'Frittata: vegetables, eggs and cheese in one pan',
      above(
        'free',
        panTop(
          112,
          100,
          78,
          shape(oval(112, 100, 62), c.yellow, 2.5) +
            bits(
              [
                [84, 80, 10],
                [130, 72, 30],
                [142, 112],
                [94, 124, 20],
                [116, 100, 40],
              ],
              { r: 8, fill: c.red },
            ) +
            bits(
              [
                [106, 66],
                [150, 90],
                [72, 104],
                [122, 134],
              ],
              { r: 6, fill: c.green },
            ),
        ),
        label('Frittata', 262, 48),
        food('eggs', 244, 150, 46),
        food('cheddar', 292, 150, 44),
      ),
    ],
    [
      'Fried rice: cold rice, an egg and whatever is chopped',
      side(
        'free',
        stove(130, 168, 3, 200),
        pan(130, onStove(3), {
          inside:
            heap(130, 118, 120, c.white, 26) +
            bits(
              [
                [96, 106],
                [120, 98, 20],
                [150, 104, 30],
                [170, 108],
              ],
              { r: 5 },
            ) +
            bits(
              [
                [108, 110],
                [136, 104],
                [160, 96, 10],
              ],
              { r: 5, fill: c.green },
            ) +
            bits(
              [
                [126, 108],
                [146, 90],
              ],
              { r: 6, fill: c.yellow },
            ),
        }),
        label('Fried rice', 94, 38),
        food('rice', 226, 60, 54),
        food('eggs', 286, 62, 48),
      ),
    ],
    [
      'Quesadilla: a folded tortilla held together by cheese',
      above(
        'free',
        plate(130, 104, 80),
        shape('M66 122A64 64 0 0 1 194 122z', c.yellow),
        tortilla(130, 114, 62),
        line('M104 84l10 -8M130 78v-10M150 88l10 -8M112 100l8 -6M144 104l8 -6', c.toast, 5),
        label('Quesadilla', 256, 48),
        food('cheddar', 258, 120, 64),
      ),
    ],
    [
      'Soup: for everything too soft for a salad',
      side(
        'free',
        pot(118, 168, {
          w: 146,
          h: 92,
          level: 0.7,
          liquid: c.apricot,
          inside:
            food('carrot', 84, 134, 38) +
            food('tomato', 120, 132, 36) +
            food('celery', 154, 132, 38),
        }),
        steams(118, 66, 30),
        label('Soup', 256, 60),
        food('tomato', 238, 134, 54),
        food('spinach', 288, 134, 50),
      ),
    ],
    [
      'The food with the nearest date comes first',
      side(
        'free',
        food('bell-pepper', 62, 122, 76),
        food('eggs', 160, 126, 70),
        food('cheddar', 258, 126, 70),
        label('Tomorrow', 62, 58, null, { fill: c.orange }),
        label('6 days', 160, 58),
        label('2 weeks', 258, 58),
      ),
    ],
  ],
  'plan-three-dinners': [
    [
      'What has to go this week: spinach, tomatoes and half a bunch of herbs',
      side(
        'free',
        fridge(96, 180, {
          w: 130,
          h: 166,
          open: true,
          inside:
            food('spinach', 72, 54, 44) +
            food('tomato', 122, 56, 42) +
            food('parsley', 96, 106, 44),
        }),
        arrow(170, 90, 206, 90),
        paper(
          214,
          34,
          88,
          120,
          words('Use up', 258, 56, 16) +
            rule(228, 80, 60) +
            rule(228, 100, 50) +
            rule(228, 120, 56),
        ),
      ),
    ],
    [
      'One bunch of herbs, shared by three dinners',
      side(
        'free',
        food('parsley', 160, 48, 76),
        arrow(128, 76, 74, 100, 10),
        arrow(160, 90, 160, 106),
        arrow(192, 76, 246, 100, -10),
        food('salmon', 58, 138, 66),
        food('tomato', 160, 142, 54),
        food('lentils', 262, 140, 66),
      ),
    ],
    [
      'Fish on Monday, greens on Wednesday, lentils on Friday',
      side(
        'free',
        day(58, 50, 'Mon', food('salmon', 58, 118, 58), true),
        day(160, 50, 'Wed', food('spinach', 160, 118, 54), true),
        day(262, 50, 'Fri', food('lentils', 262, 118, 56), true),
        arrow(70, 28, 250, 28, 0),
      ),
    ],
    [
      'One easy dinner waits in the freezer',
      side(
        'free',
        fridge(110, 176, { w: 116, h: 158 }),
        snow(118, 50, 14),
        arrow(214, 84, 170, 62, 8),
        container(250, 160, { w: 92, h: 44, fill: c.rose }),
        label('Backup', 250, 74),
      ),
    ],
    [
      'The missing things go on one shopping list',
      side(
        'free',
        paper(
          48,
          20,
          126,
          154,
          words('To buy', 111, 42, 19) +
            [74, 102, 130]
              .map((y) => shape(box(62, y - 8, 16, 16, 4), c.white, 2.5) + rule(88, y, 66))
              .join('') +
            line('M65 74l4 5l8 -11', c.forest, 4),
        ),
        food('salmon', 224, 112, 58),
        food('lentils', 280, 116, 56),
        food('lemon', 250, 62, 50),
      ),
    ],
  ],
};
