/* The frequently asked questions: each question is a <details> that opens on its own, so the page works without this
   script. With it, the search box keeps the questions whose question or answer holds every word typed, opened, and
   hides the others; "Open all" opens or closes every question shown; and a link to a question (#agents) opens it. */
const search = document.getElementById('faq-search');
const toggle = document.getElementById('faq-toggle');
const none = document.getElementById('faq-none');
const questions = [...document.querySelectorAll('details.faq')];
const groups = [...document.querySelectorAll('section.faq-group')];
/* what is searched for: lower case, without accents, one space between words */
const plain = text =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ');
const texts = new Map(questions.map(question => [question, plain(question.textContent)]));
/* what was open before a search, so that clearing the search puts it back */
let before = null;

function shown() {
  return questions.filter(question => !question.hidden);
}

function label() {
  const visible = shown();
  toggle.textContent = visible.length && visible.every(question => question.open) ? 'Close all' : 'Open all';
  toggle.disabled = !visible.length;
}

function filter() {
  const words = plain(search.value).trim().split(' ').filter(Boolean);
  if (words.length && !before) before = new Set(questions.filter(question => question.open));
  for (const question of questions) {
    const found = words.every(word => texts.get(question).includes(word));
    question.hidden = !found;
    if (words.length) question.open = found;
  }
  if (!words.length && before) {
    for (const question of questions) question.open = before.has(question);
    before = null;
  }
  for (const group of groups) group.hidden = !group.querySelector('details.faq:not([hidden])');
  none.hidden = shown().length > 0;
  label();
}

function openAsked() {
  const id = decodeURIComponent(location.hash.slice(1));
  const question = id && document.getElementById(id);
  if (!(question instanceof HTMLDetailsElement)) return;
  if (question.hidden) {
    search.value = '';
    filter();
  }
  question.open = true;
  question.scrollIntoView();
}

search.addEventListener('input', filter);
toggle.addEventListener('click', () => {
  const visible = shown();
  const open = !visible.every(question => question.open);
  for (const question of visible) question.open = open;
  label();
});
for (const question of questions) question.addEventListener('toggle', label);
window.addEventListener('hashchange', openAsked);
/* a link to the question already named in the address changes no hash, so it opens the question itself */
for (const link of document.querySelectorAll('main a[href^="#"]'))
  link.addEventListener('click', () => {
    if (link.hash === location.hash) openAsked();
  });
openAsked();
label();
