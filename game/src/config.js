export const WIDTH = 1280;
export const HEIGHT = 720;
export const STEP = 1 / 120;

export const CARS = [
  { name: 'Angkot Turbo', number: '07', kind: 'van', role: 'THE QUICK STARTER', color: '#ffc448', dark: '#a64224', stripe: '#f64e34', max: 43, acceleration: 13.8, handling: 1.00, stats: [155, 94, 74] },
  { name: 'Pick-up Sayur', number: '23', kind: 'truck', role: 'THE ALL-ROUNDER', color: '#6de1b3', dark: '#176d64', stripe: '#ffe282', max: 46, acceleration: 11.7, handling: 1.09, stats: [166, 80, 80] },
  { name: 'Ojek Kilat', number: '12', kind: 'bike', role: 'THE CORNER ARTIST', color: '#fd7971', dark: '#9e304a', stripe: '#fff0b6', max: 42, acceleration: 12.4, handling: 1.30, stats: [151, 85, 96] },
  { name: 'Sedan Bupati', number: '88', kind: 'sedan', role: 'THE STRAIGHT-LINE KING', color: '#9aaeff', dark: '#48488f', stripe: '#f4c5ff', max: 52, acceleration: 9.9, handling: .88, stats: [187, 68, 65] },
];

export const RIVALS = [
  { ...CARS[3], name: 'Damar', role: 'Fast starter', number: '04', color: '#65e2df', dark: '#237983', stripe: '#fff09d', pace: 39.6, lane: -1.9, launch: 17, finish: .8 },
  { ...CARS[0], name: 'Nara', role: 'Late charger', number: '16', color: '#bc9afc', dark: '#684298', stripe: '#ffb5d1', pace: 37.3, lane: 2.05, launch: 10, finish: 5.8 },
  { ...CARS[1], name: 'Bayu', role: 'Defender', number: '31', color: '#f7735e', dark: '#902c41', stripe: '#ffd48d', pace: 38.7, lane: 0, launch: 12.5, finish: 2.3 },
  { ...CARS[1], name: 'Intan', role: 'Clean lines', number: '54', color: '#eaf387', dark: '#788241', stripe: '#fcfccd', pace: 36.5, lane: -3.6, launch: 12, finish: 2.8 },
  { ...CARS[3], name: 'Ari', role: 'Inside mover', number: '62', color: '#ff93be', dark: '#953a63', stripe: '#eaf7fa', pace: 36.8, lane: 3.6, launch: 13, finish: 1.6 },
];

export const WEATHER = [
  { name: 'Daylight', tag: 'DRY', icon: '☀', tint: '#fbd887', grip: 1, sky: ['#4b91a1', '#aeceb0', '#f4d78f'], hill: ['#688b7b', '#478074', '#286354', '#174e40'], field: ['#31634b', '#295743', '#346b4d'], road: ['#454953', '#414550'], line: '#ede1c6', haze: '#cae1b3' },
  { name: 'Monsoon', tag: 'WET', icon: '◈', tint: '#81eaff', grip: .69, sky: ['#263d5c', '#537993', '#9abdc0'], hill: ['#668b9e', '#4d788e', '#37617a', '#254956'], field: ['#2b575b', '#244e55', '#2e5c62'], road: ['#354658', '#303f52'], line: '#dbedf0', haze: '#9ed0d9' },
  { name: 'Dusk', tag: 'NIGHT', icon: '◒', tint: '#ff9d7a', grip: .91, sky: ['#252443', '#765071', '#f09a7d'], hill: ['#947080', '#625474', '#414664', '#263c51'], field: ['#26434b', '#203944', '#2c4750'], road: ['#323746', '#2b3242'], line: '#f5cfa1', haze: '#d99286' },
];

export const SECTIONS = {
  village: ['KAMPUNG START', '01 / VILLAGE'],
  tea: ['TEA TERRACES', '02 / PLANTATION'],
  hairpin: ['PUNCAK HAIRPIN', '03 / SUMMIT'],
  forest: ['CYPRESS ESSES', '04 / FOREST'],
  bridge: ['CISOKAN BRIDGE', '05 / RAVINE'],
};

export const TRACKS = [
  { name: 'Tea Hills Loop', mode: 'GRAND PRIX', description: 'Village grid, tea terraces and a tight summit hairpin. Outrace five locals over a road that changes every lap.', points: [[0,0,0,'village'],[1,-120,2,'village'],[30,-248,7,'tea'],[111,-319,10,'tea'],[156,-393,15,'hairpin'],[209,-386,17,'hairpin'],[235,-331,15,'forest'],[188,-266,12,'forest'],[262,-192,8,'forest'],[284,-103,5,'bridge'],[221,-59,1,'bridge'],[147,-5,-2,'tea'],[91,58,-3,'village'],[21,63,-2,'village']] },
  { name: 'Volcano Descent', mode: 'TIME TRIAL', description: 'A point-to-point plunge from the rim to the valley. No rivals, one run against your own record.', points: [[0,0,17,'village'],[0,-129,15,'tea'],[50,-220,10,'hairpin'],[169,-254,8,'hairpin'],[208,-316,5,'forest'],[162,-406,2,'forest'],[280,-489,-5,'bridge'],[376,-540,-9,'bridge'],[384,-645,-12,'tea'],[337,-743,-18,'tea'],[393,-840,-23,'forest'],[391,-962,-29,'village'],[445,-1054,-31,'village']] },
];
