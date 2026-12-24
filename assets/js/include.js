function loadNavbar() {
    fetch('/include/navbar-include.html') // تأكد من مسار ملف الـ Navbar الخاص بك
        .then(response => response.text())
        .then(data => {
            document.getElementById('navbar-include').innerHTML = data;
        })
        .catch(error => console.error('خطأ في تحميل الـ Navbar:', error));
}

// دالة جلب الـ Footer
function loadFooter() {
    fetch('/include/footer-include.html') // تأكد من اسم ومسار ملف الـ Footer بدقة
        .then(response => response.text())
        .then(data => {
            document.getElementById('footer-include').innerHTML = data;
        })
        .catch(error => console.error('خطأ في تحميل الـ Footer:', error));
}

// تشغيل الدالتين معاً بأمان عند تحميل الصفحة بالكامل
window.addEventListener('DOMContentLoaded', () => {
    loadNavbar();
    loadFooter();
});