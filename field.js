/* Shared platform interactions. All challenge inputs stay in this browser. */
const root = document.documentElement;
const here = new URL('.', import.meta.url);
function readPreference(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function writePreference(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage can be disabled. */ }
}

const navButton = document.querySelector('[data-nav-toggle]');
const navigation = document.querySelector('[data-navigation]');
function closeNav() {
  navigation?.classList.remove('open');
  navButton?.setAttribute('aria-expanded', 'false');
}
navButton?.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  navButton.setAttribute('aria-expanded', String(open));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation?.classList.contains('open')) {
    closeNav(); navButton.focus();
  }
});
navigation?.addEventListener('click', closeNav);

const picker = document.querySelector('[data-theme-picker]');
function applyPalette(key) {
  const option = picker && Array.from(picker.options).find(item => item.value === key);
  if (!option) return;
  const values = JSON.parse(option.dataset.colors);
  const keys = ['--bg', '--panel', '--edge', '--signal', '--deep', '--ink', '--dim'];
  keys.forEach((name, index) => root.style.setProperty(name, values[index]));
  root.style.setProperty('--soft', values[6]);
  root.style.setProperty('--glow', values[3] + '25');
  root.style.setProperty('--button-ink', ['white','silver'].includes(key) ? '#ffffff' : '#071009');
  root.style.colorScheme = ['white','silver'].includes(key) ? 'light' : 'dark';
  root.dataset.theme = key;
  picker.value = key;
}
if (picker) {
  const saved = readPreference('warlex-theme', 'field');
  applyPalette(Array.from(picker.options).some(option => option.value === saved) ? saved : 'field');
  picker.addEventListener('change', () => {
    applyPalette(picker.value); writePreference('warlex-theme', picker.value);
  });
}

const motionButton = document.querySelector('[data-motion]');
const motionMedia = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motionMedia.matches || readPreference('warlex-motion', 'on') === 'off';
let renderer;
function setMotion(value) {
  paused = value;
  document.body.classList.toggle('motion-off', value);
  renderer?.setPaused(value);
  if (motionButton) {
    motionButton.textContent = value ? 'Resume motion' : 'Pause motion';
    motionButton.setAttribute('aria-pressed', String(value));
  }
}
setMotion(paused);
motionButton?.addEventListener('click', () => {
  setMotion(!paused); writePreference('warlex-motion', paused ? 'off' : 'on');
});
motionMedia.addEventListener('change', () => setMotion(motionMedia.matches || readPreference('warlex-motion', 'on') === 'off'));
const canvas = document.querySelector('[data-research-core]');
if (canvas) {
  import('./core.js').then(({createCore}) => { renderer = createCore(canvas); renderer.setPaused(paused); })
    .catch(() => canvas.parentElement.classList.add('still'));
}
if (document.querySelector('.audio-mini')) {
  import('./audio.js').then(({setupAudio}) => setupAudio());
}

const catalog = document.querySelector('[data-catalog]');
if (catalog) {
  const controls = [...document.querySelectorAll('[data-filter]')];
  const cards = [...catalog.querySelectorAll('[data-record]')];
  const count = document.querySelector('[data-count]');
  const empty = document.querySelector('[data-empty]');
  function filter() {
    const state = Object.fromEntries(controls.map(el => [el.dataset.filter, el.value.trim().toLowerCase()]));
    const terms = (state.q || '').split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const match = terms.every(t => card.dataset.record.includes(t)) &&
        (!state.group || state.group === card.dataset.group.toLowerCase()) &&
        (!state.level || state.level === card.dataset.level.toLowerCase());
      card.hidden = !match;
      if (match) shown++;
    }
    count.textContent = shown + ' of ' + cards.length + ' shown';
    empty.hidden = shown > 0;
    const url = new URL(location.href);
    for (const c of controls) {
      if (c.value) url.searchParams.set(c.dataset.filter, c.value);
      else url.searchParams.delete(c.dataset.filter);
    }
    history.replaceState(null, '', url);
  }
  const query = new URLSearchParams(location.search);
  controls.forEach(el => {
    const saved = query.get(el.dataset.filter);
    if (saved) el.value = saved;
    el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', filter);
  });
  document.querySelector('[data-clear]')?.addEventListener('click', () => {
    controls.forEach(el => { el.value = ''; }); filter(); controls[0].focus();
  });
  filter();
}

document.querySelectorAll('form[data-answer]').forEach(form => {
  form.addEventListener('submit', event => {
    event.preventDefault();
    const selection = new FormData(form).get('choice');
    const good = selection !== null && selection === form.dataset.answer;
    const result = form.querySelector('[role=status]');
    result.textContent = good ? form.dataset.success : 'Look again at the evidence. Open the hint and try another answer.';
    if (good) form.parentElement.querySelector('[data-walkthrough]').open = true;
  });
});
document.querySelectorAll('[data-complete]').forEach(button => {
  const key = 'warlex-read-' + button.dataset.complete;
  let complete = readPreference(key, 'no') === 'yes';
  function paint() {
    button.textContent = complete ? 'Completed · mark unread' : 'Mark lesson complete';
    button.setAttribute('aria-pressed', String(complete));
  }
  button.addEventListener('click', () => { complete = !complete; writePreference(key, complete ? 'yes' : 'no'); paint(); });
  paint();
});

const finder = document.querySelector('[data-finder]');
if (finder) {
  const output = document.querySelector('[data-search-results]');
  const status = document.querySelector('[data-search-status]');
  const more = document.querySelector('[data-more]');
  let docs = [], limit = 25, ready = false;
  function paint() {
    if (!ready) return;
    const words = finder.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const ranked = docs.filter(entry => words.every(word => entry.text.includes(word)))
      .map(entry => ({entry, score:words.reduce((s,w)=>s+(entry.title.toLowerCase().includes(w)?4:0),0)}))
      .sort((a,b)=>b.score-a.score);
    output.replaceChildren();
    for (const {entry} of ranked.slice(0,limit)) {
      const a = document.createElement('a'); a.className = 'result';
      a.href = new URL(entry.url, here).href;
      const tag = document.createElement('small'); tag.className='tag'; tag.textContent=entry.kind;
      const h = document.createElement('h3'); h.textContent=entry.title;
      const p = document.createElement('p'); p.textContent=entry.description;
      a.append(tag,h,p); output.append(a);
    }
    status.textContent = ranked.length ? 'Showing ' + Math.min(limit, ranked.length) + ' of ' + ranked.length + ' results.' : 'No matching entries. Try a shorter term.';
    more.hidden = limit >= ranked.length;
    const url = new URL(location.href);
    if (finder.value) url.searchParams.set('q',finder.value); else url.searchParams.delete('q');
    history.replaceState(null,'',url);
  }
  finder.value = new URLSearchParams(location.search).get('q') || '';
  finder.addEventListener('input',()=>{limit=25;paint()});
  more.addEventListener('click',()=>{limit+=25;paint()});
  fetch(new URL('search-index.json',here)).then(r=>{if(!r.ok)throw Error();return r.json()})
    .then(items=>{docs=items;ready=true;paint()})
    .catch(()=>{status.textContent='Search could not load. Use the course and research directories, or serve this folder over HTTP.';});
}


document.querySelector('[data-reset-theme]')?.addEventListener('click',()=>{applyPalette('field');writePreference('warlex-theme','field')});

document.addEventListener('click', async event => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  try { await navigator.clipboard.writeText(button.dataset.copy); button.textContent='Copied'; }
  catch { button.textContent='Select and copy the adjacent text'; }
});
