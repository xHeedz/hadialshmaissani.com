// The cars of the driver index road: their kinds, their paint, and the plan of the sheet img/render/cars.webp.
// traffic-3d.js draws them live from their models. tools/render/cars.py draws the same models once into the sheet,
// which traffic.js uses until the models have arrived, and where there is no WebGL.
export const PPM = 64;       // pixels per metre on the sheet
export const TILT = .72;     // the camera leans back this much (radians) from straight above
export const FLAT = Math.cos(TILT), RISE = Math.sin(TILT); // a metre across the road, and a metre of height, on screen
const CELL = [6.8, 4.6]; // metres of sheet around a car, along and across
// kind: length in metres, and the middle and the height of the roof, where the score is written
export const KIND = {
  coupe: { len: 4.34, roof: [1.02, .84] }, sedan: { len: 5.01, roof: [-.3, 1.48] }, hatch: { len: 4.22, roof: [-.62, 1.48] }, suv: { len: 4.96, roof: [-1.62, 1.76] },
  jeep: { len: 4.86, roof: [1.3, 1.24] }, muscle: { len: 4.87, roof: [-.45, 1.34] }, city: { len: 3.59, roof: [-.4, 1.6] },
};
// name: kind, paint, the ink of the score on its roof, and how metallic the paint is
export const CARS = {
  white: ['coupe', '#f3f4f6', '#111216', 0], blue: ['sedan', '#174bb8', '#fff'], silver: ['sedan', '#a3aab4', '#111216', .55], navy: ['suv', '#1c2f5e', '#fff', .4],
  green: ['suv', '#17523f', '#fff'], red: ['hatch', '#c4141d', '#fff'], sky: ['hatch', '#5fa3dc', '#111216'], sand: ['jeep', '#b9a578', '#111216', 0], orange: ['muscle', '#e35a0c', '#fff'], mint: ['city', '#7fcdb0', '#111216', 0],
};
// where every picture is: the painted cars, then for each kind its shadow and its lamps when lit
export const CELLS = {}; export const SHEET = { w: 0, h: 0 };
{
  let x = 0, y = 0, row = 0; const WIDE = 2040;
  const put = (key) => { const [w, h] = CELL.map((m) => Math.ceil(m * PPM)); if (x + w > WIDE) { x = 0; y += row; row = 0; } CELLS[key] = { x, y, w, h }; x += w; row = Math.max(row, h); SHEET.w = Math.max(SHEET.w, x); SHEET.h = y + row; };
  Object.keys(CARS).forEach((n) => put(n));
  Object.keys(KIND).forEach((k) => ['shadow', 'brake', 'left', 'right'].forEach((l) => put(`${k}-${l}`)));
}
