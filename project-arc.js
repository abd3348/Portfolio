(() => {
  const track = document.querySelector('.prodiv');
  if (!track || track.children.length < 2) return;
  const cards = [...track.children];
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const wrapper = document.createElement('div');
  wrapper.className = 'project-arc';
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-roledescription', 'carousel');
  wrapper.setAttribute('aria-label', 'Selected projects');
  track.before(wrapper); wrapper.append(track);
  track.classList.add('arc-track'); track.id = 'project-arc-track';
  const controls = document.createElement('div');
  controls.className = 'arc-controls';
  controls.innerHTML = '<p class="arc-position"></p><div class="arc-buttons"><button type="button" aria-label="Previous project" aria-controls="project-arc-track">←</button><button class="arc-play" type="button" aria-label="Pause automatic rotation">Pause <span aria-hidden="true">Ⅱ</span></button><button type="button" aria-label="Next project" aria-controls="project-arc-track">→</button></div><p class="arc-hint">Hover a card to explore</p>';
  wrapper.append(controls);
  const [previous, play, next] = controls.querySelectorAll('button');
  const position = controls.querySelector('.arc-position');
  let current = 0, hovered = false, focused = false, visible = false;
  let paused = preference.matches, timer, suppressClick = false, explicitMotion = false;
  function render() {
    const mobile = track.clientWidth < 960;
    const cardWidth = Math.min(mobile ? track.clientWidth - 56 : (track.clientWidth - 116) / 3, 332);
    const spacing = cardWidth + (mobile ? 32 : 46);
    cards.forEach((card, index) => {
      let distance = (index - current + cards.length) % cards.length;
      if (distance > cards.length / 2) distance -= cards.length;
      const shown = Math.abs(distance) <= 1;
      card.style.setProperty('--arc-x', distance * spacing + 'px');
      card.style.setProperty('--arc-y', Math.abs(distance) * 24 + 'px');
      card.style.setProperty('--arc-angle', distance * 3 + 'deg');
      card.style.setProperty('--arc-scale', distance === 0 ? '1' : '.97');
      card.style.setProperty('--arc-width', cardWidth + 'px');
      card.style.zIndex = String(5 - Math.abs(distance));
      card.classList.toggle('arc-center', distance === 0);
      card.classList.toggle('arc-hidden', !shown);
      card.inert = !shown;
      card.setAttribute('aria-label', (index + 1) + ' of ' + cards.length);
      card.setAttribute('role', 'group');
      card.setAttribute('aria-roledescription', 'slide');
    });
    position.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
    play.innerHTML = paused ? 'Play <span aria-hidden="true">▷</span>' : 'Pause <span aria-hidden="true">Ⅱ</span>';
    play.setAttribute('aria-label', paused ? 'Start automatic rotation' : 'Pause automatic rotation');
  }
  function schedule() {
    clearTimeout(timer);
    if (!paused && !hovered && !focused && visible && !document.hidden && (!preference.matches || explicitMotion)) {
      timer = setTimeout(() => move(1), 2600);
    }
  }
  function move(direction) { current = (current + direction + cards.length) % cards.length; render(); schedule(); }
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  play.addEventListener('click', () => { paused = !paused; explicitMotion = !paused; render(); schedule(); });
  // Hovering any visible card pauses the whole arc; focus does the same for keyboard users.
  cards.forEach(card => {
    card.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; schedule(); } });
    card.addEventListener('pointerleave', () => { hovered = false; schedule(); });
  });
  track.addEventListener('focusin', event => { focused = event.target.matches(':focus-visible'); schedule(); });
  track.addEventListener('focusout', event => { focused = track.contains(event.relatedTarget) && event.relatedTarget?.matches(':focus-visible'); schedule(); });
  track.addEventListener('keydown', event => {
    if (event.target.closest('a, button')) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); }
  });
  let touch;
  track.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') { touch = {x:event.clientX,y:event.clientY}; hovered = true; schedule(); } });
  track.addEventListener('pointerup', event => {
    if (!touch) return;
    const dx = event.clientX - touch.x, dy = event.clientY - touch.y;
    touch = null; hovered = false;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) { suppressClick = true; move(dx < 0 ? 1 : -1); setTimeout(() => { suppressClick = false; }, 350); }
    schedule();
  });
  track.addEventListener('pointercancel', () => { touch = null; hovered = false; schedule(); });
  track.addEventListener('click', event => { if (suppressClick) { event.preventDefault(); event.stopImmediatePropagation(); } }, true);
  document.addEventListener('visibilitychange', schedule);
  preference.addEventListener('change', () => { paused = preference.matches; render(); schedule(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; schedule(); }, {threshold:.12}).observe(track);
  } else { visible = true; }
  new ResizeObserver(render).observe(track);
  render(); schedule();
})();
