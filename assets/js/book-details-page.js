/* Page-specific enhancements; existing cart, wishlist and tab handlers remain untouched. */
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('.se-book-details-page');
  if (!root) return;

  // Keep tab buttons accessible and synchronize their selected state.
  root.querySelectorAll('.tab-btn').forEach((button) => {
    button.setAttribute('type', 'button');
    button.setAttribute('role', 'tab');
    button.setAttribute('aria-selected', button.classList.contains('active') ? 'true' : 'false');
    button.addEventListener('click', () => {
      root.querySelectorAll('.tab-btn').forEach((tab) => {
        tab.setAttribute('aria-selected', tab === button ? 'true' : 'false');
      });
    });
  });

  // Recommended-books carousel: Bootstrap controls remain the source of navigation.
  const carousel = root.querySelector('#carouselExample');
  if (carousel) {
    carousel.setAttribute('aria-label', 'الكتب المقترحة');
    carousel.querySelectorAll('.carousel-item').forEach((slide, index) => {
      slide.setAttribute('aria-label', `مجموعة الكتب ${index + 1}`);
    });
  }
});
