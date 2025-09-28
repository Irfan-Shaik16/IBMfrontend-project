document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const subjectInput = document.getElementById('subject-input');
  const dueDateInput = document.getElementById('due-date-input');
  const taskList = document.getElementById('task-list');
  const emptyMessage = document.getElementById('empty-message');
  const sortDropdown = document.getElementById('sort-tasks');

  // Set min date
  const today = new Date().toISOString().split('T')[0];
  dueDateInput.setAttribute('min', today);

  // Load tasks
  let tasks = JSON.parse(localStorage.getItem('studyTasks')) || [];

  const saveTasks = () => {
    localStorage.setItem('studyTasks', JSON.stringify(tasks));
  };

  const renderTasks = () => {
    taskList.innerHTML = '';

    if (tasks.length === 0) {
      emptyMessage.style.display = 'block';
      return;
    }
    emptyMessage.style.display = 'none';

    const sortBy = sortDropdown.value;
    const sortedTasks = [...tasks].sort((a, b) => {
      if (sortBy === 'due-date') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      } else if (sortBy === 'subject') {
        return a.subject.localeCompare(b.subject);
      }
    });

    sortedTasks.forEach((task, index) => {
      const taskItem = document.createElement('div');
      taskItem.className =
        'task-item flex items-center justify-between bg-gray-800/60 p-4 rounded-lg shadow-md border-l-4 transition';
      taskItem.dataset.id = task.id;

      taskItem.style.animationDelay = `${index * 100}ms`;

      const daysRemaining = Math.ceil(
        (new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24)
      );
      let borderColor = 'border-green-500';
      let dateText = `${daysRemaining} days left`;

      if (daysRemaining < 0) {
        borderColor = 'border-red-500';
        dateText = `Overdue by ${Math.abs(daysRemaining)} days`;
      } else if (daysRemaining <= 3) {
        borderColor = 'border-yellow-500';
      } else if (daysRemaining === 0) {
        borderColor = 'border-yellow-500';
        dateText = 'Due Today';
      }

      if (task.completed) {
        borderColor = 'border-gray-500';
      }
      taskItem.classList.add(borderColor);

      taskItem.innerHTML = `
        <div class="flex items-center">
          <input type="checkbox" class="task-checkbox h-5 w-5 rounded-full bg-gray-700 border-gray-600 text-indigo-500 focus:ring-indigo-600 cursor-pointer" ${
            task.completed ? 'checked' : ''
          }>
          <div class="ml-4">
            <p class="font-semibold text-lg ${
              task.completed ? 'task-completed text-gray-400' : ''
            }">${task.name}</p>
            <p class="text-sm text-gray-400">
              <span class="font-medium text-indigo-300">${task.subject}</span> | 
              <span>${dateText}</span>
            </p>
          </div>
        </div>
        <button class="delete-btn text-gray-500 hover:text-red-500 transition">
          <i class="fas fa-trash-alt fa-lg"></i>
        </button>
      `;
      taskList.appendChild(taskItem);
    });
  };

  // Add task
  taskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const newTask = {
      id: Date.now(),
      name: taskInput.value,
      subject: subjectInput.value,
      dueDate: dueDateInput.value,
      completed: false,
    };
    tasks.push(newTask);
    saveTasks();
    renderTasks();
    taskForm.reset();
  });

  // Task actions
  taskList.addEventListener('click', (e) => {
    const target = e.target;
    const taskItem = target.closest('.task-item');
    if (!taskItem) return;

    const taskId = Number(taskItem.dataset.id);

    if (target.closest('.delete-btn')) {
      tasks = tasks.filter((task) => task.id !== taskId);
    }

    if (target.classList.contains('task-checkbox')) {
      const task = tasks.find((task) => task.id === taskId);
      task.completed = target.checked;
    }

    saveTasks();
    renderTasks();
  });

  sortDropdown.addEventListener('change', renderTasks);

  renderTasks();
});
