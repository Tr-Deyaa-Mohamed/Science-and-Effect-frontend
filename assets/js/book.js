document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('booksGrid');
  if (!grid) return;

  const cards = Array.from(grid.querySelectorAll(':scope > .col'));
  const heroSearch = document.getElementById('bookHeroSearch');
  const sidebarSearch = document.getElementById('bookSidebarSearch');
  const heroForm = document.getElementById('bookHeroSearchForm');
  const categorySelect = document.getElementById('bookHeroCategory');
  const priceRange = document.getElementById('bookPriceRange');
  const sortSelect = document.getElementById('booksSort');
  const resultCount = document.getElementById('booksResultCount');
  const emptyState = document.getElementById('booksEmpty');
  let activeCategory = '';

  const normalized = value => (value || '').toLocaleLowerCase('ar').replace(/[أإآ]/g, 'ا').trim();
  const getText = card => normalized(card.innerText);
  const getPrice = card => {
    const match = card.innerText.match(/([\d٠-٩]+(?:[.,][\d٠-٩]+)?)\s*(?:ج\s*\.م|جنيه|ج\.م)/i);
    if (!match) return null;
    const digits = match[1].replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.');
    const value = Number(digits);
    return Number.isFinite(value) ? value : null;
  };
  const getRating = card => {
    const match = card.innerText.match(/([0-5](?:[.,][0-9])?)/);
    return match ? Number(match[1].replace(',', '.')) : null;
  };

  function applyFilters() {
    const query = normalized(heroSearch?.value || sidebarSearch?.value || '');
    const category = normalized(activeCategory || categorySelect?.value || '');
    const maxPrice = Number(priceRange?.value || 500);
    let visible = [];

    cards.forEach(card => {
      const text = getText(card);
      const price = getPrice(card);
      const categoryMatch = !category ||
        (category === 'برمجة' && /javascript|html|css|react|python|sql|برمج/.test(text)) ||
        (category === 'تصميم' && /photoshop|تصميم|جرافيك/.test(text)) ||
        (category === 'تطوير الذات' && /تطوير الذات|مهارات/.test(text)) ||
        (category === 'إدارة الأعمال' && /ادارة|اعمال/.test(text)) ||
        text.includes(category);
      const queryMatch = !query || text.includes(query);
      const priceMatch = price === null || price <= maxPrice;
      const show = categoryMatch && queryMatch && priceMatch;
      card.hidden = !show;
      if (show) visible.push(card);
    });

    const sort = sortSelect?.value || 'default';
    if (sort !== 'default') {
      visible.sort((a, b) => {
        if (sort === 'name') return a.innerText.localeCompare(b.innerText, 'ar');
        if (sort === 'price-low' || sort === 'price-high') {
          const pa = getPrice(a), pb = getPrice(b);
          if (pa === null) return 1;
          if (pb === null) return -1;
          return sort === 'price-low' ? pa - pb : pb - pa;
        }
        if (sort === 'rating') return (getRating(b) ?? -1) - (getRating(a) ?? -1);
        return 0;
      });
      visible.forEach(card => grid.appendChild(card));
    }

    if (resultCount) resultCount.textContent = `عرض ${visible.length} من ${cards.length} كتاباً`;
    if (emptyState) emptyState.style.display = visible.length ? 'none' : 'block';
  }

  heroForm?.addEventListener('submit', event => {
    event.preventDefault();
    if (sidebarSearch) sidebarSearch.value = heroSearch?.value || '';
    applyFilters();
  });
  heroSearch?.addEventListener('input', () => {
    if (sidebarSearch) sidebarSearch.value = heroSearch.value;
    applyFilters();
  });
  sidebarSearch?.addEventListener('input', () => {
    if (heroSearch) heroSearch.value = sidebarSearch.value;
    applyFilters();
  });
  categorySelect?.addEventListener('change', () => {
    activeCategory = categorySelect.value;
    applyFilters();
  });
  priceRange?.addEventListener('input', applyFilters);
  sortSelect?.addEventListener('change', applyFilters);

  document.querySelectorAll('[data-book-quick]').forEach(button => {
    button.addEventListener('click', () => {
      const term = button.dataset.bookQuick || '';
      if (heroSearch) heroSearch.value = term;
      if (sidebarSearch) sidebarSearch.value = term;
      activeCategory = '';
      if (categorySelect) categorySelect.value = '';
      applyFilters();
    });
  });

  document.querySelectorAll('.category-list li').forEach(item => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.category-list li').forEach(node => node.classList.remove('active'));
      item.classList.add('active');
      const label = item.innerText.trim();
      activeCategory = /برمجة|ويب/.test(label) ? 'برمجة' :
        /تصميم|جرافيك/.test(label) ? 'تصميم' :
        /تطوير الذات/.test(label) ? 'تطوير الذات' :
        /إدارة الأعمال/.test(label) ? 'إدارة الأعمال' : '';
      if (categorySelect) categorySelect.value = activeCategory;
      applyFilters();
    });
  });

  document.querySelectorAll('[data-books-view]').forEach(button => {
    button.addEventListener('click', () => {
      const view = button.dataset.booksView;
      grid.dataset.view = view;
      document.querySelectorAll('[data-books-view]').forEach(control => {
        const active = control === button;
        control.classList.toggle('is-active', active);
        control.setAttribute('aria-pressed', String(active));
      });
    });
  });

  grid.addEventListener('click', event => {
    const toggle = event.target.closest('.wishlist-toggle');
    if (!toggle) return;
    event.preventDefault();
    event.stopPropagation();
    toggle.classList.toggle('active');
    const icon = toggle.querySelector('i');
    if (icon) icon.className = toggle.classList.contains('active') ? 'bi bi-heart-fill' : 'bi bi-heart';
    toggle.setAttribute('aria-pressed', String(toggle.classList.contains('active')));
  });

  document.querySelector('.book-library-page .filter.btn')?.addEventListener('click', () => {
    if (heroSearch) heroSearch.value = '';
    if (sidebarSearch) sidebarSearch.value = '';
    if (categorySelect) categorySelect.value = '';
    if (priceRange) priceRange.value = priceRange.max;
    if (sortSelect) sortSelect.value = 'default';
    activeCategory = '';
    document.querySelectorAll('.category-list li').forEach((item, index) => item.classList.toggle('active', index === 0));
    applyFilters();
  });

  // The current catalog contains static placeholder entries; preserve their supplied content without inventing metadata.
  cards.forEach(card => {
    const title = card.querySelector('h6')?.innerText || '';
    const cover = card.querySelector('.book-cover-title');
    if (cover) cover.setAttribute('aria-label', `غلاف كتاب ${title}`);
    const heart = card.querySelector('.wishlist-toggle');
    if (heart) {
      heart.setAttribute('type', 'button');
      heart.setAttribute('aria-label', 'إضافة إلى المفضلة');
      heart.setAttribute('aria-pressed', 'false');
      heart.innerHTML = '<i class="bi bi-heart"></i>';
    }
  });
  applyFilters();
});