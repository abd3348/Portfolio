document.querySelectorAll('.prodiv, .experience-cards').forEach((track, index) => {
  const wrapper = document.createElement('div');
  wrapper.className = 'card-carousel';
  track.before(wrapper);
  wrapper.append(track);
  track.classList.add('card-track');
  track.id = 'card-track-' + index;
  track.tabIndex = 0;
  track.setAttribute('role', 'region');
  track.setAttribute('aria-label', index === 0 ? 'Qualifications cards' : 'Project cards');
  const controls = document.createElement('div');
  controls.className = 'carousel-controls';
  const buttons = [-1, 1].map(direction => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = direction < 0 ? '←' : '→';
    button.setAttribute('aria-label', direction < 0 ? 'Previous cards' : 'Next cards');
    button.setAttribute('aria-controls', track.id);
    button.addEventListener('click', () => move(direction));
    controls.append(button);
    return button;
  });
  wrapper.append(controls);
  function move(direction) {
    const step = track.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(track).gap);
    track.scrollBy({left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  function update() {
    const end = track.scrollWidth - track.clientWidth;
    controls.hidden = end <= 2;
    controls.style.display = end <= 2 ? 'none' : '';
    buttons[0].disabled = track.scrollLeft <= 2;
    buttons[1].disabled = track.scrollLeft >= end - 2;
  }
  track.addEventListener('scroll', update, {passive: true});
  track.addEventListener('keydown', event => {
    if (event.target === track && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  new ResizeObserver(update).observe(track);
  update();
});
