(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = document.querySelector('.portrait-orbit');
  if (portrait) {
    portrait.classList.add('interactive-portrait');
    const toggle = document.createElement('button');
    toggle.type = 'button'; toggle.className = 'portrait-toggle';
    toggle.setAttribute('aria-label', 'Show profile links');
    toggle.setAttribute('aria-expanded', 'false');
    const photo = portrait.querySelector('img');
    photo.before(toggle); toggle.append(photo);
    portrait.insertAdjacentHTML('beforeend', `<svg class="portrait-lettering" viewBox="0 0 400 400" aria-hidden="true"><defs><path id="portrait-text-path" d="M 200,200 m -178,0 a 178,178 0 1,1 356,0 a 178,178 0 1,1 -356,0"/></defs><text><textPath href="#portrait-text-path" textLength="1118" lengthAdjust="spacing">ABDALLAH MDALAL · WEB DEVELOPER · C# &amp; ASP.NET CORE · </textPath></text></svg><div class="portrait-profile-links" id="portrait-profile-links" inert><a href="https://github.com/abd3348" target="_blank" rel="noopener noreferrer">GitHub ↗</a><a href="https://www.linkedin.com/in/abdallah-mdalal" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></div>`);
    const links = portrait.querySelector('.portrait-profile-links');
    toggle.setAttribute('aria-controls', links.id);
    let pinned = false;
    function show(value) {
      portrait.classList.toggle('portrait-active', value);
      links.inert = !value;
      toggle.setAttribute('aria-expanded', String(value));
      toggle.setAttribute('aria-label', value ? 'Hide profile links' : 'Show profile links');
    }
    toggle.addEventListener('click', () => { pinned = !pinned; show(pinned); });
    portrait.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(true); });
    portrait.addEventListener('pointerleave', () => {
      if (!pinned && !portrait.contains(document.activeElement)) show(false);
      portrait.style.setProperty('--portrait-x', '0deg');
      portrait.style.setProperty('--portrait-y', '0deg');
    });
    portrait.addEventListener('focusin', () => show(true));
    portrait.addEventListener('focusout', event => { if (!pinned && !portrait.contains(event.relatedTarget)) show(false); });
    portrait.addEventListener('keydown', event => { if (event.key === 'Escape') { pinned = false; show(false); toggle.focus(); show(false); } });
    let frame = 0, x = 0, y = 0;
    portrait.addEventListener('pointermove', event => {
      if (preference.matches || event.pointerType !== 'mouse') return;
      const rect = portrait.getBoundingClientRect();
      x = ((event.clientX - rect.left) / rect.width - .5) * 8;
      y = -((event.clientY - rect.top) / rect.height - .5) * 8;
      if (!frame) frame = requestAnimationFrame(() => {
        portrait.style.setProperty('--portrait-x', y + 'deg');
        portrait.style.setProperty('--portrait-y', x + 'deg'); frame = 0;
      });
    });
  }
  if (!('IntersectionObserver' in window) || preference.matches) return;
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('motion-visible');
      observer.unobserve(entry.target);
    }
  }), {threshold: .12, rootMargin: '0px 0px -35px 0px'});
  // A keyframe entrance also plays when the hero is already visible at page load.
  // Observing an above-the-fold element can otherwise reveal it before its first paint.
  document.querySelectorAll('.text1 > *, .hero-photo > *').forEach((el, index) => {
    el.classList.add('hero-entrance');
    el.style.setProperty('--entrance-delay', (100 + Math.min(index, 6) * 110) + 'ms');
  });
  const timeline = document.querySelector('.experience-timeline');
  if (timeline) {
    timeline.classList.add('timeline-motion');
    observer.observe(timeline);
    timeline.querySelectorAll('.experience-row').forEach((row, index) => {
      row.classList.add('motion-reveal');
      row.style.setProperty('--reveal-delay', Math.min(index * 120, 240) + 'ms');
      observer.observe(row);
    });
  }
  const groups = document.querySelectorAll('.about-content, .section-heading, .skills-section, .reference-card, .contact-banner, .projectbody > div');
  groups.forEach(group => {
    const items = [...group.children].filter(el => !['SCRIPT', 'BR'].includes(el.tagName));
    items.forEach((el, index) => {
      el.classList.add('motion-reveal');
      el.style.setProperty('--reveal-delay', Math.min(index * 65, 195) + 'ms');
      observer.observe(el);
    });
  });
  preference.addEventListener('change', event => {
    if (event.matches) { observer.disconnect(); document.querySelectorAll('.motion-reveal, .timeline-motion').forEach(el => el.classList.add('motion-visible')); }
  });
})();
