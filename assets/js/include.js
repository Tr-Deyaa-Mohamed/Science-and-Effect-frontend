function loadNavbar() {
    fetch('/include/navbar-include.html')
        .then(response => response.text())
        .then(data => {
            const target = document.getElementById('navbar-include');
            if (target) target.innerHTML = data;
            document.dispatchEvent(new Event("se:navbar-ready"));
            if (!document.querySelector("link[data-global-language-style]")) {
                const style = document.createElement("link");
                style.rel = "stylesheet"; style.href = "/assets/css/global-language.css";
                style.dataset.globalLanguageStyle = "true"; document.head.appendChild(style);
            }
            if (!document.querySelector("script[data-global-language-script]")) {
                const script = document.createElement("script");
                script.src = "/assets/js/global-language.js"; script.defer = true;
                script.dataset.globalLanguageScript = "true"; document.body.appendChild(script);
            }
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

// زر الصعود لأعلى — يظهر بعد تجاوز جزء من الصفحة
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
    loadFooter();
    initBackToTop();
});
