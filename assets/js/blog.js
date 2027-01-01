document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('blogSearchForm');
  const input = document.getElementById('blogSearchInput');
  const filters = [...document.querySelectorAll('[data-blog-filter]')];
  const cards = [...document.querySelectorAll('[data-blog-card]')];
  const empty = document.getElementById('blogEmptyState');
  const count = document.getElementById('blogResultsCount');
  if (!form || !input || !cards.length) return;

  let activeFilter = 'all';
  const normalize = value => (value || '').toLocaleLowerCase('ar').trim();

  function applyFilters() {
    const query = normalize(input.value);
    let visible = 0;
    cards.forEach(card => {
      const matchesCategory = activeFilter === 'all' || card.dataset.category === activeFilter;
      const searchable = normalize(card.dataset.search + ' ' + card.textContent);
      const matchesQuery = !query || searchable.includes(query);
      const show = matchesCategory && matchesQuery;
      card.hidden = !show;
      if (show) visible++;
    });
    if (empty) empty.classList.toggle('is-visible', visible === 0);
    if (count) count.textContent = visible + ' نماذج للمعاينة';
  }

  filters.forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.blogFilter || 'all';
      filters.forEach(item => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });
      applyFilters();
    });
  });

  input.addEventListener('input', applyFilters);
  form.addEventListener('submit', event => {
    event.preventDefault();
    applyFilters();
  });
  applyFilters();
});