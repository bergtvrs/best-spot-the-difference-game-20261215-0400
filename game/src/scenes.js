// PASAR KEMBAR — Twin Market: the six hand-built twin scenes and their 72 registered
// differences. Every scene is a dense little diorama drawn from code (no images): dozens of
// stalls, boats, people, lanterns, crates and trees per panel. The right panel is the same
// object list with only the registered differences applied — an object missing, an object
// added, a colour changed, an object shifted, or a shape/label changed. Difference labels
// name exactly what changed, in the order a player might spot them.

/** One drawable thing in a panel. (x, y) is its anchor: base centre for standing things. */
function sceneObject(tag, type, x, y, scale, color, accent, variant, label) {
  return { tag, type, x, y, scale: scale || 1, color, accent: accent || '#fff6e3', variant: variant || 0, label: label || '', flip: false };
}

/** A registered difference: kind is missing | extra | color | accent | shift | shape | label. */
function difference(id, label, kind, tag, markerX, markerY, change) {
  return Object.assign({ id, label, kind, tag, markerX, markerY }, change || {});
}

// ---------------------------------------------------------------- Pasar Senja (12)
function buildPasarSenjaObjects() {
  return [
    sceneObject('arch-sign', 'sign', 298, 74, 1.5, '#7a2e1d', '#ffc93c', 0, 'PASAR SENJA'),
    sceneObject('lantern-red-left', 'lantern', 92, 118, 1.1, '#e63946'),
    sceneObject('lantern-gold-mid', 'lantern', 208, 96, 0.95, '#ffb703'),
    sceneObject('lantern-teal-right', 'lantern', 492, 112, 1.1, '#2a9d8f'),
    sceneObject('lantern-pink-far', 'lantern', 388, 88, 0.85, '#ef476f'),
    sceneObject('tree-left', 'tree', 38, 348, 1.15, '#1d5c3f'),
    sceneObject('tree-right', 'tree', 560, 348, 1.05, '#17573a'),
    sceneObject('stall-sate', 'stall', 104, 352, 0.82, '#c0392b', '#f7dc6f', 0, 'SATE'),
    sceneObject('stall-kopi', 'stall', 216, 352, 0.82, '#6c3483', '#f9e79f', 1, 'KOPI'),
    sceneObject('stall-batik', 'stall', 330, 352, 0.82, '#1a7f64', '#fdebd0', 2, 'BATIK'),
    sceneObject('stall-buah', 'stall', 444, 352, 0.82, '#d35400', '#fdebd0', 0, 'BUAH'),
    sceneObject('stall-roti', 'stall', 540, 352, 0.72, '#2471a3', '#fdebd0', 1, 'ROTI'),
    sceneObject('person-shopper-a', 'person', 160, 392, 0.95, '#e74c3c', '#f5cba7', 0),
    sceneObject('person-shopper-b', 'person', 272, 398, 1.0, '#2e86c1', '#e8b88a', 1),
    sceneObject('person-shopper-c', 'person', 392, 390, 0.9, '#f39c12', '#f5cba7', 2),
    sceneObject('person-child', 'person', 472, 404, 0.62, '#27ae60', '#f5cba7', 0),
    sceneObject('stall-nasi-front', 'stall', 116, 498, 1.28, '#922b21', '#f9e79f', 1, 'NASI'),
    sceneObject('stall-mie-front', 'stall', 302, 506, 1.38, '#145a7a', '#fdebd0', 0, 'MIE AYAM'),
    sceneObject('stall-esteh-front', 'stall', 488, 498, 1.28, '#7d3c98', '#fdebd0', 2, 'ES TEH'),
    sceneObject('crate-front-left', 'crate', 34, 502, 1.0, '#a9713a'),
    sceneObject('basket-front-mid', 'basket', 206, 504, 1.0, '#c98f4e', '#e74c3c'),
    sceneObject('barrel-front-right', 'barrel', 562, 500, 1.0, '#7e5109'),
    sceneObject('cat-by-stall', 'cat', 398, 500, 1.0, '#2c2c34'),
    sceneObject('bicycle-left', 'bicycle', 196, 446, 0.9, '#c0392b'),
    sceneObject('umbrella-right', 'umbrella', 530, 438, 1.0, '#e67e22', '#fdebd0'),
    sceneObject('lamp-post-left', 'lamp', 58, 452, 1.0, '#2c3e50', '#ffe9a3'),
    sceneObject('lamp-post-right', 'lamp', 556, 452, 0.9, '#2c3e50', '#ffe9a3'),
    sceneObject('flag-pole-market', 'flagpole', 298, 210, 0.9, '#8d6e63', '#e63946'),
    sceneObject('person-seller-front', 'person', 356, 486, 1.05, '#16a085', '#e8b88a', 1),
    sceneObject('person-buyer-front', 'person', 66, 486, 1.0, '#8e44ad', '#f5cba7', 2),
    sceneObject('pot-plant-a', 'potplant', 246, 502, 0.9, '#b3541e', '#27ae60'),
    sceneObject('pot-plant-b', 'potplant', 448, 504, 0.85, '#935116', '#2ecc71'),
    sceneObject('drum-corner', 'drum', 158, 504, 0.9, '#922b21', '#f7dc6f'),
  ];
}

const PASAR_SENJA_DIFFERENCES = [
  difference('pasar-01', 'red lantern on the left is missing', 'missing', 'lantern-red-left', 92, 118),
  difference('pasar-02', 'BATIK stall awning turns purple', 'color', 'stall-batik', 330, 292, { color: '#7d3c98' }),
  difference('pasar-03', 'a second cat appears on the front-left crate', 'extra', 'cat-extra', 36, 452,
    { object: sceneObject('cat-extra', 'cat', 36, 468, 0.9, '#e67e22') }),
  difference('pasar-04', 'teal lantern on the right turns pink', 'color', 'lantern-teal-right', 492, 112, { color: '#ef476f' }),
  difference('pasar-05', 'the child in green has moved right', 'shift', 'person-child', 472, 382, { dx: 34, dy: 0 }),
  difference('pasar-06', 'arch sign now reads PASAR MALAM', 'label', 'arch-sign', 298, 74, { label: 'PASAR MALAM' }),
  difference('pasar-07', 'orange umbrella is missing', 'missing', 'umbrella-right', 530, 408),
  difference('pasar-08', 'bicycle changes from red to blue', 'color', 'bicycle-left', 196, 430, { color: '#2471a3' }),
  difference('pasar-09', 'gold lantern in the middle is missing', 'missing', 'lantern-gold-mid', 208, 96),
  difference('pasar-10', 'fruit basket gains green apples', 'accent', 'basket-front-mid', 206, 486, { accent: '#27ae60' }),
  difference('pasar-11', 'flag on the market pole turns gold', 'accent', 'flag-pole-market', 312, 152, { accent: '#ffc93c' }),
  difference('pasar-12', 'barrel at the front right has shifted left', 'shift', 'barrel-front-right', 562, 472, { dx: -30, dy: 0 }),
];

// ---------------------------------------------------------------- Pelabuhan (14)
function buildPelabuhanObjects() {
  return [
    sceneObject('lighthouse', 'lighthouse', 520, 330, 1.25, '#e74c3c', '#fdfefe'),
    sceneObject('boat-big-left', 'boat', 150, 352, 1.35, '#145a7a', '#e67e22', 0, 'SAMUDRA'),
    sceneObject('boat-mid', 'boat', 336, 366, 1.05, '#7d3c98', '#f7dc6f', 1, 'ARUNIKA'),
    sceneObject('boat-small-right', 'boat', 452, 388, 0.8, '#1a7f64', '#fdebd0', 2),
    sceneObject('boat-far-left', 'boat', 62, 316, 0.62, '#922b21', '#fdebd0', 1),
    sceneObject('warehouse-sign', 'sign', 150, 120, 1.25, '#1b4f72', '#aed6f1', 0, 'PELABUHAN'),
    sceneObject('crane-mast', 'mast', 262, 330, 1.2, '#5d4037', '#e67e22'),
    sceneObject('crate-stack-a', 'crate', 66, 470, 1.15, '#a9713a'),
    sceneObject('crate-stack-b', 'crate', 66, 432, 1.0, '#b97f45'),
    sceneObject('crate-stack-c', 'crate', 128, 476, 1.05, '#96662f'),
    sceneObject('barrel-row-a', 'barrel', 214, 478, 1.0, '#1a5276'),
    sceneObject('barrel-row-b', 'barrel', 248, 478, 1.0, '#7e5109'),
    sceneObject('barrel-row-c', 'barrel', 282, 478, 1.0, '#922b21'),
    sceneObject('person-sailor-a', 'person', 330, 484, 1.05, '#f39c12', '#e8b88a', 0),
    sceneObject('person-sailor-b', 'person', 386, 490, 1.0, '#2e86c1', '#f5cba7', 1),
    sceneObject('person-fisher', 'person', 470, 486, 1.02, '#27ae60', '#e8b88a', 2),
    sceneObject('buoy-left', 'buoy', 96, 404, 1.0, '#e74c3c', '#fdfefe'),
    sceneObject('buoy-right', 'buoy', 404, 420, 0.9, '#f39c12', '#fdfefe'),
    sceneObject('net-rack', 'netrack', 540, 478, 1.0, '#6e5100', '#aed6f1'),
    sceneObject('lamp-dock-left', 'lamp', 36, 452, 1.0, '#1b2631', '#ffe9a3'),
    sceneObject('lamp-dock-right', 'lamp', 566, 448, 0.95, '#1b2631', '#ffe9a3'),
    sceneObject('basket-fish', 'basket', 316, 502, 1.0, '#c98f4e', '#85c1e9'),
    sceneObject('anchor-prop', 'anchor', 176, 492, 1.0, '#2c3e50'),
    sceneObject('flag-boat-big', 'flagpole', 150, 262, 0.75, '#5d4037', '#e63946'),
    sceneObject('seagull-a', 'bird', 238, 84, 1.0, '#fdfefe'),
    sceneObject('seagull-b', 'bird', 356, 62, 0.85, '#fdfefe'),
    sceneObject('seagull-c', 'bird', 452, 96, 0.9, '#eaf2f8'),
    sceneObject('cart-dock', 'cart', 428, 500, 0.95, '#7e5109', '#e67e22'),
    sceneObject('pot-plant-dock', 'potplant', 512, 502, 0.85, '#b3541e', '#27ae60'),
    sceneObject('drum-dock', 'drum', 24, 504, 0.85, '#1a5276', '#f7dc6f'),
    sceneObject('person-captain', 'person', 262, 442, 0.95, '#922b21', '#f5cba7', 0),
    sceneObject('lantern-dock', 'lantern', 330, 150, 0.9, '#ffb703'),
  ];
}

const PELABUHAN_DIFFERENCES = [
  difference('pelabuhan-01', 'lighthouse stripes turn teal', 'color', 'lighthouse', 520, 240, { color: '#148f77' }),
  difference('pelabuhan-02', 'big boat SAMUDRA hull turns green', 'color', 'boat-big-left', 150, 338, { color: '#1a7f64' }),
  difference('pelabuhan-03', 'a seagull is missing from the sky', 'missing', 'seagull-b', 356, 62),
  difference('pelabuhan-04', 'red buoy on the left has moved', 'shift', 'buoy-left', 96, 392, { dx: 36, dy: 10 }),
  difference('pelabuhan-05', 'an extra orange buoy floats by the pier', 'extra', 'buoy-extra', 252, 396,
    { object: sceneObject('buoy-extra', 'buoy', 252, 414, 0.95, '#e67e22', '#fdfefe') }),
  difference('pelabuhan-06', 'warehouse sign now reads DERMAGA', 'label', 'warehouse-sign', 150, 120, { label: 'DERMAGA' }),
  difference('pelabuhan-07', 'middle barrel turns green', 'color', 'barrel-row-b', 248, 452, { color: '#1e8449' }),
  difference('pelabuhan-08', 'small boat on the right is missing', 'missing', 'boat-small-right', 452, 374),
  difference('pelabuhan-09', 'sailor in orange now wears a hat', 'shape', 'person-sailor-a', 330, 452, { variant: 1 }),
  difference('pelabuhan-10', 'dock lantern turns red', 'color', 'lantern-dock', 330, 150, { color: '#e63946' }),
  difference('pelabuhan-11', 'anchor prop is missing', 'missing', 'anchor-prop', 176, 472),
  difference('pelabuhan-12', 'flag on the big boat turns gold', 'accent', 'flag-boat-big', 162, 216, { accent: '#ffc93c' }),
  difference('pelabuhan-13', 'fish basket now holds oranges', 'accent', 'basket-fish', 316, 484, { accent: '#e67e22' }),
  difference('pelabuhan-14', 'captain has shifted toward the crates', 'shift', 'person-captain', 262, 414, { dx: -32, dy: 0 }),
];

// ---------------------------------------------------------------- Kebun Teh (12)
function buildKebunTehObjects() {
  return [
    sceneObject('tea-sign', 'sign', 298, 66, 1.35, '#145a32', '#abebc6', 0, 'KEBUN TEH'),
    sceneObject('hut-tea', 'hut', 478, 300, 1.15, '#7e5109', '#922b21', 0, 'PONDOK'),
    sceneObject('tree-tea-left', 'tree', 56, 316, 1.3, '#145a32'),
    sceneObject('tree-tea-right', 'tree', 556, 330, 1.1, '#1d6a41'),
    sceneObject('pine-a', 'pine', 140, 300, 1.1, '#0e4d2e'),
    sceneObject('pine-b', 'pine', 420, 292, 0.95, '#0e4d2e'),
    sceneObject('tea-bush-a', 'bush', 92, 372, 1.1, '#1e8449'),
    sceneObject('tea-bush-b', 'bush', 206, 366, 1.0, '#239b56'),
    sceneObject('tea-bush-c', 'bush', 322, 374, 1.15, '#1e8449'),
    sceneObject('tea-bush-d', 'bush', 436, 368, 1.0, '#27ae60'),
    sceneObject('tea-bush-e', 'bush', 150, 436, 1.25, '#196f3d'),
    sceneObject('tea-bush-f', 'bush', 300, 444, 1.3, '#1e8449'),
    sceneObject('tea-bush-g', 'bush', 452, 438, 1.2, '#239b56'),
    sceneObject('picker-a', 'person', 246, 414, 1.0, '#e74c3c', '#e8b88a', 2),
    sceneObject('picker-b', 'person', 386, 420, 1.02, '#2e86c1', '#f5cba7', 2),
    sceneObject('picker-c', 'person', 96, 470, 1.05, '#f39c12', '#e8b88a', 2),
    sceneObject('picker-d', 'person', 512, 474, 1.0, '#8e44ad', '#f5cba7', 2),
    sceneObject('basket-tea-a', 'basket', 276, 424, 0.95, '#c98f4e', '#27ae60'),
    sceneObject('basket-tea-b', 'basket', 416, 430, 0.95, '#c98f4e', '#27ae60'),
    sceneObject('basket-tea-c', 'basket', 140, 492, 1.05, '#b97f45', '#2ecc71'),
    sceneObject('umbrella-tea', 'umbrella', 540, 414, 0.95, '#e74c3c', '#fdebd0'),
    sceneObject('cart-tea', 'cart', 226, 496, 1.0, '#6e5100', '#27ae60'),
    sceneObject('crate-tea', 'crate', 356, 500, 1.0, '#a9713a'),
    sceneObject('lantern-tea-a', 'lantern', 180, 128, 0.9, '#ffb703'),
    sceneObject('lantern-tea-b', 'lantern', 416, 118, 0.9, '#ef476f'),
    sceneObject('flag-tea', 'flagpole', 298, 236, 0.85, '#5d4037', '#27ae60'),
    sceneObject('cat-tea', 'cat', 470, 500, 0.95, '#784212'),
    sceneObject('bicycle-tea', 'bicycle', 60, 500, 0.9, '#1a7f64'),
    sceneObject('pot-tea-a', 'potplant', 316, 504, 0.85, '#b3541e', '#27ae60'),
    sceneObject('bird-tea-a', 'bird', 120, 92, 0.9, '#fdfefe'),
    sceneObject('bird-tea-b', 'bird', 486, 78, 0.8, '#fdfefe'),
    sceneObject('lamp-tea', 'lamp', 24, 446, 0.95, '#1b2631', '#ffe9a3'),
  ];
}

const KEBUN_TEH_DIFFERENCES = [
  difference('teh-01', 'pink lantern turns teal', 'color', 'lantern-tea-b', 416, 118, { color: '#2a9d8f' }),
  difference('teh-02', 'tea sign now reads KEBUN RAYA', 'label', 'tea-sign', 298, 66, { label: 'KEBUN RAYA' }),
  difference('teh-03', 'picker in blue has moved left', 'shift', 'picker-b', 386, 388, { dx: -36, dy: 0 }),
  difference('teh-04', 'red umbrella is missing', 'missing', 'umbrella-tea', 540, 386),
  difference('teh-05', 'an extra tea basket appears by the cart', 'extra', 'basket-extra', 268, 480,
    { object: sceneObject('basket-extra', 'basket', 268, 498, 0.95, '#c98f4e', '#27ae60') }),
  difference('teh-06', 'hut roof turns green', 'accent', 'hut-tea', 478, 238, { accent: '#145a32' }),
  difference('teh-07', 'gold lantern is missing', 'missing', 'lantern-tea-a', 180, 128),
  difference('teh-08', 'tea bush in the middle turns yellow-green', 'color', 'tea-bush-c', 322, 352, { color: '#7d9b1e' }),
  difference('teh-09', 'flag on the pole turns red', 'accent', 'flag-tea', 310, 182, { accent: '#e63946' }),
  difference('teh-10', 'bicycle changes from green to red', 'color', 'bicycle-tea', 60, 484, { color: '#c0392b' }),
  difference('teh-11', 'a bird is missing from the sky', 'missing', 'bird-tea-a', 120, 92),
  difference('teh-12', 'cat by the crate has shifted right', 'shift', 'cat-tea', 470, 486, { dx: 30, dy: 0 }),
];

// ---------------------------------------------------------------- Stasiun Tua (10)
function buildStasiunTuaObjects() {
  return [
    sceneObject('station-sign', 'sign', 298, 70, 1.45, '#4e342e', '#ffe0b2', 0, 'STASIUN TUA'),
    sceneObject('clock-tower', 'clocktower', 522, 330, 1.1, '#8d6e63', '#fdfefe'),
    sceneObject('train-engine', 'train', 168, 356, 1.25, '#145a7a', '#e67e22', 0, 'LOKO 7'),
    sceneObject('train-car-a', 'train', 356, 356, 1.1, '#922b21', '#f7dc6f', 1),
    sceneObject('train-car-b', 'train', 500, 356, 0.95, '#1a7f64', '#fdebd0', 1),
    sceneObject('lamp-platform-a', 'lamp', 52, 440, 1.1, '#263238', '#ffe9a3'),
    sceneObject('lamp-platform-b', 'lamp', 298, 436, 1.05, '#263238', '#ffe9a3'),
    sceneObject('lamp-platform-c', 'lamp', 556, 440, 1.0, '#263238', '#ffe9a3'),
    sceneObject('bench-a', 'bench', 120, 478, 1.05, '#6d4c41'),
    sceneObject('bench-b', 'bench', 420, 478, 1.05, '#6d4c41'),
    sceneObject('person-traveller-a', 'person', 210, 482, 1.05, '#2e86c1', '#f5cba7', 1),
    sceneObject('person-traveller-b', 'person', 332, 488, 1.0, '#e74c3c', '#e8b88a', 0),
    sceneObject('person-conductor', 'person', 470, 484, 1.05, '#1b2631', '#f5cba7', 1),
    sceneObject('luggage-a', 'luggage', 240, 494, 1.0, '#922b21', '#f7dc6f'),
    sceneObject('luggage-b', 'luggage', 362, 498, 0.9, '#1a5276', '#aed6f1'),
    sceneObject('luggage-c', 'luggage', 96, 500, 0.95, '#7d3c98', '#f5cba7'),
    sceneObject('cart-station', 'cart', 520, 498, 0.95, '#6e5100', '#922b21'),
    sceneObject('crate-station', 'crate', 36, 502, 1.0, '#a9713a'),
    sceneObject('barrel-station', 'barrel', 570, 500, 0.95, '#4e342e'),
    sceneObject('cat-station', 'cat', 282, 500, 0.95, '#2c2c34'),
    sceneObject('lantern-station-a', 'lantern', 128, 132, 0.95, '#ffb703'),
    sceneObject('lantern-station-b', 'lantern', 468, 126, 0.95, '#e63946'),
    sceneObject('flag-station', 'flagpole', 70, 300, 0.95, '#5d4037', '#e63946'),
    sceneObject('tree-station', 'tree', 24, 348, 1.0, '#1d5c3f'),
    sceneObject('pot-station-a', 'potplant', 168, 504, 0.85, '#b3541e', '#27ae60'),
    sceneObject('pot-station-b', 'potplant', 452, 504, 0.85, '#935116', '#2ecc71'),
    sceneObject('bird-station', 'bird', 472, 62, 0.9, '#fdfefe'),
    sceneObject('bicycle-station', 'bicycle', 560, 462, 0.85, '#2471a3'),
    sceneObject('drum-station', 'drum', 316, 502, 0.85, '#145a7a', '#f7dc6f'),
  ];
}

const STASIUN_TUA_DIFFERENCES = [
  difference('stasiun-01', 'locomotive body turns crimson', 'color', 'train-engine', 168, 318, { color: '#922b21' }),
  difference('stasiun-02', 'red lantern is missing', 'missing', 'lantern-station-b', 468, 126),
  difference('stasiun-03', 'station sign now reads STASIUN BARU', 'label', 'station-sign', 298, 70, { label: 'STASIUN BARU' }),
  difference('stasiun-04', 'an extra suitcase appears by the bench', 'extra', 'luggage-extra', 158, 498,
    { object: sceneObject('luggage-extra', 'luggage', 158, 498, 0.9, '#1e8449', '#f7dc6f') }),
  difference('stasiun-05', 'conductor has shifted left', 'shift', 'person-conductor', 470, 452, { dx: -34, dy: 0 }),
  difference('stasiun-06', 'flag by the tree turns gold', 'accent', 'flag-station', 82, 242, { accent: '#ffc93c' }),
  difference('stasiun-07', 'cat on the platform is missing', 'missing', 'cat-station', 282, 486),
  difference('stasiun-08', 'middle platform lamp glows teal', 'accent', 'lamp-platform-b', 298, 372, { accent: '#2ee6ff' }),
  difference('stasiun-09', 'blue suitcase turns orange', 'color', 'luggage-b', 362, 480, { color: '#d35400' }),
  difference('stasiun-10', 'a bird is missing above the train', 'missing', 'bird-station', 472, 62),
];

// ---------------------------------------------------------------- Kampung Nelayan (12)
function buildKampungNelayanObjects() {
  return [
    sceneObject('village-sign', 'sign', 298, 64, 1.3, '#7e5109', '#fdebd0', 0, 'KAMPUNG NELAYAN'),
    sceneObject('stilt-house-a', 'house', 96, 344, 1.15, '#b9770e', '#922b21', 0),
    sceneObject('stilt-house-b', 'house', 238, 336, 1.05, '#1a7f64', '#6e5100', 1),
    sceneObject('stilt-house-c', 'house', 380, 344, 1.12, '#2471a3', '#922b21', 0),
    sceneObject('stilt-house-d', 'house', 516, 336, 1.0, '#7d3c98', '#4e342e', 1),
    sceneObject('palm-left', 'palm', 34, 366, 1.2, '#1d6a41'),
    sceneObject('palm-right', 'palm', 568, 372, 1.1, '#145a32'),
    sceneObject('boat-village-a', 'boat', 150, 434, 0.95, '#922b21', '#f7dc6f', 2),
    sceneObject('boat-village-b', 'boat', 420, 442, 1.0, '#145a7a', '#e67e22', 2),
    sceneObject('net-rack-a', 'netrack', 286, 478, 1.05, '#6e5100', '#aed6f1'),
    sceneObject('net-rack-b', 'netrack', 64, 486, 0.95, '#6e5100', '#f5cba7'),
    sceneObject('person-fisher-a', 'person', 196, 484, 1.02, '#e67e22', '#e8b88a', 2),
    sceneObject('person-fisher-b', 'person', 348, 490, 1.0, '#2e86c1', '#f5cba7', 0),
    sceneObject('person-child-village', 'person', 492, 488, 0.66, '#e74c3c', '#f5cba7', 0),
    sceneObject('basket-village-a', 'basket', 228, 498, 0.95, '#c98f4e', '#85c1e9'),
    sceneObject('basket-village-b', 'basket', 386, 500, 0.95, '#b97f45', '#e74c3c'),
    sceneObject('crate-village', 'crate', 528, 500, 1.0, '#a9713a'),
    sceneObject('barrel-village', 'barrel', 120, 502, 0.95, '#1a5276'),
    sceneObject('lantern-village-a', 'lantern', 160, 130, 0.9, '#ef476f'),
    sceneObject('lantern-village-b', 'lantern', 440, 124, 0.9, '#ffb703'),
    sceneObject('buoy-village', 'buoy', 298, 420, 0.9, '#e74c3c', '#fdfefe'),
    sceneObject('cat-village', 'cat', 452, 502, 0.9, '#2c2c34'),
    sceneObject('lamp-village', 'lamp', 24, 452, 0.95, '#1b2631', '#ffe9a3'),
    sceneObject('flag-village', 'flagpole', 298, 238, 0.85, '#5d4037', '#2a9d8f'),
    sceneObject('bird-village-a', 'bird', 108, 92, 0.9, '#fdfefe'),
    sceneObject('bird-village-b', 'bird', 500, 84, 0.85, '#fdfefe'),
    sceneObject('anchor-village', 'anchor', 322, 500, 0.9, '#2c3e50'),
    sceneObject('pot-village', 'potplant', 560, 504, 0.8, '#b3541e', '#27ae60'),
    sceneObject('drum-village', 'drum', 168, 504, 0.85, '#145a7a', '#f7dc6f'),
  ];
}

const KAMPUNG_NELAYAN_DIFFERENCES = [
  difference('kampung-01', 'green stilt house turns orange', 'color', 'stilt-house-b', 238, 292, { color: '#ca6f1e' }),
  difference('kampung-02', 'pink lantern is missing', 'missing', 'lantern-village-a', 160, 130),
  difference('kampung-03', 'village sign now reads KAMPUNG BARU', 'label', 'village-sign', 298, 64, { label: 'KAMPUNG BARU' }),
  difference('kampung-04', 'an extra basket appears by the nets', 'extra', 'basket-village-extra', 318, 500,
    { object: sceneObject('basket-village-extra', 'basket', 318, 500, 0.9, '#c98f4e', '#85c1e9') }),
  difference('kampung-05', 'red buoy has drifted right', 'shift', 'buoy-village', 298, 408, { dx: 38, dy: 6 }),
  difference('kampung-06', 'flag on the pole turns red', 'accent', 'flag-village', 310, 184, { accent: '#e63946' }),
  difference('kampung-07', 'cat by the crate is missing', 'missing', 'cat-village', 452, 488),
  difference('kampung-08', 'blue boat hull turns purple', 'color', 'boat-village-b', 420, 430, { color: '#7d3c98' }),
  difference('kampung-09', 'child in red has moved left', 'shift', 'person-child-village', 492, 468, { dx: -32, dy: 0 }),
  difference('kampung-10', 'gold lantern turns teal', 'color', 'lantern-village-b', 440, 124, { color: '#2a9d8f' }),
  difference('kampung-11', 'a seagull is missing from the sky', 'missing', 'bird-village-b', 500, 84),
  difference('kampung-12', 'fish basket now holds oranges', 'accent', 'basket-village-a', 228, 480, { accent: '#e67e22' }),
];

// ---------------------------------------------------------------- Alun-Alun (12)
function buildAlunAlunObjects() {
  return [
    sceneObject('square-sign', 'sign', 298, 62, 1.35, '#4a235a', '#f5cba7', 0, 'ALUN-ALUN'),
    sceneObject('fountain', 'fountain', 298, 452, 1.35, '#5dade2', '#aed6f1'),
    sceneObject('monument', 'monument', 298, 330, 1.15, '#b7950b', '#f7dc6f'),
    sceneObject('banyan-left', 'tree', 62, 356, 1.45, '#145a32'),
    sceneObject('banyan-right', 'tree', 536, 356, 1.4, '#1d6a41'),
    sceneObject('cart-food-a', 'cart', 128, 470, 1.1, '#922b21', '#f7dc6f'),
    sceneObject('cart-food-b', 'cart', 470, 470, 1.1, '#145a7a', '#fdebd0'),
    sceneObject('bench-square-a', 'bench', 196, 500, 1.0, '#6d4c41'),
    sceneObject('bench-square-b', 'bench', 402, 500, 1.0, '#6d4c41'),
    sceneObject('lamp-square-a', 'lamp', 150, 430, 1.1, '#263238', '#ffe9a3'),
    sceneObject('lamp-square-b', 'lamp', 448, 430, 1.1, '#263238', '#ffe9a3'),
    sceneObject('lamp-square-c', 'lamp', 298, 392, 0.9, '#263238', '#ffe9a3'),
    sceneObject('person-square-a', 'person', 226, 478, 1.02, '#e74c3c', '#f5cba7', 0),
    sceneObject('person-square-b', 'person', 372, 482, 1.0, '#2e86c1', '#e8b88a', 1),
    sceneObject('person-child-square', 'person', 330, 492, 0.64, '#f39c12', '#f5cba7', 0),
    sceneObject('person-vendor', 'person', 86, 486, 1.0, '#16a085', '#e8b88a', 2),
    sceneObject('lantern-square-a', 'lantern', 140, 124, 0.95, '#e63946'),
    sceneObject('lantern-square-b', 'lantern', 298, 104, 0.9, '#ffb703'),
    sceneObject('lantern-square-c', 'lantern', 458, 124, 0.95, '#2a9d8f'),
    sceneObject('flag-square-a', 'flagpole', 196, 300, 0.9, '#5d4037', '#e63946'),
    sceneObject('flag-square-b', 'flagpole', 402, 300, 0.9, '#5d4037', '#2471a3'),
    sceneObject('umbrella-square', 'umbrella', 528, 452, 1.0, '#8e44ad', '#fdebd0'),
    sceneObject('bicycle-square', 'bicycle', 66, 500, 0.9, '#c0392b'),
    sceneObject('cat-square', 'cat', 262, 504, 0.9, '#784212'),
    sceneObject('crate-square', 'crate', 540, 502, 0.95, '#a9713a'),
    sceneObject('basket-square', 'basket', 170, 502, 0.95, '#c98f4e', '#e74c3c'),
    sceneObject('pot-square-a', 'potplant', 24, 502, 0.9, '#b3541e', '#27ae60'),
    sceneObject('pot-square-b', 'potplant', 572, 502, 0.9, '#935116', '#2ecc71'),
    sceneObject('bird-square-a', 'bird', 104, 86, 0.9, '#fdfefe'),
    sceneObject('bird-square-b', 'bird', 500, 78, 0.85, '#fdfefe'),
    sceneObject('drum-square', 'drum', 436, 502, 0.85, '#922b21', '#f7dc6f'),
    sceneObject('bush-square-a', 'bush', 232, 402, 0.9, '#1e8449'),
    sceneObject('bush-square-b', 'bush', 366, 402, 0.9, '#239b56'),
  ];
}

const ALUN_ALUN_DIFFERENCES = [
  difference('alun-01', 'red lantern on the left turns gold', 'color', 'lantern-square-a', 140, 124, { color: '#ffb703' }),
  difference('alun-02', 'square sign now reads ALUN KOTA', 'label', 'square-sign', 298, 62, { label: 'ALUN KOTA' }),
  difference('alun-03', 'purple umbrella is missing', 'missing', 'umbrella-square', 528, 424),
  difference('alun-04', 'an extra cat appears by the food cart', 'extra', 'cat-square-extra', 508, 484,
    { object: sceneObject('cat-square-extra', 'cat', 508, 504, 0.9, '#2c2c34') }),
  difference('alun-05', 'left flag turns gold', 'accent', 'flag-square-a', 208, 246, { accent: '#ffc93c' }),
  difference('alun-06', 'child in yellow has moved right', 'shift', 'person-child-square', 330, 472, { dx: 34, dy: 0 }),
  difference('alun-07', 'gold lantern in the middle is missing', 'missing', 'lantern-square-b', 298, 104),
  difference('alun-08', 'bicycle changes from red to teal', 'color', 'bicycle-square', 66, 484, { color: '#148f77' }),
  difference('alun-09', 'fruit basket gains green apples', 'accent', 'basket-square', 170, 484, { accent: '#27ae60' }),
  difference('alun-10', 'right flag turns red', 'accent', 'flag-square-b', 414, 246, { accent: '#e63946' }),
  difference('alun-11', 'a bird is missing from the sky', 'missing', 'bird-square-b', 500, 78),
  difference('alun-12', 'teal lantern on the right turns pink', 'color', 'lantern-square-c', 458, 124, { color: '#ef476f' }),
];

// ---------------------------------------------------------------- scene registry
export const SCENE_DEFINITIONS = [
  {
    id: 'pasar-senja', name: 'Pasar Senja', english: 'Dusk Market', theme: 'market',
    sky: ['#2b1055', '#7b2d8b', '#ff7e47'], horizon: 332, ground: '#4a2c4a', groundDark: '#38203a',
    sun: { x: 298, y: 238, radius: 44, color: '#ffb703' }, seed: 1101,
    buildObjects: buildPasarSenjaObjects, differences: PASAR_SENJA_DIFFERENCES,
  },
  {
    id: 'pelabuhan', name: 'Pelabuhan', english: 'The Harbour', theme: 'harbor',
    sky: ['#0b3d66', '#1a7f9e', '#f7c873'], horizon: 330, ground: '#31556b', groundDark: '#24404f',
    sun: { x: 96, y: 96, radius: 34, color: '#ffe9a3' }, seed: 2202,
    buildObjects: buildPelabuhanObjects, differences: PELABUHAN_DIFFERENCES,
  },
  {
    id: 'kebun-teh', name: 'Kebun Teh', english: 'Tea Gardens', theme: 'tea',
    sky: ['#7ec8e3', '#bfe8d8', '#fdf6d8'], horizon: 300, ground: '#2e7d46', groundDark: '#226336',
    sun: { x: 520, y: 74, radius: 32, color: '#fff3b0' }, seed: 3303,
    buildObjects: buildKebunTehObjects, differences: KEBUN_TEH_DIFFERENCES,
  },
  {
    id: 'stasiun-tua', name: 'Stasiun Tua', english: 'Old Station', theme: 'station',
    sky: ['#3a2e5c', '#9c5b7a', '#f2a65a'], horizon: 356, ground: '#5d4a3a', groundDark: '#463729',
    sun: { x: 84, y: 110, radius: 30, color: '#ffd9a0' }, seed: 4404,
    buildObjects: buildStasiunTuaObjects, differences: STASIUN_TUA_DIFFERENCES,
  },
  {
    id: 'kampung-nelayan', name: 'Kampung Nelayan', english: 'Fishing Village', theme: 'fishing',
    sky: ['#14507a', '#3d9db8', '#ffd9a0'], horizon: 382, ground: '#2a6b7a', groundDark: '#1f5260',
    sun: { x: 508, y: 88, radius: 32, color: '#ffe9a3' }, seed: 5505,
    buildObjects: buildKampungNelayanObjects, differences: KAMPUNG_NELAYAN_DIFFERENCES,
  },
  {
    id: 'alun-alun', name: 'Alun-Alun', english: 'Town Square', theme: 'square',
    sky: ['#241b4d', '#5b3a8e', '#e86a92'], horizon: 356, ground: '#3f3355', groundDark: '#2f2742',
    sun: { x: 298, y: 196, radius: 38, color: '#ffb3c7' }, seed: 6606,
    buildObjects: buildAlunAlunObjects, differences: ALUN_ALUN_DIFFERENCES,
  },
];

/** Total registered differences across all six scenes (12+14+12+10+12+12). */
export function countAllDifferences() {
  return SCENE_DEFINITIONS.reduce((sum, scene) => sum + scene.differences.length, 0);
}

/**
 * The object list for one panel of a scene. side 0 is the original; side 1 is the twin,
 * identical except that every registered difference has been applied to it.
 */
export function buildPanelObjects(scene, side) {
  const objects = scene.buildObjects().map((object) => Object.assign({}, object));
  if (side === 0) return objects;
  for (const diff of scene.differences) {
    if (diff.kind === 'extra') {
      objects.push(Object.assign({}, diff.object));
      continue;
    }
    const index = objects.findIndex((object) => object.tag === diff.tag);
    if (index < 0) continue;
    const target = objects[index];
    if (diff.kind === 'missing') objects.splice(index, 1);
    else if (diff.kind === 'color') target.color = diff.color;
    else if (diff.kind === 'accent') target.accent = diff.accent;
    else if (diff.kind === 'label') target.label = diff.label;
    else if (diff.kind === 'shift') { target.x += diff.dx || 0; target.y += diff.dy || 0; }
    else if (diff.kind === 'shape') {
      if (diff.variant !== undefined) target.variant = diff.variant;
      if (diff.scaleFactor) target.scale *= diff.scaleFactor;
      if (diff.flip) target.flip = !target.flip;
    }
  }
  // Keep the twin's paint order stable: sort by anchor height like the original list.
  return objects;
}
