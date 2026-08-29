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

