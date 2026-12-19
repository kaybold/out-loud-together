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
  previousStory.disabled = index <= 0;
  nextStory.disabled = index >= stories.length - 1;
  const position = (index + 1) + ' / ' + stories.length;
  if (storyPosition.textContent !== position) storyPosition.textContent = position;
}

previousStory.addEventListener('click', () => storyList.scrollBy(-storyList.clientWidth, 0));
nextStory.addEventListener('click', () => storyList.scrollBy(storyList.clientWidth, 0));
storyList.addEventListener('scroll', updateStories);
window.addEventListener('resize', updateStories);
storyControls.hidden = false;
updateStories();
