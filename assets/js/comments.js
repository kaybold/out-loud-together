const commentForm = document.querySelector('#comments form');
const send = commentForm.querySelector('button');
const feedback = document.getElementById('comment-status');
const fields = commentForm.querySelectorAll('[required]');

commentForm.noValidate = true;
for (const field of fields) {
  field.addEventListener('input', () => {
    field.removeAttribute('aria-invalid');
    document.getElementById(field.getAttribute('aria-describedby')).textContent = '';
  });
}

commentForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (send.hasAttribute('aria-disabled')) return;
  for (const field of fields) {
    if (!field.value.trim()) {
      field.setAttribute('aria-invalid', 'true');
      document.getElementById(field.getAttribute('aria-describedby')).textContent =
        field.name === 'Name' ? 'Enter your first name.' : 'Enter a comment.';
    }
  }
  const invalid = commentForm.querySelector('[aria-invalid]');
  if (invalid) {
    invalid.focus();
    return;
  }

  send.setAttribute('aria-disabled', 'true');
  feedback.textContent = 'Sending your comment…';
  try {
    const response = await fetch(commentForm.action, {
      method: 'POST',
      body: new FormData(commentForm),
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error('Comment submission failed');
    const restoreFocus = commentForm.contains(document.activeElement);
    commentForm.reset();
    commentForm.hidden = true;
    feedback.textContent = 'Thank you. We read every comment.';
    if (restoreFocus) feedback.focus();
  } catch {
    send.removeAttribute('aria-disabled');
    feedback.textContent = 'Your comment did not send. Please try again.';
  }
});
