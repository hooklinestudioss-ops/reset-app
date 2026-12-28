/* Meal pictures: top-down plates built from small ingredient shapes. */
(function (root) {
  const n = v => Math.round(v * 10) / 10;
  const rng = s => () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0) >>> 0) / 4294967296;
  const at = (x, y, r, s, k = 1) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(r)}) scale(${k})">${s}</g>`;
  const C = (x, y, r, f, o = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${f}" ${o}/>`;
  const E = (x, y, a, b, f, o = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
  const R = (x, y, w, h, r, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${o}/>`;
  const D = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
  const S = (d, c, w, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
  /* soft blob */
  const blob = (r, seed, f, wob = .18, o = '') => { const q = rng(seed), N = 9, p = [...Array(N)].map((_, i) => { const a = i / N * 6.283, k = r * (1 - wob / 2 + q() * wob); return [Math.cos(a) * k, Math.sin(a) * k]; }); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[N - 1], p[0]); return D(`M${s.map(n)}` + p.map((x, i) => `Q${x.map(n)} ${m(x, p[(i + 1) % N]).map(n)}`).join('') + 'Z', f, o); };
  const scatter = (c, r, seed, fn, sq = 1) => { const q = rng(seed); return [...Array(c)].map((_, i) => { const a = i * 2.39996, d = r * Math.sqrt((i + .5) / c); return at(Math.cos(a) * d + q() * 4 - 2, (Math.sin(a) * d + q() * 4 - 2) * sq, q() * 360, fn(i, q)); }).join(''); };

  const plate = (inner, r = 84) => C(0, 7, r + 1, '#0B1430', 'opacity=".16"') + C(0, 0, r, '#FFFFFF') + C(0, 0, r - 13, '#EEF2F9') + C(0, 1, r - 15, '#F8FAFD') + inner;
  const bowl = (fill, inner, rim = '#2F5FC4') => C(0, 8, 81, '#0B1430', 'opacity=".18"') + C(0, 0, 80, rim) + C(0, 0, 73, '#fff', 'opacity=".22"') + C(0, 0, 69, fill) + D('M-66 -20A69 69 0 0 1 66 -20A72 72 0 0 0 -66 -20Z', '#0B1430', 'opacity=".12"') + inner;
  const board = inner => R(-122, -62, 244, 136, 22, '#0B1430', 'opacity=".15"') + R(-122, -70, 244, 136, 22, '#D9A066') + S('M-104 -40H60M-90 -8H100M-104 26H40M-40 48H104', '#C58B52', 3, 'opacity=".55"') + inner;

  const toast = (top = '') => D('M-34 -22C-46 -44 -16 -46 0 -42C16 -46 46 -44 34 -22L33 32Q33 38 27 38H-27Q-33 38 -33 32Z', '#B36B2C') + D('M-29 -22C-38 -39 -14 -40 0 -37C14 -40 38 -39 29 -22L28 29Q28 33 24 33H-24Q-28 33 -28 29Z', '#F0C583') + top;
  const ban = () => C(0, 0, 11, '#F4D873') + C(0, 0, 9, '#FFF1B8') + C(0, 0, 3.4, '#F2DB8A') + [0, 120, 240].map(a => at(0, 0, a, C(0, -2.6, 1, '#A98742'))).join('');
  const blue = () => C(0, 0, 7.5, '#3E4FA0') + C(-1.5, -1.5, 4, '#5D70C6') + C(0, 0, 2, '#2A3678');
  const straw = () => D('M0 13C-12 6 -13 -8 -6 -11C-2 -13 2 -13 6 -11C13 -8 12 6 0 13Z', '#E5404A') + D('M-7 -10L0 -6L7 -10L3 -14H-3Z', '#4FA85B') + [[-4, -2], [4, -2], [0, 4]].map(p => C(p[0], p[1], 1.1, '#FFD9A0')).join('');
  const berries = (c, r, s) => scatter(c, r, s, i => i % 3 ? blue() : straw());
  const lett = (s = 1, r = 22) => blob(r, s, '#5DB560', .5) + blob(r * .72, s + 3, '#86D07B', .5) + S(`M${-r * .5} 0L${r * .5} 0`, '#D3F0BC', 2);
  const tom = () => C(0, 0, 12, '#D93A35') + C(0, 0, 9.6, '#F26A58') + [0, 90, 180, 270].map(a => at(0, 0, a + 45, E(0, -5, 2.6, 3.2, '#FFC77A'))).join('');
  const broc = () => R(-4, 2, 8, 15, 3, '#9CCB6B') + C(-8, -2, 9, '#3C8D45') + C(8, -2, 9, '#3C8D45') + C(0, -8, 10, '#4BA353') + C(-4, -6, 4, '#6BBE68') + C(6, -4, 3, '#6BBE68');
  const rice = (r, s) => blob(r, s, '#FFFFFF', .14) + scatter(Math.round(r * 1.5), r * .85, s, () => R(-3.4, -1.2, 6.8, 2.4, 1.2, '#DFE5F0'));
  const slices = (c, w = 15, col = ['#C9824A', '#F6DDBB']) => [...Array(c)].map((_, i) => at((i - (c - 1) / 2) * w, Math.abs(i - (c - 1) / 2) * 2, 12, R(-9, -26, 18, 52, 9, col[0]) + R(-5.5, -23, 13, 46, 6.5, col[1]))).join('');
  const egg = (r, s) => blob(r, s, '#F2B92F', .28) + scatter(9, r * .7, s + 1, (i, q) => blob(r * .3, s + i, i % 2 ? '#FFDC68' : '#FFE88F', .4));
  const noodles = s => { const q = rng(s); return [...Array(17)].map((_, i) => { const a = q() * 6.28, r = 20 + q() * 26; return S(`M${n(Math.cos(a) * r)} ${n(Math.sin(a) * r)}A${n(r)} ${n(r)} 0 0 1 ${n(Math.cos(a + 2.3) * r)} ${n(Math.sin(a + 2.3) * r)}`, i % 2 ? '#F7D886' : '#EFC462', 5); }).join(''); };
  const penne = i => R(-10, -4, 20, 8, 3, i % 2 ? '#F6D27C' : '#EDBF58') + S('M-6 0H6', '#D9A33E', 1.2);
  const cube = () => R(-7, -7, 14, 14, 3, '#FFC94D') + R(-7, -7, 14, 5, 2.5, '#FFDE86');
  const chick = () => R(-9, -7, 18, 14, 5, '#D79A5C') + R(-7, -5, 13, 8, 4, '#F2CFA0');
  const fry = () => R(-18, -4, 36, 8, 3, '#F2B642') + R(-18, -4, 36, 3, 1.5, '#FFD679');
  const pot = i => R(-9, -8, 18, 16, 4, '#E3A93F') + R(-7, -6, 13, 10, 3, '#FFD983');
  const crack = () => R(-15, -15, 30, 30, 5, '#D99A48') + R(-13, -13, 26, 26, 4, '#F3C479') + [-6, 0, 6].flatMap(x => [-6, 0, 6].map(y => C(x, y, 1.3, '#C4873A'))).join('');
  const nut = i => i % 4 === 0 ? E(0, 0, 9, 5.5, '#A5662F') + S('M-5 0H5', '#C98A4C', 1.5) : i % 4 === 1 ? E(0, 0, 6, 4.5, '#5B2C4E') : i % 4 === 2 ? S('M-6 3A7 7 0 0 1 6 3', '#EBCB93', 6) : C(0, 0, 5, ['#E5404A', '#3F7BDB', '#FFC24B'][i % 3]) + C(-1.5, -1.5, 1.5, '#fff', 'opacity=".5"');
  const dip = (f, r = 21, hi = '#fff') => C(0, 3, r + 5, '#0B1430', 'opacity=".12"') + C(0, 0, r + 5, '#fff') + C(0, 0, r, f) + S(`M${-r * .5} ${-r * .2}A${r * .55} ${r * .55} 0 0 1 ${r * .4} ${-r * .35}`, hi, 3, 'opacity=".45"');
  const appl = () => D('M-6 -24C16 -18 16 18 -6 24C2 10 2 -10 -6 -24Z', '#D93A40') + D('M-6 -24C10 -16 10 16 -6 24C-1 10 -1 -10 -6 -24Z', '#FFF3D2');
  const tort = (inside) => R(-46, -19, 92, 38, 17, '#D9A866') + R(-45, -18, 90, 33, 15, '#F6DDAE') + [[-26, -8], [-6, 4], [14, -7], [28, 6]].map(p => E(p[0], p[1], 5, 3, '#D9A866', 'opacity=".7"')).join('') + E(44, 0, 9, 17, '#E5BC7D') + `<g transform="translate(44 0) scale(.42 .8)">${inside}</g>`;
  const wrap = f => at(-20, -24, -14, tort(f)) + at(22, 26, -14, tort(f));
  const sand = (f) => { const h = (x, r) => at(x, 0, r, D('M-36 34L36 34L-36 -36Z', '#0B1430', 'opacity=".1" transform="translate(2 6)"') + D('M-38 36Q-40 36 -40 32V-32Q-40 -40 -33 -34L34 28Q42 36 33 36Z', '#B36B2C') + D('M-34 31V-28L29 31Z', '#F2CB8E') + f); return '<g transform="scale(.8)">' + h(-38, 0) + at(40, 2, 180, D('M-38 36Q-40 36 -40 32V-32Q-40 -40 -33 -34L34 28Q42 36 33 36Z', '#B36B2C') + D('M-34 31V-28L29 31Z', '#F2CB8E') + f) + '</g>'; };
  const fillEdge = (a, b, c) => S('M-37 -39L37 31', a, 7) + S('M-34 -42L40 27', b, 5) + S('M-31 -45L43 24', c, 4);
  const taco = s => D('M-34 14A34 34 0 0 1 34 14Z', '#DB9A3C', 'transform="translate(0 -6)"') + at(0, -16, 0, scatter(10, 24, s, i => i % 3 === 0 ? C(0, 0, 5, '#E5483F') : i % 3 === 1 ? blob(8, s + i, '#69BE62', .5) : R(-6, -2, 12, 4, 2, '#FFD45E'), .45)) + D('M-34 20A34 34 0 0 1 34 20Q34 25 28 25H-28Q-34 25 -34 20Z', '#F4C15D') + [[-14, 8], [6, 2], [16, 14], [-4, 16]].map(p => C(p[0], p[1], 2, '#DB9A3C')).join('');
  const glass = (f, top) => E(0, 66, 40, 10, '#0B1430', 'opacity=".16"') + D('M-36 -58L-27 58Q-26 66 -18 66H18Q26 66 27 58L36 -58Z', '#fff', 'opacity=".55"') + D('M-31 -40L-23 56Q-22 61 -17 61H17Q22 61 23 56L31 -40Z', f) + E(0, -40, 31, 8, top) + S('M10 -44L24 -86', '#2F5FC4', 6) + D('M-24 -30L-18 44', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".5"');
  const greens = (s, r = 24) => scatter(6, r * .7, s, i => blob(r * .5, s + i, i % 2 ? '#5DB560' : '#8AD27C', .6)) + at(4, -4, 0, tom(), .7);
  const syrup = '#B8642A', milk = at(96, -46, 0, C(0, 4, 23, '#0B1430', 'opacity=".12"') + C(0, 0, 22, '#fff') + C(0, 0, 18, '#F4F7FC') + C(0, 0, 18, '#DCE6F6', 'opacity=".5"'));
  const pbt = at(0, 0, 0, blob(24, 4, '#C98544', .15));
  const soup = (s, extra) => bowl('#F0B849', C(0, 0, 62, '#F7CB69', 'opacity=".6"') + scatter(7, 46, s, i => S('M-14 0Q-7 -7 0 0T14 0', '#FFF0BD', 5)) + scatter(9, 44, s + 5, i => i % 3 === 0 ? C(0, 0, 7, '#EF7F36') + C(0, 0, 4, '#F79A55') : i % 3 === 1 ? chick() : R(-5, -2, 10, 4, 2, '#5DB560')) + (extra || ''));

  const F = {
    'Scrambled eggs on toast': () => plate(at(-8, 4, -8, toast(at(0, -2, 0, egg(25, 3))), 1.25) + at(48, -26, 0, ban()) + at(58, -6, 0, ban()) + at(52, 16, 0, ban())),
    'Overnight oats': () => bowl('#EBD9BA', scatter(46, 62, 5, i => E(0, 0, 5, 3, i % 2 ? '#D9BF93' : '#F7EBD3')) + at(-18, -14, 0, berries(9, 28, 2)) + S('M8 34Q22 18 34 32T52 14', '#E9A23B', 5)),
    'Yogurt, granola and fruit': () => bowl('#FFFFFF', blob(60, 7, '#F6F8FD', .1) + at(-24, 6, 0, scatter(34, 32, 8, i => blob(5.5, i + 2, ['#C4853F', '#E0AC63', '#A96A2D'][i % 3], .5))) + at(28, -12, 0, berries(9, 26, 6)), '#7A5BC4'),
    'Peanut butter banana toast': () => plate(at(-30, 0, -10, toast(pbt + at(-8, -14, 0, ban()) + at(10, -4, 0, ban()) + at(-6, 13, 0, ban()))) + at(34, 6, 8, toast(pbt + at(8, -14, 0, ban()) + at(-9, -3, 0, ban()) + at(8, 12, 0, ban())))) + milk,
    'Egg and cheese wrap': () => board(at(0, 0, 0, wrap(egg(19, 4) + R(-14, -3, 28, 6, 3, '#FFA62B')), 1.05)),
    'Pancakes with fruit': () => plate(C(4, 5, 52, '#A8682B') + C(3, 2, 52, '#E0A558') + C(0, -2, 50, '#A8682B') + C(-1, -5, 50, '#EDB96C') + C(-1, -5, 42, '#D9984A') + blob(30, 9, syrup, .4, 'opacity=".85"') + R(-9, -14, 18, 18, 4, '#FFE58A') + at(28, 20, 0, straw()) + at(38, 2, 0, blue()) + at(20, 34, 0, blue()) + at(-34, 24, 30, straw())),
    'Cheese omelette and toast': () => plate(at(-14, 10, -14, D('M-52 6A52 40 0 0 1 52 6Q52 16 40 16H-40Q-52 16 -52 6Z', '#E9A92C') + D('M-46 4A46 34 0 0 1 46 4Q46 10 36 10H-36Q-46 10 -46 4Z', '#FFD75E') + S('M-34 14Q-20 22 -8 14T18 14T36 13', '#FFA62B', 6) + [[-16, -10], [8, -16], [22, -4]].map(p => C(p[0], p[1], 3, '#6BBE68')).join('')) + at(34, -36, 20, toast(), .62) + at(40, 34, 0, tom()) + at(14, 48, 0, tom(), .85)),
    'Chicken sandwich and an apple': () => plate(sand(fillEdge('#5DB560', '#F2CFA0', '#D79A5C')), 86) + at(108, -40, 12, C(0, 5, 24, '#0B1430', 'opacity=".12"') + blob(25, 5, '#D93A40', .12) + E(-8, -8, 7, 5, '#F47A78') + S('M0 -3Q2 -12 8 -14', '#6B4423', 4) + E(13, -12, 8, 4, '#5DB560')),
    'Turkey and cheese wrap': () => board(at(0, 0, 0, wrap(lett(3, 18) + C(0, 0, 9, '#F0B7A0') + R(-10, 5, 20, 5, 2, '#FFC94D')), 1.05)),
    'School lunch: protein and a side': () => R(-116, -62, 232, 140, 24, '#0B1430', 'opacity=".15"') + R(-116, -70, 232, 140, 24, '#7E97D6') + R(-106, -60, 124, 120, 16, '#A9BCEB') + R(28, -60, 78, 55, 14, '#A9BCEB') + R(28, 5, 78, 55, 14, '#A9BCEB') + at(-44, -22, 0, slices(5), .85) + at(-44, 34, 0, rice(26, 4), .9) + at(67, -32, 0, broc()) + at(48, -26, -20, broc(), .8) + at(87, -28, 20, broc(), .8) + at(56, 32, 0, appl(), .8) + at(74, 32, 0, appl(), .8) + at(91, 32, 0, appl(), .8),
    'Pasta salad with chicken': () => bowl('#F9EFD6', scatter(26, 58, 3, penne) + scatter(7, 48, 9, chick) + scatter(6, 50, 12, tom).replace(/scale\(1\)/g, 'scale(.75)') + scatter(8, 52, 15, () => blob(6, 3, '#5DB560', .5)), '#3E9C78'),
    'Tuna sandwich and yogurt': () => at(-26, 0, 0, plate(sand(fillEdge('#5DB560', '#E8C6AE', '#F6E4D4')), 86)) + at(98, -30, 0, dip('#FDFEFF', 26) + at(0, 0, 0, berries(4, 12, 3), .8)),
    'Quesadilla with beans': () => plate([0, 1, 2].map(i => at(-10, 34, -52 + i * 52, D('M0 0L-24 -66A70 70 0 0 1 24 -66Z', '#D99A48') + D('M0 -5L-20 -63A66 66 0 0 1 20 -63Z', '#F6D79C') + [[-6, -44], [8, -52], [2, -26]].map(p => E(p[0], p[1], 5, 3.5, '#C98544')).join('') + S('M-23 -67A70 70 0 0 0 23 -67', '#FFB23E', 4))).join('') + at(-10, 44, 0, dip('#D9402F', 17) + scatter(5, 11, 2, i => R(-2, -2, 5, 4, 1, i % 2 ? '#69BE62' : '#FF8A6B')))),
    'Chicken rice bowl': () => bowl('#FFFFFF', rice(62, 6) + at(-20, -6, 6, slices(4, 14), .95) + at(30, -26, 0, broc()) + at(44, -8, 30, broc(), .85) + at(24, 24, 0, scatter(10, 20, 8, i => i % 2 ? R(-7, -4, 14, 8, 3, '#F0843A') : C(0, 0, 4.5, '#69BE62')))),
    'Chicken, rice and broccoli': () => plate(at(-32, -14, -12, slices(4)) + at(26, 30, 0, rice(31, 3)) + at(30, -34, 0, broc(), 1.15) + at(52, -18, 25, broc()) + at(10, -44, -20, broc())),
    'Spaghetti with meat sauce': () => plate(noodles(4) + blob(29, 6, '#C93A2B', .3) + blob(22, 2, '#DE5440', .4) + scatter(12, 21, 4, () => C(0, 0, 4, '#7A3420')) + at(4, -6, 20, D('M0 0C-14 -4 -14 -16 0 -18C14 -16 14 -4 0 0Z', '#5DB560') + S('M0 -2V-15', '#3C8D45', 1.5))) + at(106, -34, 0, dip('#CDEBC0', 22) + greens(4, 20)),
    'Beef or turkey tacos': () => board(at(-66, 10, -8, taco(2), 1.15) + at(8, -6, 4, taco(6), 1.15) + at(78, 14, 12, taco(9), 1.1)),
    'Baked salmon and potatoes': () => plate(at(-20, -20, -12, D('M-46 0C-44 -24 24 -28 46 -8C52 4 44 20 24 21C-6 25 -46 22 -46 0Z', '#E8743F') + D('M-41 -1C-38 -20 22 -23 41 -7C46 3 38 14 22 16C-6 19 -40 17 -41 -1Z', '#FB9C6B') + [-24, -8, 8, 24].map(x => S(`M${x} -13Q${x + 7} 0 ${x} 11`, '#FFD3B5', 2.6)).join('')) + at(-16, 34, 0, scatter(9, 27, 5, pot)) + at(38, 24, 0, [-18, -9, 0, 9, 18].map(x => at(x * .8, x * .3, 74, R(-24, -3.5, 48, 7, 3.5, x % 2 ? '#4FA85B' : '#6BBE68'))).join('')) + at(44, -30, 0, C(0, 0, 13, '#F7CF3A') + C(0, 0, 10.5, '#FFF0A0') + S('M-8 0H8M0 -8V8M-6 -6L6 6M-6 6L6 -6', '#F7CF3A', 1.6))),
    'Homemade pizza and salad': () => at(-24, 0, 0, C(0, 7, 86, '#0B1430', 'opacity=".16"') + C(0, 0, 85, '#D08B3E') + C(0, 0, 80, '#EBB266') + C(0, 0, 70, '#D8452F') + blob(68, 5, '#FFD66E', .1) + scatter(9, 58, 3, () => C(0, 0, 11, '#C2362B') + C(-1, -1, 8.5, '#E0594A')) + scatter(8, 56, 11, () => E(0, 0, 8, 4, '#4FA85B')) + S('M-85 0H85M0 -85V85M-60 -60L60 60M-60 60L60 -60', '#B87430', 2, 'opacity=".5"')) + at(106, -30, 0, dip('#CDEBC0', 26) + greens(7, 26)),
    'Burgers and oven fries': () => board(at(-46, 0, 0, C(0, 6, 47, '#0B1430', 'opacity=".15"') + blob(49, 5, '#69BE62', .25) + C(2, 3, 43, '#FFC94D') + C(0, 0, 42, '#C97A32') + C(-2, -3, 38, '#E39A4C') + E(-12, -16, 14, 9, '#F2B96F', 'opacity=".8"') + scatter(13, 28, 4, () => E(0, 0, 3.4, 1.9, '#FFF1CF'))) + at(56, 4, 0, scatter(15, 34, 6, fry)) + at(100, -40, 0, dip('#D9402F', 12))),
    'Chicken vegetable stir-fry': () => plate(rice(62, 5) + at(0, 0, 0, blob(46, 3, '#8A4A1E', .25, 'opacity=".35"') + scatter(11, 40, 4, chick) + scatter(5, 40, 9, broc) + scatter(8, 38, 14, i => S('M-9 0Q0 -7 9 0', i % 2 ? '#E5483F' : '#FFB02E', 6)))),
    'Apple and peanut butter': () => plate([...Array(8)].map((_, i) => at(Math.cos(i * .785) * 47, Math.sin(i * .785) * 47, i * 45 + 62, appl(), .92)).join('') + dip('#C98544', 20)),
    'Yogurt and a banana': () => bowl('#FFFFFF', blob(60, 3, '#F6F8FD', .1) + [...Array(7)].map((_, i) => at(Math.cos(i * .6 + 2.2) * 40, Math.sin(i * .6 + 2.2) * 40, i * 20, ban(), 1.25)).join('') + S('M10 26Q22 12 34 24T50 8', '#E9A23B', 4.5)),
    'Cheese and crackers': () => board(at(-72, -14, -8, crack(), 1.2) + at(-38, 10, 10, crack(), 1.2) + at(-78, 28, 6, crack(), 1.2) + at(30, 2, 0, scatter(10, 36, 5, cube), 1.15) + at(94, -22, 0, C(0, 0, 9, '#7A3E78') + C(-12, 10, 9, '#8F4E8C') + C(4, 16, 9, '#7A3E78') + C(-3, -3, 3, '#B983B6'))),
    'Trail mix': () => bowl('#E9D7BA', scatter(48, 60, 7, nut), '#E08A2E'),
    'Banana smoothie': () => at(-24, 14, 0, glass('#FBE3A0', '#FFF2CC')) + at(46, 40, 0, ban(), 1.5) + at(76, 52, 0, ban(), 1.5) + at(66, 14, 0, ban(), 1.3),
    'Plain toast with honey': () => plate(at(0, 2, -6, toast(blob(22, 5, '#F2A72E', .3, 'opacity=".85"') + E(-7, -9, 6, 3, '#FFE08A')), 1.3)),
    'Soup and crackers': () => at(-26, 0, 0, bowl('#DE5A36', C(0, 0, 60, '#EC7550', 'opacity=".6"') + S('M-26 0A26 26 0 1 1 0 26A15 15 0 1 1 8 -2', '#FFE9D6', 5) + scatter(6, 40, 3, () => E(0, 0, 5, 2.6, '#5DB560')), '#D98A2B')) + at(94, -32, 12, crack(), 1.15) + at(102, 14, -10, crack(), 1.15),
    'Chicken noodle soup': () => soup(4) + at(108, -26, 14, toast(), .7),
    'One egg on toast': () => plate(at(0, 2, -6, toast(blob(25, 8, '#FFFFFF', .25) + C(0, 0, 11, '#F7A81B') + C(-3, -3, 4, '#FFD166')), 1.3)),
    'A few crackers': () => plate(at(-26, -16, -12, crack(), 1.3) + at(20, -20, 14, crack(), 1.3) + at(-6, 26, 4, crack(), 1.3)),
    'Applesauce': () => bowl('#F3DC9B', C(0, 0, 58, '#F8E7B4', 'opacity=".7"') + scatter(16, 48, 3, i => blob(5, i + 1, '#E7C878', .5)) + scatter(26, 40, 9, () => C(0, 0, 1.4, '#A8632B')) + S('M-34 -8Q-14 -26 8 -12T38 -14', '#FFF4D2', 6), '#C6403F')
  };
  const TINT = { breakfast: ['#FFE3AE', '#FFC978'], lunch: ['#C9E7D3', '#93CFAF'], snack: ['#DAD4F7', '#B5AAEC'], dinner: ['#C3D6F7', '#8FB1EC'] };
  let uid = 0;
  function draw(name, slot) {
    const f = F[name]; if (!f) return ''; const t = TINT[slot] || TINT.dinner, id = 'fg' + (++uid);
    return `<svg class="food" viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}" x2="1" y2="1"><stop stop-color="${t[0]}"/><stop offset="1" stop-color="${t[1]}"/></linearGradient></defs><rect width="360" height="200" fill="url(#${id})"/><g transform="translate(180 98)">${f()}</g></svg>`;
  }
  root.Food = { draw, names: Object.keys(F) };
  if (typeof module !== 'undefined') module.exports = root.Food;
})(typeof window !== 'undefined' ? window : globalThis);
