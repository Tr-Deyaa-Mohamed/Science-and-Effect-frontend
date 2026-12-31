/* بيانات عرض مؤقتة لواجهة مشاهدة الكورس — تستبدل لاحقاً باستجابة API */
window.courseLearningData = {
  demoMode: true,
  courseId: "demo-uiux-001",
  courseTitle: "أساسيات تصميم واجهة المستخدم",
  instructorName: "أ. كريم عبد العزيز",
  instructorAvatar: "/assets/images/instractor/2.jpg",
  level: "المستوى: أساسي",
  totalDuration: "4 ساعات",
  activeLessonId: "lesson-03",
  units: [
    { id: "unit-01", title: "الوحدة الأولى: مقدمة في تجربة المستخدم", duration: "45 دقيقة", lessons: [
      { id: "lesson-01", title: "مقدمة إلى تجربة المستخدم", duration: 720, completed: true, description: "نتعرف في هذا الدرس على مفهوم تجربة المستخدم وأهميتها في بناء المنتجات الرقمية، وكيف نفهم احتياجات المستخدم قبل البدء في التصميم.", resources: [{title:"ملخص مقدمة تجربة المستخدم",url:"#"}], questions: [{question:"ما الفرق بين UI و UX؟"}] },
      { id: "lesson-02", title: "مبادئ التفكير التصميمي", duration: 900, completed: true, description: "مقدمة إلى مراحل التفكير التصميمي وكيفية استخدامه لفهم المشكلة وصياغة حلول تتمحور حول المستخدم.", resources: [], questions: [] },
      { id: "lesson-03", title: "أساسيات تصميم واجهة المستخدم", duration: 1458, completed: false, description: "في هذا الدرس نستعرض المبادئ الأساسية لتصميم واجهات واضحة وسهلة الاستخدام، بداية من تنظيم العناصر والتسلسل البصري، وصولاً إلى اختيار الألوان والخطوط وبناء تجربة متناسقة.", resources: [{title:"ملف مبادئ تصميم الواجهات PDF",url:"#"}, {title:"ملحق أمثلة واجهات عملية",url:"#"}, {title:"مصادر وأدوات التصميم",url:"#"}], questions: Array.from({length:14},(_,i)=>({question:"سؤال تدريبي رقم "+(i+1)})) },
      { id: "lesson-04", title: "تحليل احتياجات المستخدم", duration: 930, completed: false, description: "طرق جمع وتحليل احتياجات المستخدمين وتحويلها إلى متطلبات واضحة قابلة للتنفيذ.", resources: [], questions: [] }
    ]},
    { id: "unit-02", title: "الوحدة الثانية: أساسيات تصميم الواجهات (4 دروس)", duration: "ساعة و35 دقيقة", lessons: [
      { id: "lesson-05", title: "مبادئ التكوين والتخطيط", duration: 1100, completed: false, description: "التعرف على الشبكات والمسافات والمحاذاة وكيفية بناء تخطيط متوازن للواجهة.", resources: [{title:"قالب شبكة تصميم الواجهة",url:"#"}], questions: [] },
      { id: "lesson-06", title: "الألوان والخطوط في الواجهات", duration: 860, completed: false, description: "اختيار لوحة ألوان مناسبة وتوظيف الخطوط والأحجام لتحقيق وضوح بصري أفضل.", resources: [], questions: [] },
      { id: "lesson-07", title: "تصميم المكونات التفاعلية", duration: 1200, completed: false, description: "تصميم الأزرار والحقول والقوائم وحالات التفاعل المختلفة.", resources: [], questions: [] },
      { id: "lesson-08", title: "تطبيق عملي على واجهة", duration: 1450, completed: false, description: "تطبيق المبادئ السابقة في تصميم واجهة متكاملة خطوة بخطوة.", resources: [], questions: [] }
    ]},
    { id: "unit-03", title: "الوحدة الثالثة: بناء النماذج التفاعلية", duration: "ساعة و40 دقيقة", lessons: [
      { id: "lesson-09", title: "مبادئ الحركة والانتقالات", duration: 900, completed: false, description: "استخدام الحركة والانتقالات لدعم فهم المستخدم دون تشتيته.", resources: [], questions: [] },
      { id: "lesson-10", title: "إنشاء نموذج تفاعلي", duration: 1300, completed: false, description: "بناء نموذج تفاعلي يوضح مسار الاستخدام الأساسي للمنتج.", resources: [], questions: [] },
      { id: "lesson-11", title: "اختبار النموذج وتحسينه", duration: 1150, completed: false, description: "اختبار النموذج وجمع الملاحظات ثم تحسين التصميم بناءً على النتائج.", resources: [], questions: [] },
      { id: "lesson-12", title: "المشروع النهائي ومراجعة المهارات", duration: 1500, completed: false, description: "مراجعة المهارات المكتسبة وتجهيز المشروع النهائي للتقييم.", resources: [], questions: [] }
    ]}
  ]
};