(() => {
  const track = document.querySelector('.prodiv');
  if (!track || track.children.length < 2) return;
  const cards = [...track.children], preference = matchMedia('(prefers-reduced-motion: reduce)');
  const wrapper = document.createElement('div');
  wrapper.className = 'project-arc';
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-roledescription', 'carousel');
  wrapper.setAttribute('aria-label', 'Selected projects');
  track.before(wrapper); wrapper.append(track);
  track.classList.add('arc-track'); track.id = 'project-arc-track';
  const controls = document.createElement('div');
  controls.className = 'arc-controls';
  controls.innerHTML = '<p class="arc-position"></p><div class="arc-buttons"><button type="button" aria-label="Previous project" aria-controls="project-arc-track">←</button><button class="arc-play" type="button"></button><button type="button" aria-label="Next project" aria-controls="project-arc-track">→</button></div><p class="arc-hint">Hover a card to explore</p>';
  wrapper.append(controls);
  const [previous, play, next] = controls.querySelectorAll('button'), position = controls.querySelector('.arc-position');
  let phase = 0, hovered = false, focused = false, visible = false, paused = preference.matches;
  let explicitMotion = false, frame = 0, lastTime = 0, spacing = 360, tween = null, touch = null, suppressClick = false, lastIndex = -1;
  const modulo = value => ((value % cards.length) + cards.length) % cards.length;
  cards.forEach((card, index) => {
    card.setAttribute('aria-label', (index + 1) + ' of ' + cards.length);
    card.setAttribute('role', 'group'); card.setAttribute('aria-roledescription', 'slide');
    card.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; wake(); } });
    card.addEventListener('pointerleave', () => { hovered = false; wake(); });
  });
  function render() {
    const nearest = modulo(Math.round(phase));
    cards.forEach((card, index) => {
      let distance = modulo(index - phase);
      if (distance > cards.length / 2) distance -= cards.length;
      const amount = Math.abs(distance), shown = amount < 1.82;
      card.style.setProperty('--arc-x', (distance * spacing).toFixed(2) + 'px');
      card.style.setProperty('--arc-y', (distance * distance * 24).toFixed(2) + 'px');
      card.style.setProperty('--arc-angle', (distance * 3).toFixed(3) + 'deg');
      card.style.setProperty('--arc-scale', (1 - Math.min(amount, 2) * .03).toFixed(4));
      card.style.setProperty('--arc-opacity', (Math.max(0, Math.min(1, (1.82 - amount) / .4)) * (1 - Math.min(amount, 1) * .08)).toFixed(3));
      card.style.zIndex = String(10 - Math.round(amount * 3));
      card.classList.toggle('arc-center', index === nearest);
      card.classList.toggle('arc-hidden', !shown); card.inert = !shown;
    });
    if (nearest !== lastIndex) {
      position.textContent = String(nearest + 1).padStart(2, '0') + ' / ' + String(cards.length).padStart(2, '0');
      lastIndex = nearest;
    }
  }
  function updatePlay() {
    play.innerHTML = paused ? 'Play <span aria-hidden="true">▷</span>' : 'Pause <span aria-hidden="true">Ⅱ</span>';
    play.setAttribute('aria-label', paused ? 'Start automatic rotation' : 'Pause automatic rotation');
  }
  function automatic() { return !paused && !hovered && !focused && !touch && visible && !document.hidden && (!preference.matches || explicitMotion); }
  function tick(time) {
    frame = 0;
    const delta = lastTime ? Math.min(time - lastTime, 64) : 0; lastTime = time;
    if (tween) {
      const t = Math.min(1, (time - tween.start) / 650);
      phase = tween.from + (tween.to - tween.from) * (1 - Math.pow(1 - t, 3));
      if (t === 1) tween = null;
    } else if (automatic()) phase += delta / 12000;
    render();
    if (tween || automatic()) frame = requestAnimationFrame(tick); else lastTime = 0;
  }
  function wake() { if (!frame && (tween || automatic())) { lastTime = 0; frame = requestAnimationFrame(tick); } }
  function move(direction) {
    const destination = direction > 0 ? Math.floor(phase + .05) + 1 : Math.ceil(phase - .05) - 1;
    if (preference.matches) { phase = destination; tween = null; render(); }
    else tween = {from:phase, to:destination, start:performance.now()};
    wake();
  }
  previous.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
  play.addEventListener('click', () => { paused = !paused; explicitMotion = !paused; updatePlay(); wake(); });
  track.addEventListener('focusin', event => { focused = event.target.matches(':focus-visible'); wake(); });
  track.addEventListener('focusout', event => { focused = track.contains(event.relatedTarget) && event.relatedTarget?.matches(':focus-visible'); wake(); });
  track.addEventListener('keydown', event => {
    if (event.target.closest('a, button')) return;
    if (['ArrowRight','ArrowLeft'].includes(event.key)) { event.preventDefault(); move(event.key === 'ArrowRight' ? 1 : -1); }
  });
  track.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') touch = {x:event.clientX,y:event.clientY}; });
  track.addEventListener('pointerup', event => {
    if (!touch) return;
    const dx = event.clientX - touch.x, dy = event.clientY - touch.y; touch = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
      suppressClick = true; move(dx < 0 ? 1 : -1); setTimeout(() => { suppressClick = false; }, 350);
    }
    wake();
  });
  track.addEventListener('pointercancel', () => { touch = null; wake(); });
  track.addEventListener('click', event => { if (suppressClick) { event.preventDefault(); event.stopImmediatePropagation(); } }, true);
  document.addEventListener('visibilitychange', wake);
  preference.addEventListener('change', () => { paused = preference.matches; explicitMotion = false; tween = null; updatePlay(); wake(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; wake(); }, {threshold:.05}).observe(track);
  else visible = true;
  function resize() {
    const mobile = track.clientWidth < 960;
    const width = Math.min(mobile ? track.clientWidth - 56 : (track.clientWidth - 116) / 3, 332);
    spacing = width + (mobile ? 32 : 46);
    cards.forEach(card => card.style.setProperty('--arc-width', width + 'px')); render();
  }
  new ResizeObserver(resize).observe(track); resize(); updatePlay(); wake();
})();
