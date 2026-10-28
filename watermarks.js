document.querySelectorAll('.main1, .about-section, #projects, #experience, .main3, #skills, #references, #ContactMe').forEach(section => {
  section.classList.add('se-watermarked');
  const mark = document.createElement('span');
  mark.className = 'se-watermark';
  mark.textContent = 'SE';
  mark.setAttribute('aria-hidden', 'true');
  section.prepend(mark);
});
