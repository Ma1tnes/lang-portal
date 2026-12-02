const COURSES = [
  {
    id: "english",
    title: "Английский язык",
    fromPrice: 500,
    image: "media/istockphoto-1047570732-612x612.jpg",
    description:
      "Английский язык — интенсивный онлайн-курс, который подходит взрослым людям любого возраста, желающим говорить бегло на самом популярном языке мира."
  },
  {
    id: "chinese",
    title: "Китайский язык",
    fromPrice: 700,
    image: "media/20-luchshih-kursov-kitajskogo-yazyka-v-moskve-1232.jpg",
    description:
      "Китайский язык — интенсивный онлайн-курс, который подходит людям любого возраста, желающим свободно общаться на одном из самых перспективных языков мира."
  },
  {
    id: "italian",
    title: "Итальянский язык",
    fromPrice: 650,
    image: "media/Montazhnaya-oblast-3.png",
    description:
      "Итальянский язык — курс для людей, отправляющихся в путешествие по Италии, Швейцарии, Сан-Марино или Ватикану. Владея итальянским языком, Вы всегда сможете сориентироваться в сложных ситуациях во время туристической поездки и будете чувствовать себя уверенно."
  },
  {
    id: "spanish",
    title: "Испанский язык",
    fromPrice: 600,
    image: "media/0TBzo8PI3tXRcgS8.jpg",
    description:
      "Испанский язык — интенсивный курс онлайн-обучения для тех, кто желает разговаривать на иностранном языке свободно и без акцента."
  }
];

const TARIFF_RATES = {
  выгодный: {
    label: "Выгодный",
    note: "Выгодный: дешевле, но без отмен и переносов.",
    rates: {
      english: 500,
      chinese: 700,
      italian: 650,
      spanish: 600
    }
  },
  комфортный: {
    label: "Комфортный",
    note: "Комфортный: дороже, но можно отменять уроки.",
    rates: {
      english: 550,
      chinese: 760,
      italian: 720,
      spanish: 700
    }
  },
  усиленный: {
    label: "Усиленный",
    note: "Усиленный: избранные преподаватели и сопровождение методиста.",
    rates: {
      english: 650,
      chinese: 820,
      italian: 800,
      spanish: 780
    }
  }
};

const DURATION_MULTIPLIER = {
  45: 0.85,
  60: 1,
  90: 1.4
};

const STORAGE_KEY = "lang_portal_trial_applications_v1";

function navigateTo(route) {
  const validRoutes = ["home", "courses", "trial"];
  const target = validRoutes.includes(route) ? route : "home";

  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.id === `page-${target}`);
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.route === target);
  });

  const nav = document.getElementById("mainNav");
  const toggle = document.getElementById("navToggle");
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", (e) => {
  const routeEl = e.target.closest("[data-route]");
  if (routeEl) {
    e.preventDefault();
    const route = routeEl.dataset.route;
    window.history.pushState(null, "", `#${route}`);
    navigateTo(route);
  }
});

window.addEventListener("popstate", () => {
  const hash = window.location.hash.replace("#", "") || "home";
  navigateTo(hash);
});

document.getElementById("navToggle").addEventListener("click", function () {
  const nav = document.getElementById("mainNav");
  const isOpen = nav.classList.toggle("open");
  this.setAttribute("aria-expanded", String(isOpen));
});

function renderCourses() {
  const grid = document.getElementById("coursesGrid");
  grid.innerHTML = COURSES.map(
    (course) => `
      <article class="course-card">
        <img src="${course.image}" alt="${course.title}" loading="lazy" />
        <div class="course-body">
          <div class="course-top">
            <h3 class="course-title">${course.title}</h3>
            <span class="course-price">от ${course.fromPrice} руб.</span>
          </div>
          <p class="course-desc">${course.description}</p>
          <div class="course-actions">
            <button type="button" class="btn btn-secondary select-calc-course" data-course-id="${course.id}">
              Рассчитать
            </button>
            <button type="button" class="btn btn-primary select-trial-course" data-course-title="${course.title}">
              Записаться
            </button>
          </div>
        </div>
      </article>
    `
  ).join("");

  grid.querySelectorAll(".select-calc-course").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("calcCourse").value = btn.dataset.courseId;
      updateCalculator();
      document.getElementById("calculatorBox").scrollIntoView({ behavior: "smooth" });
    });
  });

  grid.querySelectorAll(".select-trial-course").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("courseSelect").value = btn.dataset.courseTitle;
      window.history.pushState(null, "", "#trial");
      navigateTo("trial");
    });
  });
}

function updateCalculator() {
  const courseId = document.getElementById("calcCourse").value;
  const rawTariff = document.getElementById("calcTariff").value.trim().toLowerCase();
  const tariffKey = TARIFF_RATES[rawTariff] ? rawTariff : "комфортный";
  const duration = Number(document.getElementById("calcDuration").value);
  const lessons = Number(document.getElementById("calcLessons").value);

  document.getElementById("lessonsValue").textContent = String(lessons);

  const tariffObj = TARIFF_RATES[tariffKey];
  const baseRate = tariffObj.rates[courseId];
  const multiplier = DURATION_MULTIPLIER[duration] || 1;
  const effectiveRate = Math.round(baseRate * multiplier);
  const total = effectiveRate * lessons;

  document.getElementById("tariffDescription").textContent = tariffObj.note;
  document.getElementById("calcFormula").textContent =
    duration === 60
      ? `${effectiveRate} руб. × ${lessons} занятий`
      : `${effectiveRate} руб. (${duration} мин) × ${lessons} занятий`;
  document.getElementById("calcTotal").textContent =
    `${total.toLocaleString("ru-RU")} руб.`;
}

["calcCourse", "calcTariff", "calcDuration", "calcLessons"].forEach((id) => {
  document.getElementById(id).addEventListener("input", updateCalculator);
  document.getElementById(id).addEventListener("change", updateCalculator);
});

function initSlider() {
  const track = document.getElementById("sliderTrack");
  const slides = Array.from(track.children);
  const dotsContainer = document.getElementById("sliderDots");
  let currentIndex = 0;

  slides.forEach((_, idx) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = `slider-dot ${idx === 0 ? "active" : ""}`;
    dot.setAttribute("aria-label", `Отзыв ${idx + 1}`);
    dot.addEventListener("click", () => goToSlide(idx));
    dotsContainer.appendChild(dot);
  });

  function goToSlide(index) {
    currentIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${currentIndex * 100}%)`;
    dotsContainer.querySelectorAll(".slider-dot").forEach((d, i) => {
      d.classList.toggle("active", i === currentIndex);
    });
  }

  document.getElementById("prevSlide").addEventListener("click", () => goToSlide(currentIndex - 1));
  document.getElementById("nextSlide").addEventListener("click", () => goToSlide(currentIndex + 1));

  setInterval(() => goToSlide(currentIndex + 1), 6000);
}

const fullNameInput = document.getElementById("fullName");
const phoneInput = document.getElementById("phone");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("courseSelect");
const consentInput = document.getElementById("consent");
const trialForm = document.getElementById("trialForm");
const formStatus = document.getElementById("formStatus");

phoneInput.addEventListener("input", () => {
  let digits = phoneInput.value.replace(/\D/g, "");
  if (digits.startsWith("8")) digits = "7" + digits.slice(1);
  if (!digits.startsWith("7")) digits = "7" + digits;
  digits = digits.slice(0, 11);

  const p1 = digits.slice(1, 4);
  const p2 = digits.slice(4, 7);
  const p3 = digits.slice(7, 9);
  const p4 = digits.slice(9, 11);

  let formatted = "+7";
  if (p1) formatted += `(${p1}`;
  if (p1.length === 3) formatted += ")";
  if (p2) formatted += `-${p2}`;
  if (p3) formatted += `-${p3}`;
  if (p4) formatted += `-${p4}`;

  phoneInput.value = formatted;
});

function setFieldError(input, errorEl, message) {
  errorEl.textContent = message;
  input.classList.toggle("invalid", Boolean(message));
  return !message;
}

function validateFullName() {
  const val = fullNameInput.value.trim();
  const errEl = document.getElementById("fullNameError");
  if (!val) return setFieldError(fullNameInput, errEl, "Поле «ФИО» обязательно для заполнения.");
  if (!/^[А-ЯЁа-яё\s]+$/u.test(val)) {
    return setFieldError(fullNameInput, errEl, "ФИО должно содержать только символы кириллицы и пробелы.");
  }
  return setFieldError(fullNameInput, errEl, "");
}

function validatePhone() {
  const val = phoneInput.value.trim();
  const errEl = document.getElementById("phoneError");
  if (!val || val === "+7") {
    return setFieldError(phoneInput, errEl, "Поле «Телефон» обязательно для заполнения.");
  }
  if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(val)) {
    return setFieldError(phoneInput, errEl, "Введите телефон в формате +7(XXX)-XXX-XX-XX.");
  }
  return setFieldError(phoneInput, errEl, "");
}

function validateEmail() {
  const val = emailInput.value.trim();
  const errEl = document.getElementById("emailError");
  if (!val) return setFieldError(emailInput, errEl, "Поле «Электронная почта» обязательно для заполнения.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) {
    return setFieldError(emailInput, errEl, "Введите корректный адрес электронной почты.");
  }
  return setFieldError(emailInput, errEl, "");
}

function validateCourse() {
  const val = courseInput.value;
  const errEl = document.getElementById("courseError");
  if (!val) return setFieldError(courseInput, errEl, "Выберите курс из списка.");
  return setFieldError(courseInput, errEl, "");
}

function validateConsent() {
  const errEl = document.getElementById("consentError");
  if (!consentInput.checked) {
    errEl.textContent = "Необходимо согласие на обработку персональных данных.";
    return false;
  }
  errEl.textContent = "";
  return true;
}

fullNameInput.addEventListener("input", validateFullName);
phoneInput.addEventListener("input", validatePhone);
emailInput.addEventListener("input", validateEmail);
courseInput.addEventListener("change", validateCourse);
consentInput.addEventListener("change", validateConsent);

function getSavedApplications() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function renderSavedApplications() {
  const box = document.getElementById("savedApplicationsBox");
  const list = document.getElementById("applicationsList");
  const items = getSavedApplications();

  if (!items.length) {
    box.hidden = true;
    list.innerHTML = "";
    return;
  }

  box.hidden = false;
  list.innerHTML = items
    .map(
      (item) => `
        <li>
          <strong>${escapeHtml(item.fullName)}</strong> — ${escapeHtml(item.course)}<br />
          <span>${escapeHtml(item.phone)} • ${escapeHtml(item.email)}</span>
        </li>
      `
    )
    .join("");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

document.getElementById("clearApplicationsBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  renderSavedApplications();
});

trialForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  formStatus.className = "form-status";
  formStatus.textContent = "";

  const isValid =
    validateFullName() &
    validatePhone() &
    validateEmail() &
    validateCourse() &
    validateConsent();

  if (!isValid) {
    formStatus.classList.add("error");
    formStatus.textContent = "Проверьте правильность заполнения выделенных полей.";
    return;
  }

  const payload = {
    fullName: fullNameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    course: courseInput.value,
    consent: true,
    createdAt: new Date().toISOString()
  };

  try {
    const res = await fetch("api/trial-applications.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error("Backend unavailable");
  } catch {
    const current = getSavedApplications();
    current.unshift(payload);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  }

  renderSavedApplications();
  trialForm.reset();
  formStatus.classList.add("success");
  formStatus.textContent = "Вы успешно записаны на бесплатный урок! Данные сохранены.";
});

document.getElementById("year").textContent = String(new Date().getFullYear());
renderCourses();
updateCalculator();
initSlider();
renderSavedApplications();

const initialHash = window.location.hash.replace("#", "") || "home";
if (initialHash !== "home") {
  navigateTo(initialHash);
}