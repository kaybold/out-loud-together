// Real questions from the deck, shown in this order
const cards = [
  {theme:"Spark", num:"02", q:"Which of our inside jokes still makes you laugh, and how did it start?"},
  {theme:"Seen", num:"30", q:"What part of yourself are you still learning to accept?"},
  {theme:"Our Story", num:"20", q:"What challenge has taught us the most about who we are together?"},
  {theme:"Spark", num:"08", q:"What habit of mine have you picked up along the way?"},
  {theme:"Our Story", num:"25", q:"What is a risk you took for us that I may not fully know about?"}
];
// Share a question with your partner: phone share sheet (text, WhatsApp, etc.) or copy as a fallback
function shareQuestion(q){
  const url = 'https://outloudtogether.com/#draw';
  const text = `Ask me this: "${q}"\n\nA question from Out Loud Together, conversation cards for queer couples. Draw one yourself:`;
  const m = document.getElementById('shareMsg');
  if (navigator.share) {
    navigator.share({title:'A question for us', text, url}).catch(error => {
      if (error.name !== 'AbortError') m.textContent = 'Copy this: ' + q;
    });
  } else if (navigator.clipboard) {
    navigator.clipboard.writeText(text + ' ' + url).then(
      () => { m.textContent = 'Copied. Paste it in a text to your partner.'; },
      () => { m.textContent = 'Copy this: ' + q; });
  } else {
    m.textContent = 'Copy this: ' + q;
  }
}

const card = document.getElementById('card');
const draw = document.getElementById('drawBtn');
const share = document.getElementById('shareBtn');
let current = -1;

function drawCard() {
  current = (current + 1) % cards.length;
  const { theme, num, q } = cards[current];
  card.dataset.theme = theme;
  document.getElementById('card-status').textContent = `${theme}. ${q} Card ${num} of 105.`;
  card.innerHTML = `
    <span class="tag">${theme}</span>
    <span class="question">${q}</span>
    <span class="foot">${num} / 105</span>
    <span class="visually-hidden">Draw another card</span>`;
  draw.querySelector('span').textContent = 'Draw another card';
  document.getElementById('hint').hidden = true;
  share.hidden = false;
  document.getElementById('shareMsg').textContent = '';
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && card.animate) {
    card.animate([
      { transform: 'translate(12%, -6%) rotate(10deg) rotateY(-32deg)' },
      { transform: 'none' }
    ], { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)' });
  }
}

card.addEventListener('click', drawCard);
draw.addEventListener('click', () => {
  const firstDraw = current === -1;
  drawCard();
  // Only bring the deck into view when the cover is first turned over.
  if (firstDraw && document.activeElement === draw && card.getBoundingClientRect().bottom > window.innerHeight) {
    card.focus({ preventScroll: true });
    card.scrollIntoView({ block: 'center' });
  }
});
share.addEventListener('click', () => shareQuestion(cards[current].q));
card.disabled = false;
draw.hidden = false;
