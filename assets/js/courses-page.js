/* Courses listing: current HTML catalog now, API-backed catalog can replace this source later. */
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", initCoursesPage);

  function initCoursesPage() {
    const page = document.querySelector(".courses");
    const grid = page && page.querySelector(".courses-grid");
    if (!page || !grid) return;

    const cards = Array.from(grid.querySelectorAll(".course-card"));
    const searchForm = page.querySelector("#courseSearchForm");
    const searchInput = page.querySelector("#courseSearchInput");
    const categorySelect = page.querySelector("#courseCategoryFilter");
    const priceSelect = page.querySelector("#coursePriceFilter");
    const ratingSelect = page.querySelector("#courseRatingFilter");
    const clearButton = page.querySelector("#clearCourseFilters");
    const priceSlider = page.querySelector("#coursePriceCeiling");
    const resultCount = page.querySelector(".results-count");
    const pagination = page.querySelector(".b");
    let categoryButtons = Array.from(page.querySelectorAll("[data-course-category]"));
    const emptyState = document.createElement("div");

    emptyState.className = "course-empty-state";
    emptyState.textContent = "لا توجد كورسات مطابقة لخيارات البحث والتصفية الحالية.";
    emptyState.hidden = true;
    grid.insertAdjacentElement("afterend", emptyState);

    const normalize = (value) => String(value || "")
      .normalize("NFD")
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ـ/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

    const numberFrom = (value) => {
      const digits = String(value || "")
        .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
        .replace(/,/g, "");
      const match = digits.match(/[0-9]+(?:\.[0-9]+)?/);
      return match ? Number(match[0]) : null;
    };

    const categoryKey = (value) => {
      const text = normalize(value);
      if (text.includes("icdl")) return "icdl";
      if (text.includes("برمج")) return "programming";
      if (text.includes("ذكاء") && text.includes("اصطناعي")) return "ai";
      if (text.includes("جرافيك")) return "graphic";
      if (text.includes("تسويق")) return "marketing";
      if (text.includes("لغ")) return "languages";
      if (text.includes("ريادة") || text.includes("اعمال")) return "business";
      if (text.includes("تنمي") || text.includes("بشري")) return "development";
      if (text.includes("اشار")) return "sign-language";
      return text ? "custom:" + text : "uncategorized";
    };

    // The six existing course cards remain the source of truth until the backend API is available.
    // When the API is ready, map its records into these same fields instead of introducing sample courses.
    const courses = cards.map((element, index) => {
      const categoryText = element.querySelector(".course-category")?.textContent || "";
      const title = element.querySelector(".course-title")?.textContent.trim() || "";
      const instructor = element.querySelector(".instructor-info span")?.textContent.trim() || "";
      const metaItems = Array.from(element.querySelectorAll(".course-meta .meta-item"));
      const durationText = metaItems.find((item) => normalize(item.textContent).includes("ساع"))?.textContent || "";
      const ratingText = element.querySelector(".course-meta .rating")?.textContent || "";
      const currentPrice = numberFrom(element.querySelector(".current-price")?.textContent);
      const oldPrice = numberFrom(element.querySelector(".old-price")?.textContent);
      const duration = numberFrom(durationText);
      const rating = numberFrom(ratingText);

      return {
        element,
        index,
        category: categoryKey(categoryText),
        title,
        instructor,
        searchText: normalize([title, categoryText, instructor].join(" ")),
        price: currentPrice,
        oldPrice,
        hasDiscount: currentPrice !== null && oldPrice !== null && oldPrice > currentPrice,
        duration,
        rating,
        // These fields are intentionally unknown until the backend supplies them.
        level: null,
        language: null,
        certificate: null,
        publishedAt: null
      };
    });

    // Add category cards for any additional categories present in the current course catalog.
    // This keeps the slider data-driven while the backend API is not yet available.
    const categoryTrack = page.querySelector("#courseCategoryTrack");
    if (categoryTrack) {
      const knownKeys = new Set(
        Array.from(categoryTrack.querySelectorAll("[data-course-category]"))
          .map((button) => button.dataset.courseCategory)
      );
      const dynamicCategories = new Map();
      courses.forEach((course) => {
        if (course.category.startsWith("custom:") && !dynamicCategories.has(course.category)) {
          const label = course.element.querySelector(".course-category")?.textContent.trim();
          if (label) dynamicCategories.set(course.category, label);
        }
      });
      dynamicCategories.forEach((label, key) => {
        if (knownKeys.has(key)) return;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "part-contant-Browse-Category category-filter-btn";
        button.dataset.courseCategory = key;
        button.setAttribute("aria-pressed", "false");
        button.innerHTML = '<i class="bi bi-tag" aria-hidden="true"></i><h5></h5><span class="category-course-count">0 كورسات</span>';
        button.querySelector("h5").textContent = label;
        categoryTrack.appendChild(button);
      });
      categoryButtons = Array.from(categoryTrack.querySelectorAll("[data-course-category]"));
    }

    const activeFilters = {
      category: "all",
      search: "",
      priceType: "all",
      minRating: 0
    };

    const selectedValues = (group) => Array.from(
      page.querySelectorAll('[data-course-filter="' + group + '"]:checked')
    ).map((input) => input.value);

    const countLabel = (count) => count === 1 ? "كورس واحد" : count === 2 ? "كورسَين" : count + " كورسات";

    function updateCategoryCounts() {
      const counts = courses.reduce((result, course) => {
        result[course.category] = (result[course.category] || 0) + 1;
        return result;
      }, {});

      categoryButtons.forEach((button) => {
        const key = button.dataset.courseCategory;
        const count = key === "all" ? courses.length : (counts[key] || 0);
        const label = button.querySelector(".category-course-count");
        if (label) label.textContent = countLabel(count);
      });
    }

    function updateFilterCounts() {
      page.querySelectorAll("[data-course-filter]").forEach((input) => {
        const count = input.closest(".checkbox-group")?.querySelector(".count");
        if (!count) return;

        const group = input.dataset.courseFilter;
        const value = input.value;
        let matches = [];

        if (group === "price") {
          matches = courses.filter((course) => {
            if (course.price === null) return false;
            if (value === "free") return course.price === 0;
            if (value === "under-3000") return course.price < 3000;
            if (value === "1500-3000") return course.price >= 1500 && course.price <= 3000;
            if (value === "over-3000") return course.price > 3000;
            return false;
          });
        } else if (group === "duration") {
          matches = courses.filter((course) => {
            if (course.duration === null) return false;
            if (value === "under-6") return course.duration < 6;
            if (value === "6-30") return course.duration >= 6 && course.duration <= 30;
            if (value === "over-30") return course.duration > 30;
            return false;
          });
        } else {
          count.hidden = true;
          return;
        }

        count.hidden = false;
        count.textContent = "(" + matches.length + ")";
      });
    }

    function syncCategoryControls() {
      if (categorySelect) categorySelect.value = activeFilters.category;
      categoryButtons.forEach((button) => {
        const isActive = button.dataset.courseCategory === activeFilters.category;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
    }

    function matchesSidebarGroup(course, group, selected) {
      if (!selected.length) return true;

      return selected.some((value) => {
        if (group === "price") {
          if (course.price === null) return false;
          if (value === "free") return course.price === 0;
          if (value === "under-3000") return course.price < 3000;
          if (value === "1500-3000") return course.price >= 1500 && course.price <= 3000;
          if (value === "over-3000") return course.price > 3000;
        }

        if (group === "duration") {
          if (course.duration === null) return false;
          if (value === "under-6") return course.duration < 6;
          if (value === "6-30") return course.duration >= 6 && course.duration <= 30;
          if (value === "over-30") return course.duration > 30;
        }

        return true;
      });
    }

    function applyFilters() {
      const priceFilters = selectedValues("price");
      const durationFilters = selectedValues("duration");
      const maxPrice = priceSlider ? Number(priceSlider.value) : Number.POSITIVE_INFINITY;
      let visible = 0;

      courses.forEach((course) => {
        const categoryMatch = activeFilters.category === "all" || course.category === activeFilters.category;
        const searchMatch = !activeFilters.search || course.searchText.includes(activeFilters.search);
        const priceTypeMatch =
          activeFilters.priceType === "all" ||
          (activeFilters.priceType === "free" && course.price === 0) ||
          (activeFilters.priceType === "paid" && course.price !== null && course.price > 0) ||
          (activeFilters.priceType === "discounted" && course.hasDiscount) ||
          (activeFilters.priceType === "no-discount" && !course.hasDiscount);
        const ratingMatch = activeFilters.minRating === 0 ||
          (course.rating !== null && course.rating >= activeFilters.minRating);
        const ceilingMatch = course.price !== null && course.price <= maxPrice;
        const sidebarPriceMatch = matchesSidebarGroup(course, "price", priceFilters);
        const sidebarDurationMatch = matchesSidebarGroup(course, "duration", durationFilters);
        const show = categoryMatch && searchMatch && priceTypeMatch && ratingMatch &&
          ceilingMatch && sidebarPriceMatch && sidebarDurationMatch;

        course.element.hidden = !show;
        if (show) visible += 1;
      });

      emptyState.hidden = visible !== 0;
      if (resultCount) {
        resultCount.textContent = visible
          ? "عرض 1–" + visible + " من " + visible + " كورسات"
          : "لا توجد نتائج مطابقة";
      }

      // Pagination was a static eight-page sample; hide it until real paginated API data exists.
      if (pagination) pagination.hidden = true;
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        activeFilters.search = normalize(searchInput?.value || "");
        applyFilters();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        activeFilters.search = normalize(searchInput.value);
        applyFilters();
      });
    }

    categoryButtons.forEach((button) => {
      button.addEventListener("click", () => {
        activeFilters.category = button.dataset.courseCategory || "all";
        syncCategoryControls();
        applyFilters();
      });
    });

    const categorySlider = page.querySelector("#courseCategorySlider");
    const categoryTrack = page.querySelector("#courseCategoryTrack");
    const categoryPrev = page.querySelector("#courseCategoryPrev");
    const categoryNext = page.querySelector("#courseCategoryNext");

    function updateCategorySliderControls() {
      if (!categorySlider || !categoryTrack) return;
      const maxScroll = categorySlider.scrollWidth - categorySlider.clientWidth;
      const current = Math.abs(categorySlider.scrollLeft);
      const canMove = maxScroll > 2;
      if (categoryPrev) categoryPrev.disabled = !canMove || current <= 2;
      if (categoryNext) categoryNext.disabled = !canMove || current >= maxScroll - 2;
    }

    function moveCategorySlider(direction) {
      if (!categorySlider) return;
      const distance = Math.max(180, Math.round(categorySlider.clientWidth * 0.72));
      categorySlider.scrollBy({ left: direction * distance, behavior: "smooth" });
    }

    if (categoryPrev) categoryPrev.addEventListener("click", () => moveCategorySlider(1));
    if (categoryNext) categoryNext.addEventListener("click", () => moveCategorySlider(-1));
    if (categorySlider) {
      categorySlider.addEventListener("scroll", updateCategorySliderControls, { passive: true });
      window.addEventListener("resize", updateCategorySliderControls);
      if ("ResizeObserver" in window) {
        const sliderObserver = new ResizeObserver(updateCategorySliderControls);
        sliderObserver.observe(categorySlider);
        if (categoryTrack) sliderObserver.observe(categoryTrack);
      }
      updateCategorySliderControls();
    }

    if (categorySelect) {
      categorySelect.addEventListener("change", () => {
        activeFilters.category = categorySelect.value || "all";
        syncCategoryControls();
        applyFilters();
      });
    }

    if (priceSelect) {
      priceSelect.addEventListener("change", () => {
        activeFilters.priceType = priceSelect.value || "all";
        applyFilters();
      });
    }

    if (ratingSelect) {
      ratingSelect.addEventListener("change", () => {
        activeFilters.minRating = Number(ratingSelect.value) || 0;
        applyFilters();
      });
    }

    page.querySelectorAll('[data-course-filter="price"], [data-course-filter="duration"]')
      .forEach((input) => input.addEventListener("change", applyFilters));

    if (priceSlider) priceSlider.addEventListener("input", applyFilters);

    if (clearButton) {
      clearButton.addEventListener("click", () => {
        activeFilters.category = "all";
        activeFilters.search = "";
        activeFilters.priceType = "all";
        activeFilters.minRating = 0;

        if (searchInput) searchInput.value = "";
        if (priceSelect) priceSelect.value = "all";
        if (ratingSelect) ratingSelect.value = "0";
        if (priceSlider) priceSlider.value = priceSlider.max;

        page.querySelectorAll('[data-course-filter]:checked').forEach((input) => {
          input.checked = false;
        });

        syncCategoryControls();
        applyFilters();
      });
    }

    updateCategoryCounts();
    updateFilterCounts();
    syncCategoryControls();
    applyFilters();
  }
})();
