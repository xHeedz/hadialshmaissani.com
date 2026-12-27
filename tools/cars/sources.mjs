// Where each car of the driver index road comes from, and what its materials are. Licences: site/assets/models/cars/LICENSE.txt
// All are from the free set "Realistic Cars" by vinish.dev, CC BY 4.0: https://models.vinish.dev/realistic-cars/<file>
// paint: the material that takes the colour of the car. surface() returns { color, rough, metal, lamp, glass, sides } or null to leave the part out.
// lamp: 1 the paint, 2 brake and tail lights, 3 left signal, 4 right signal (sides: decided by where the lamp is), 5 head lights
const flat = (color, rough = .5, metal = 0, lamp = 0) => ({ color, rough, metal, lamp });
const GLASS = { color: [.02, .025, .03], rough: .04, metal: 0, glass: true };
// parts with a pattern get one plain colour, because the patterns are finer than a pixel on the road
const PATTERN = [[/^Seat.*Red/, flat([.3, .02, .02], .6)], [/^Seat.*(Tan)/, flat([.36, .16, .06], .55)], [/^Seat.*Cream/, flat([.6, .52, .4], .6)], [/^Seat/, flat([.03, .03, .035], .6)], [/^(Tyre|Tread|Sidewall)/, flat([.02, .02, .022], .88)], [/^Mesh_Chrome/, flat([.4, .41, .43], .25, 1)], [/^Mesh/, flat([.012, .012, .014], .5)], [/^Wood/, flat([.12, .05, .02], .3)], [/^Skin/, flat([.05, .045, .042], .75)], [/^(Trim|Plastic|Screens|Carbon)/, flat([.022, .022, .025], .6)]];
const surface = (paint) => (m, id, c, mat) => {
  if (m === paint) return flat([1, 1, 1], .3, 0, 1);
  if (/^Glass/.test(m)) return GLASS; if (m === 'Plate' || m === 'Lens') return null; // no number plates; the clear cover would only darken the lamps
  if (/^(LED_Red|Lamp_Red$|Lens_Red|Lens_Smoke|Lamp_RedDark|Reflector)$/.test(m)) return flat([.42, .008, .01], .16, 0, 2);
  if (m === 'Gap') return flat([.07, .07, .08], .9); // the lines between the panels: pure black breaks up into dots from far away
  if (m === 'Lamp_Amber') return { ...flat([.75, .24, .02], .2, 0, 3), sides: true };
  if (/^(LED|Bulb|Projector|Lens_Dim)$/.test(m)) return flat([.86, .9, .95], .12, .2, 5);
  if (m !== 'Tyre_White' && m !== 'Tyre_Block') for (const [r, s] of PATTERN) if (r.test(m)) return s;
  // satin metal, a little less mirror like than up close, so the rims stay bright from above
  if (/^Alloy$|^Alu$/.test(m)) return flat([.74, .76, .79], .32, .75); if (m === 'Alloy_Gun') return flat([.34, .35, .38], .34, .7); if (/^Alloy_(Dark|Black)$/.test(m)) return flat([.2, .205, .22], .36, .6);
  return flat(c.slice(0, 3), mat.getRoughnessFactor(), mat.getMetallicFactor());
};
const car = (file, paint, more = {}) => ({ file: `vinish/${file}.glb`, turn: (p) => [p[2], p[1], -p[0]], wheel: (id) => { const m = id.match(/Wheel_([FR][LR])$/); return m && m[1]; }, surface: surface(paint), ...more });

export default {
  coupe: car('rear-engine-sports-coupe', 'Paint_Green', { budget: { body: 42000, glass: 2600, wheel: 6000 } }), // the white car
  sedan: car('executive-sedan', 'Paint_Blue'),
  hatch: car('hot-hatchback', 'Paint_Red'),
  suv: car('luxury-suv', 'Paint_Pearl'),
  jeep: car('boxy-off-roader', 'Paint_Sand'),
  muscle: car('muscle-coupe', 'Paint_Orange'),
  city: car('retro-city-car', 'Paint_Mint'),
};
