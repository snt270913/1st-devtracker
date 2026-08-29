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

window.TaskManager = TaskManager;

