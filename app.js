const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const taskCount = document.getElementById('taskCount');
const clearBtn = document.getElementById('clearBtn');
const prioritySelect = document.getElementById('prioritySelect');
const dueDateInput = document.getElementById('dueDateInput');
const filterBtns = document.querySelectorAll('.filter-btn');

let currentFilter = 'all';

function loadTasks() {
    return JSON.parse(localStorage.getItem('tasks') || '[]');
}

function saveTasks(tasks) {
    localStorage.setItem('tasks', JSON.stringify(tasks));
}

function getFilteredTasks(tasks) {
    if (currentFilter === 'active') return tasks.filter(t => !t.done);
    if (currentFilter === 'done') return tasks.filter(t => t.done);
    return tasks;
}

function isOverdue(dateStr) {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(dateStr) < today;
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    return `${d.getMonth() + 1}/${d.getDate()}`;
}

function render() {
    const tasks = loadTasks();
    const remaining = tasks.filter(t => !t.done).length;
    const doneCount = tasks.filter(t => t.done).length;
    const filtered = getFilteredTasks(tasks);

    taskCount.textContent = `${remaining} 个待完成`;
    clearBtn.style.display = doneCount > 0 ? 'block' : 'none';

    taskList.innerHTML = '';

    if (filtered.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'empty-state';
        empty.textContent = currentFilter === 'all' ? '暂无任务，添加一个吧' :
            currentFilter === 'active' ? '没有未完成的任务' : '没有已完成的任务';
        taskList.appendChild(empty);
        return;
    }

    filtered.forEach((task) => {
        const index = tasks.indexOf(task);
        const li = document.createElement('li');
        li.className = 'task-item' + (task.done ? ' done' : '');
        if (task.priority) li.classList.add('priority-' + task.priority);

        const checkbox = document.createElement('div');
        checkbox.className = 'checkbox';
        checkbox.setAttribute('role', 'checkbox');
        checkbox.setAttribute('aria-checked', task.done);
        checkbox.setAttribute('aria-label', '标记完成');
        checkbox.setAttribute('tabindex', '0');
        checkbox.addEventListener('click', () => toggleTask(index));
        checkbox.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleTask(index);
            }
        });

        const content = document.createElement('div');
        content.className = 'task-content';

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;
        content.appendChild(span);

        if (task.priority || task.dueDate) {
            const meta = document.createElement('div');
            meta.className = 'task-meta';

            if (task.priority) {
                const tag = document.createElement('span');
                tag.className = 'priority-tag ' + task.priority;
                tag.textContent = task.priority === 'high' ? '高' :
                    task.priority === 'medium' ? '中' : '低';
                meta.appendChild(tag);
            }

            if (task.dueDate) {
                const due = document.createElement('span');
                due.className = 'due-date';
                if (isOverdue(task.dueDate) && !task.done) {
                    due.classList.add('overdue');
                    due.textContent = '已过期 ' + formatDate(task.dueDate);
                } else {
                    due.textContent = '截止 ' + formatDate(task.dueDate);
                }
                meta.appendChild(due);
            }

            content.appendChild(meta);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '✕';
        deleteBtn.setAttribute('aria-label', '删除任务');
        deleteBtn.addEventListener('click', () => deleteTask(index, li));

        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
}

function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;
    const tasks = loadTasks();
    tasks.push({
        text,
        done: false,
        priority: prioritySelect.value || null,
        dueDate: dueDateInput.value || null
    });
    saveTasks(tasks);
    taskInput.value = '';
    dueDateInput.value = '';
    prioritySelect.value = '';
    render();
}

function toggleTask(index) {
    const tasks = loadTasks();
    tasks[index].done = !tasks[index].done;
    saveTasks(tasks);
    render();
}

function deleteTask(index, li) {
    li.classList.add('removing');
    setTimeout(() => {
        const tasks = loadTasks();
        tasks.splice(index, 1);
        saveTasks(tasks);
        render();
    }, 280);
}

function clearDone() {
    const tasks = loadTasks().filter(t => !t.done);
    saveTasks(tasks);
    render();
}

function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    render();
}

addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addTask();
});
clearBtn.addEventListener('click', clearDone);
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
});

render();
