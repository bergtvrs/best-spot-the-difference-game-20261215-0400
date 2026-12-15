// PASAR KEMBAR — Twin Market: every tuning number, layout box and colour in one place.
// The playfield is a fixed 1280x800 logical canvas; the renderer scales it to the window,
// so no rule below depends on the screen size. Six twin scenes, 72 registered differences.

export const FIELD = { width: 1280, height: 800 };

/** Top HUD band: giant FOUND counter, scene name, timer, score, streak and hints. */
export const HUD = { height: 118 };

/** The two near-identical twin panels, side by side. Scene art lives in panel coordinates. */
export const PANEL = {
  width: 596,
  height: 512,
  top: 128,
  leftX: 24,
  rightX: 660,
  radius: 18,
};

/** Bottom strip: six level cards with stars, plus the how-to-play box. */
export const LEVEL_STRIP = { top: 652, height: 134, cardWidth: 158, cardGap: 8, leftX: 24 };

export const SCENE_COUNT = 6;
export const TOTAL_DIFFERENCES = 72;

/** Seconds on the clock when a scene starts; a wrong click burns five of them. */
export const SCENE_SECONDS = 180;
export const WRONG_CLICK_PENALTY_SECONDS = 5;

/** Click tolerance around a difference centre, in panel pixels. */
export const CLICK_RADIUS = 36;

/** Hints per scene: a pulsing ring around one still-hidden difference. */
export const HINTS_PER_SCENE = 3;

/** Scoring: 100 per difference, a growing streak bonus, and a time bonus on a win. */
export const SCORE = {
  perDifference: 100,
  streakBonusPerStep: 10,
  streakBonusCap: 80,
  timeBonusPerSecond: 2,
  hintCost: 30,
};

/** Gold found-marker ring drawn on BOTH panels, with its number badge. */
export const MARKER = { radius: 27, lineWidth: 6, badgeRadius: 13 };

export const PALETTE = {
  backdrop: '#141126',
  hudTop: '#241b4d',
  hudBottom: '#171233',
  gold: '#ffc93c',
  goldDeep: '#e8930c',
  cream: '#fff6e3',
  muted: '#b9b3d9',
  panelFrame: '#0d0a24',
  hint: '#2ee6ff',
  wrong: '#ff4757',
  good: '#3ddc84',
  card: '#221a4a',
  cardActive: '#3a2a7a',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const DISPLAY_FONT = '"Arial Black", "Trebuchet MS", "Segoe UI", sans-serif';

/** Where earned stars and the best total score are kept between visits (this browser only). */
export const SAVE_KEY = 'pasar-kembar.twin-market.v1';
