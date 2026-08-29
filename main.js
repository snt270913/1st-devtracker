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
    return task;
  },

  toggle(id) {
    this.tasks = this.tasks.map((task) =>
      task.id === id ? { ...task, done: !task.done } : task
    );
    this.save();
    return this.tasks.find((task) => task.id === id);
  },

  delete(id) {
    this.tasks = this.tasks.filter((task) => task.id !== id);
    this.save();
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

window.TaskManager = TaskManager;
window.TaskUI = TaskUI;

TaskUI.bindAddTask();
TaskUI.render();

