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

  showStep(1);
});