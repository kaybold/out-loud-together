const comments = document.getElementById('comments');
const commentForm = comments.querySelector('form');
const send = commentForm.querySelector('button');

commentForm.addEventListener('submit', async event => {
  event.preventDefault();
  send.disabled = true;
  send.textContent = 'Sending...';
  try {
    const response = await fetch(commentForm.action, {
      method: 'POST',
      body: new FormData(commentForm),
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error('Comment submission failed');
    comments.classList.add('sent');
    commentForm.reset();
    send.textContent = 'Sent';
  } catch {
    send.disabled = false;
    send.textContent = 'Send comment';
    alert('Sorry, your comment did not send. Please try again.');
  }
});
