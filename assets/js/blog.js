// Keep the complete archive in the HTML, including when scripts are disabled.
const search = document.querySelector('search');
const field = search.querySelector('input');
const clear = search.querySelector('button');
const feedback = document.getElementById('matches');
const categories = document.querySelectorAll('.cat');
const archive = document.querySelector('.archive');
const browse = document.querySelector('.browse');
const links = document.querySelectorAll('.cats a');

function words(text) {
  return text.toLowerCase().replace(/[’']/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function filterArchive() {
  const query = words(field.value);
  const terms = query.split(' ');
  const filtering = Boolean(query);
  const wasFiltering = archive.classList.contains('is-filtering');
  const previousTop = browse.getBoundingClientRect().top;
  archive.classList.toggle('is-filtering', filtering);
  let count = 0;
  for (const category of categories) {
    const heading = category.querySelector('h2').textContent;
    let visible = 0;
    for (const item of category.querySelectorAll('li')) {
      const text = words(heading + ' ' + item.textContent + ' ' + item.querySelector('a').getAttribute('href'));
      item.hidden = !terms.every(term => text.includes(term));
      if (!item.hidden) visible++;
    }
    category.hidden = !visible;
    count += visible;
  }
  clear.hidden = !field.value;
  feedback.textContent = !filtering ? '' : count
    ? count + (count === 1 ? ' story found' : ' stories found')
    : 'No stories found. Try a shorter search or choose a section above.';

  // Keep the search field in view as the illustrated stories leave or return.
  if (wasFiltering !== filtering) {
    const top = browse.getBoundingClientRect().top;
    const target = filtering ? 16 : previousTop;
    window.scrollBy({ top: top - target, behavior: 'instant' });
    markSection();
  }
}

function markSection() {
  for (const link of links) {
    if (link.hash === location.hash && !archive.classList.contains('is-filtering')) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function resetArchive() {
  field.value = '';
  filterArchive();
}

field.addEventListener('input', filterArchive);
clear.addEventListener('click', () => {
  resetArchive();
  field.focus();
});
document.querySelector('.cats').addEventListener('click', resetArchive);
window.addEventListener('hashchange', markSection);
search.hidden = false;
markSection();
filterArchive();

// Only animate on entry. Content stays visible without JS or an observer.
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrive');
      observer.unobserve(entry.target);
    }
  });
  categories.forEach(category => observer.observe(category));
}
