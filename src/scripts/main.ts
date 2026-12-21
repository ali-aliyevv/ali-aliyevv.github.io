// Starts everything, in the order the page needs it: decorations first (the language switch
// picks up their texts), then the effects, the features, the language, and the frame loop.
import { $ } from './core/dom';
import { HAS_IO, KK, RM, root } from './core/env';
import { onLang } from './core/i18n';
import { ambientTick, initAmbient, splitGiant } from './fx/ambient';
import { buildDecor } from './fx/decor';
import { initObservers } from './fx/observers';
import { glx, loadParticles } from './fx/particles';
import { initPointer } from './fx/pointer';
import { assistantLang, initAssistant } from './features/assistant';
import { initStory, updateStory } from './features/case-study';
import { checkCV } from './features/files';
import { initRepoCount } from './features/github';
import { initHero } from './features/hero';
import { initActionButtons, initKeyboard } from './features/keyboard';
import { initLanguage } from './features/language';
import { initMenu } from './features/menu';
import { activeSection, initNav, onScroll, setNav } from './features/nav';
import { initPalette } from './features/palette';
import { initResume } from './features/resume';
import { bindSoundButtons, initSoundEffects } from './features/sound';
import { initTerminal } from './features/terminal';
import { initTour, tourLang } from './features/tour';
import { weather } from './features/weather';
import { initZen, renderZen, zenOn } from './features/zen';

const t0 = performance.now();

// drop the intro once it has played, so printing (display:none and back) cannot replay it
const intro = $('.intro');
if (intro) {
  intro.addEventListener('animationend', (e) => {
    if (e.target === intro) intro.remove();
  });
  setTimeout(() => intro.remove(), 3200);
}
if (!RM && HAS_IO) root.classList.add('rv-on');

buildDecor();
// the particles form once the intro has lifted
loadParticles({ reducedMotion: RM, startAt: t0 + (RM ? 0 : 1100) });
initNav();
const cursorTick = initPointer();
initObservers();
initHero();
initSoundEffects();
checkCV();
initRepoCount();
initZen();
initPalette();
initTerminal();
initStory();
initTour();
initResume();
initKeyboard();
bindSoundButtons();
initActionButtons();
initAmbient();
initAssistant();

try {
  console.log('%cAli Aliyev', 'font:700 22px Unbounded,system-ui,sans-serif;color:#8fd3ff');
  console.log(`%cHi, curious developer. Press \` for the terminal or ${KK} for commands. Psst: sudo hire-ali`, 'font:13px ui-monospace,monospace;color:#9aa4ba');
} catch {
  /* no console */
}

initMenu();

// after every language switch, once the page text has been swapped
onLang(splitGiant);
onLang(() => {
  if (zenOn()) renderZen();
});
onLang(updateStory);
onLang(tourLang);
onLang(weather.render);
onLang(assistantLang);
initLanguage();

let lastScrollY = -1;
addEventListener('resize', () => {
  lastScrollY = -1;
  setNav();
});
function loop(now: number): void {
  requestAnimationFrame(loop);
  if (scrollY !== lastScrollY) {
    lastScrollY = scrollY;
    onScroll();
  }
  glx.tick(now, activeSection());
  cursorTick?.();
  ambientTick(now);
}
onScroll();
requestAnimationFrame(loop);
weather.init();
