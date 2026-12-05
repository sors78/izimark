const menuToggle = document.querySelector("#menu-toggle");
const sidebar = document.querySelector("#sidebar");
const sidebarBackdrop = document.querySelector("#sidebar-backdrop");

function setMenuOpen(isOpen) {
  if (!menuToggle || !sidebar || !sidebarBackdrop) return;

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
  sidebarBackdrop.hidden = !isOpen;
  document.body.classList.toggle("menu-open", isOpen);
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

sidebarBackdrop?.addEventListener("click", () => setMenuOpen(false));

sidebar?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const desktopLayout = window.matchMedia("(min-width: 761px)");
const closeMenuOnDesktop = (event) => {
  if (event.matches) setMenuOpen(false);
};

if (typeof desktopLayout.addEventListener === "function") {
  desktopLayout.addEventListener("change", closeMenuOnDesktop);
} else {
  desktopLayout.addListener(closeMenuOnDesktop);
}


// Структурированные уроки подключаются отдельным файлом данных.
const lessonList = document.querySelector("#lesson-list");
const lessons = Array.isArray(window.IZIMARK_LESSONS) ? window.IZIMARK_LESSONS : [];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function formatInline(value) {
  return escapeHtml(value)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>");
}

function renderLesson(lesson) {
  const terms = lesson.terms.map((item) =>
    `<div class="term-item"><dt>${formatInline(item.term)}</dt><dd>${formatInline(item.definition)}</dd></div>`
  ).join("");

  const steps = lesson.steps.map((item) =>
    `<li><h5>${formatInline(item.title)}</h5><p>${formatInline(item.text)}</p></li>`
  ).join("");

  const renderTextList = (items) => items.map((item) =>
    `<li>${formatInline(item)}</li>`
  ).join("");

  const assignment = lesson.assignment && (lesson.assignment.text || lesson.assignment.criteria)
    ? `
        <section class="lesson-block lesson-assignment">
          <h4>Практическое задание</h4>
          <p>${formatInline(lesson.assignment.text)}</p>
          ${lesson.assignment.criteria ? `<h5>Критерии</h5><p>${formatInline(lesson.assignment.criteria)}</p>` : ""}
        </section>
      `
    : "";

  const extraSections = (lesson.extraSections || []).map((section) => `
    <section class="lesson-block">
      <h4>${formatInline(section.title)}</h4>
      <p>${formatInline(section.text)}</p>
    </section>
  `).join("");

  const references = (lesson.references || []).map((reference) => `
    <li><a href="${escapeHtml(reference.url)}" target="_blank" rel="noopener noreferrer">${formatInline(reference.label)}</a></li>
  `).join("");

  return `
    <article class="lesson-card" id="${escapeHtml(lesson.id)}">
      <header class="lesson-card-header">
        <span class="lesson-number">ТЕМА ${String(lesson.number).padStart(2, "0")}</span>
        <h3>${formatInline(lesson.title)}</h3>
      </header>
      <div class="lesson-card-body">
        <section class="lesson-block">
          <h4>Цель урока</h4>
          <p>${formatInline(lesson.goal)}</p>
        </section>
        <section class="lesson-block">
          <h4>Чему научится ученик</h4>
          <p>${formatInline(lesson.learningOutcomes)}</p>
        </section>
        <section class="lesson-block">
          <h4>Ключевые термины</h4>
          <dl class="term-list">${terms}</dl>
        </section>
        <section class="lesson-block">
          <h4>Пошаговые действия</h4>
          <ol class="lesson-steps">${steps}</ol>
        </section>
        <section class="lesson-block">
          <h4>Проверенные приёмы</h4>
          <ul>${renderTextList(lesson.techniques)}</ul>
        </section>
        <section class="lesson-block">
          <h4>Типичные ошибки</h4>
          <ul>${renderTextList(lesson.mistakes)}</ul>
        </section>
        <section class="lesson-block">
          <h4>Метрики/KPI</h4>
          <ul>${renderTextList(lesson.metrics)}</ul>
        </section>
        ${assignment}
        ${extraSections}
        ${references ? `<section class="lesson-block"><h4>Ссылки</h4><ul>${references}</ul></section>` : ""}
      </div>
    </article>
  `;
}

if (lessonList) {
  lessonList.innerHTML = lessons.map(renderLesson).join("");
  const count = document.querySelector(".progress-placeholder p");
  if (count) count.textContent = `Перенесено ${lessons.length} из 16 уроков. Отметки прохождения будут добавлены на отдельном этапе.`;
}

// Общие материалы исследования: отдельный справочный раздел.
const resourcesRoot = document.querySelector("#resources-content");
const resources = window.IZIMARK_RESOURCES;
function formatResourceText(value) {
  let html = escapeHtml(value ?? "");
  html = html.replace(/\\[([^\\]]+)\\]\\((https?:\\/\\/[^)]+)\\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  html = html.replace(/(^|[ (])((?:https?:\\/\\/)[^\\s)]+)/g, (match, prefix, url) => prefix + '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + '</a>');
  return html.replace(/\\*\\*(.+?)\\*\\*/g, "<strong>$1</strong>").replace(/\\*(.+?)\\*/g, "<em>$1</em>");
}
function resourceCard(title, body) {
  return '<article class="resource-card"><h3>' + escapeHtml(title) + '</h3>' + body + '</article>';
}
if (resourcesRoot && resources) {
  const courses = resources.officialCourses.map(item => resourceCard(item.title, '<p>' + formatResourceText(item.text) + '</p>')).join("");
  const weeks = '<ol class="resource-list">' + resources.learningSchedule.weeks.map(item => '<li>' + formatResourceText(item) + '</li>').join("") + '</ol><p><strong>Контрольные точки:</strong> ' + formatResourceText(resources.learningSchedule.checkpoints) + '</p>';
  const templates = '<ul class="resource-list">' + resources.templates.map(item => '<li><strong>' + escapeHtml(item.title) + ':</strong> ' + formatResourceText(item.text) + '</li>').join("") + '</ul>';
  const tools = resources.tools.map(group => '<div class="resource-subgroup"><h4>' + escapeHtml(group.category) + '</h4><p>' + formatResourceText(group.text) + '</p></div>').join("");
  const cases = resources.caseNotes.map(item => resourceCard(item.title, '<p>' + formatResourceText(item.text) + '</p>')).join("");
  const notes = resources.sourceNotes.map(item => resourceCard(item.title, '<p>' + formatResourceText(item.text) + '</p><p class="resource-date">Дата проверки нормативных сведений: ' + escapeHtml(resources.sourceDate) + '.</p>')).join("");
  const notice = resourceCard('Примечание об актуальности', '<p>Сведения и политики приведены по исходному исследованию и отражают указанную в нём дату проверки. Перед практическим применением перепроверяйте правила платформ и действующее законодательство по официальным первоисточникам.</p>');
  resourcesRoot.innerHTML = courses + resourceCard('Обучающий маршрут и материалы', weeks) + resourceCard('Чек-листы и шаблоны', templates) + resourceCard('Инструменты и AI-помощники', tools) + cases + notes + notice;
}
