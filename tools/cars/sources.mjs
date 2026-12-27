// Where each car of the driver index road comes from, and what its materials are. Licences: site/assets/models/cars/LICENSE.txt
// surface() returns { color, rough, metal, lamp, glass } or null to leave the part out.
// rims: the car whose wheels it borrows. whole: keep the sides the road never shows
// lamp: 1 the paint, which takes the colour of the car, 2 brake and tail lights, 3 left signal, 4 right signal, 5 head lights
const PAINT = { color: [1, 1, 1], rough: .3, metal: 0, lamp: 1 }, GLASS = { color: [.02, .025, .03], rough: .04, metal: 0, glass: true };
const flat = (color, rough = .5, metal = 0, lamp = 0) => ({ color, rough, metal, lamp }), chrome = flat([.78, .79, .81], .16, 1), black = flat([.012, .012, .014], .55), rubber = flat([.018, .018, .02], .86), alloy = flat([.72, .74, .77], .34, .75);
const lamp = { red: flat([.42, .01, .012], .18, 0, 2), left: flat([.75, .24, .02], .2, 0, 3), right: flat([.75, .24, .02], .2, 0, 4), head: flat([.86, .9, .95], .12, .3, 5) };

export default {
  // aiSim Archer, (C) 2026 aiMotive, MPL 2.0: a modern four door car that does not exist
  sedan: {
    file: 'src/OpenMATERIAL-3D/examples/external_examples/aiSimArcher/aisim_archer.gltf',
    skip: /Licen[sc]e_Plate|Logo|Emblem/i, rims: 'sport', // its own rims have so many spokes that they do not seem to turn
    wheel: (id) => { const m = id.match(/(?:Tire|Rim)_(\d)_(\d)$/); return m && `${m[1]}${m[2]}`; },
    surface: (m, id, c) => {
      if (m === 'CarPaint') return PAINT; if (m === 'Glass') return GLASS; if (m === 'Plastic') return black; if (/Chrome/.test(m) && /Rim_\d/.test(id)) return alloy; if (/Chrome|Mirror/.test(m)) return chrome; if (m === 'Rubber') return rubber; if (m === 'Metal') return flat([.35, .02, .02], .5, .4);
      if (/Lens/.test(m)) return /Indicator/.test(m) ? (/Left/.test(m) ? lamp.left : lamp.right) : /Brake|Tail/.test(m) ? lamp.red : /Reverse/.test(m) ? flat([.8, .8, .8], .2) : lamp.head;
      return flat(c.slice(0, 3), .6);
    },
  },
  // Khronos Car Concept, CC BY 4.0, without its Khronos emblems
  sport: {
    file: 'concept.glb', length: 4.6, turn: (p) => [p[2], p[1], -p[0] * .84],
    skip: /Emblem|Logo|License/i,
    wheel: (id, m) => { const w = id.match(/Wheel(Front|Rear)([LR])/); return w && !/Brake/.test(m) ? w[1] + w[2] : null; },
    surface: (m, id, c) => {
      if (/^Paint 1/.test(m)) return PAINT; if (/^Paint 2/.test(m)) return flat([.03, .031, .035], .28); if (m === 'Glass') return GLASS; if (/Interior 3/.test(m)) return flat([.3, .05, .02], .5);
      if (m === 'Brakelight') return lamp.red; if (m === 'Signallight') return lamp.left; if (m === 'Headlight') return lamp.head; if (m === 'Mirror') return chrome; if (m === 'Rim1') return flat([.5, .51, .54], .32, .7); if (m === 'Rim2') return chrome; if (/^Tire/.test(m)) return rubber; if (m === 'Disc') return flat([.5, .5, .52], .4, 1); if (m === 'Brake') return flat([.6, .03, .02], .35);
      return flat(c.slice(0, 3), .6);
    },
  },
  // ASAM OpenMATERIAL 3D example vehicle, (C) 2024 BMW AG and Persival GmbH, MPL 2.0: a small classic that does not exist
  classic: {
    file: 'src/OpenMATERIAL-3D/examples/vehicle_example/vehicle_example.gltf', skip: /License_Plate/i,
    wheel: (id) => { const m = id.match(/(?:Tire|Rim|Hub|Wheel)_([FB][LR])/); return m && !/Steering_Wheel/.test(id) && m[1]; },
    surface: (m, id, c) => {
      if (m === 'Paint_Red') return PAINT; if (m === 'Glass') return GLASS; if (/Chrome|Mirror|Head_Light/.test(m)) return chrome; if (m === 'Rubber_Black') return rubber; if (m === 'Plastic_Red') return lamp.red; if (m === 'Plastic_Orange') return /L$/.test(id) ? lamp.left : lamp.right; if (/High_Beam/.test(m)) return lamp.head;
      if (m === 'Tissue_Sand') return flat([.32, .2, .11], .8); if (m === 'Tissue_Black') return flat([.03, .03, .033], .9); return flat(c.slice(0, 3), .5, /Metal/.test(m) ? .8 : 0);
    },
  },
};
