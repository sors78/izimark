// Объединение всех партий уроков 1–16 в исходном порядке.
window.IZIMARK_LESSONS = [
  ...(Array.isArray(window.IZIMARK_LESSONS_01_04) ? window.IZIMARK_LESSONS_01_04 : []),
  ...(Array.isArray(window.IZIMARK_LESSONS_05_08) ? window.IZIMARK_LESSONS_05_08 : []),
  ...(Array.isArray(window.IZIMARK_LESSONS_09_12) ? window.IZIMARK_LESSONS_09_12 : []),
  ...(Array.isArray(window.IZIMARK_LESSONS_13_16) ? window.IZIMARK_LESSONS_13_16 : [])
];
