// The studio's own arrangements, offered as starting points on the home screen.
import { blank } from './bouquet.js';
import { arrange } from './shapes.js';
// kind, colour, form, x, y, rotation, scale
const it = (k, c, f, x, y, r = 0, z = 1, s = 0, flip = false) => ({ k, c, f, x, y, r, z, s, flip });
const make = (name, o, items) => ({ ...blank(), ...o, name, items });

const shaped = (name, id, o, kinds, back = [], picks = []) => make(name, o, arrange(id, [...back.map(([k, c], n) => it(k, c, 0, 500, 300, 0, 1, n % 3)), ...kinds.map(([k, c, f], n) => it(k, c, f, 500, 450, 0, 1, n % 3)), ...picks.map(([k, c, x, y, r]) => it(k, c, 0, x, y, r))], () => null, o.wrap.m));

export const HOUSE = [
  make('Vivienne', { wrap: { m: 'kraft', c: 1 }, ribbon: { st: 'long', c: 0 }, scene: 'plaster' }, [
    it('eucalyptus', 0, 0, 262, 330, -0.55, 1, 0), it('eucalyptus', 0, 0, 742, 318, 0.55, 1, 1), it('olive', 0, 0, 405, 225, -0.16, 0.95, 1), it('eucalyptus', 1, 0, 610, 215, 0.2, 0.95, 2),
    it('babysbreath', 0, 1, 500, 225, 0, 0.95, 0), it('babysbreath', 0, 0, 205, 470, -0.75, 0.9, 1), it('babysbreath', 0, 0, 800, 468, 0.75, 0.9, 2),
    it('lavender', 0, 0, 335, 255, -0.35, 0.8, 1), it('lavender', 0, 0, 690, 258, 0.38, 0.8, 0),
    it('berries', 0, 0, 492, 262, 0.05, 0.6, 1), it('tulip', 1, 0, 395, 290, -0.16, 0.85, 0), it('tulip', 0, 0, 600, 280, 0.15, 0.85, 1),
    it('rose', 2, 0, 270, 440, -0.3, 0.86, 1), it('rose', 1, 0, 735, 432, 0.3, 0.88, 2), it('peony', 0, 0, 492, 400, 0, 0.98, 0),
    it('rose', 0, 0, 355, 575, -0.2, 1, 0), it('rose', 0, 0, 645, 560, 0.2, 1, 1), it('daisy', 0, 0, 225, 570, -0.4, 0.75, 0), it('daisy', 0, 0, 785, 560, 0.4, 0.75, 1),
    it('rose', 1, 0, 502, 625, 0.5, 0.92, 0), it('daisy', 0, 0, 415, 480, 0.3, 0.55, 2),
  ]),
  make('Midnight garden', { wrap: { m: 'fabric', c: 1 }, ribbon: { st: 'double', c: 5 }, scene: 'burgundy', stand: 'plinth', charm: 'pearls' }, [
    it('ruscus', 0, 0, 270, 320, -0.5, 1, 0), it('ruscus', 0, 0, 735, 320, 0.5, 1, 1), it('fern', 0, 0, 500, 235, 0, 0.9, 1), it('pampas', 1, 0, 375, 225, -0.22, 1, 0), it('pampas', 1, 0, 640, 220, 0.24, 1, 1),
    it('orchid', 2, 1, 290, 350, -0.3, 1.15, 0), it('orchid', 2, 1, 730, 350, 0.1, 1.15, 1, true),
    it('hydrangea', 2, 0, 500, 360, 0, 0.98, 0), it('peony', 1, 0, 310, 545, -0.2, 0.92, 1), it('peony', 2, 1, 690, 540, 0.2, 0.92, 2), it('rose', 4, 0, 505, 590, 0, 1.02, 0), it('rose', 0, 1, 400, 440, -0.2, 0.66, 0), it('rose', 0, 1, 612, 440, 0.2, 0.66, 1),
  ]),
  make('Late August', { wrap: { m: 'pattern', c: 2 }, ribbon: { st: 'classic', c: 2 }, scene: 'sage', charm: 'none' }, [
    it('olive', 0, 0, 260, 330, -0.5, 1, 0), it('olive', 1, 0, 740, 325, 0.5, 1, 1), it('pampas', 0, 0, 420, 220, -0.12, 1, 0), it('eucalyptus', 1, 0, 590, 225, 0.14, 1, 1), it('babysbreath', 0, 1, 500, 270, 0, 1, 0),
    it('lily', 1, 0, 300, 365, -0.25, 0.88, 0), it('sunflower', 2, 0, 700, 385, 0.25, 0.88, 1), it('sunflower', 0, 0, 490, 400, 0, 0.98, 0), it('berries', 2, 0, 235, 500, -0.6, 0.62, 0), it('berries', 2, 0, 780, 520, 0.6, 0.62, 1),
    it('rose', 3, 0, 350, 570, -0.2, 0.94, 0), it('daisy', 2, 0, 655, 575, 0.2, 0.98, 1), it('rose', 2, 0, 510, 615, 0, 0.82, 1), it('daisy', 0, 0, 240, 600, -0.3, 0.72, 2), it('daisy', 0, 0, 775, 625, 0.3, 0.68, 0),
  ]),
  shaped('Love letter', 'heart', { wrap: { m: 'velvet', c: 4, sh: 'heart' }, ribbon: { st: 'double', c: 2 }, scene: 'blush', charm: 'heart' }, [['rose', 0, 0], ['rose', 0, 0], ['rose', 0, 0], ['ranunculus', 3, 0], ['carnation', 1, 0]]),
  shaped('Hat box', 'round', { wrap: { m: 'hatbox', c: 0 }, ribbon: { st: 'classic', c: 2 }, scene: 'plaster', stand: 'table' }, [['peony', 0, 0], ['ranunculus', 0, 0], ['camellia', 0, 0], ['anemone', 0, 0], ['dahlia', 0, 0], ['rose', 3, 0]], [['eucalyptus', 0], ['bunnytail', 0], ['blossom', 0], ['bunnytail', 0], ['eucalyptus', 0]], [['butterfly', 0, 690, 330, 0.3], ['butterfly', 0, 300, 420, -0.3]]),
  shaped('Blue hour', 'round', { wrap: { m: 'ceramic', c: 3 }, ribbon: { st: 'off', c: 0 }, scene: 'sky' }, [['iris', 1, 0], ['anemone', 1, 0], ['hydrangea', 0, 0], ['rose', 2, 0], ['daffodil', 1, 0], ['lotus', 2, 0]], [['delphinium', 0], ['jasmine', 0], ['delphinium', 1], ['jasmine', 0], ['delphinium', 2]]),
];
