document.addEventListener('DOMContentLoaded', () => {
  const cards = [...document.querySelectorAll('[data-volunteer-card]')];
  const choices = [...document.querySelectorAll('.vf-field-choice')];
  const step1 = document.querySelector('#fields');
  const step2 = document.querySelector('#vf-step-2');
  const step3 = document.querySelector('#vf-step-3');
  const success = document.querySelector('#vf-step-success');
  const form = document.querySelector('#vf-volunteer-form');
  const review = document.querySelector('#vf-review-content');
  const progress = document.querySelector('#vf-wizard-progress-bar');
  const indicators = [...document.querySelectorAll('[data-step-indicator]')];
  const error = document.querySelector('#vf-form-error');
  let currentStep = 1;

  document.querySelectorAll('.vf-details-toggle').forEach((button) => {
    button.addEventListener('click', () => {
      const panel = document.getElementById(button.getAttribute('aria-controls'));
      if (!panel) return;
      const opening = button.getAttribute('aria-expanded') !== 'true';
      button.setAttribute('aria-expanded', String(opening));
      panel.hidden = !opening;
      button.closest('.vf-card')?.classList.toggle('is-open', opening);
    });
  });

  cards.forEach((card) => {
    const input = card.querySelector('.vf-field-choice');
    card.addEventListener('click', (event) => {
      if (event.target.closest('button, a, input, label')) return;
      input.checked = !input.checked;
      syncCard(card, input);
    });
    input.addEventListener('change', () => syncCard(card, input));
  });

  function syncCard(card, input) {
    card.classList.toggle('is-selected', input.checked);
    input.setAttribute('aria-checked', String(input.checked));
  }

  function selectedFields() {
    return cards.filter(card => card.querySelector('.vf-field-choice').checked)
      .map(card => card.querySelector('h3').textContent.trim());
  }

  function showStep(step) {
    currentStep = step;
    step1.hidden = step !== 1;
    step2.hidden = step !== 2;
    step3.hidden = step !== 3;
    success.hidden = step !== 4;
    indicators.forEach((item, index) => {
      const number = index + 1;
      item.classList.toggle('is-active', number === step);
      item.classList.toggle('is-complete', number < step);
      item.setAttribute('aria-current', number === step ? 'step' : 'false');
    });
    if (progress) progress.style.width = step === 1 ? '0%' : step === 2 ? '50%' : '100%';
    const target = step === 1 ? step1 : step === 2 ? step2 : step === 3 ? step3 : success;
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('[data-wizard-back]').forEach(button => {
    button.addEventListener('click', () => showStep(currentStep === 3 ? 2 : 1));
  });

  const continueButton = document.createElement('button');
  continueButton.type = 'button';
  continueButton.className = 'vf-button vf-button-primary vf-continue-selection';
  continueButton.innerHTML = 'متابعة إلى الخطوة التالية <i class="bi bi-arrow-left" aria-hidden="true"></i>';
  const selectionActions = document.createElement('div');
  selectionActions.className = 'vf-step-actions vf-selection-actions';
  selectionActions.append(continueButton);
  step1.querySelector('.vf-container').append(selectionActions);

  continueButton.addEventListener('click', () => {
    if (!selectedFields().length) {
      let msg = step1.querySelector('.vf-selection-error');
      if (!msg) {
        msg = document.createElement('p');
        msg.className = 'vf-form-error vf-selection-error';
        msg.setAttribute('role', 'alert');
        selectionActions.before(msg);
      }
      msg.textContent = 'من فضلك اختر مجالاً تطوعياً واحداً على الأقل للمتابعة.';
      return;
    }
    step1.querySelector('.vf-selection-error')?.remove();
    showStep(2);
  });

  function readForm() {
    const data = {};
    new FormData(form).forEach((value, key) => {
      if (key !== 'cv' && typeof value === 'string') data[key] = value.trim();
    });
    return data;
  }

  function validForm() {
    if (!form.reportValidity()) return false;
    const phone = form.elements.phone.value.trim();
    if (phone.replace(/[\s()+-]/g, '').length < 7) {
      error.hidden = false;
      error.textContent = 'يرجى إدخال رقم هاتف صحيح.';
      form.elements.phone.focus();
      return false;
    }
    error.hidden = true;
    return true;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validForm()) return;
    renderReview();
    showStep(3);
  });

  function escapeHTML(value) {
    return String(value || '—').replace(/[&<>"']/g, char => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    })[char]);
  }

  function renderReview() {
    const data = readForm();
    const fields = selectedFields();
    const labels = {
      fullname:'الاسم بالكامل', email:'البريد الإلكتروني', phone:'رقم الهاتف / واتساب',
      birthdate:'تاريخ الميلاد', location:'المحافظة أو الدولة', education:'المؤهل الدراسي',
      gradyear:'سنة التخرج أو الفرقة الدراسية', status:'الحالة الحالية', bio:'نبذة مختصرة',
      skills:'المهارات والخبرات'
    };
    const rows = Object.entries(labels).map(([key,label]) =>
      '<div class="vf-review-row"><span>'+label+'</span><strong>'+escapeHTML(data[key])+'</strong></div>'
    ).join('');
    review.innerHTML =
      '<section class="vf-review-block"><h3>المجالات المختارة</h3><div class="vf-review-tags">'+
      fields.map(field => '<span>'+escapeHTML(field)+'</span>').join('')+
      '</div></section><section class="vf-review-block"><h3>البيانات الشخصية</h3><div class="vf-review-grid">'+rows+
      '</div></section><section class="vf-review-block"><h3>المرفقات</h3><p>'+
      escapeHTML(form.elements.cv.files[0]?.name || 'لم يتم إرفاق سيرة ذاتية')+'</p></section>';
  }

  document.querySelector('#vf-demo-submit').addEventListener('click', () => {
    const reference = 'PREVIEW-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    document.querySelector('#vf-demo-reference').textContent = reference;
    showStep(4);
  });

  document.querySelector('#vf-edit-after-preview').addEventListener('click', () => showStep(2));
  document.querySelectorAll('a[href="#fields"]').forEach(link => {
    link.addEventListener('click', () => {
      if (currentStep !== 1) showStep(1);
    });
  });


  // Monthly volunteer spotlight: demo slide content; original photos remain the same.
  const monthlySlides = [
    [
      ['عمر خالد الدسوقي','منسق تنظيم الفعاليات • 95 ساعة','رؤية الابتسامة على وجوه المستفيدين من الورش التعليمية أكبر دافع يجعلني أبذل كل طاقتي مع الفريق.','4.8','12 فعالية','⭐ متميز • إدارة الفعاليات'],
      ['فاطمة الزهراء محمود','مجال: التصميم والجرافيك • 120 ساعة تطوعية','التطوع مش مجرد تقديم مساعدة، لكنه رحلة حقيقية لترك أثر ملموس وتطوير مهاراتي في بيئة ملهمة.','4.9','18 مبادرة منجزة','🏅 المركز الأول • متطوع الشهر'],
      ['سارة أحمد عبدالله','كاتبة محتوى تعليمي • 88 ساعة','الكتابة لطلاب العلم شرف عظيم، وهنا وجدت المساحة الحقيقية لصناعة محتوى يثري العقول ويترك أثراً طيباً.','4.9','24 مادة علمية','⭐ متميز • صناعة المحتوى']
    ],
    [
      ['أحمد محمود علي','مسؤول تنسيق الفرق • 102 ساعة','العمل بروح الفريق علّمني أن التفاصيل الصغيرة تصنع فرقاً كبيراً في نجاح أي مبادرة.','4.8','15 مهمة','⭐ متميز • التنظيم والإدارة'],
      ['مريم حسن إبراهيم','مصممة جرافيك • 116 ساعة','كل تصميم فرصة لتوصيل فكرة نافعة وترك أثر جميل يصل إلى أشخاص أكثر.','5.0','21 تصميم','🏅 المركز الأول • متطوع الشهر'],
      ['يوسف محمد سامي','مطور واجهات • 91 ساعة','أجمل ما في التطوع أن خبرتك تتحول إلى فرصة تعلم ونفع حقيقي للآخرين.','4.9','9 مهام تقنية','⭐ متميز • البرمجة']
    ],
    [
      ['ندى أحمد مصطفى','مسؤولة تواصل • 98 ساعة','التواصل الحقيقي يبدأ بالاهتمام، وينمو بالتعاون والاحترام المتبادل.','4.9','17 متابعة','⭐ متميز • العلاقات والتواصل'],
      ['محمد إبراهيم حسن','سفير المبادرة • 124 ساعة','فخور أن أكون حلقة وصل تنقل رسالة العلم والأثر إلى مجتمعي.','5.0','6 فعاليات','🏅 المركز الأول • متطوع الشهر'],
      ['آية خالد محمود','صانعة محتوى • 86 ساعة','الكلمة الطيبة والمعلومة المفيدة قد تفتحان باباً جديداً لشخص يحتاج فرصة.','4.8','20 منشوراً','⭐ متميز • السوشيال ميديا']
    ],
    [
      ['كريم علي حسن','مصور فعاليات • 90 ساعة','توثيق لحظات التعلم يجعل أثرها ممتداً حتى بعد انتهاء الفعالية.','4.8','11 فعالية','⭐ متميز • التصوير'],
      ['رحمة سامح عادل','منسقة مبادرات • 119 ساعة','كل ساعة تطوع هي استثمار في مجتمع أكثر تعاوناً ووعياً.','4.9','16 مبادرة','🏅 المركز الأول • متطوع الشهر'],
      ['زياد أحمد فوزي','مسوق رقمي • 87 ساعة','سعيد بأن أساهم في وصول فرص التعلم إلى أشخاص لم يكونوا يعرفون بوجودها.','4.7','14 حملة','⭐ متميز • التسويق']
    ]
  ];
  const monthlyGrid = document.querySelector('#vf-monthly-grid');
  const monthlyDots = [...document.querySelectorAll('[data-monthly-slide]')];
  let monthlyIndex = 0;
  const monthlyImages = [
    'https://raw.githubusercontent.com/Tr-Deyaa-Mohamed/Science-and-Effect-frontend/main/assets/images/card/volun-001.jpeg',
    'https://raw.githubusercontent.com/Tr-Deyaa-Mohamed/Science-and-Effect-frontend/main/assets/images/card/volun-002.jpeg',
    'https://raw.githubusercontent.com/Tr-Deyaa-Mohamed/Science-and-Effect-frontend/main/assets/images/card/volun-003.jpeg'
  ];
  function renderMonthlySlide(index) {
    monthlyIndex = (index + monthlySlides.length) % monthlySlides.length;
    monthlyGrid.innerHTML = monthlySlides[monthlyIndex].map((person, i) => `
      <article class="vf-monthly-card ${i === 1 ? 'is-featured' : ''}">
        <div class="vf-monthly-photo"><img src="${monthlyImages[i]}" alt="صورة ${person[0]}" loading="lazy"></div>
        <span class="vf-monthly-role">${person[5]}</span><h3>${person[0]}</h3>
        <p class="vf-monthly-job">${person[1]}</p><blockquote>${person[2]}</blockquote>
        <div class="vf-monthly-stats"><span>${person[3]} <i class="bi bi-star-fill"></i></span><span>${person[4]} <i class="bi bi-stars"></i></span></div>
        ${i === 1 ? '<span class="vf-monthly-featured-cta">اقرأ قصتها كاملة <i class="bi bi-arrow-left"></i></span>' : ''}
      </article>`).join('');
    monthlyDots.forEach((dot, i) => dot.classList.toggle('is-active', i === monthlyIndex));
  }
  document.querySelector('#vf-monthly-prev')?.addEventListener('click', () => renderMonthlySlide(monthlyIndex - 1));
  document.querySelector('#vf-monthly-next')?.addEventListener('click', () => renderMonthlySlide(monthlyIndex + 1));
  monthlyDots.forEach(dot => dot.addEventListener('click', () => renderMonthlySlide(Number(dot.dataset.monthlySlide))));
  renderMonthlySlide(0);

  showStep(1);
});