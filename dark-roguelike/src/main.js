import { Game } from './core/Game.js';

// Use the actually visible mobile viewport (excluding Chrome's expanding/collapsing bars)
// so the 16:9 game frame and touch controls stay fully inside the screen.
const root = document.documentElement;
function syncVisibleViewport(){
  const viewport = window.visualViewport;
  const width = Math.max(1, Math.round(viewport?.width || window.innerWidth || 1));
  const height = Math.max(1, Math.round(viewport?.height || window.innerHeight || 1));
  const scale = Math.min(width / 1280, height / 720);
  root.style.setProperty('--visible-viewport-width', `${width}px`);
  root.style.setProperty('--visible-viewport-height', `${height}px`);
  root.style.setProperty('--game-frame-width', `${Math.floor(1280 * scale)}px`);
  root.style.setProperty('--game-frame-height', `${Math.floor(720 * scale)}px`);
}
syncVisibleViewport();
window.addEventListener('resize', syncVisibleViewport, { passive: true });
window.visualViewport?.addEventListener('resize', syncVisibleViewport, { passive: true });

const canvas = document.getElementById('game');
const game = new Game(canvas);
window.__ASHEN_VEIL__ = game;
