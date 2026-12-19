const form=document.getElementById('signup'), msg=document.getElementById('formMsg');

// Reuse the inline form so a visitor can sign up without losing their place.
const signupDialog = document.querySelector('dialog.signup');
if (signupDialog?.showModal) {
  const section = document.getElementById('notify');
  const content = section.querySelector('.wrap');
  document.querySelectorAll('a[href="#notify"]').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      signupDialog.prepend(content);
      signupDialog.showModal();
      form.EMAIL.focus();
    });
  });
  signupDialog.querySelector('.close-signup').addEventListener('click', () => signupDialog.close());
  signupDialog.addEventListener('close', () => section.append(content));
}

// Sends the signup to Mailchimp without leaving the page (Mailchimp's JSONP endpoint).
// If that can't load, the form falls back to Mailchimp's normal page in a new tab.
form.addEventListener('submit',e=>{
  const email=form.EMAIL.value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){e.preventDefault();msg.textContent='Please enter a valid email address.';form.EMAIL.focus();return;}
  e.preventDefault(); msg.textContent='Adding you to the list\u2026';
  const cb='mcCallback'+Date.now(), s=document.createElement('script');
  const params=new URLSearchParams(new FormData(form)); params.set('c',cb);
  let done=false;
  const finish=()=>{done=true;delete window[cb];s.remove();};
  window[cb]=data=>{
    finish();
    if(data&&data.result==='success'){form.reset();msg.textContent='You\u2019re on the list. Check your inbox to confirm your email.';}
    else{
      const t=String((data&&data.msg)||'').replace(/<[^>]*>/g,'').replace(/^\d+\s*-\s*/,'');
      msg.textContent=/already subscribed/i.test(t)?'You\u2019re already on the list. Thank you!':(t||'We couldn\u2019t add your email. Check the address and try again.');
    }
  };
  s.onerror=()=>{if(done)return;finish();msg.textContent='';form.submit();};
  s.src=form.action.replace('/subscribe/post?','/subscribe/post-json?')+'&'+params.toString();
  document.body.appendChild(s);
});
