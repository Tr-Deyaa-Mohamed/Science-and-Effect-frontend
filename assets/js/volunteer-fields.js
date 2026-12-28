document.addEventListener('DOMContentLoaded', () => {
  const toggles = document.querySelectorAll('.vf-details-toggle');
  toggles.forEach((button) => {
    button.addEventListener('click', () => {
      const panelId = button.getAttribute('aria-controls');
      const panel = document.getElementById(panelId);
      if (!panel) return;
      const opening = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(opening));
      panel.hidden = !opening;
      const card = button.closest('.vf-card');
      if (card) card.classList.toggle('is-open', opening);
    });
  });
});