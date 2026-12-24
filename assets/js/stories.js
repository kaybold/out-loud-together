// Keep the arrow buttons in sync with touch scrolling and keyboard focus.
const storyList = document.getElementById('story-list');
const storyControls = document.querySelector('.story-controls');
const [previousStory, nextStory] = storyControls.querySelectorAll('button');
const storyPosition = storyControls.querySelector('[role="status"]');
const stories = storyList.children;

function updateStories() {
  const distance = storyList.scrollWidth - storyList.clientWidth;
  const progress = distance ? storyList.scrollLeft / distance : 0;
  const index = Math.round(Math.min(1, Math.max(0, progress)) * (stories.length - 1));
  previousStory.setAttribute('aria-disabled', String(index <= 0));
  nextStory.setAttribute('aria-disabled', String(index >= stories.length - 1));
  const position = (index + 1) + ' of ' + stories.length;
  if (storyPosition.textContent !== position) storyPosition.textContent = position;
}

// Keep focus on the arrow when it reaches the end of the list.
for (const button of [previousStory, nextStory]) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    storyList.scrollBy(button === previousStory ? -storyList.clientWidth : storyList.clientWidth, 0);
  });
}
storyList.addEventListener('scroll', updateStories);
window.addEventListener('resize', updateStories);
storyControls.hidden = false;
updateStories();
