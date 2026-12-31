(() => {
  "use strict";
  const key = "site-language";
  const dict = {
    "الرئيسية":"Home","عن الأكاديمية":"About","عن علماً وأثر":"About Science & Impact","الكورسات":"Courses","المدربون":"Instructors","الكتب":"Books","المكتبة والكتب":"Library & Books","المدونة":"Blog","تواصل معنا":"Contact us","انضم لفريق التطوع":"Join our volunteer team","تسجيل الدخول":"Sign in","إنشاء حساب":"Create account","التنبيهات":"Notifications","سلة المشتريات":"Cart","المفضلة":"Wishlist",
    "استكشف الأكاديمية":"Explore the Academy","روابط تهمك":"Useful links","خليك قريب من كل جديد":"Stay up to date","تابع أخبار الكورسات والورش والفرص الجديدة من علماً وأثر.":"Follow courses, workshops and new opportunities from Science & Impact.","تواصل معنا عبر البريد":"Contact us by email","جميع الحقوق محفوظة © 2026 أكاديمية علماً وأثر":"All rights reserved © 2026 Science & Impact Academy","اترك علماً… اترك أثراً":"Leave knowledge… make an impact",
    "العودة للوحة التحكم":"Back to dashboard","معاينة تجريبية":"Demo preview","مسار الكورس: ":"Course path: ","الوحدة الحالية":"Current unit","الدرس الحالي":"Current lesson","الدرس ":"Lesson ","رحلتك التعليمية":"Your learning journey","محتوى الدورة ومسار التعلم":"Course content & learning path","ابحث في محتوى الدروس...":"Search lessons...","مشغل الدرس":"Lesson player","سيظهر فيديو الدرس هنا عند توفير رابط الفيديو من بيانات الكورس.":"The lesson video will appear here when a video URL is available.","تقدمك في الكورس":"Your course progress","لا توجد بيانات تقدم بعد":"No progress data yet","الدرس الحالي":"Current lesson","عن الدرس":"About lesson","الملفات والمصادر ":"Files & resources ","الأسئلة والاستفسارات ":"Questions & discussions ","ملاحظاتي الشخصية":"My notes","وصف الدرس":"Lesson description","لا يوجد وصف متاح لهذا الدرس حالياً.":"No description is available for this lesson yet.","لا توجد ملفات مرفقة لهذا الدرس حالياً.":"No files are attached to this lesson yet.","لا توجد استفسارات معروضة حالياً.":"No questions are displayed for this lesson yet.","حفظ الملاحظات يحتاج إلى ربط حساب الطالب بواجهة البيانات.":"Saving notes requires connecting the student account to the data service.","إكمال الدرس والانتقال للتالي":"Complete lesson and continue","الدرس السابق":"Previous lesson","الدرس التالي":"Next lesson","المستوى غير محدد":"Level not specified","المدة غير متاحة":"Duration unavailable","بيانات المدرب غير متاحة":"Instructor information unavailable",
    "مقدمة إلى تجربة المستخدم":"Introduction to user experience","مبادئ التفكير التصميمي":"Design thinking principles","أساسيات تصميم واجهة المستخدم":"User interface design fundamentals","تحليل احتياجات المستخدم":"Analyzing user needs","مبادئ التكوين والتخطيط":"Composition and layout principles","الألوان والخطوط في الواجهات":"Colors and typography in interfaces","تصميم المكونات التفاعلية":"Designing interactive components","تطبيق عملي على واجهة":"Practical interface exercise","مبادئ الحركة والانتقالات":"Motion and transition principles","إنشاء نموذج تفاعلي":"Creating an interactive prototype","اختبار النموذج وتحسينه":"Testing and improving the prototype","المشروع النهائي ومراجعة المهارات":"Final project and skills review",
    "الوحدة الأولى: مقدمة في تجربة المستخدم":"Unit 1: Introduction to user experience","الوحدة الثانية: أساسيات تصميم الواجهات (4 دروس)":"Unit 2: Interface design fundamentals (4 lessons)","الوحدة الثالثة: بناء النماذج التفاعلية":"Unit 3: Building interactive prototypes",
    "المقدمة":"Introduction","الدروس الأساسية":"Core lessons","المراجعة":"Review","الاختبار الأخير":"Final test","سيتم تحديث تقدمك عند تحميل بيانات الدروس ومشاهداتك.":"Your progress will update when lesson and viewing data loads."
  };
  let current = "ar";
  const translateText = value => {
    const trimmed = value.trim();
    if (!trimmed) return value;
    if (current === "en") {
      if (dict[trimmed]) return value.replace(trimmed, dict[trimmed]);
      for (const [ar,en] of Object.entries(dict)) if (trimmed.startsWith(ar) && ar.endsWith(" ")) return value.replace(ar,en);
      return value;
    }
    for (const [ar,en] of Object.entries(dict)) if (trimmed === en) return value.replace(en,ar);
    return value;
  };
  function translate(root=document) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => { const next=translateText(node.nodeValue); if(next!==node.nodeValue) node.nodeValue=next; });
    root.querySelectorAll?.("input[placeholder],textarea[placeholder],[title],[aria-label]").forEach(el=>{
      ["placeholder","title","aria-label"].forEach(attr=>{const v=el.getAttribute(attr);if(v){const n=translateText(v);if(n!==v)el.setAttribute(attr,n);}});
    });
  }
  function setLanguage(lang) {
    current = lang === "en" ? "en" : "ar";
    document.documentElement.lang=current; document.documentElement.dir=current==="ar"?"rtl":"ltr";
    document.body.classList.toggle("site-language-en",current==="en");
    translate();
    document.querySelectorAll("[data-site-language-label]").forEach(el=>el.textContent=current==="ar"?"العربية":"English");
    document.querySelectorAll("[data-site-language]").forEach(el=>{const active=el.dataset.siteLanguage===current;el.classList.toggle("active",active);el.setAttribute("aria-checked",String(active));});
    try{localStorage.setItem(key,current);}catch(_){}
    document.dispatchEvent(new CustomEvent("site:languagechange",{detail:{language:current}}));
  }
  document.addEventListener("click",event=>{
    const option=event.target.closest("[data-site-language],[data-language-option]");
    if(option){event.preventDefault();setLanguage(option.dataset.siteLanguage||option.dataset.languageOption);}
  });
  function initSiteLanguage(){
    let saved="ar";try{saved=localStorage.getItem(key)||"ar";}catch(_){}setLanguage(saved);
    const observer = new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => { if(node.nodeType===Node.ELEMENT_NODE) translate(node); })));
    observer.observe(document.body,{childList:true,subtree:true});
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",initSiteLanguage,{once:true});
  else initSiteLanguage();
  window.SiteLanguage={set:setLanguage,get:()=>current};
})();