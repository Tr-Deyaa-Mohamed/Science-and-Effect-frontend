(() => {
  "use strict";
  const translations = {
    en: {
      language: "English", welcome: "Welcome back", subtitle: "Sign in to continue your learning journey",
      student: "Student", instructor: "Instructor", email: "Email address", emailPlaceholder: "Enter your email address",
      password: "Password", passwordPlaceholder: "Enter your password", forgot: "Forgot your password?",
      signIn: "Sign in", orContinue: "OR CONTINUE WITH", noAccount: "Don't have an account?",
      createAccount: "Create a new account", journey: "Your learning journey", starts: "starts here",
      platform: "An integrated learning platform that helps you develop your skills and gain new knowledge anytime, anywhere.",
      professional: "Professional courses", quality: "High-quality educational content from field experts",
      flexible: "Flexible learning", learnAnytime: "Learn anytime, anywhere, at your own pace",
      certificates: "Recognized certificates", career: "Earn certificates that support your professional path",
      rights: "© 2026 Science & Impact. All rights reserved.", privacy: "Privacy Policy",
      terms: "Terms & Conditions", support: "Technical Support"
    },
    ar: {
      language: "العربية", welcome: "مرحباً بك مجدداً", subtitle: "سجل الدخول لمتابعة رحلتك التعليمية",
      student: "طالب", instructor: "مدرب", email: "البريد الإلكتروني", emailPlaceholder: "ادخل البريد الإلكتروني",
      password: "كلمة المرور", passwordPlaceholder: "ادخل كلمة المرور", forgot: "هل نسيت كلمة السر؟",
      signIn: "تسجيل الدخول", orContinue: "أو تابع باستخدام", noAccount: "ليس لديك حساب؟",
      createAccount: "إنشاء حساب جديد", journey: "رحلتك نحو التعلم", starts: "تبدأ من هنا",
      platform: "منصة تعليمية متكاملة تساعدك على تطوير مهاراتك واكتساب معرفة جديدة في أي وقت ومن أي مكان.",
      professional: "كورسات احترافية", quality: "محتوى تعليمي عالي الجودة من خبراء المجال",
      flexible: "تعلم مرن", learnAnytime: "تعلم في أي وقت ومن أي مكان وبالسرعة التي تناسبك",
      certificates: "شهادات معتمدة", career: "احصل على شهادات تعزز مسارك المهني",
      rights: "© 2026 علماً وأثر. جميع الحقوق محفوظة.", privacy: "سياسة الخصوصية",
      terms: "الشروط والأحكام", support: "الدعم الفني"
    }
  };

  function applyLanguage(language) {
    const lang = translations[language] ? language : "ar";
    const t = translations[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.querySelectorAll("[data-current-language]").forEach(el => el.textContent = t.language);
    document.querySelectorAll("[data-language-option]").forEach(el => {
      const active = el.dataset.languageOption === lang;
      el.classList.toggle("active", active);
      el.setAttribute("aria-checked", String(active));
    });

    const setText = (selector, value) => document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
    const setAttr = (selector, attr, value) => document.querySelectorAll(selector).forEach(el => el.setAttribute(attr, value));

    setText(".title-form h3", t.welcome);
    setText(".title-form h5", t.subtitle);
    const roleButtons = document.querySelectorAll(".tab-option-login .nav-link");
    if (roleButtons[0]) roleButtons[0].innerHTML = '<i class="bi bi-person" aria-hidden="true"></i> ' + t.student;
    if (roleButtons[1]) roleButtons[1].innerHTML = '<i class="bi bi-mortarboard" aria-hidden="true"></i> ' + t.instructor;

    document.querySelectorAll(".tab-pane form").forEach(form => {
      const labels = form.querySelectorAll("label.form-label");
      const email = form.querySelector('input[type="email"]');
      const password = form.querySelector('input[type="password"]');
      if (labels[0]) labels[0].textContent = t.email;
      if (labels[1]) labels[1].textContent = t.password;
      if (email) email.placeholder = t.emailPlaceholder;
      if (password) password.placeholder = t.passwordPlaceholder;
      const forgot = form.querySelector(".form-text a");
      if (forgot) forgot.textContent = t.forgot;
      const submit = form.querySelector("a.btn-primary");
      if (submit) submit.innerHTML = '<i class="bi bi-box-arrow-in-right" aria-hidden="true"></i> ' + t.signIn;
    });

    const help = document.querySelectorAll(".tools-help-login");
    if (help[0]) help[0].querySelector("p").textContent = t.orContinue;
    if (help[1]) {
      help[1].querySelector("p").textContent = t.noAccount;
      const link = help[1].querySelector("a.btn-primary");
      if (link) link.innerHTML = '<i class="bi bi-person-plus-fill" aria-hidden="true"></i> ' + t.createAccount;
    }

    const contact = document.querySelector(".contact");
    if (contact) {
      const headings = contact.querySelectorAll("h3");
      if (headings[0]) headings[0].textContent = t.journey;
      if (headings[1]) headings[1].textContent = t.starts;
      const paragraph = contact.querySelector("p");
      if (paragraph) paragraph.textContent = t.platform;
    }
    const featureSections = document.querySelectorAll(".poster .po-a");
    const featureCopy = [[t.professional,t.quality],[t.flexible,t.learnAnytime],[t.certificates,t.career]];
    featureSections.forEach((section,index) => {
      const title = section.querySelector("h5");
      const paragraph = section.querySelector("p");
      if (title && featureCopy[index]) title.textContent = featureCopy[index][0];
      if (paragraph && featureCopy[index]) paragraph.textContent = featureCopy[index][1];
    });

    const footer = document.querySelector(".auth-legal-footer");
    if (footer) {
      const spans = footer.querySelectorAll("span");
      const links = footer.querySelectorAll("a");
      if (spans[0]) spans[0].textContent = t.rights;
      if (links[0]) links[0].textContent = t.privacy;
      if (links[1]) links[1].textContent = t.terms;
      if (links[2]) links[2].textContent = t.support;
    }
    document.title = lang === "ar" ? "تسجيل الدخول | علماً وأثر" : "Sign in | Science & Impact";
    try { localStorage.setItem("site-language", lang); } catch (_) {}
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-language-option]").forEach(button => {
      button.addEventListener("click", () => applyLanguage(button.dataset.languageOption));
    });
    let saved = "ar";
    try { saved = localStorage.getItem("site-language") || "ar"; } catch (_) {}
    applyLanguage(saved);
  });
})();