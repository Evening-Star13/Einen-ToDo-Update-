document.addEventListener('DOMContentLoaded', () => {
    const taskInput = document.getElementById('task-input');
    const addTaskBtn = document.getElementById('add-task-btn');
    const taskList = document.getElementById('task-list');
    const themeToggle = document.getElementById('theme-toggle');
    const currentYearSpan = document.getElementById('current-year');
    const clearCompletedBtn = document.getElementById('clear-completed-btn');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // Set the current year
    currentYearSpan.textContent = new Date().getFullYear();

    // Load tasks and theme from local storage
    loadTasks();
    loadTheme();

    // Initialize SortableJS for drag-and-drop
    new Sortable(taskList, {
        animation: 150,
        ghostClass: 'dragging', // The class applied to the item being dragged
        onEnd: function() {
            saveTasks(); // Save the new order
        }
    });

    // Add a new task
    function addTask() {
        const taskText = taskInput.value.trim();
        if (taskText !== '') {
            const task = {
                text: taskText,
                completed: false
            };
            createTaskElement(task);
            saveTasks();
            taskInput.value = '';
        }
    }

    // Create and append a task element to the list
    function createTaskElement(task) {
        const li = document.createElement('li');
        li.className = 'task-item';
        li.innerHTML = `
            <input type="checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text ${task.completed ? 'completed' : ''}">${task.text}</span>
            <button class="delete-btn">&times;</button>
        `;

        // Event listener for marking task as complete
        li.querySelector('input[type="checkbox"]').addEventListener('change', (e) => {
            const span = e.target.nextElementSibling;
            span.classList.toggle('completed');
            saveTasks();
        });

        // Event listener for deleting a task
        li.querySelector('.delete-btn').addEventListener('click', () => {
            // Add animation class before removing
            li.classList.add('removing');
            // Listen for animation to end, then remove
            li.addEventListener('transitionend', () => {
                li.remove();
                saveTasks();
            });
        });

        // Event listener for editing a task
        li.querySelector('.task-text').addEventListener('click', (e) => {
            const span = e.target;
            const originalText = span.textContent;
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'task-item-edit-input';
            input.value = originalText;

            span.replaceWith(input);
            input.focus();

            const saveEdit = () => {
                const newText = input.value.trim();
                if (newText !== '') {
                    span.textContent = newText;
                } else {
                    span.textContent = originalText;
                }
                input.replaceWith(span);
                saveTasks();
            };

            input.addEventListener('blur', saveEdit);
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    saveEdit();
                }
            });
        });
        
        // Add the new task with a fade-in animation
        taskList.appendChild(li);
        li.classList.add('task-item-enter');
    }
    
    // Show or hide the empty state message
    function checkEmptyState() {
        const existingMessage = taskList.querySelector('.empty-state-message');
        if (existingMessage) {
            existingMessage.remove();
        }
        if (taskList.children.length === 0) {
            taskList.innerHTML = `<p class="empty-state-message">All caught up! ✨</p>`;
        }
    }

    // Save tasks to local storage
    function saveTasks() {
        const tasks = [];
        document.querySelectorAll('.task-item').forEach(item => {
            tasks.push({
                text: item.querySelector('.task-text').textContent,
                completed: item.querySelector('input[type="checkbox"]').checked
            });
        });
        localStorage.setItem('tasks', JSON.stringify(tasks));
        updateClearButtonVisibility();
        checkEmptyState();
        // After saving, re-apply the current filter
        const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
        filterTasks(activeFilter);
    }

    // Load tasks from local storage
    function loadTasks() {
        const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
        tasks.forEach(task => createTaskElement(task));
        updateClearButtonVisibility();
        checkEmptyState();
    }
    
    // Filter tasks based on selection
    function filterTasks(filter) {
        const tasks = document.querySelectorAll('.task-item');
        tasks.forEach(task => {
            const isCompleted = task.querySelector('input[type="checkbox"]').checked;
            switch (filter) {
                case 'active':
                    task.style.display = isCompleted ? 'none' : 'flex';
                    break;
                case 'completed':
                    task.style.display = isCompleted ? 'flex' : 'none';
                    break;
                default: // 'all'
                    task.style.display = 'flex';
                    break;
            }
        });
    }

    // Toggle dark mode
    function toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
        themeToggle.textContent = isDarkMode ? '☀️' : '🌙';
    }

    // Load theme from local storage
    function loadTheme() {
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            document.body.classList.add('dark-mode');
            themeToggle.textContent = '☀️';
        }
    }

    // Update the visibility of the "Clear Completed" button
    function updateClearButtonVisibility() {
        const completedTasks = document.querySelectorAll('.task-text.completed').length;
        clearCompletedBtn.style.display = completedTasks > 0 ? 'block' : 'none';
    }

    // --- Event listeners ---
    addTaskBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });
    themeToggle.addEventListener('click', toggleTheme);
    
    // Clear completed tasks with confirmation
    clearCompletedBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all completed tasks?')) {
            document.querySelectorAll('.task-item').forEach(item => {
                if (item.querySelector('input[type="checkbox"]').checked) {
                    item.classList.add('removing');
                    item.addEventListener('transitionend', () => {
                        item.remove();
                        saveTasks();
                    });
                }
            });
        }
    });
    
    // Filter button event listeners
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            filterTasks(btn.dataset.filter);
        });
    });
});