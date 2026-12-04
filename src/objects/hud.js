import { TEXTS } from '../config/texts.js';
import { createOverlay, addTextElement, setOverlayHidden, removeOverlay } from './overlay.js';

const NO_VALUE = -1;
const NO_NAME = null;
const EMPTY_BAR_RATIO = 0;

function addBar(parent, className) {
  const bar = document.createElement('div');
  bar.className = `hud-bar ${className}`;
  const fill = document.createElement('div');
  fill.className = 'hud-bar-fill';
  bar.appendChild(fill);
  parent.appendChild(bar);
  return { bar, fill };
}

export function createHud(playerLabel) {
  const overlay = createOverlay('hud-overlay');
  const playerPanel = document.createElement('div');
  playerPanel.className = 'hud-panel';
  overlay.appendChild(playerPanel);
  addTextElement(playerPanel, 'span', 'hud-label', playerLabel);
  const { bar: playerBar, fill: playerFill } = addBar(playerPanel, 'hud-player-bar');

  const enemyPanel = document.createElement('div');
  enemyPanel.className = 'hud-panel hud-enemy-panel';
  overlay.appendChild(enemyPanel);
  const enemyNameElement = addTextElement(enemyPanel, 'span', 'hud-label', '');
  const { fill: enemyFill } = addBar(enemyPanel, 'hud-enemy-bar');
  setOverlayHidden(enemyPanel, true);

  return {
    overlay,
    playerBar,
    playerFill,
    enemyPanel,
    enemyNameElement,
    enemyFill,
    shownPlayerRatio: NO_VALUE,
    shownDamageFlash: false,
    shownEnemyRatio: NO_VALUE,
    shownEnemyName: NO_NAME,
  };
}

function setFillRatio(fill, ratio) {
  fill.style.setProperty('--life-ratio', String(ratio));
}

function updatePlayerBar(hud, playerRatio) {
  if (hud.shownPlayerRatio === playerRatio) {
    return;
  }
  hud.shownPlayerRatio = playerRatio;
  setFillRatio(hud.playerFill, playerRatio);
}

function updateDamageFlash(hud, damageFlash) {
  if (hud.shownDamageFlash === damageFlash) {
    return;
  }
  hud.shownDamageFlash = damageFlash;
  hud.playerBar.classList.toggle('hud-bar-hit', damageFlash);
}

function updateEnemyName(hud, enemyName) {
  if (hud.shownEnemyName === enemyName) {
    return;
  }
  hud.shownEnemyName = enemyName;
  hud.enemyNameElement.textContent = enemyName ?? '';
  setOverlayHidden(hud.enemyPanel, enemyName === NO_NAME);
}

function updateEnemyBar(hud, enemyRatio) {
  if (hud.shownEnemyRatio === enemyRatio) {
    return;
  }
  hud.shownEnemyRatio = enemyRatio;
  setFillRatio(hud.enemyFill, enemyRatio);
}

export function updateHud(hud, hudState) {
  updatePlayerBar(hud, hudState.playerLifeRatio);
  updateDamageFlash(hud, hudState.playerDamageFlash);
  updateEnemyName(hud, TEXTS[hudState.enemyNameKey] ?? NO_NAME);
  updateEnemyBar(hud, hudState.enemyLifeRatio ?? EMPTY_BAR_RATIO);
}

export function removeHud(hud) {
  removeOverlay(hud.overlay);
}
