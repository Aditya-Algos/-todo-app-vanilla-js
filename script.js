// ---------- state ----------

const STORAGE_KEY = 'todo.tasks.v1';

/** @type {{id: string, text: string, done: boolean}[]} */
let tasks = loadTasks();
let currentFilter = 'all'; // 'all' | 'active' | 'done'

// ---------- dom refs ----------

const composer = document.getElementById('composer');
const taskInput = document.getElementById('taskInput');
const list = document.getElementById('list');
const emptyState = document.getElementById('emptyState');
const tally = document.getElementById('tally');
const filters = document.getElementById('filters');
const clearDoneBtn = document.getElementById('clearDone');

// ---------- persistence ----------

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Could not read saved tasks:', err);
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch (err) {
    console.error('Could not save tasks:', err);
  }
}

// ---------- helpers ----------

function makeId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getVisibleTasks() {
  if (currentFilter === 'active') return tasks.filter(t => !t.done);
  if (currentFilter === 'done') return tasks.filter(t => t.done);
  return tasks;
}

// ---------- rendering ----------

function render() {
  list.innerHTML = '';

  const visible = getVisibleTasks();

  visible.forEach(task => {
    list.appendChild(renderTask(task));
  });

  const noneAtAll = tasks.length === 0;
  const noneInFilter = visible.length === 0;

  emptyState.classList.toggle('is-visible', noneInFilter);
  emptyState.textContent = noneAtAll
    ? '// nothing here — add your first task above'
    : `// no ${currentFilter} tasks`;

  const pending = tasks.filter(t => !t.done).length;
  tally.textContent = noneAtAll
    ? '// no tasks yet'
    : `// ${pending} pending / ${tasks.length} total`;

  clearDoneBtn.style.visibility = tasks.some(t => t.done) ? 'visible' : 'hidden';
}

function renderTask(task) {
  const li = document.createElement('li');
  li.className = 'task' + (task.done ? ' is-done' : '');
  li.dataset.id = task.id;

  const check = document.createElement('button');
  check.type = 'button';
  check.className = 'task__check';
  check.setAttribute('aria-label', task.done ? 'Mark as not done' : 'Mark as done');
  check.textContent = task.done ? '✓' : '';
  check.addEventListener('click', () => toggleTask(task.id));

  const text = document.createElement('span');
  text.className = 'task__text';
  text.textContent = task.text;

  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'task__remove';
  remove.setAttribute('aria-label', 'Delete task');
  remove.textContent = '×';
  remove.addEventListener('click', () => removeTask(task.id));

  li.append(check, text, remove);
  return li;
}

// ---------- mutations ----------

function addTask(rawText) {
  const text = rawText.trim();
  if (!text) return;

  tasks.push({ id: makeId(), text, done: false });
  saveTasks();
  render();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;

  task.done = !task.done;
  saveTasks();
  render();
}

function removeTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}

function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  render();
}

function setFilter(filter) {
  currentFilter = filter;

  [...filters.querySelectorAll('.filter')].forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.filter === filter);
  });

  render();
}

// ---------- events ----------

composer.addEventListener('submit', e => {
  e.preventDefault();
  addTask(taskInput.value);
  taskInput.value = '';
  taskInput.focus();
});

filters.addEventListener('click', e => {
  const btn = e.target.closest('.filter');
  if (btn) setFilter(btn.dataset.filter);
});

clearDoneBtn.addEventListener('click', clearCompleted);

// ---------- init ----------

render();
