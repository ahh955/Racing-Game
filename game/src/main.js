import { CARS, HEIGHT, SECTIONS, STEP, TRACKS, WEATHER, WIDTH } from './config.js';
import { profileCar } from './cars.js';
import { bindInput, createSound } from './input.js';
import { clamp, wrap } from './random.js';
import { paintMap, paintRace } from './render.js';
import { buildTrack } from './track.js';
import { SHOTS, stageShot } from './shots.js';
import { createWorld, stepWorld } from './world.js';

const get = id => document.getElementById(id);
const set = (id, value) => {
  const element = get(id);
  const text = String(value);
  if (element.textContent !== text) element.textContent = text;
};
const setHTML = (id, value) => {
  const element = get(id);
  if (element.innerHTML !== value) element.innerHTML = value;
};
const canvas = get('road');
const ctx = canvas.getContext('2d', { alpha: false });
const map = get('map').getContext('2d');
const stage = get('stage');
const screens = [...document.querySelectorAll('.screen')];
const query = new URLSearchParams(location.search);
const seed = (Number(query.get('seed')) || 1) | 0;
const shot = SHOTS.has(query.get('shot')) ? query.get('shot') : null;
const sound = createSound();
const previews = TRACKS.map((track, index) => buildTrack(index, seed));
const recordsKey = 'cianjur-gp/records/v1';
const pad = (value, width = 2) => String(value).padStart(width, '0');
const percent = (target, ratio) => get(target).style.setProperty('--value', `${clamp(ratio, 0, 1) * 100}%`);
const toastColors = { coin: '#ffdb7f', near: '#ffdb7f', hit: '#ffa98b', boost: '#9affed', drift: '#e3f68a' };
let records = loadRecords();
let selection = { track: 0, laps: 3, car: 0, seed };
let screen = 'menu';
let garageFrom = 'menu';
let previousCar = 0;
let paused = false;
let world = createWorld(selection);
let backdrop = world;
let lastFrame = 0;
let clockCarry = 0;
let resultRecord = false;
let frozen = Boolean(shot);

const input = bindInput(togglePause, () => { if (screen === 'race' && !paused && !frozen) togglePause(); }, () => screen === 'race' && !paused && !frozen);

function loadRecords() {
  try { return JSON.parse(localStorage.getItem(recordsKey)) || {}; } catch { return {}; }
}

function timeText(seconds) {
  if (!Number.isFinite(seconds)) return '—';
  const ticks = Math.round(seconds * 100);
  return `${pad(Math.floor(ticks / 6000))}:${pad(Math.floor(ticks / 100) % 60)}.${pad(ticks % 100)}`;
}

function fitStage() {
  stage.style.setProperty('--scale', Math.min(innerWidth / WIDTH, innerHeight / HEIGHT));
}

function weatherFooter(container, track = 0, laps = 3) {
  const circuit = track === 0;
  container.innerHTML = `<div><div><small>${circuit ? 'SIGNATURE CIRCUIT' : 'POINT TO POINT'}</small><b>${circuit ? 'TEA HILLS LOOP' : 'VOLCANO DESCENT'}</b></div></div>` +
    WEATHER.map((condition, index) => `<div style="--phase:${condition.tint}"><span class="phase-number">0${index + 1}</span><div><small>${circuit ? 'LAP' : 'SECTOR'} 0${index + 1} / ${index >= laps && circuit ? 'OPTIONAL' : condition.tag}</small><b class="phase-name">${condition.name.toUpperCase()}</b></div></div>`).join('') +
    '<div class="edition">CIANJUR, WEST JAVA<br>06° 49′ S &nbsp; 107° 08′ E</div>';
}

function mountCars() {
  get('car-list').innerHTML = CARS.map((car, index) => `<button class="car-card" data-action="car" data-value="${index}" style="--car:${car.color}" aria-pressed="false">
    <span class="car-top"><span>${car.role}</span><span class="car-number">${car.number}</span></span><canvas id="profile-${index}" width="256" height="137" aria-hidden="true"></canvas><span class="car-name">${car.name}</span>
    ${['TOP SPEED', 'ACCELERATION', 'HANDLING'].map((name, stat) => `<span class="stat"><span>${name}</span><b>${car.stats[stat]}${stat === 0 ? ' KM/H' : '/100'}</b><i><i style="--value:${stat === 0 ? car.stats[stat] / 2 : car.stats[stat]}%"></i></i></span>`).join('')}
    </button>`).join('');
  CARS.forEach((car, index) => profileCar(get(`profile-${index}`).getContext('2d'), car));
}

function mountTracks() {
  get('track-list').innerHTML = previews.map((track, index) => `<button class="track-card" data-action="track" data-value="${index}" aria-pressed="false">
    <canvas id="track-map-${index}" width="219" height="190" aria-hidden="true"></canvas><span><span class="eyebrow track-mode">0${index + 1} / ${track.mode}</span><b>${track.name}</b><p>${track.description}</p>
    <span class="track-length">${(track.length / 1000).toFixed(2)} KM ${index === 0 ? '/ PER LAP' : '/ POINT TO POINT'}</span></span></button>`).join('');
  previews.forEach((track, index) => paintMap(get(`track-map-${index}`).getContext('2d'), track));
}

function markSelected(action, number) {
  document.querySelectorAll(`[data-action="${action}"]`).forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.value) === number));
}

function refreshMenu() {
  const laps = selection.laps;
  const bestCircuit = records[`0/${laps}`];
  set('menu-loop', Number.isFinite(bestCircuit) ? `${timeText(bestCircuit)} (${laps}L)` : '—');
  set('menu-sprint', timeText(records['1/1']));
  set('hero-number', CARS[selection.car].number);
  set('hero-name', CARS[selection.car].name.toUpperCase());
}

function refreshSelection() {
  markSelected('car', selection.car);
  markSelected('track', selection.track);
  markSelected('laps', selection.laps);
  set('selected-car', CARS[selection.car].name);
  set('setup-car', CARS[selection.car].name.toUpperCase());
  const sprint = selection.track === 1;
  get('sprint-label').hidden = !sprint;
  document.querySelector('.lap-buttons').hidden = sprint;
  set('setup-weather', sprint ? 'SECTORS 01–03 / DAYLIGHT → MONSOON → DUSK' : `LAP 01 DAYLIGHT / LAP 02 MONSOON${selection.laps === 3 ? ' / LAP 03 DUSK' : ''}`);
  refreshMenu();
}

function show(next, focus = false) {
  screen = next;
  paused = false;
  for (const panel of screens) panel.hidden = panel.id !== next;
  if (next === 'menu' && !frozen) backdrop = createWorld({ car: selection.car, seed });
  refreshSelection();
  if (next === 'results') resultPanel();
  if (focus) get(next).querySelector('button')?.focus({ preventScroll: true });
  paint();
}

function start() {
  world = createWorld(selection);
  clockCarry = 0;
  resultRecord = false;
  input.clear();
  show('race');
  sound.effect('tick');
}

function togglePause() {
  if (screen !== 'race' || frozen) return false;
  paused = !paused;
  get('pause').hidden = !paused;
  get('race').inert = paused;
  input.clear();
  sound.engine(0, !paused, false);
  if (paused) get('pause').querySelector('button').focus({ preventScroll: true });
  else document.activeElement.blur();
  return true;
}

function garage(from) {
  garageFrom = from;
  previousCar = selection.car;
  show('garage');
}

function leaveGarage(confirmed) {
  if (!confirmed) selection.car = previousCar;
  show(confirmed && garageFrom === 'results' ? 'setup' : garageFrom);
}

function saveResult() {
  const key = `${selection.track}/${world.total}`;
  resultRecord = !Number.isFinite(records[key]) || world.time < records[key];
  if (resultRecord) {
    records[key] = world.time;
    try { localStorage.setItem(recordsKey, JSON.stringify(records)); } catch {}
  }
}

function resultPanel() {
  const { route, total, position, time, lapTimes, coins, points } = world;
  const rank = get('result-rank');
  rank.textContent = route.closed ? pad(position) : 'TT';
  rank.setAttribute('aria-label', route.closed ? `Position ${position} of 6` : 'Time trial');
  set('result-track', `${route.name.toUpperCase()} / ${route.closed ? `${total} LAPS` : 'TIME TRIAL'}`);
  get('result-title').innerHTML = route.closed && position === 1 ? 'RACE<br>WINNER.' : 'RACE<br>COMPLETE.';
  set('result-status', resultRecord ? '◆  NEW PERSONAL BEST' : `◆  CHEQUERED FLAG${route.closed ? ` / ${position} OF 6` : ''}`);
  set('result-time', timeText(time));
  set('result-best', timeText(Math.min(...lapTimes)));
  set('result-coins', pad(coins));
  set('result-points', pad(points, 4));
  get('splits').innerHTML = lapTimes.map((lap, index) => `<div style="--phase:${WEATHER[index].tint}"><small>${route.closed ? `LAP ${pad(index + 1)} / ${WEATHER[index].name.toUpperCase()}` : '01 / TIMED RUN'}</small><b>${timeText(lap)}</b></div>`).join('');
  weatherFooter(document.querySelector('.result-conditions'), route.closed ? 0 : 1, total);
}

function racePanel() {
  const { route, player, lap, total, weather, position, time, points, coins } = world;
  const climate = WEATHER[weather];
  const section = SECTIONS[route.at(player.distance).section];
  set('race-track', route.name.toUpperCase());
  set('race-section', section[0]);
  setHTML('position', `${position}<span>/${world.rivals.length + 1}</span>`);
  setHTML('lap', `${lap}<span>/${total}</span>`);
  set('race-time', timeText(time));
  set('coins', pad(coins));
  set('speed', pad(Math.round(player.speed * 3.6), 3));
  set('race-points', pad(points, 4));
  set('weather-name', climate.name.toUpperCase());
  set('weather-label', `${route.closed ? 'LAP' : 'SECTOR'} ${pad(route.closed ? lap : weather + 1)} / ${climate.tag}`);
  set('weather-icon', climate.icon);
  get('weather-chip').style.setProperty('--phase', climate.tint);
  get('weather-alert').style.setProperty('--phase', climate.tint);
  set('weather-alert-name', climate.name.toUpperCase());
  get('weather-alert').hidden = world.weatherTimer <= 0;
  const count = Math.ceil(world.countdown);
  get('countdown').hidden = !count && !world.go;
  set('countdown-title', count ? 'LIGHTS OUT IN' : 'GREEN FLAG');
  set('countdown-value', count ? count : 'GO!');
  document.querySelectorAll('.race-lights i').forEach((light, index) => light.classList.toggle('on', index < count));
  const toast = world.toast;
  get('race-toast').hidden = !toast || toast.life <= 0;
  if (toast?.life > 0) {
    set('race-toast', toast.text);
    get('race-toast').style.setProperty('--toast', toastColors[toast.type]);
  }
  const progress = player.distance < 0 ? 0 : (route.closed ? wrap(player.distance, route.length) : player.distance) / route.length;
  set('lap-progress-text', `${Math.floor(progress * 100)}% OF ${route.closed ? 'LAP' : 'RUN'}`);
  set('boost-label', player.spin ? 'RECOVERING' : player.boost ? 'BOOST / ACTIVE' : player.drift ? 'DRIFT / CHARGING' : 'BOOST / STANDBY');
  percent('boost-fill', Math.max(player.charge, player.boost / 1.35));
  percent('speed-fill', player.speed / (world.car.max + 12));
  percent('lap-fill', progress);
  paintMap(map, route, player, world.rivals);
}

function paint() {
  const driving = screen === 'race' || screen === 'results';
  paintRace(ctx, driving ? world : backdrop, screen === 'results' ? 'menu' : screen);
  if (screen === 'race') racePanel();
}

function frame(now) {
  const dt = Math.min(.10, (now - (lastFrame || now)) / 1000);
  lastFrame = now;
  if (screen === 'race' && !paused && !frozen) {
    clockCarry += dt;
    const control = input.sample();
    while (clockCarry >= STEP && !world.finished) {
      clockCarry -= STEP;
      stepWorld(world, STEP, control);
      for (const event of world.events) sound.effect(event);
    }
    if (world.finished) {
      saveResult();
      show('results', true);
    } else paint();
  }
  sound.engine(world.player.speed, screen === 'race' && !paused && !frozen, world.player.boost);
  requestAnimationFrame(frame);
}

const actions = {
  menu: () => show('menu'), setup: () => show('setup'), help: () => show('help'), garage: () => garage('menu'),
  'garage-setup': () => garage('setup'), 'garage-results': () => garage('results'),
  'garage-back': () => leaveGarage(false), 'confirm-car': () => leaveGarage(true),
  car: value => { selection.car = value; refreshSelection(); },
  track: value => { selection.track = value; refreshSelection(); },
  laps: value => { selection.laps = value; refreshSelection(); },
  start: () => { get('race').inert = false; start(); }, pause: togglePause, resume: togglePause,
  sound: async () => {
    const enabled = await sound.toggle();
    get('sound').setAttribute('aria-pressed', enabled);
    set('sound', enabled ? 'SOUND ON' : 'SOUND OFF');
  },
};

stage.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (button.dataset.action !== 'sound') frozen = false;
  actions[button.dataset.action]?.(Number(button.dataset.value));
});
addEventListener('resize', fitStage);
fitStage();
mountCars();
mountTracks();
weatherFooter(document.querySelector('.menu-conditions'));

if (shot) {
  if (shot === 'menu') records = {};
  world = stageShot(shot, seed);
  backdrop = world;
  show(shot);
  requestAnimationFrame(() => {
    paint();
    window.__shotReady = true;
    document.documentElement.dataset.shotReady = shot;
  });
} else show('menu');
requestAnimationFrame(frame);
