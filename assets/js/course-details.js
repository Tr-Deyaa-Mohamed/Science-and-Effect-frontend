/* Course details page interactions and temporary demo catalog.
   Replace window.courseDetailsData with API data when the backend is ready. */
(() => {
  "use strict";

  const DEMO_COURSE_DATA = {
    currentCourseId: "ai-beginners-01",
    instructorId: "instructor-deyaa-01",
    otherCourses: [
      {
        id: "photoshop-basics-02", instructorId: "instructor-deyaa-01",
        status: "published", available: true,
        title: "الفوتوشوب للمبتدئين", instructorName: "أ. ضياء محمد",
        priceLabel: "209 جنيه", rating: "4.8",
        image: "/assets/images/card/1.jpg", url: "course-details.html?course=photoshop-basics-02"
      },
      {
        id: "excel-practical-03", instructorId: "instructor-deyaa-01",
        status: "published", available: true,
        title: "إكسيل من الصفر", instructorName: "أ. ضياء محمد",
        priceLabel: "159 جنيه", rating: "4.9",
        image: "/assets/images/card/2.jpg", url: "course-details.html?course=excel-practical-03"
      },
      {
        id: "web-development-04", instructorId: "instructor-deyaa-01",
        status: "published", available: true,
        title: "تصميم وتطوير المواقع", instructorName: "أ. ضياء محمد",
        priceLabel: "179 جنيه", rating: "4.7",
        image: "/assets/images/card/3.png", url: "course-details.html?course=web-development-04"
      }
    ]
  };

  document.addEventListener("DOMContentLoaded", () => {
    initCourseTabs();
    initInstructorCourses();
    initShareLinks();
  });

  function initCourseTabs() {
    const buttons = Array.from(document.querySelectorAll(".course-tabs [data-tab]"));
    const panels = Array.from(document.querySelectorAll(".tab-content-section[id]"));
    if (!buttons.length || !panels.length) return;

    buttons.forEach((button) => {
      button.setAttribute("role", "tab");
      button.setAttribute("aria-selected", String(button.classList.contains("active")));
      button.addEventListener("click", () => {
        const target = document.getElementById(button.dataset.tab);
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

    // API payload can replace this temporary dataset without changing the UI.
    const payload = window.courseDetailsData || DEMO_COURSE_DATA;
    const currentId = String(payload.currentCourseId ?? "");
    const instructorId = String(payload.instructorId ?? "");
    const courses = Array.isArray(payload.otherCourses) ? payload.otherCourses : [];

    const validCourses = courses.filter((course) =>
      course &&
      String(course.instructorId ?? "") === instructorId &&
      String(course.id ?? "") !== currentId &&
      (course.status === "published" || course.isPublished === true) &&
      course.available !== false &&
      course.title && course.url && course.image
    );

    if (!validCourses.length) {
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
      link.setAttribute("aria-label", "عرض كورس " + course.title);

      const image = document.createElement("img");
      image.src = course.image;
      image.alt = course.title;
      image.loading = "lazy";

      const body = document.createElement("div");
      body.className = "other-instructor-course-card__body";

      const title = document.createElement("h3");
      title.className = "other-instructor-course-card__title";
      title.textContent = course.title;

      const instructor = document.createElement("p");
      instructor.className = "other-instructor-course-card__instructor";
      instructor.textContent = course.instructorName || "أ. ضياء محمد";

      const meta = document.createElement("div");
      meta.className = "other-instructor-course-card__meta";

      const price = document.createElement("span");
      price.className = "other-instructor-course-card__price";
      price.textContent = course.priceLabel || "";

      const rating = document.createElement("span");
      rating.className = "other-instructor-course-card__rating";
      rating.textContent = course.rating != null ? course.rating + " ★" : "";

      meta.append(price, rating);
      body.append(title, instructor, meta);
      link.append(image, body);
      fragment.append(link);
    });

    track.replaceChildren(fragment);
    if (empty) empty.hidden = true;
    if (viewport) viewport.hidden = false;
    if (controls) controls.hidden = validCourses.length < 2;

    const updateButtons = () => {
      const max = track.scrollWidth - track.clientWidth;
      const current = track.scrollLeft;
      if (previous) previous.disabled = current <= 2;
      if (next) next.disabled = current >= max - 2 || max <= 2;
    };
    const move = (direction) => {
      const card = track.querySelector(".other-instructor-course-card");
      const distance = card ? card.getBoundingClientRect().width + 16 : track.clientWidth * .8;
      track.scrollBy({ left: direction * distance, behavior: "smooth" });
    };

    previous?.addEventListener("click", () => move(-1));
    next?.addEventListener("click", () => move(1));
    track.addEventListener("scroll", updateButtons, { passive: true });
    window.addEventListener("resize", updateButtons);
    updateButtons();
  }

  function initShareLinks() {
    const shareUrl = encodeURIComponent(window.location.href);
    const shareText = encodeURIComponent(document.querySelector(".hero-title")?.textContent || "كورس من علماً وأثر");
    document.querySelectorAll(".share-widget .share-icon").forEach((link) => {
      const icon = link.querySelector("i");
      if (!icon) return;
      if (icon.classList.contains("bi-link")) {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          if (navigator.clipboard?.writeText) navigator.clipboard.writeText(window.location.href);
        });
      } else if (icon.classList.contains("bi-whatsapp")) link.href = "https://wa.me/?text=" + shareText + "%20" + shareUrl;
      else if (icon.classList.contains("bi-facebook")) link.href = "https://www.facebook.com/sharer/sharer.php?u=" + shareUrl;
      else if (icon.classList.contains("bi-linkedin")) link.href = "https://www.linkedin.com/sharing/share-offsite/?url=" + shareUrl;
      if (link.href.startsWith("https://")) { link.target = "_blank"; link.rel = "noopener noreferrer"; }
    });
  }
})();