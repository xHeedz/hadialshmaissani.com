// The cars of the driver index road: their kinds, their paint, and the plan of the sheet img/render/cars.webp.
// traffic-3d.js draws them live from their models. tools/render/cars.py draws the same models once into the sheet,
// which traffic.js uses until the models have arrived, and where there is no WebGL.
export const PPM = 64;       // pixels per metre on the sheet
export const TILT = .72;     // the camera leans back this much (radians) from straight above
export const FLAT = Math.cos(TILT), RISE = Math.sin(TILT); // a metre across the road, and a metre of height, on screen
const CELL = [6.6, 4]; // metres of sheet around a car, along and across
// kind: length in metres, and the middle and the height of the roof, where the score is written
export const KIND = {
  sport: { len: 4.6, roof: [-.62, 1.2] }, sedan: { len: 4.58, roof: [-.55, 1.5] }, classic: { len: 3.82, roof: [-.12, 1.28] },
};
// name: kind, paint, the ink of the score on its roof, and how metallic the paint is
export const CARS = {
  white: ['sport', '#f4f5f7', '#fff', 0], blue: ['sedan', '#1b56cf', '#fff'], silver: ['sedan', '#a9b0ba', '#111216', .55], red: ['classic', '#c8161f', '#fff'],
  orange: ['sport', '#e8620f', '#fff'], green: ['sedan', '#175c46', '#fff'], sand: ['classic', '#c9b48c', '#fff'], sky: ['classic', '#6fb0e6', '#fff'],
  navy: ['sedan', '#1d3266', '#fff', .4],
};
// where every picture is: the painted cars, then for each kind its shadow and its lamps when lit
export const CELLS = {}; export const SHEET = { w: 0, h: 0 };
{
  let x = 0, y = 0, row = 0; const WIDE = 2040;
  const put = (key) => { const [w, h] = CELL.map((m) => Math.ceil(m * PPM)); if (x + w > WIDE) { x = 0; y += row; row = 0; } CELLS[key] = { x, y, w, h }; x += w; row = Math.max(row, h); SHEET.w = Math.max(SHEET.w, x); SHEET.h = y + row; };
  Object.keys(CARS).forEach((n) => put(n));
  Object.keys(KIND).forEach((k) => ['shadow', 'brake', 'left', 'right'].forEach((l) => put(`${k}-${l}`)));
}
