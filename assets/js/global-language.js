(() => {
  "use strict";
  const KEY = "site-language";
  const labels = {
    ar: {
      home: "الرئيسية", about: "عن الأكاديمية", courses: "الكورسات",
      instructors: "المدربون", books: "الكتب", blog: "المدونة",
      contact: "تواصل معنا", volunteer: "🤝 انضم لفريق التطوع",
      notifications: "التنبيهات", cart: "سلة المشتريات",
      wishlist: "المفضلة", login: "تسجيل الدخول", register: "إنشاء حساب"
    },
    en: {
      home: "Home", about: "About", courses: "Courses",
      instructors: "Instructors", books: "Books", blog: "Blog",
      contact: "Contact us", volunteer: "🤝 Join the volunteer team",
      notifications: "Notifications", cart: "Cart",
      wishlist: "Wishlist", login: "Sign in", register: "Create account"
    }
  };
  const selectors = {
    home: '.se-navbar__links a[href="/index.html"]',
    about: 'a[href="/pages/about-academy.html"]',
    courses: 'a[href="/pages/courses.html"]',
    instructors: 'a[href="/pages/instructor.html"]',
    books: 'a[href="/pages/book.html"]',
    blog: 'a[href="/pages/Blog.html"]',
    contact: 'a[href="/pages/contact-us.html"]',
    volunteer: '.se-navbar__volunteer',
    notifications: 'a[href="/pages/notifications.html"]',
    cart: 'a[href="/pages/cart.html"]',
    wishlist: 'a[href="/pages/wishlist.html"]',
    login: '.se-navbar__auth a[href="/pages/login.html"]',
    register: '.se-navbar__auth a[href="/pages/register.html"]'
  };
  function apply(lang) {
    lang = lang === "en" ? "en" : "ar";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "en" ? "ltr" : "rtl";
    document.documentElement.dataset.siteLanguage = lang;
    document.querySelectorAll("[data-site-language]").forEach(button => {
      const active = button.dataset.siteLanguage === lang;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    Object.entries(selectors).forEach(([key, selector]) => {
      document.querySelectorAll(selector).forEach(el => {
        const icon = el.querySelector("i");
        const value = labels[lang][key];
        if (icon) {
          const emoji = key === "volunteer" ? "🤝 " : "";
          el.replaceChildren(icon, document.createTextNode(" " + emoji + value.replace(/^🤝 /, "")));
        } else el.textContent = value;
      });
    });
    document.querySelectorAll("[data-ar][data-en]").forEach(el => {
      el.textContent = el.dataset[lang];
    });
    document.querySelectorAll("[data-ar-placeholder][data-en-placeholder]").forEach(el => {
      el.placeholder = el.dataset[lang + "Placeholder"];
    });
    try { localStorage.setItem(KEY, lang); } catch (_) {}
  }
  function bind() {
    document.querySelectorAll("[data-site-language]").forEach(button => {
      if (button.dataset.languageBound) return;
      button.dataset.languageBound = "true";
      button.addEventListener("click", () => apply(button.dataset.siteLanguage));
    });
    let saved = "ar";
    try { saved = localStorage.getItem(KEY) || "ar"; } catch (_) {}
    apply(saved);
  }
  document.addEventListener("DOMContentLoaded", bind);
  document.addEventListener("se:navbar-ready", bind);
  if (document.readyState !== "loading") bind();
  window.SeLanguage = { apply, get: () => document.documentElement.lang || "ar" };
})();