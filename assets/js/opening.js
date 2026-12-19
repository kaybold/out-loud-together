const hands = document.querySelector('.hands');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

let openingVisible = false;

function syncOpening() {
  if (!openingVisible || document.hidden || !motion.matches || navigator.connection?.saveData) {
    hands.pause();
  } else {
    hands.play().catch(() => {}); // Leave the poster visible if autoplay is blocked.
  }
}

const openingObserver = new IntersectionObserver(([entry]) => {
  openingVisible = entry.intersectionRatio >= .5;
  syncOpening();
}, { threshold: .5 });

openingObserver.observe(hands);
motion.addEventListener('change', syncOpening);
document.addEventListener('visibilitychange', syncOpening);
