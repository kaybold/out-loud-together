const hands = document.querySelector('.hands');
const openingControl = document.querySelector('.opening-control');
const motion = matchMedia('(prefers-reduced-motion: no-preference)');

let openingVisible = false;
let manualPlayback = false;

function updateOpeningControl() {
  openingControl.classList.toggle('playing', !hands.paused);
  openingControl.textContent = hands.paused ? 'Play video' : 'Pause video';
}

function playOpening() {
  hands.play().catch(error => {
    // Scrolling away can interrupt an in-flight play request.
    if (error.name === 'AbortError') return;
    manualPlayback = true;
    hands.loop = false;
    updateOpeningControl();
  });
}

function syncOpening() {
  const auto = motion.matches && !navigator.connection?.saveData && !manualPlayback;
  const leavingAutoplay = hands.loop && !auto;
  hands.loop = auto;
  if (!openingVisible || document.hidden || leavingAutoplay) {
    hands.pause();
  } else if (auto) {
    playOpening();
  }
}

// A deliberate pause must survive scrolling away and switching tabs.
openingControl.hidden = false;
openingControl.addEventListener('click', () => {
  manualPlayback = true;
  hands.loop = false;
  if (hands.paused) playOpening();
  else hands.pause();
});
hands.addEventListener('play', updateOpeningControl);
hands.addEventListener('pause', updateOpeningControl);

const openingObserver = new IntersectionObserver(([entry]) => {
  openingVisible = entry.intersectionRatio >= .5;
  syncOpening();
}, { threshold: .5 });

openingObserver.observe(hands);
motion.addEventListener('change', syncOpening);
document.addEventListener('visibilitychange', syncOpening);
