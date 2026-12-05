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
  let output = highlightTerms(escapeHtml(value));
  return output.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
}

function renderLesson(lesson) {
  const terms = lesson.terms.map((item) =>
    `<div class="term-item"><dt>${escapeHtml(item.term)}</dt><dd>${formatInline(item.definition)}</dd></div>`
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
  html = html.replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  html = html.replace(/(^|[ (])((?:https?:\/\/)[^\s)]+)/g, (match, prefix, url) => prefix + '<a href="' + url + '" target="_blank" rel="noopener noreferrer">' + url + '</a>');
  return html.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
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

// Навигация, карта знаний, словарь и локальный поиск по всему курсу.
const topicNav = document.querySelector("#topic-nav");
const mapRoot = document.querySelector("#knowledge-map-content");
const glossaryRoot = document.querySelector("#glossary-content");
const glossarySearch = document.querySelector("#glossary-search");
const globalSearch = document.querySelector("#global-search-input");
const searchResults = document.querySelector("#search-results");
const termPopover = document.querySelector("#term-popover");
const termPopoverTitle = document.querySelector("#term-popover-title");
const termPopoverDefinitions = document.querySelector("#term-popover-definitions");
const termPopoverClose = document.querySelector("#term-popover-close");
const normalizeSearch = (value) => String(value ?? "").normalize("NFKC").toLocaleLowerCase("ru").trim();
const termGroups = new Map();
lessons.forEach((lesson) => (lesson.terms || []).forEach((item) => {
  const key = normalizeSearch(item.term);
  if (!termGroups.has(key)) termGroups.set(key, { key, term: item.term, definitions: [] });
  const group = termGroups.get(key);
  if (!group.definitions.some((entry) => entry.definition === item.definition && entry.lessonNumber === lesson.number)) group.definitions.push({ definition: item.definition, lessonNumber: lesson.number, lessonTitle: lesson.title });
}));
const termEntries = [...termGroups.values()].sort((a, b) => a.term.localeCompare(b.term, "ru"));
const termLookup = new Map(termEntries.map((entry, index) => [entry.key, index]));
function escapeRegExp(value) { return value.replace(/[|\\{}()[\]^$+*?.]/g, "\\$&"); }
const termPattern = termEntries.length ? new RegExp("(^|[^\\p{L}\\p{N}_])(" + termEntries.map((entry) => escapeRegExp(entry.term)).sort((a,b) => b.length-a.length).join("|") + ")(?=$|[^\\p{L}\\p{N}_])", "giu") : null;
function highlightTerms(text) {
  if (!termPattern) return text;
  return text.replace(termPattern, (match, prefix, found) => {
    const index = termLookup.get(normalizeSearch(found));
    return index === undefined ? match : prefix + '<button class="inline-term" type="button" data-term-index="' + index + '">' + found + "</button>";
  });
}
function showTerm(index) {
  const entry = termEntries[Number(index)];
  if (!entry || !termPopover) return;
  termPopoverTitle.textContent = entry.term;
  termPopoverDefinitions.innerHTML = entry.definitions.map((item) => '<div class="term-definition"><p>' + escapeHtml(item.definition) + '</p><button type="button" class="term-source-link" data-open-lesson="' + item.lessonNumber + '">Урок ' + String(item.lessonNumber).padStart(2,"0") + ' · ' + escapeHtml(item.lessonTitle) + "</button></div>").join("");
  termPopover.hidden = false;
}
function lessonButton(lesson) { return '<button type="button" class="topic-link" data-open-lesson="' + lesson.number + '"><span class="topic-link-number">' + String(lesson.number).padStart(2,"0") + '</span><span class="topic-link-title">' + escapeHtml(lesson.title) + "</span></button>"; }
function showLesson(number, scroll = true) {
  const lesson = lessons.find((item) => item.number === Number(number));
  if (!lesson || !lessonList) return;
  lessonList.innerHTML = renderLesson(lesson);
  if (topicNav) topicNav.querySelectorAll("[data-open-lesson]").forEach((button) => { const active = Number(button.dataset.openLesson) === lesson.number; button.classList.toggle("is-active", active); if (active) button.setAttribute("aria-current","page"); else button.removeAttribute("aria-current"); });
  if (termPopover) termPopover.hidden = true;
  if (scroll) document.querySelector("#curriculum")?.scrollIntoView({behavior:"smooth",block:"start"});
}
if (topicNav) topicNav.innerHTML = lessons.map(lessonButton).join("");
const branches = [
  {title:"Основы и понимание рынка",range:"01–04",numbers:[1,2,3,4]},
  {title:"Путь клиента и коммуникация",range:"05–06",numbers:[5,6]},
  {title:"Органические каналы",range:"07–11",numbers:[7,8,9,10,11]},
  {title:"Платное продвижение и измерение",range:"12–13",numbers:[12,13]},
  {title:"Экономика и рост",range:"14–15",numbers:[14,15]},
  {title:"Право и ответственность",range:"16",numbers:[16]}
];
if (mapRoot) mapRoot.innerHTML = branches.map((branch) => '<section class="knowledge-branch"><div class="knowledge-branch-heading"><strong>' + branch.title + '</strong><span>' + branch.range + '</span></div><div class="knowledge-branch-items">' + branch.numbers.map((number) => lessons.find((lesson) => lesson.number === number)).filter(Boolean).map(lessonButton).join("") + "</div></section>").join("");
function renderGlossary(query = "") {
  if (!glossaryRoot) return;
  const q = normalizeSearch(query);
  const filtered = termEntries.filter((entry) => !q || normalizeSearch(entry.term).includes(q) || entry.definitions.some((item) => normalizeSearch(item.definition).includes(q)));
  glossaryRoot.innerHTML = filtered.length ? filtered.map((entry) => {
    const index = termLookup.get(entry.key);
    return '<article class="glossary-entry"><button type="button" class="glossary-term" data-term-index="' + index + '">' + escapeHtml(entry.term) + '</button><div class="glossary-definitions">' + entry.definitions.map((item) => '<div><p>' + escapeHtml(item.definition) + '</p><button type="button" class="term-source-link" data-open-lesson="' + item.lessonNumber + '">Урок ' + String(item.lessonNumber).padStart(2,"0") + ' · ' + escapeHtml(item.lessonTitle) + "</button></div>").join("") + "</div></article>";
  }).join("") : '<p class="empty-search">По этому запросу терминов не найдено.</p>';
}
renderGlossary();
glossarySearch?.addEventListener("input", () => renderGlossary(glossarySearch.value));
function lessonSearchText(lesson) { return [lesson.title,lesson.goal,lesson.learningOutcomes,...(lesson.terms||[]).flatMap(x=>[x.term,x.definition]),...(lesson.steps||[]).flatMap(x=>[x.title,x.text]),...(lesson.techniques||[]),...(lesson.mistakes||[]),...(lesson.metrics||[]),lesson.assignment?.text,lesson.assignment?.criteria,...(lesson.extraSections||[]).flatMap(x=>[x.title,x.text]),...(lesson.references||[]).map(x=>x.label)].filter(Boolean).join(" "); }
function renderSearchResults(query) {
  if (!searchResults) return;
  const q = normalizeSearch(query);
  if (!q) { searchResults.hidden = true; searchResults.innerHTML = ""; return; }
  const found = lessons.filter((lesson) => normalizeSearch(lessonSearchText(lesson)).includes(q)).slice(0,10);
  searchResults.innerHTML = found.length ? '<p class="search-results-caption">НАЙДЕНО В УРОКАХ</p>' + found.map((lesson) => { const text = lessonSearchText(lesson), pos = normalizeSearch(text).indexOf(q), snippet = text.slice(Math.max(0,pos-45),Math.min(text.length,pos+q.length+85)); return '<button type="button" class="search-result" data-open-lesson="' + lesson.number + '"><strong>' + String(lesson.number).padStart(2,"0") + " · " + escapeHtml(lesson.title) + '</strong><span>' + escapeHtml(snippet) + "</span></button>"; }).join("") : '<p class="empty-search">Совпадений не найдено.</p>';
  searchResults.hidden = false;
}
globalSearch?.addEventListener("input", () => renderSearchResults(globalSearch.value));
globalSearch?.addEventListener("keydown", (event) => { if (event.key === "Escape") { globalSearch.value = ""; renderSearchResults(""); globalSearch.blur(); } if (event.key === "Enter") searchResults?.querySelector("[data-open-lesson]")?.click(); });
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-open-lesson]");
  if (target) { showLesson(target.dataset.openLesson); if (searchResults) searchResults.hidden = true; if (globalSearch) globalSearch.value = ""; setMenuOpen(false); return; }
  const term = event.target.closest("[data-term-index]");
  if (term) { showTerm(term.dataset.termIndex); return; }
  if (searchResults && !event.target.closest(".global-search")) searchResults.hidden = true;
});
termPopoverClose?.addEventListener("click", () => { termPopover.hidden = true; });
document.addEventListener("keydown", (event) => { if (event.key === "Escape" && termPopover && !termPopover.hidden) termPopover.hidden = true; });
showLesson(1,false);