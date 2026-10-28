(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const progress = document.createElement('div');
  progress.className = 'scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.append(progress);
  const top = document.createElement('button');
  top.type = 'button'; top.className = 'back-top'; top.textContent = '↑';
  top.setAttribute('aria-label', 'Back to top'); top.hidden = true;
  top.addEventListener('click', () => window.scrollTo({top: 0, behavior: reduced ? 'instant' : 'smooth'}));
  document.body.append(top);
  let queued = false;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
    top.hidden = scrollY < 500;
    queued = false;
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(updateScroll); } }, {passive:true});
  addEventListener('resize', updateScroll); updateScroll();
  if ('IntersectionObserver' in window) {
    if (!reduced) {
      const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('is-visible'); reveal.unobserve(entry.target); }
      }), {threshold: .08});
      document.querySelectorAll('.about-container, .experience-card, .skills-section, .reference-card').forEach(el => { el.classList.add('reveal-ready'); reveal.observe(el); });
    }
    const links = [...document.querySelectorAll('.nav-link-custom')];
    const active = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) links.forEach(link => {
        const selected = link.hash === '#' + entry.target.id;
        link.classList.toggle('active', selected);
        if (selected) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
      });
    }), {rootMargin:'-15% 0px -55% 0px'});
    links.forEach(link => { const section = document.querySelector(link.hash); if (section) active.observe(section); });
    links.forEach(link => link.addEventListener('click', () => {
      const menu = document.querySelector('#navbarMenu');
      if (window.bootstrap && menu) bootstrap.Collapse.getInstance(menu)?.hide();
    }));
  }
  const dialog = document.createElement('dialog');
  dialog.className = 'project-preview';
  dialog.setAttribute('aria-labelledby', 'preview-title');
  dialog.innerHTML = '<div class="preview-toolbar"><p id="preview-title"></p><button type="button" class="preview-close" aria-label="Close preview">×</button></div><img alt="">';
  document.body.append(dialog);
  let opener;
  dialog.querySelector('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  let previousOverflow;
  dialog.addEventListener('close', () => { document.body.style.overflow = previousOverflow; opener?.focus({preventScroll:true}); });
  document.querySelectorAll('.projectbody img').forEach(img => {
    img.tabIndex = 0; img.setAttribute('role', 'button');
    img.setAttribute('aria-label', 'Enlarge ' + img.alt);
    img.setAttribute('aria-haspopup', 'dialog');
    function open() {
      opener = img;
      dialog.querySelector('img').src = img.src;
      dialog.querySelector('img').alt = img.alt;
      dialog.querySelector('p').textContent = img.closest('.project-card').querySelector('h3').textContent;
      previousOverflow = document.body.style.overflow;
      dialog.showModal(); document.body.style.overflow = 'hidden';
    }
    img.addEventListener('click', open);
    img.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
  });
})();
