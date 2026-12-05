// Объединение партий уроков 1–12 в порядке исходной программы.
window.IZIMARK_LESSONS = [
  ...(Array.isArray(window.IZIMARK_LESSONS_01_04) ? window.IZIMARK_LESSONS_01_04 : []),
  ...(Array.isArray(window.IZIMARK_LESSONS_05_08) ? window.IZIMARK_LESSONS_05_08 : []),
  ...(Array.isArray(window.IZIMARK_LESSONS_09_12) ? window.IZIMARK_LESSONS_09_12 : [])
];
