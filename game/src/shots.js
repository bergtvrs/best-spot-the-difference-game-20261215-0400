// PASAR KEMBAR — Twin Market: the four deterministic screenshot scenes behind
// ?shot=hunt|harbor|tea|almost&seed=1. Each one plays the real rules — it clicks registered
// differences through the same clickPanel handler a player uses — then freezes the clock,
// so the frame is exactly what a real mid-hunt moment looks like: twin panels, gold numbered
// markers on both, a giant FOUND counter, and differences still hiding.
//   hunt   Pasar Senja 7/12 found, 5 left            (the cover)
//   harbor Pelabuhan 4/14 found + a live hint ring
//   tea    Kebun Teh 9/12 found, streak ×9, stars on the level strip
//   almost Alun-Alun 11/12 found, 1 LEFT

/** Click the first `count` registered differences of the current scene, alternating panels. */
function clickFirstDifferences(game, count) {
  const diffs = game.state.scene.differences;
  for (let i = 0; i < count; i += 1) {
    game.clickPanel(i % 2, diffs[i].markerX, diffs[i].markerY);
  }
}

export function stageShot(name, game) {
  const state = game.state;
  state.frozen = true;
  state.aim.visible = false;
  if (name === 'harbor') {
    game.startScene(1, false);
    state.starsEarned = [3, 0, 0, 0, 0, 0];
    clickFirstDifferences(game, 4);
    game.useHint();
    state.hintPulseSeconds = 0.32; // frozen mid-pulse: ring + HINT tag clearly visible
    state.secondsLeft = 151;
    state.message = 'Hint ring up — 10 still hiding in Pelabuhan!';
  } else if (name === 'tea') {
    game.startScene(2, false);
    state.starsEarned = [3, 2, 0, 0, 0, 0];
    clickFirstDifferences(game, 9);
    state.secondsLeft = 118;
    state.message = 'Streak ×9 — 3 still hiding in Kebun Teh!';
  } else if (name === 'almost') {
    game.startScene(5, false);
    state.starsEarned = [3, 2, 3, 2, 3, 0];
    clickFirstDifferences(game, 11);
    state.secondsLeft = 74;
    state.message = 'One last difference hiding in Alun-Alun…';
  } else {
    // hunt (cover) and any unknown name
    game.startScene(0, false);
    state.starsEarned = [0, 0, 0, 0, 0, 0];
    clickFirstDifferences(game, 7);
    state.secondsLeft = 134;
    state.message = '7 found — 5 still hiding in Pasar Senja!';
  }
  state.wrongMark = null;
  state.shakeSeconds = 0;
  return state;
}
