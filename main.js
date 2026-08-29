const dateElement = document.getElementById('today-date');

if (dateElement) {
  const today = new Date();
  dateElement.textContent = today.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

const TaskManager = {
  tasks: JSON.parse(localStorage.getItem('devtrack-tasks') || '[]'),

  add(text) {
    const task = {
      id: Date.now(),
      text,
      done: false,
      createdAt: new Date().toISOString(),
    };

    this.tasks.push(task);
    this.save();
    if (typeof StatsManager !== 'undefined') {
      StatsManager.refresh();
    }
    return task;
  },

  toggle(id) {
    this.tasks = this.tasks.map((task) =>
      task.id === id ? { ...task, done: !task.done } : task
    );
    this.save();
    if (typeof StatsManager !== 'undefined') {
      StatsManager.refresh();
    }
    return this.tasks.find((task) => task.id === id);
  },

  delete(id) {
    this.tasks = this.tasks.filter((task) => task.id !== id);
    this.save();
    if (typeof StatsManager !== 'undefined') {
      StatsManager.refresh();
    }
    return this.tasks;
  },

  save() {
    localStorage.setItem('devtrack-tasks', JSON.stringify(this.tasks));
  },

  getAll() {
    return this.tasks;
  },
};

function updateBadge() {
  const badge = document.getElementById('task-count');
  if (!badge) return;

  const remaining = TaskManager.getAll().filter((task) => !task.done).length;

  badge.textContent = remaining === 0 ? 'All done! 🎉' : `${remaining} task${remaining === 1 ? '' : 's'} remaining`;
}

const TaskUI = {
  render() {
    const list = document.getElementById('task-list');
    if (!list) return;

    list.innerHTML = '';

    TaskManager.getAll().forEach((task) => {
      const item = document.createElement('li');
      item.className = `task-item${task.done ? ' done' : ''}`;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.done;
      checkbox.addEventListener('change', () => {
        TaskManager.toggle(task.id);
        TaskUI.render();
      });

      const taskText = document.createElement('span');
      taskText.textContent = task.text;
      taskText.className = `task-text${task.done ? ' done' : ''}`;

      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.textContent = 'Delete';
      deleteButton.className = 'delete-task-btn';
      deleteButton.addEventListener('click', () => {
        TaskManager.delete(task.id);
        TaskUI.render();
      });

      item.appendChild(checkbox);
      item.appendChild(taskText);
      item.appendChild(deleteButton);
      list.appendChild(item);
    });

    updateBadge();
    if (typeof StatsManager !== 'undefined') {
      StatsManager.refresh();
    }
  },

  bindAddTask() {
    const input = document.getElementById('task-input');
    const button = document.getElementById('add-task-btn');

    if (!input || !button) return;

    const handleAdd = () => {
      const text = input.value.trim();
      if (!text) return;

      TaskManager.add(text);
      input.value = '';
      TaskUI.render();
    };

    button.addEventListener('click', handleAdd);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        handleAdd();
      }
    });
  },
};

const StatsManager = {
  refresh() {
    const tasks = TaskManager.getAll();
    const total = tasks.length;
    const completed = tasks.filter((task) => task.done).length;
    const remaining = tasks.filter((task) => !task.done).length;
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
    const focusMinutes = Math.floor((Timer.totalSeconds || 0) / 60);

    const completedEl = document.getElementById('tasks-completed');
    const remainingEl = document.getElementById('tasks-remaining');
    const rateEl = document.getElementById('completion-rate');
    const minutesEl = document.getElementById('focus-minutes');

    if (completedEl) completedEl.textContent = String(completed);
    if (remainingEl) remainingEl.textContent = String(remaining);
    if (rateEl) rateEl.textContent = String(completionRate);
    if (minutesEl) minutesEl.textContent = String(focusMinutes);
  },
};

const ExportManager = {
  toCSV() {
    const tasks = TaskManager.getAll();
    const header = 'id,text,done,createdAt';
    const rows = tasks.map((task) => {
      const text = `"${String(task.text).replace(/"/g, '""')}"`;
      return `${task.id},${text},${task.done},${task.createdAt}`;
    });
    return [header, ...rows].join('\n');
  },

  download(name, content) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  },

  exportTasks() {
    const csvString = this.toCSV();
    this.download('tasks.csv', csvString);
  },
};

const ThemeManager = {
  init() {
    const savedTheme = localStorage.getItem('devtrack-theme');
    const isLight = savedTheme === 'light';
    document.body.classList.toggle('light-mode', isLight);

    const themeButton = document.getElementById('theme-btn');
    if (themeButton) {
      themeButton.textContent = isLight ? '☀' : '🌙';
    }
  },

  toggle() {
    const isLight = document.body.classList.toggle('light-mode');
    const themeButton = document.getElementById('theme-btn');
    const theme = isLight ? 'light' : 'dark';

    localStorage.setItem('devtrack-theme', theme);

    if (themeButton) {
      themeButton.textContent = isLight ? '☀' : '🌙';
    }
  },
};

const Timer = {
  startTime: null,
  running: false,
  totalSeconds: parseInt(localStorage.getItem('devtrack-timer') || '0', 10),
  interval: null,
  sessions: 0,

  start() {
    if (this.running) return;

    this.startTime = Date.now();
    this.running = true;

    const display = document.getElementById('timer-display');
    if (display) {
      display.classList.add('timer-running');
    }

    this.interval = setInterval(() => this.tick(), 1000);
  },

  tick() {
    if (!this.startTime) return;

    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const display = document.getElementById('timer-display');
    if (display) {
      display.textContent = this.format(this.totalSeconds + elapsed);
    }
  },

  stop() {
    if (!this.running) return;

    const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
    this.totalSeconds += elapsed;
    this.running = false;
    this.startTime = null;

    this.sessions += 1;
    localStorage.setItem('devtrack-timer', this.totalSeconds);

    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }

    const display = document.getElementById('timer-display');
    if (display) {
      display.classList.remove('timer-running');
      display.textContent = this.format(this.totalSeconds);
    }

    const sessionCount = document.getElementById('session-count');
    if (sessionCount) {
      sessionCount.textContent = `Sessions today: ${this.sessions}`;
    }
  },

  reset() {
    this.startTime = null;
    this.running = false;
    this.totalSeconds = 0;
    this.sessions = 0;

    localStorage.removeItem('devtrack-timer');

    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }

    const display = document.getElementById('timer-display');
    if (display) {
      display.classList.remove('timer-running');
      display.textContent = '00:00:00';
    }

    const sessionCount = document.getElementById('session-count');
    if (sessionCount) {
      sessionCount.textContent = 'Sessions today: 0';
    }
  },

  format(seconds) {
    const hrs = String(Math.floor(seconds / 3600)).padStart(2, '0');
    const mins = String(Math.floor((seconds % 3600) / 60)).padStart(2, '0');
    const secs = String(Math.floor(seconds % 60)).padStart(2, '0');
    return `${hrs}:${mins}:${secs}`;
  },
};

window.TaskManager = TaskManager;
window.TaskUI = TaskUI;
window.Timer = Timer;
window.StatsManager = StatsManager;
window.ExportManager = ExportManager;
window.ThemeManager = ThemeManager;

const exportCsvButton = document.getElementById('export-csv-btn');
if (exportCsvButton) {
  exportCsvButton.addEventListener('click', () => ExportManager.exportTasks());
}

const startTimerButton = document.getElementById('start-timer-btn');
const stopTimerButton = document.getElementById('stop-timer-btn');
const resetTimerButton = document.getElementById('reset-timer-btn');
const resetDayTimerButton = document.getElementById('reset-day-timer-btn');
const themeButton = document.getElementById('theme-btn');

if (startTimerButton) {
  startTimerButton.addEventListener('click', () => Timer.start());
}

if (stopTimerButton) {
  stopTimerButton.addEventListener('click', () => Timer.stop());
}

if (resetTimerButton) {
  resetTimerButton.addEventListener('click', () => Timer.reset());
}

if (resetDayTimerButton) {
  resetDayTimerButton.addEventListener('click', () => {
    Timer.totalSeconds = 0;
    Timer.sessions = 0;
    localStorage.removeItem('devtrack-timer');
    const display = document.getElementById('timer-display');
    if (display) {
      display.classList.remove('timer-running');
      display.textContent = '00:00:00';
    }
    const sessionCount = document.getElementById('session-count');
    if (sessionCount) {
      sessionCount.textContent = 'Sessions today: 0';
    }
  });
}

if (themeButton) {
  themeButton.addEventListener('click', () => ThemeManager.toggle());
}

const display = document.getElementById('timer-display');
if (display) {
  display.textContent = Timer.format(Timer.totalSeconds);
}

ThemeManager.init();
TaskUI.bindAddTask();
TaskUI.render();

