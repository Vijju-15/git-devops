// Application state
let tasks = [];
let taskIdCounter = 0;
let currentFilter = 'all';
let counterValue = 0;
let progressValue = 0;
let progressInterval = null;

// DOM elements
const themeToggle = document.getElementById('themeToggle');
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const taskList = document.getElementById('taskList');
const totalTasks = document.getElementById('totalTasks');
const completedTasks = document.getElementById('completedTasks');
const remainingTasks = document.getElementById('remainingTasks');
const clearCompletedBtn = document.getElementById('clearCompleted');
const filterBtns = document.querySelectorAll('.filter-btn');

// Demo elements
const demoForm = document.getElementById('demoForm');
const emailInput = document.getElementById('emailInput');
const formMessage = document.getElementById('formMessage');
const decrementBtn = document.getElementById('decrementBtn');
const incrementBtn = document.getElementById('incrementBtn');
const counterValueEl = document.getElementById('counterValue');
const progressBtn = document.getElementById('progressBtn');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeTheme();
    loadTasksFromStorage();
    bindEventListeners();
    updateTaskStats();
    renderTasks();
});

// Theme management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
    const themeIcon = themeToggle.querySelector('.theme-icon');
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// Task management
function addTask(text) {
    if (!text.trim()) return;
    
    const task = {
        id: ++taskIdCounter,
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    
    tasks.unshift(task);
    saveTasksToStorage();
    renderTasks();
    updateTaskStats();
    taskInput.value = '';
}

function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        task.completed = !task.completed;
        saveTasksToStorage();
        renderTasks();
        updateTaskStats();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasksToStorage();
    renderTasks();
    updateTaskStats();
}

function clearCompletedTasks() {
    tasks = tasks.filter(t => !t.completed);
    saveTasksToStorage();
    renderTasks();
    updateTaskStats();
}

function filterTasks(filter) {
    currentFilter = filter;
    
    // Update filter button states
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    
    renderTasks();
}

function getFilteredTasks() {
    switch (currentFilter) {
        case 'active':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        default:
            return tasks;
    }
}

function renderTasks() {
    const filteredTasks = getFilteredTasks();
    
    taskList.innerHTML = filteredTasks.map(task => `
        <li class="task-item ${task.completed ? 'completed' : ''}">
            <div class="task-checkbox ${task.completed ? 'checked' : ''}" 
                 onclick="toggleTask(${task.id})"></div>
            <span class="task-text">${escapeHtml(task.text)}</span>
            <button class="task-delete" onclick="deleteTask(${task.id})" 
                    title="Delete task">×</button>
        </li>
    `).join('');
}

function updateTaskStats() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const remaining = total - completed;
    
    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    remainingTasks.textContent = remaining;
}

// Local storage management
function saveTasksToStorage() {
    localStorage.setItem('minimalui-tasks', JSON.stringify(tasks));
    localStorage.setItem('minimalui-task-counter', taskIdCounter.toString());
}

function loadTasksFromStorage() {
    const savedTasks = localStorage.getItem('minimalui-tasks');
    const savedCounter = localStorage.getItem('minimalui-task-counter');
    
    if (savedTasks) {
        tasks = JSON.parse(savedTasks);
    }
    
    if (savedCounter) {
        taskIdCounter = parseInt(savedCounter);
    }
}

// Form validation demo
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showFormMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
    
    setTimeout(() => {
        formMessage.textContent = '';
        formMessage.className = 'form-message';
    }, 3000);
}

function handleFormSubmit(e) {
    e.preventDefault();
    const email = emailInput.value.trim();
    
    if (!email) {
        showFormMessage('Please enter an email address', 'error');
        return;
    }
    
    if (validateEmail(email)) {
        showFormMessage('✓ Valid email address!', 'success');
        emailInput.value = '';
    } else {
        showFormMessage('✗ Please enter a valid email address', 'error');
    }
}

// Counter demo
function updateCounter(change) {
    counterValue += change;
    counterValueEl.textContent = counterValue;
    
    // Add a subtle animation
    counterValueEl.style.transform = 'scale(1.2)';
    setTimeout(() => {
        counterValueEl.style.transform = 'scale(1)';
    }, 150);
}

// Progress demo
function toggleProgress() {
    if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
        progressBtn.textContent = 'Start Progress';
        progressValue = 0;
        updateProgress();
    } else {
        progressBtn.textContent = 'Stop Progress';
        progressInterval = setInterval(() => {
            progressValue += 2;
            if (progressValue >= 100) {
                progressValue = 100;
                clearInterval(progressInterval);
                progressInterval = null;
                progressBtn.textContent = 'Reset Progress';
                
                setTimeout(() => {
                    progressValue = 0;
                    updateProgress();
                    progressBtn.textContent = 'Start Progress';
                }, 1000);
            }
            updateProgress();
        }, 50);
    }
}

function updateProgress() {
    progressFill.style.width = `${progressValue}%`;
    progressText.textContent = `${progressValue}%`;
}

// Event listeners
function bindEventListeners() {
    // Theme toggle
    themeToggle.addEventListener('click', toggleTheme);
    
    // Task management
    addTaskBtn.addEventListener('click', () => addTask(taskInput.value));
    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask(taskInput.value);
        }
    });
    clearCompletedBtn.addEventListener('click', clearCompletedTasks);
    
    // Task filters
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => filterTasks(btn.dataset.filter));
    });
    
    // Demo form
    demoForm.addEventListener('submit', handleFormSubmit);
    
    // Counter demo
    decrementBtn.addEventListener('click', () => updateCounter(-1));
    incrementBtn.addEventListener('click', () => updateCounter(1));
    
    // Progress demo
    progressBtn.addEventListener('click', toggleProgress);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // Alt + T to toggle theme
        if (e.altKey && e.key === 't') {
            e.preventDefault();
            toggleTheme();
        }
        
        // Alt + N to focus new task input
        if (e.altKey && e.key === 'n') {
            e.preventDefault();
            taskInput.focus();
        }
        
        // Alt + C to clear completed tasks
        if (e.altKey && e.key === 'c') {
            e.preventDefault();
            clearCompletedTasks();
        }
    });
}

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add some sample tasks for demonstration
function addSampleTasks() {
    if (tasks.length === 0) {
        const sampleTasks = [
            'Welcome to the Minimal UI Example!',
            'Try adding your own tasks',
            'Toggle between light and dark themes',
            'Test the form validation below',
            'Play with the counter and progress bar'
        ];
        
        sampleTasks.forEach(taskText => {
            addTask(taskText);
        });
        
        // Mark the first task as completed for demo
        if (tasks.length > 0) {
            tasks[tasks.length - 1].completed = true;
            saveTasksToStorage();
            updateTaskStats();
            renderTasks();
        }
    }
}

// Initialize sample tasks after a short delay
setTimeout(addSampleTasks, 500);

// Add some visual feedback for interactions
document.addEventListener('click', function(e) {
    // Add ripple effect to buttons
    if (e.target.classList.contains('btn') || e.target.classList.contains('counter-btn')) {
        const button = e.target;
        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;
        
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: rgba(255, 255, 255, 0.5);
            transform: scale(0);
            animation: ripple 0.6s linear;
            width: ${size}px;
            height: ${size}px;
            left: ${x}px;
            top: ${y}px;
            pointer-events: none;
        `;
        
        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);
        
        setTimeout(() => ripple.remove(), 600);
    }
});

// Add ripple animation CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Performance monitoring (just for demo purposes)
let performanceMetrics = {
    pageLoadTime: 0,
    tasksRendered: 0,
    themeToggles: 0
};

window.addEventListener('load', () => {
    performanceMetrics.pageLoadTime = performance.now();
    console.log(`🚀 Minimal UI loaded in ${performanceMetrics.pageLoadTime.toFixed(2)}ms`);
});

// Console welcome message
console.log(`
🎉 Welcome to Minimal UI Example!

Keyboard shortcuts:
• Alt + T: Toggle theme
• Alt + N: Focus new task input  
• Alt + C: Clear completed tasks

Features included:
✓ Task management with local storage
✓ Dark/light theme toggle
✓ Form validation demo
✓ Interactive counter
✓ Animated progress bar
✓ Responsive design
✓ Accessibility features

Built with vanilla HTML, CSS & JavaScript
`);