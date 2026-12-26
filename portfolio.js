/* ===== Musaib Reyaz Portfolio (white & gold) ===== */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* Nav, progress bar, back-to-top */
  const nav = $('#nav'), toTop = $('#to-top'), bar = $('#progress');
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', scrollY > 40);
    toTop.classList.toggle('show', scrollY > 600);
    bar.style.width = (scrollY / (document.body.scrollHeight - innerHeight)) * 100 + '%';
  }, { passive: true });
  toTop.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

  /* Mobile menu */
  const burger = $('#burger'), menu = $('#menu');
  const closeMenu = () => { burger.classList.remove('open'); menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
  burger.onclick = () => { const o = menu.classList.toggle('open'); burger.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
  $$('#menu a').forEach(a => a.onclick = closeMenu);

  /* Active link highlight */
  const links = $$('#menu a');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  /* Scroll reveal, counters, skill bars */
  const countUp = el => {
    const n = +el.dataset.count, step = Math.max(1, Math.ceil(n / 60)); let v = 0;
    const t = setInterval(() => { v = Math.min(v + step, n); el.textContent = v + (n >= 100 ? '+' : ''); if (v >= n) clearInterval(t); }, 25);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    $$('[data-count]', e.target).forEach(countUp);
    $$('[data-level]', e.target).forEach(b => b.style.width = b.dataset.level + '%');
    io.unobserve(e.target);
  }), { threshold: 0.15 });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 0.08 + 's'; io.observe(el); });

  /* Contact form: sends to /api/contact (saves in MySQL + emails you) */
  const form = $('#contact-form'), note = $('#form-note');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button');
    btn.disabled = true; note.textContent = 'Sending…';
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: $('#f-name').value, email: $('#f-email').value,
          subject: $('#f-sub').value, message: $('#f-msg').value,
          website: $('#f-hp') ? $('#f-hp').value : ''
        })
      });
      const d = await res.json();
      if (d.success) { note.textContent = 'Message sent ✓ Thank you!'; form.reset(); }
      else note.textContent = d.error || 'Something went wrong. Please email me directly.';
    } catch { note.textContent = 'Network error. Please email me directly.'; }
    btn.disabled = false;
  });

  $('#year').textContent = new Date().getFullYear();
})();