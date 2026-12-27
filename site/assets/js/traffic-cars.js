// The cars of the driver index road. tools/render/cars.py models them, lights them and writes one sheet, img/render/cars.webp;
// traffic.js cuts them out of it. This file is the plan of that sheet, read by both.
export const PPM = 64;       // pixels per metre on the sheet
export const TILT = .5;      // the camera leans back this much (radians) from straight above
export const FLAT = Math.cos(TILT), RISE = Math.sin(TILT); // a metre across the road, and a metre of height, on screen
const CELL = [6.3, 3.6], LONG = [10.4, 5.2]; // metres of sheet around a car and a lorry, along and across
// kind: length in metres, and the middle and the height of the roof, where the score is written
export const KIND = {
  sedan: { len: 4.7, roof: [-.32, 1.44] }, coupe: { len: 4.5, roof: [-.42, 1.27] }, hatch: { len: 4.1, roof: [-.5, 1.5] },
  suv: { len: 4.7, roof: [-.5, 1.72] }, van: { len: 5.2, roof: [-.7, 1.98] }, lorry: { len: 8.2, roof: [-1.05, 2.6], cell: LONG },
};
// name: kind, paint, and the ink of the score on its roof
export const CARS = {
  white: ['coupe', '#f6f7f9', '#111216'], red: ['hatch', '#d3202a', '#fff'], blue: ['sedan', '#1f5fd6', '#fff'], silver: ['sedan', '#b9bfc8', '#111216'],
  orange: ['hatch', '#f0701a', '#111216'], green: ['suv', '#1f6b52', '#fff'], sand: ['suv', '#cdbb98', '#111216'], sky: ['sedan', '#7db9ea', '#111216'],
  navy: ['coupe', '#28407c', '#fff'], van: ['van', '#e9ebee', '#111216'], lorry: ['lorry', '#2f6fd0', '#111216'],
};
// where every picture is: the painted cars, then for each kind its shadow and its lamps when lit
export const CELLS = {}; export const SHEET = { w: 0, h: 0 };
{
  let x = 0, y = 0, row = 0; const WIDE = 2040;
  const put = (key, kind) => { const [w, h] = (KIND[kind].cell || CELL).map((m) => Math.ceil(m * PPM)); if (x + w > WIDE) { x = 0; y += row; row = 0; } CELLS[key] = { x, y, w, h }; x += w; row = Math.max(row, h); SHEET.w = Math.max(SHEET.w, x); SHEET.h = y + row; };
  Object.entries(CARS).forEach(([n, [k]]) => put(n, k));
  Object.keys(KIND).forEach((k) => ['shadow', 'brake', 'left', 'right'].forEach((l) => put(`${k}-${l}`, k)));
}
