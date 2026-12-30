/* Course details interactions. Dynamic course data must be injected by the connected backend. */
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    initCourseTabs();
    initInstructorCourses();
  });

  function initCourseTabs() {
    const buttons = Array.from(document.querySelectorAll(".course-tabs [data-tab]"));
    const panels = Array.from(document.querySelectorAll(".tab-content-section[id]"));
    if (!buttons.length || !panels.length) return;

    buttons.forEach((button) => {
      button.addEventListener("click", () => {
        const targetId = button.dataset.tab;
        const target = document.getElementById(targetId);
        if (!target) return;
        buttons.forEach((item) => {
          const active = item === button;
          item.classList.toggle("active", active);
          item.setAttribute("aria-selected", String(active));
        });
        panels.forEach((panel) => panel.classList.toggle("active", panel === target));
      });
    });
  }

  function initInstructorCourses() {
    const section = document.getElementById("other-instructor-courses");
    const track = document.getElementById("instructor-courses-track");
    if (!section || !track) return;

    const viewport = section.querySelector(".other-instructor-courses__viewport");
    const empty = section.querySelector(".other-instructor-courses__empty");
    const controls = section.querySelector(".other-instructor-courses__controls");
    const previous = section.querySelector("[data-course-prev]");
    const next = section.querySelector("[data-course-next]");

    // Expected server-provided shape:
    // window.courseDetailsData = { currentCourseId, instructorId, otherCourses: [...] }
    // No sample/static courses are fabricated when the backend data is absent.
    const payload = window.courseDetailsData;
    const currentId = payload && payload.currentCourseId != null ? String(payload.currentCourseId) : "";
    const instructorId = payload && payload.instructorId != null ? String(payload.instructorId) : "";
    const courses = Array.isArray(payload && payload.otherCourses) ? payload.otherCourses : [];

    const validCourses = courses.filter((course) =>
      course &&
      String(course.instructorId ?? "") === instructorId &&
      String(course.id ?? "") !== currentId &&
      (course.status === "published" || course.isPublished === true) &&
      course.available !== false &&
      course.title &&
      course.url &&
      course.image
    );

    if (!currentId || !instructorId || !validCourses.length) {
      if (viewport) viewport.hidden = true;
      if (controls) controls.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }

    const fragment = document.createDocumentFragment();
    validCourses.forEach((course) => {
      const link = document.createElement("a");
      link.className = "other-instructor-course-card";
      link.href = course.url;

      const image = document.createElement("img");
      image.src = course.image;
      image.alt = course.title;
      image.loading = "lazy";

      const body = document.createElement("div");
      body.className = "other-instructor-course-card__body";

      const title = document.createElement("h3");
      title.className = "other-instructor-course-card__title";
      title.textContent = course.title;

      const meta = document.createElement("div");
      meta.className = "other-instructor-course-card__meta";

      const price = document.createElement("span");
      price.className = "other-instructor-course-card__price";
      price.textContent = course.priceLabel || "";

      const rating = document.createElement("span");
      rating.textContent = course.rating != null ? String(course.rating) + " ★" : "";

      meta.append(price, rating);
      body.append(title, meta);
      link.append(image, body);
      fragment.append(link);
    });

    track.replaceChildren(fragment);
    if (empty) empty.hidden = true;
    if (viewport) viewport.hidden = false;
    if (controls) controls.hidden = validCourses.length < 2;

    const updateButtons = () => {
      const max = track.scrollWidth - track.clientWidth;
      const current = Math.abs(track.scrollLeft);
      if (previous) previous.disabled = max <= 2 || current <= 2;
      if (next) next.disabled = max <= 2 || current >= max - 2;
    };
    const move = (direction) => {
      const card = track.querySelector(".other-instructor-course-card");
      const distance = card ? card.getBoundingClientRect().width + 16 : track.clientWidth * .8;
      track.scrollBy({ left: direction * distance, behavior: "smooth" });
    };

    previous?.addEventListener("click", () => move(1));
    next?.addEventListener("click", () => move(-1));
    track.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);
    updateButtons();
  }
})();