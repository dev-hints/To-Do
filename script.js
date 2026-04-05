document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskCategory = document.getElementById('task-category');
    const taskPriority = document.getElementById('task-priority');
    const taskListElement = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const dateDisplay = document.getElementById('date-display');
    const progressFill = document.getElementById('progress-fill');
    const progressText = document.getElementById('progress-text');

    // Filters & Categories
    const filterBtns = document.querySelectorAll('.filter-btn');
    const categoryBtns = document.querySelectorAll('.category-btn');

    // State
    let tasks = JSON.parse(localStorage.getItem('zenith-tasks')) || [];
    let currentFilter = 'all';
    let currentCategory = 'all';

    // Initialize
    init();

    function init() {
        updateDate();
        renderTasks();
        setupEventListeners();
    }

    // Set Header Date
    function updateDate() {
        // e.g. "Good Morning/Evening" could be dynamically set, but keeping it simple.
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);

        const hour = new Date().getHours();
        const headerGreeting = document.querySelector('.header-titles h2');
        if (hour < 12) headerGreeting.textContent = "Good morning!";
        else if (hour < 18) headerGreeting.textContent = "Good afternoon!";
        else headerGreeting.textContent = "Good evening!";
    }

    // Save to LocalStorage
    function saveTasks() {
        localStorage.setItem('zenith-tasks', JSON.stringify(tasks));
        updateStats();
    }

    // Setup Event Listeners
    function setupEventListeners() {
        taskForm.addEventListener('submit', handleAddTask);

        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                currentFilter = e.target.dataset.filter;
                renderTasks();
            });
        });

        categoryBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                categoryBtns.forEach(b => b.classList.remove('active'));
                const button = e.target.closest('.category-btn');
                button.classList.add('active');
                currentCategory = button.dataset.category;
                renderTasks();
            });
        });
    }

    // Add Task
    function handleAddTask(e) {
        e.preventDefault();

        const title = taskInput.value.trim();
        if (!title) return;

        const newTask = {
            id: Date.now().toString(),
            title,
            category: taskCategory.value,
            priority: taskPriority.value,
            completed: false,
            createdAt: new Date().toISOString()
        };

        tasks.unshift(newTask); // Add to beginning
        saveTasks();

        // Reset input
        taskInput.value = '';

        // Render
        renderTasks();
    }

    // Delete Task
    window.deleteTask = function (id) {
        const itemElement = document.getElementById(`task-${id}`);
        itemElement.classList.add('removing');

        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
        }, 300); // Wait for animation
    }

    // Toggle Task Complete
    window.toggleComplete = function (id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            renderTasks();
        }
    }

    // Update Stats Card
    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;

        const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

        progressFill.style.width = `${percentage}%`;
        progressText.textContent = `${completed} / ${total} Completed`;
    }

    // Get Filtered Tasks
    function getFilteredTasks() {
        return tasks.filter(task => {
            // Apply Status Filter
            if (currentFilter === 'active' && task.completed) return false;
            if (currentFilter === 'completed' && !task.completed) return false;

            // Apply Category Filter
            if (currentCategory !== 'all' && task.category !== currentCategory) return false;

            return true;
        });
    }

    // Render Tasks to DOM
    function renderTasks() {
        const filteredTasks = getFilteredTasks();

        // Handle Empty State
        if (filteredTasks.length === 0) {
            taskListElement.style.display = 'none';
            emptyState.style.display = 'flex';
        } else {
            taskListElement.style.display = 'flex';
            emptyState.style.display = 'none';
        }

        // Generate HTML
        taskListElement.innerHTML = '';

        filteredTasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;
            li.id = `task-${task.id}`;

            li.innerHTML = `
                <label class="checkbox-container">
                    <input type="checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete('${task.id}')">
                    <span class="checkmark"></span>
                </label>
                
                <div class="task-content">
                    <div class="task-text">${escapeHTML(task.title)}</div>
                    <div class="task-meta">
                        <span class="badge badge-cat-${task.category}">${task.category}</span>
                        <span class="badge badge-pri-${task.priority}">Priority: ${task.priority}</span>
                    </div>
                </div>

                <div class="task-actions">
                    <button class="action-btn delete" onclick="deleteTask('${task.id}')" title="Delete Task">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </div>
            `;

            taskListElement.appendChild(li);
        });

        updateStats();
    }

    // Simple HTML escaper to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
