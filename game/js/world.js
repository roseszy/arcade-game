// world.js — shared constants, palette and tiny math helpers for
// Lantern of Karang Senja. One job: the numbers every other file agrees on.
export const WORLD = {
  width: 1280,
  height: 800,
  // The lighthouse lamp: the point the shadows hunt. Lose a flame when one arrives.
  lampX: 640,
  lampY: 430,
  lampRadius: 34,
  seaY: 668,
  maxLives: 3,
  totalNights: 5,
  playerSpeed: 340,
  boltSpeed: 720,
  fireInterval: 0.16,
  comboWindow: 4,
  nearMissInner: 58,
  nearMissOuter: 96,
  daringRange: 130,
};

export const PALETTE = {
  skyTop: '#0a1030',
  skyMid: '#182a5e',
  skyLow: '#274b7a',
  seaDeep: '#071527',
  seaTop: '#0e2f52',
  gold: '#ffd97a',
  goldBright: '#ffe9ad',
  ember: '#ff9a3c',
  flame: '#ff6b35',
  ink: '#0b1026',
  shadow: '#8a5cff',
  shadowDark: '#3d2b8f',
  wisp: '#b79cff',
  brute: '#ff5d7a',
  splitter: '#5ce1c8',
  darter: '#e8ff5c',
  leech: '#ff8ad8',
  tideking: '#c94bff',
  text: '#f5e9c8',
  muted: '#b9c4e8',
  danger: '#ff5470',
  heal: '#7dffb0',
};

export function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function rand(min, max) {
  return min + Math.random() * (max - min);
}

export function randInt(min, max) {
  return Math.floor(rand(min, max + 1));
}

export function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

export function dist2(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

export function angleTo(ax, ay, bx, by) {
  return Math.atan2(by - ay, bx - ax);
}

// Deterministic-ish id counter for entities (debugging, never shown to players).
let nextId = 1;
export function nextEntityId() {
  return nextId++;
}
