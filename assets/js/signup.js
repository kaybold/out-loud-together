const form = document.getElementById('signup');
const email = form.elements.EMAIL;
const msg = document.getElementById('formMsg');
const emailError = document.getElementById('email-error');
const subscribe = document.getElementById('mc-embedded-subscribe');

// Reuse the inline form so a visitor can sign up without losing their place.
const signupDialog = document.querySelector('dialog.signup');
if (signupDialog?.showModal) {
  const section = document.getElementById('notify');
  const content = section.querySelector('.wrap');
  let opener;
  document.querySelectorAll('a[href="#notify"]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      signupDialog.prepend(content);
      signupDialog.showModal();
      email.focus();
    });
  });
  signupDialog.querySelector('.close-signup').addEventListener('click', () => signupDialog.close());
  signupDialog.addEventListener('close', () => {
    section.append(content);
    opener.focus({ preventScroll: true });
  });
}

form.noValidate = true;
email.addEventListener('input', () => {
  email.removeAttribute('aria-invalid');
  emailError.textContent = '';
  msg.textContent = '';
});

// Use Mailchimp's regular form if its inline signup service is unavailable.
let useMailchimpPage = false;
form.addEventListener('submit', event => {
  if (!email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    event.preventDefault();
    email.setAttribute('aria-invalid', 'true');
    emailError.textContent = 'Enter an email address like you@example.com.';
    email.focus();
    return;
  }
  if (useMailchimpPage) return;
  event.preventDefault();
  if (email.readOnly) return;
  email.readOnly = true;
  subscribe.setAttribute('aria-disabled', 'true');
  msg.textContent = 'Adding you to the list…';

  const callback = 'mcCallback' + Date.now();
  const script = document.createElement('script');
  const params = new URLSearchParams(new FormData(form));
  params.set('c', callback);
  const timeout = setTimeout(fallback, 15000);

  function finish() {
    clearTimeout(timeout);
    delete window[callback];
    script.remove();
    email.readOnly = false;
    subscribe.removeAttribute('aria-disabled');
  }

  function fallback() {
    finish();
    useMailchimpPage = true;
    msg.textContent = 'We couldn’t confirm your signup here. Continue on Mailchimp in a new tab.';
    subscribe.textContent = 'Continue on Mailchimp (new tab)';
  }

  window[callback] = data => {
    finish();
    if (data?.result === 'success') {
      form.reset();
      msg.textContent = 'You’re on the list! Stay tuned for our launch on Amazon.';
    } else {
      const message = String(data?.msg || '').replace(/<[^>]*>/g, '').replace(/^\d+\s*-\s*/, '');
      msg.textContent = /already subscribed/i.test(message)
        ? 'You’re already on the list. Thank you!'
        : message || 'We couldn’t add your email. Check the address and try again.';
    }
  };
  script.onerror = fallback;
  script.src = form.action.replace('/subscribe/post?', '/subscribe/post-json?') + '&' + params;
  document.body.appendChild(script);
});
