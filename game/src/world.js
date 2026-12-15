// PASAR KEMBAR — Twin Market: the rules and state, with no drawing and no browser in it.
// A scene is two near-identical panels and a registered list of differences; the player
// clicks either panel. Found differences earn 100 points plus a streak bonus, wrong clicks
// cost five seconds and break the streak, three hints per scene ring one hidden difference,
// and clearing a scene awards 1-3 stars plus a time bonus. Six scenes, 72 differences.
import { CLICK_RADIUS, HINTS_PER_SCENE, SCORE, SCENE_SECONDS, WRONG_CLICK_PENALTY_SECONDS } from './config.js';
import { SCENE_DEFINITIONS, buildPanelObjects, countAllDifferences } from './scenes.js';

export const PHASE_PLAYING = 'playing';
export const PHASE_WON = 'won';
export const PHASE_TIME_UP = 'time-up';

export const CLICK_FOUND = 'found';
export const CLICK_WRONG = 'wrong';
export const CLICK_IGNORED = 'ignored';

/** Stars for a cleared scene: clean and hint-free earns three, sloppy still earns one. */
export function starsForScene(wrongClicks, hintsUsed, secondsLeft) {
  if (wrongClicks === 0 && hintsUsed === 0 && secondsLeft >= 45) return 3;
  if (wrongClicks <= 3 && hintsUsed <= 1) return 2;
  return 1;
}

export function createTwinMarketGame() {
  const state = {
    sceneIndex: 0,
    scene: SCENE_DEFINITIONS[0],
    leftObjects: [],
    rightObjects: [],
    foundIds: [],
    foundOrder: new Map(),
    score: 0,
    sceneScore: 0,
    streak: 0,
    bestStreak: 0,
    secondsLeft: SCENE_SECONDS,
    hintsLeft: HINTS_PER_SCENE,
    hintsUsed: 0,
    hintDifferenceId: null,
    hintPulseSeconds: 0,
    wrongClicks: 0,
    wrongMark: null,
    shakeSeconds: 0,
    phase: PHASE_PLAYING,
    starsEarned: [0, 0, 0, 0, 0, 0],
    lastWin: null,
    totalDifferences: countAllDifferences(),
    message: '',
    frozen: false,
    aim: { panel: 0, x: 298, y: 256, visible: false },
  };

  function differencesLeft() {
    return state.scene.differences.length - state.foundIds.length;
  }

  function startScene(sceneIndex, keepScore) {
    state.sceneIndex = ((sceneIndex % SCENE_DEFINITIONS.length) + SCENE_DEFINITIONS.length) % SCENE_DEFINITIONS.length;
    state.scene = SCENE_DEFINITIONS[state.sceneIndex];
    state.leftObjects = buildPanelObjects(state.scene, 0);
    state.rightObjects = buildPanelObjects(state.scene, 1);
    state.foundIds = [];
    state.foundOrder = new Map();
    state.sceneScore = 0;
    if (!keepScore) state.score = 0;
    state.streak = 0;
    state.secondsLeft = SCENE_SECONDS;
    state.hintsLeft = HINTS_PER_SCENE;
    state.hintsUsed = 0;
    state.hintDifferenceId = null;
    state.hintPulseSeconds = 0;
    state.wrongClicks = 0;
    state.wrongMark = null;
    state.shakeSeconds = 0;
    state.phase = PHASE_PLAYING;
    state.lastWin = null;
    state.message = `Find ${state.scene.differences.length} differences in ${state.scene.name}!`;
    return state.scene;
  }

  function winScene() {
    const timeBonus = Math.max(0, Math.round(state.secondsLeft)) * SCORE.timeBonusPerSecond;
    state.score += timeBonus;
    state.sceneScore += timeBonus;
    const stars = starsForScene(state.wrongClicks, state.hintsUsed, state.secondsLeft);
    state.starsEarned[state.sceneIndex] = Math.max(state.starsEarned[state.sceneIndex], stars);
    state.phase = PHASE_WON;
    state.lastWin = {
      sceneName: state.scene.name,
      stars,
      sceneScore: state.sceneScore,
      timeBonus,
      secondsLeft: Math.max(0, Math.round(state.secondsLeft)),
      wrongClicks: state.wrongClicks,
      isLastScene: state.sceneIndex === SCENE_DEFINITIONS.length - 1,
      totalStars: state.starsEarned.reduce((sum, value) => sum + value, 0),
    };
    state.message = `${state.scene.name} cleared! ${stars} star${stars === 1 ? '' : 's'}.`;
  }

  /**
   * The one click handler every input path shares — mouse, touch, keyboard aim and the
   * autopilot all land here. panel is 0 (original) or 1 (twin); x, y are panel pixels.
   */
  function clickPanel(panel, x, y) {
    if (state.phase !== PHASE_PLAYING) return CLICK_IGNORED;
    let nearest = null;
    let nearestDistance = Infinity;
    for (const diff of state.scene.differences) {
      if (state.foundOrder.has(diff.id)) continue;
      const distance = Math.hypot(diff.markerX - x, diff.markerY - y);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = diff;
      }
    }
    if (nearest !== null && nearestDistance <= CLICK_RADIUS) {
      state.foundOrder.set(nearest.id, state.foundIds.length + 1);
      state.foundIds.push(nearest.id);
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const gained = SCORE.perDifference
        + Math.min(SCORE.streakBonusCap, (state.streak - 1) * SCORE.streakBonusPerStep);
      state.score += gained;
      state.sceneScore += gained;
      if (state.hintDifferenceId === nearest.id) state.hintDifferenceId = null;
      state.message = `Found ${state.foundIds.length}/${state.scene.differences.length} — ${nearest.label} (+${gained})`;
      if (differencesLeft() === 0) winScene();
      return CLICK_FOUND;
    }
    state.wrongClicks += 1;
    state.streak = 0;
    state.secondsLeft = Math.max(0, state.secondsLeft - WRONG_CLICK_PENALTY_SECONDS);
    state.wrongMark = { panel, x, y, seconds: 0.7 };
    state.shakeSeconds = 0.35;
    state.message = `Not a difference — minus ${WRONG_CLICK_PENALTY_SECONDS} seconds!`;
    if (state.secondsLeft <= 0) {
      state.phase = PHASE_TIME_UP;
      state.message = `Time up in ${state.scene.name} — ${differencesLeft()} still hidden.`;
    }
    return CLICK_WRONG;
  }

  /** Spend one hint: ring the first still-hidden difference on both panels. */
  function useHint() {
    if (state.phase !== PHASE_PLAYING || state.hintsLeft <= 0) return null;
    const hidden = state.scene.differences.find((diff) => !state.foundOrder.has(diff.id));
    if (!hidden) return null;
    state.hintsLeft -= 1;
    state.hintsUsed += 1;
    state.hintDifferenceId = hidden.id;
    state.hintPulseSeconds = 0;
    state.score = Math.max(0, state.score - SCORE.hintCost);
    state.message = `Hint: look inside the pulsing ring (${state.hintsLeft} hints left).`;
    return hidden;
  }

  function nextScene() {
    return startScene(state.sceneIndex + 1, true);
  }

  function restartScene() {
    return startScene(state.sceneIndex, true);
  }

  /** Advance timers and transient effects. Frozen shot scenes never call this. */
  function tick(dt) {
    if (state.frozen) return;
    if (state.shakeSeconds > 0) state.shakeSeconds = Math.max(0, state.shakeSeconds - dt);
    if (state.wrongMark) {
      state.wrongMark.seconds -= dt;
      if (state.wrongMark.seconds <= 0) state.wrongMark = null;
    }
    if (state.hintDifferenceId) state.hintPulseSeconds += dt;
    if (state.phase !== PHASE_PLAYING) return;
    state.secondsLeft -= dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.phase = PHASE_TIME_UP;
      state.message = `Time up in ${state.scene.name} — ${differencesLeft()} still hidden.`;
    }
  }

  /**
   * Real-play proof: click every registered difference of every scene through clickPanel,
   * alternating panels, and verify each scene is won with all differences found.
   */
  function autopilotAllScenes() {
    const scenes = [];
    let ok = true;
    for (let index = 0; index < SCENE_DEFINITIONS.length; index += 1) {
      startScene(index, index > 0);
      let clicks = 0;
      for (const diff of state.scene.differences) {
        const result = clickPanel(clicks % 2, diff.markerX, diff.markerY);
        clicks += 1;
        if (result !== CLICK_FOUND) ok = false;
      }
      const won = state.phase === PHASE_WON && differencesLeft() === 0;
      if (!won) ok = false;
      scenes.push({
        scene: state.scene.name,
        differences: state.scene.differences.length,
        found: state.foundIds.length,
        won,
        stars: state.lastWin ? state.lastWin.stars : 0,
        score: state.score,
      });
    }
    return { ok, totalDifferences: state.totalDifferences, scenes, finalScore: state.score };
  }

  startScene(0, false);
  return {
    state,
    startScene,
    nextScene,
    restartScene,
    clickPanel,
    useHint,
    tick,
    differencesLeft,
    autopilotAllScenes,
  };
}
