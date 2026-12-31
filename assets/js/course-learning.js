(() => {
  "use strict";

  const state = { data: null, activeLesson: null, expandedUnits: new Set(), query: "" };
  const $ = (selector, root = document) => root.querySelector(selector);
  const text = (selector, value) => { const node = $(selector); if (node) node.textContent = value == null || value === "" ? "—" : String(value); };
  const safeArray = value => Array.isArray(value) ? value : [];
  const lessonId = lesson => String(lesson && lesson.id != null ? lesson.id : "");

  function getLessons() {
    return safeArray(state.data && state.data.units).flatMap(unit =>
      safeArray(unit.lessons).map(lesson => ({ ...lesson, unitId: unit.id, unitTitle: unit.title }))
    );
  }

  function formatDuration(value) {
    if (value == null || value === "") return "المدة غير متاحة";
    if (typeof value === "string") return value;
    const seconds = Math.max(0, Number(value) || 0);
    const mins = Math.floor(seconds / 60);
    const hrs = Math.floor(mins / 60);
    return hrs ? hrs + " ساعة " + (mins % 60 ? (mins % 60) + " دقيقة" : "") : mins + " دقيقة";
  }

  function renderHeader(lesson) {
    text("[data-course-title]", state.data.courseTitle || "الكورس");
    text("[data-unit-title]", lesson && lesson.unitTitle || "الوحدة الحالية");
    text("[data-lesson-title]", lesson && lesson.title || "الدرس الحالي");
    const lessons = getLessons();
    const index = lessons.findIndex(item => lessonId(item) === lessonId(lesson));
    text("[data-lesson-count]", index >= 0 ? "الدرس " + (index + 1) + " من " + lessons.length : "الدرس —");
    text("[data-current-lesson-heading]", lesson && lesson.title || "عنوان الدرس");
    text("[data-instructor-name]", state.data.instructorName || "بيانات المدرب غير متاحة");
    text("[data-lesson-duration]", lesson ? formatDuration(lesson.duration || lesson.durationSeconds) : "المدة غير متاحة");
    text("[data-lesson-level]", state.data.level || "المستوى غير محدد");
    text("[data-lesson-description]", lesson && lesson.description || "لا يوجد وصف متاح لهذا الدرس حالياً.");
    const resources = safeArray(lesson && lesson.resources);
    text("[data-resource-count]", "(" + resources.length + ")");
    const questions = safeArray(lesson && lesson.questions);
    text("[data-question-count]", "(" + questions.length + ")");
    renderResources(resources);
    renderQuestions(questions);
  }

  function renderResources(resources) {
    const target = $("[data-resources]");
    if (!target) return;
    target.replaceChildren();
    if (!resources.length) {
      const p = document.createElement("p"); p.className = "learning-empty-copy"; p.textContent = "لا توجد ملفات مرفقة لهذا الدرس حالياً."; target.append(p); return;
    }
    resources.forEach(resource => {
      const a = document.createElement("a");
      a.className = "learning-resource";
      a.href = resource.url || "#";
      a.textContent = resource.title || resource.name || "ملف مرفق";
      if (resource.url) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      else { a.addEventListener("click", event => event.preventDefault()); }
      target.append(a);
    });
  }

  function renderQuestions(questions) {
    const target = $("[data-questions]");
    if (!target) return;
    target.replaceChildren();
    if (!questions.length) {
      const p = document.createElement("p"); p.className = "learning-empty-copy"; p.textContent = "لا توجد استفسارات معروضة حالياً."; target.append(p); return;
    }
    questions.forEach(question => {
      const item = document.createElement("article"); item.className = "learning-resource";
      const title = document.createElement("span"); title.textContent = question.title || question.question || "استفسار";
      item.append(title); target.append(item);
    });
  }

  function renderProgress() {
    const lessons = getLessons();
    const completed = lessons.filter(lesson => lesson.completed === true).length;
    const percent = lessons.length ? Math.round(completed / lessons.length * 100) : 0;
    const bar = $("[data-progress-fill]");
    const progress = $("[data-progressbar]");
    if (bar) bar.style.width = percent + "%";
    if (progress) progress.setAttribute("aria-valuenow", String(percent));
    text("[data-progress-label]", lessons.length ? completed + " من " + lessons.length + " درس مكتمل (" + percent + "%)" : "لا توجد بيانات تقدم بعد");
    text("[data-course-progress]", percent + "% منجز");
    text("[data-total-lessons]", lessons.length + " درس");
    text("[data-total-duration]", state.data.totalDuration || "المدة غير متاحة");
    const milestones = $("[data-milestones]");
    if (milestones) {
      const marks = milestones.querySelectorAll(".learning-milestone");
      marks.forEach((mark, index) => mark.classList.toggle("is-done", lessons.length > 0 && percent >= (index + 1) * 25));
    }
    text("[data-progress-note]", lessons.length ? "يتم احتساب التقدم من الدروس المكتملة المسجلة للكورس." : "سيتم تحديث تقدمك عند تحميل بيانات الدروس ومشاهداتك.");
  }

  function renderUnits() {
    const target = $("[data-units]");
    if (!target) return;
    target.replaceChildren();
    const units = safeArray(state.data.units);
    const filtered = units.map(unit => ({
      ...unit,
      lessons: safeArray(unit.lessons).filter(lesson => {
        const q = state.query.trim().toLocaleLowerCase();
        return !q || String(lesson.title || "").toLocaleLowerCase().includes(q);
      })
    })).filter(unit => unit.lessons.length || !state.query);
    if (!filtered.length) {
      const empty = document.createElement("div"); empty.className = "learning-empty-state";
      const icon = document.createElement("i"); icon.className = "bi bi-search";
      const title = document.createElement("strong"); title.textContent = "لا توجد نتائج مطابقة";
      const p = document.createElement("p"); p.textContent = "جرّب البحث بكلمات أخرى.";
      empty.append(icon, title, p); target.append(empty); return;
    }
    filtered.forEach((unit, index) => {
      const id = String(unit.id ?? index);
      const expanded = state.expandedUnits.has(id) || (!!state.activeLesson && String(state.activeLesson.unitId) === id);
      const section = document.createElement("section"); section.className = "learning-unit";
      const toggle = document.createElement("button"); toggle.type = "button"; toggle.className = "learning-unit__toggle";
      toggle.setAttribute("aria-expanded", String(expanded));
      const copy = document.createElement("span");
      const title = document.createElement("span"); title.className = "learning-unit__title";
      const icon = document.createElement("i"); icon.className = "bi bi-journal-bookmark";
      const name = document.createElement("span"); name.textContent = unit.title || "وحدة تعليمية";
      const meta = document.createElement("small"); meta.className = "learning-unit__meta";
      meta.textContent = unit.lessons.length + " دروس" + (unit.duration ? " · " + formatDuration(unit.duration) : "");
      name.append(meta); title.append(icon, name); copy.append(title);
      const chevron = document.createElement("i"); chevron.className = expanded ? "bi bi-chevron-up" : "bi bi-chevron-down";
      toggle.append(copy, chevron);
      const list = document.createElement("div"); list.className = "learning-unit__lessons"; list.hidden = !expanded;
      toggle.addEventListener("click", () => {
        if (state.expandedUnits.has(id)) state.expandedUnits.delete(id); else state.expandedUnits.add(id);
        renderUnits();
      });
      unit.lessons.forEach(lesson => {
        const button = document.createElement("button"); button.type = "button"; button.className = "learning-lesson";
        if (state.activeLesson && lessonId(state.activeLesson) === lessonId(lesson)) button.classList.add("is-current");
        const copy = document.createElement("span");
        const lessonName = document.createElement("span"); lessonName.className = "learning-lesson__name";
        const status = document.createElement("i"); status.className = lesson.completed ? "bi bi-check-circle-fill learning-lesson__status" : "bi bi-play-circle learning-lesson__status";
        const title = document.createElement("span"); title.textContent = lesson.title || "درس بدون عنوان";
        const duration = document.createElement("small"); duration.className = "learning-lesson__meta"; duration.textContent = formatDuration(lesson.duration || lesson.durationSeconds);
        title.append(duration); lessonName.append(status, title); copy.append(lessonName);
        const side = document.createElement("span"); side.className = "learning-lesson__meta"; side.textContent = lesson.completed ? "مكتمل" : "";
        button.append(copy, side);
        button.addEventListener("click", () => selectLesson(lesson));
        list.append(button);
      });
      section.append(toggle, list); target.append(section);
    });
  }

  function selectLesson(lesson) {
    state.activeLesson = lesson;
    renderHeader(lesson);
    renderUnits();
    const video = $("[data-video]");
    const empty = $("[data-player-empty]");
    if (video) {
      const source = lesson.videoUrl || lesson.video_url || "";
      if (source) {
        video.src = source; video.hidden = false; video.load();
        if (empty) empty.hidden = true;
      } else {
        video.removeAttribute("src"); video.load(); video.hidden = true;
        if (empty) empty.hidden = false;
      }
    }
    const lessons = getLessons();
    const index = lessons.findIndex(item => lessonId(item) === lessonId(lesson));
    const prev = $("[data-prev]"); const next = $("[data-next]");
    if (prev) prev.disabled = index <= 0;
    if (next) next.disabled = index < 0 || index >= lessons.length - 1;
    const complete = $("[data-complete]");
    if (complete) complete.disabled = lesson.completed === true || (!state.data.demoMode && !(window.courseLearningActions && typeof window.courseLearningActions.completeLesson === "function"));
  }

  function activateTab(name) {
    document.querySelectorAll("[data-tab]").forEach(button => {
      const active = button.dataset.tab === name;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll("[data-panel]").forEach(panel => {
      const active = panel.dataset.panel === name;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });
  }

  function bindEvents() {
    document.querySelectorAll("[data-tab]").forEach(button => button.addEventListener("click", () => activateTab(button.dataset.tab)));
    const search = $("[data-lesson-search]");
    if (search) search.addEventListener("input", () => { state.query = search.value; renderUnits(); });
    const prev = $("[data-prev]"); const next = $("[data-next]");
    if (prev) prev.addEventListener("click", () => moveLesson(-1));
    if (next) next.addEventListener("click", () => moveLesson(1));
    const bookmark = $("[data-bookmark]");
    if (bookmark) bookmark.addEventListener("click", () => {
      const pressed = bookmark.getAttribute("aria-pressed") !== "true";
      bookmark.setAttribute("aria-pressed", String(pressed));
      bookmark.innerHTML = pressed ? '<i class="bi bi-bookmark-fill"></i>' : '<i class="bi bi-bookmark"></i>';
    });
    const complete = $("[data-complete]");
    if (complete) complete.addEventListener("click", async () => {
      const action = window.courseLearningActions && window.courseLearningActions.completeLesson;
      if (!state.activeLesson) return;
      complete.disabled = true;
      try {
        if (!state.data.demoMode) {
          if (typeof action !== "function") throw new Error("إجراء إكمال الدرس غير مربوط");
          await action({ lessonId: state.activeLesson.id, courseId: state.data.courseId });
        }
        state.activeLesson.completed = true;
        renderUnits();
        renderProgress();
        complete.textContent = "تم إكمال الدرس";
        moveLesson(1);
      } catch (error) {
        complete.disabled = false;
        console.error("تعذر تسجيل إكمال الدرس:", error);
      }
    });
    const play = $("[data-play]");
    if (play) play.addEventListener("click", () => { const video = $("[data-video]"); if (video && video.src) video.play().catch(() => {}); });
  }

  function moveLesson(offset) {
    const lessons = getLessons();
    const index = lessons.findIndex(item => lessonId(item) === lessonId(state.activeLesson));
    const next = lessons[index + offset];
    if (next) selectLesson(next);
  }

  function init() {
    bindEvents();
    const payload = window.courseLearningData;
    if (!payload || !Array.isArray(payload.units)) {
      renderProgress();
      renderUnits();
      return;
    }
    state.data = payload;
    const lessons = getLessons();
    const active = lessons.find(lesson => lessonId(lesson) === String(payload.activeLessonId ?? "")) || lessons[0] || null;
    renderProgress();
    if (active) selectLesson(active); else renderUnits();
  }

  document.addEventListener("DOMContentLoaded", init);
})();