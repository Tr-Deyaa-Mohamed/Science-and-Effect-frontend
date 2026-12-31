function loadNavbar() {
    fetch('/include/navbar-include.html')
        .then(response => response.text())
        .then(data => {
            const target = document.getElementById('navbar-include');
            if (target) target.innerHTML = data;
        })
        .catch(error => console.error('خطأ في تحميل الـ Navbar:', error));
}

function loadFooter() {
    fetch('/include/footer-include.html')
        .then(response => response.text())
        .then(data => {
            const target = document.getElementById('footer-include');
            if (target) target.innerHTML = data;
        })
        .catch(error => console.error('خطأ في تحميل الـ Footer:', error));
}


function loadSiteLanguageController() {
    if (document.querySelector('script[data-site-language-controller]')) return;
    const script = document.createElement('script');
    script.src = '/assets/js/site-language.js';
    script.dataset.siteLanguageController = 'true';
    document.body.appendChild(script);
}
\n// زر الصعود لأعلى — يظهر بعد تجاوز جزء من الصفحة
function initBackToTop() {
    if (document.getElementById('se-back-to-top')) return;

    const button = document.createElement('button');
    button.id = 'se-back-to-top';
    button.type = 'button';
    button.className = 'se-back-to-top';
    button.setAttribute('aria-label', 'العودة إلى أعلى الصفحة');
    button.setAttribute('title', 'العودة إلى أعلى الصفحة');
    button.innerHTML = '<i class="bi bi-arrow-up" aria-hidden="true"></i>';
    document.body.appendChild(button);

    const toggleButton = () => {
        button.classList.toggle('is-visible', window.scrollY > 320);
    };

    window.addEventListener('scroll', toggleButton, { passive: true });
    toggleButton();

    button.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

window.addEventListener('DOMContentLoaded', () => {
    loadNavbar();
    loadFooter();\n    loadSiteLanguageController();
    initBackToTop();
});
