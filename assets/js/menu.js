const nav = document.querySelector('.site-nav');
const toggle = nav.querySelector('.menu-toggle');

function setMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

nav.classList.add('collapsible');
matchMedia('(max-width: 860px)').addEventListener('change', () => setMenu(false));
toggle.addEventListener('click', () => {
  const open = !nav.classList.contains('open');
  setMenu(open);
});

document.addEventListener('click', event => {
  if (!nav.contains(event.target) || event.target.closest('a')) setMenu(false);
});
nav.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
nav.addEventListener('focusout', event => {
  if (event.relatedTarget && !nav.contains(event.relatedTarget)) setMenu(false);
});
