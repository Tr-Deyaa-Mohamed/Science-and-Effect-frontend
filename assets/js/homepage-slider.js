(function () {
  'use strict';
  function initHomepageSlider() {
    const slider = document.querySelector('[data-se-slider]');
    if (!slider) return;
    const slides = Array.from(slider.querySelectorAll('.se-slide'));
    const dots = Array.from(slider.querySelectorAll('.se-slider__dots button'));
    const previous = slider.querySelector('[data-slider-prev]');
    const next = slider.querySelector('[data-slider-next]');
    const progress = slider.querySelector('.se-slider__progress span');
    if (slides.length < 2) return;

    let activeIndex = Math.max(0, slides.findIndex(slide => slide.classList.contains('is-active')));
    let timer = null;
    const delay = 6000;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function showSlide(index) {
      activeIndex = (index + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === activeIndex;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', String(!active));
      });
      dots.forEach((dot, i) => {
        const active = i === activeIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-current', String(active));
      });
      restartProgress();
    }

    function restartProgress() {
      if (!progress) return;
      progress.style.animation = 'none';
      void progress.offsetWidth;
      progress.style.animation = '';
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
      slider.classList.remove('is-playing');
    }

    function start() {
      stop();
      if (reducedMotion || document.hidden) return;
      slider.classList.add('is-playing');
      timer = window.setInterval(() => showSlide(activeIndex + 1), delay);
    }

    previous.addEventListener('click', () => { showSlide(activeIndex - 1); start(); });
    next.addEventListener('click', () => { showSlide(activeIndex + 1); start(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { showSlide(i); start(); }));
    slider.addEventListener('mouseenter', stop);
    slider.addEventListener('mouseleave', start);
    slider.addEventListener('focusin', stop);
    slider.addEventListener('focusout', event => {
      if (!slider.contains(event.relatedTarget)) start();
    });
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
    showSlide(activeIndex);
    start();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHomepageSlider, { once: true });
  } else {
    initHomepageSlider();
  }
})();