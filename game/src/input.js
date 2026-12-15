// PASAR KEMBAR — Twin Market: mouse, touch and keyboard input. Clicking either twin panel
// guesses a difference; the HINT button and level cards are clickable too. Keyboard: H hint,
// R restart scene, 1-6 jump to a scene, arrow keys move the aim reticle between/within the
// panels and Enter (or Space) clicks where it points. Everything funnels into the same
// clickPanel handler the autopilot uses.
import { FIELD, PANEL } from './config.js';
import { HINT_BUTTON_RECT, WIN_BUTTON_RECT, levelCardRect } from './render.js';
import { PHASE_PLAYING, PHASE_TIME_UP, PHASE_WON } from './world.js';

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height;
}

/** Which twin panel a logical point falls in, and where inside it; null outside both. */
export function panelPointAt(x, y) {
  if (y < PANEL.top || y > PANEL.top + PANEL.height) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.width) return { panel: 0, x: x - PANEL.leftX, y: y - PANEL.top };
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.width) return { panel: 1, x: x - PANEL.rightX, y: y - PANEL.top };
  return null;
}

export function createInput(canvas, game, renderer, announce) {
  const state = game.state;

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const px = (event.clientX - rect.left) * scaleX;
    const py = (event.clientY - rect.top) * scaleY;
    return {
      x: (px - renderer.view.x) / renderer.view.scale,
      y: (py - renderer.view.y) / renderer.view.scale,
    };
  }

  function handlePointer(event) {
    const point = toLogical(event);
    if (point.x < 0 || point.y < 0 || point.x > FIELD.width || point.y > FIELD.height) return;
    state.aim.visible = false;
    if (inside(HINT_BUTTON_RECT, point.x, point.y)) {
      const hinted = game.useHint();
      announce(hinted ? `Hint ring shown. ${state.hintsLeft} hints left.` : 'No hints left.');
      return;
    }
    for (let i = 0; i < 6; i += 1) {
      if (inside(levelCardRect(i), point.x, point.y)) {
        game.startScene(i, true);
        announce(state.message);
        return;
      }
    }
    if (state.phase === PHASE_WON && inside(WIN_BUTTON_RECT, point.x, point.y)) {
      if (state.lastWin && state.lastWin.isLastScene) game.startScene(0, false);
      else game.nextScene();
      announce(state.message);
      return;
    }
    if (state.phase === PHASE_TIME_UP && inside(WIN_BUTTON_RECT, point.x, point.y)) {
      game.restartScene();
      announce(state.message);
      return;
    }
    const panelPoint = panelPointAt(point.x, point.y);
    if (panelPoint && state.phase === PHASE_PLAYING) {
      game.clickPanel(panelPoint.panel, panelPoint.x, panelPoint.y);
      announce(state.message);
    }
  }

  function moveAim(dx, dy) {
    const aim = state.aim;
    aim.visible = true;
    aim.x += dx;
    aim.y = Math.max(18, Math.min(PANEL.height - 18, aim.y + dy));
    if (aim.x > PANEL.width - 14 && aim.panel === 0) {
      aim.panel = 1;
      aim.x = 16;
    } else if (aim.x < 14 && aim.panel === 1) {
      aim.panel = 0;
      aim.x = PANEL.width - 16;
    }
    aim.x = Math.max(14, Math.min(PANEL.width - 14, aim.x));
  }

  function handleKey(event) {
    const code = event.code;
    if (code === 'KeyH') {
      const hinted = game.useHint();
      announce(hinted ? `Hint ring shown. ${state.hintsLeft} hints left.` : 'No hints left.');
    } else if (code === 'KeyR') {
      game.restartScene();
      announce(state.message);
    } else if (/^Digit[1-6]$/.test(code)) {
      game.startScene(Number(code.slice(5)) - 1, true);
      announce(state.message);
    } else if (code === 'ArrowLeft') moveAim(event.shiftKey ? -8 : -26, 0);
    else if (code === 'ArrowRight') moveAim(event.shiftKey ? 8 : 26, 0);
    else if (code === 'ArrowUp') moveAim(0, event.shiftKey ? -8 : -26);
    else if (code === 'ArrowDown') moveAim(0, event.shiftKey ? 8 : 26);
    else if (code === 'Enter' || code === 'Space') {
      if (state.phase === PHASE_WON) {
        if (state.lastWin && state.lastWin.isLastScene) game.startScene(0, false);
        else game.nextScene();
      } else if (state.phase === PHASE_TIME_UP) game.restartScene();
      else if (state.aim.visible) game.clickPanel(state.aim.panel, state.aim.x, state.aim.y);
      announce(state.message);
    } else return;
    event.preventDefault();
  }

  canvas.addEventListener('pointerdown', handlePointer);
  window.addEventListener('keydown', handleKey);
  return { panelPointAt };
}
