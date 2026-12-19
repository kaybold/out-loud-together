// The native summary handles touch, keyboard and opening without JavaScript.
const box = document.querySelector('.packaging');
const boxControl = box.querySelector('summary');
const reduceTilt = matchMedia('(prefers-reduced-motion: reduce)');

function resetTilt() {
  box.style.removeProperty('--pitch');
  box.style.removeProperty('--turn');
}

boxControl.addEventListener('pointermove', event => {
  if (box.open || reduceTilt.matches || event.pointerType !== 'mouse') return;
  const rect = boxControl.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;
  box.style.setProperty('--pitch', (11 + 30 * y) + 'deg');
  box.style.setProperty('--turn', (13 - 12 * x) + 'deg');
});
boxControl.addEventListener('pointerleave', resetTilt);
box.addEventListener('toggle', resetTilt);
reduceTilt.addEventListener('change', resetTilt);
