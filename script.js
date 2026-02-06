// Enhanced Task Management App with Advanced Features

class TaskManager {
    constructor() {
        this.tasks = this.loadTasks();
        this.templates = this.loadTemplates();
        this.currentFilter = 'all';
        this.currentCategory = null;
        this.currentView = 'list';
        this.editingTaskId = null;
        this.currentTags = [];
        this.currentSubtasks = [];
        this.searchQuery = '';
        this.timeTrackers = {};
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupMobileUI();
        this.renderTasks();
        this.updateCounts();
        this.loadTheme();
        this.checkRecurringTasks();
    }

    setupEventListeners() {
        // Modal controls
        document.getElementById('newTaskBtn').addEventListener('click', () => this.openModal());
        document.getElementById('emptyStateBtn').addEventListener('click', () => this.openModal());
        document.getElementById('closeModal').addEventListener('click', () => this.closeModal());
        document.getElementById('cancelBtn').addEventListener('click', () => this.closeModal());
        document.querySelector('#taskModal .modal-overlay').addEventListener('click', () => this.closeModal());
        
        // Form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => this.handleSubmit(e));
        
        // Tags input
        document.getElementById('taskTags').addEventListener('keydown', (e) => this.handleTagInput(e));
        
        // Subtasks
        document.getElementById('addSubtaskBtn').addEventListener('click', () => this.addSubtask());
        
        // Filters
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterChange(e));
        });
        
        // Categories
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleCategoryFilter(e));
        });
        
        // Sort
        document.getElementById('sortSelect').addEventListener('change', (e) => this.handleSort(e));
        
        // View toggle
        document.querySelectorAll('.view-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleViewChange(e));
        });
        
        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => this.toggleTheme());
        
        // Search
        document.getElementById('searchInput').addEventListener('input', (e) => this.handleSearch(e));
        
        // Summary
        document.getElementById('summaryBtn').addEventListener('click', () => this.showSummary());
        document.getElementById('closeSummaryModal').addEventListener('click', () => this.closeSummaryModal());
        document.querySelector('#summaryModal .modal-overlay').addEventListener('click', () => this.closeSummaryModal());
        
        // Insights
        document.getElementById('insightsBtn').addEventListener('click', () => this.showInsights());
        document.getElementById('closeInsightsModal').addEventListener('click', () => this.closeInsightsModal());
        document.querySelector('#insightsModal .modal-overlay').addEventListener('click', () => this.closeInsightsModal());
        
        // Templates
        document.getElementById('templatesBtn').addEventListener('click', () => this.showTemplates());
        document.getElementById('closeTemplatesModal').addEventListener('click', () => this.closeTemplatesModal());
        document.querySelector('#templatesModal .modal-overlay').addEventListener('click', () => this.closeTemplatesModal());
        
        // Export/Import
        document.getElementById('exportBtn').addEventListener('click', () => this.exportData());
        document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFileInput').click());
        document.getElementById('importFileInput').addEventListener('change', (e) => this.importData(e));
    }

    setupMobileUI() {
        // Mobile FAB
        document.getElementById('mobileNewTaskBtn').addEventListener('click', () => this.openModal());

        // Mobile Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => this.handleMobileNav(e.currentTarget));
        });

        // Mobile Menu
        document.getElementById('closeMobileMenu').addEventListener('click', () => this.closeMobileMenu());
        document.querySelector('#mobileMenuModal .modal-overlay').addEventListener('click', () => this.closeMobileMenu());

        // Clone filters and categories for mobile menu
        this.populateMobileMenu();
    }

    populateMobileMenu() {
        // Clone Filters
        const filtersContainer = document.getElementById('mobileFiltersContainer');
        const filters = document.querySelectorAll('.filter-btn');
        filtersContainer.innerHTML = '';
        filters.forEach(btn => {
            const clone = btn.cloneNode(true);
            clone.addEventListener('click', (e) => {
                this.handleFilterChange(e);
                this.closeMobileMenu();
                this.highlightMobileNav('home');
            });
            filtersContainer.appendChild(clone);
        });

        // Clone Categories
        const categoriesContainer = document.getElementById('mobileCategoriesContainer');
        const categories = document.querySelectorAll('.category-btn');
        categoriesContainer.innerHTML = '';
        categories.forEach(btn => {
            const clone = btn.cloneNode(true);
            clone.addEventListener('click', (e) => {
                this.handleCategoryFilter(e);
                this.closeMobileMenu();
                this.highlightMobileNav('home');
            });
            categoriesContainer.appendChild(clone);
        });
    }

    handleMobileNav(target) {
        const nav = target.dataset.nav;
        this.highlightMobileNav(nav);

        switch(nav) {
            case 'home':
                this.currentFilter = 'all';
                this.currentCategory = null;
                this.updateContentTitle();
                this.renderTasks();
                window.scrollTo({ top: 0, behavior: 'smooth' });
                break;
            case 'search':
                this.openModal(); // Reusing task modal logic isn't right, let's focus search or open search modal
                // Better approach: scroll up to search bar or show search modal
                document.getElementById('searchInput').focus(); 
                document.getElementById('searchInput').parentElement.scrollIntoView({ behavior: 'smooth' });
                break;
            case 'insights':
                this.showInsights();
                break;
            case 'menu':
                this.openMobileMenu();
                break;
        }
    }

    highlightMobileNav(navId) {
        document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
        const navItem = document.querySelector(`.nav-item[data-nav="${navId}"]`);
        if (navItem) navItem.classList.add('active');
    }

    openMobileMenu() {
        document.getElementById('mobileMenuModal').classList.add('show');
    }

    closeMobileMenu() {
        document.getElementById('mobileMenuModal').classList.remove('show');
    }

    handleTagInput(e) {
        if (e.key === 'Enter') {
            e.preventDefault();
            const input = e.target;
            const tag = input.value.trim();
            if (tag && !this.currentTags.includes(tag)) {
                this.currentTags.push(tag);
                this.renderTags();
                input.value = '';
            }
        }
    }

    renderTags() {
        const container = document.getElementById('tagsDisplay');
        container.innerHTML = this.currentTags.map(tag => `
            <div class="tag-item">
                ${this.escapeHtml(tag)}
                <button type="button" class="tag-remove" onclick="taskManager.removeTag('${this.escapeHtml(tag)}')">×</button>
            </div>
        `).join('');
    }

    removeTag(tag) {
        this.currentTags = this.currentTags.filter(t => t !== tag);
        this.renderTags();
    }

    addSubtask(text = '', completed = false) {
        const id = Date.now() + Math.random();
        this.currentSubtasks.push({ id, text, completed });
        this.renderSubtasks();
    }

    renderSubtasks() {
        const container = document.getElementById('subtasksContainer');
        container.innerHTML = this.currentSubtasks.map(subtask => `
            <div class="subtask-item" data-id="${subtask.id}">
                <input type="checkbox" class="subtask-checkbox" ${subtask.completed ? 'checked' : ''} 
                    onchange="taskManager.toggleSubtask(${subtask.id})">
                <input type="text" class="subtask-input ${subtask.completed ? 'completed' : ''}" 
                    value="${this.escapeHtml(subtask.text)}" 
                    onchange="taskManager.updateSubtask(${subtask.id}, this.value)"
                    placeholder="Subtask description">
                <button type="button" class="subtask-remove" onclick="taskManager.removeSubtask(${subtask.id})">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
        `).join('');
    }

    toggleSubtask(id) {
        const subtask = this.currentSubtasks.find(s => s.id === id);
        if (subtask) {
            subtask.completed = !subtask.completed;
            this.renderSubtasks();
        }
    }

    updateSubtask(id, text) {
        const subtask = this.currentSubtasks.find(s => s.id === id);
        if (subtask) {
            subtask.text = text;
        }
    }

    removeSubtask(id) {
        this.currentSubtasks = this.currentSubtasks.filter(s => s.id !== id);
        this.renderSubtasks();
    }

    openModal(taskId = null) {
        this.editingTaskId = taskId;
        const modal = document.getElementById('taskModal');
        const form = document.getElementById('taskForm');
        
        if (taskId) {
            const task = this.tasks.find(t => t.id === taskId);
            document.getElementById('modalTitle').textContent = 'Edit Task';
            document.getElementById('submitBtn').textContent = 'Update Task';
            document.getElementById('taskTitle').value = task.title;
            document.getElementById('taskDescription').value = task.description || '';
            document.getElementById('taskPriority').value = task.priority;
            document.getElementById('taskCategory').value = task.category;
            document.getElementById('taskDueDate').value = task.dueDate || '';
            document.getElementById('taskStatus').value = task.status;
            document.getElementById('taskRecurring').value = task.recurring || 'none';
            document.getElementById('taskNotes').value = task.notes || '';
            document.getElementById('taskReminder').checked = task.reminder || false;
            document.getElementById('taskTimeTracking').checked = task.timeTracking || false;
            this.currentTags = task.tags || [];
            this.currentSubtasks = task.subtasks || [];
        } else {
            form.reset();
            document.getElementById('modalTitle').textContent = 'Create New Task';
            document.getElementById('submitBtn').textContent = 'Create Task';
            this.currentTags = [];
            this.currentSubtasks = [];
        }
        
        this.renderTags();
        this.renderSubtasks();
        modal.classList.add('show');
    }

    closeModal() {
        document.getElementById('taskModal').classList.remove('show');
        this.editingTaskId = null;
        this.currentTags = [];
        this.currentSubtasks = [];
    }

    handleSubmit(e) {
        e.preventDefault();
        
        const task = {
            id: this.editingTaskId || Date.now().toString(),
            title: document.getElementById('taskTitle').value.trim(),
            description: document.getElementById('taskDescription').value.trim(),
            priority: document.getElementById('taskPriority').value,
            category: document.getElementById('taskCategory').value,
            dueDate: document.getElementById('taskDueDate').value,
            status: document.getElementById('taskStatus').value,
            recurring: document.getElementById('taskRecurring').value,
            notes: document.getElementById('taskNotes').value.trim(),
            reminder: document.getElementById('taskReminder').checked,
            timeTracking: document.getElementById('taskTimeTracking').checked,
            tags: [...this.currentTags],
            subtasks: [...this.currentSubtasks],
            createdAt: this.editingTaskId ? this.tasks.find(t => t.id === this.editingTaskId).createdAt : new Date().toISOString(),
            timeSpent: this.editingTaskId ? this.tasks.find(t => t.id === this.editingTaskId).timeSpent || 0 : 0
        };
        
        if (this.editingTaskId) {
            const index = this.tasks.findIndex(t => t.id === this.editingTaskId);
            this.tasks[index] = task;
        } else {
            this.tasks.push(task);
        }
        
        this.saveTasks();
        this.renderTasks();
        this.updateCounts();
        this.closeModal();
    }

    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id !== id);
            this.saveTasks();
            this.renderTasks();
            this.updateCounts();
        }
    }

    toggleTaskStatus(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task.status === 'completed') {
            task.status = 'pending';
        } else {
            task.status = 'completed';
        }
        this.saveTasks();
        this.renderTasks();
        this.updateCounts();
    }

    handleFilterChange(e) {
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.currentFilter = e.currentTarget.dataset.filter;
        this.currentCategory = null;
        document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
        this.updateContentTitle();
        this.renderTasks();
    }

    handleCategoryFilter(e) {
        const category = e.currentTarget.dataset.category;
        
        if (this.currentCategory === category) {
            this.currentCategory = null;
            e.currentTarget.classList.remove('active');
        } else {
            document.querySelectorAll('.category-btn').forEach(btn => btn.classList.remove('active'));
            e.currentTarget.classList.add('active');
            this.currentCategory = category;
        }
        
        this.updateContentTitle();
        this.renderTasks();
    }

    handleSort(e) {
        this.renderTasks();
    }

    handleViewChange(e) {
        document.querySelectorAll('.view-btn').forEach(btn => btn.classList.remove('active'));
        e.currentTarget.classList.add('active');
        this.currentView = e.currentTarget.dataset.view;
        
        const taskList = document.getElementById('taskList');
        if (this.currentView === 'grid') {
            taskList.classList.add('grid-view');
        } else {
            taskList.classList.remove('grid-view');
        }
    }

    handleSearch(e) {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.renderTasks();
    }

    updateContentTitle() {
        let title = 'All Tasks';
        if (this.currentCategory) {
            title = `${this.currentCategory} Tasks`;
        } else if (this.currentFilter !== 'all') {
            title = this.currentFilter.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') + ' Tasks';
        }
        document.getElementById('contentTitle').textContent = title;
    }

    getFilteredTasks() {
        let filtered = [...this.tasks];
        
        // Apply status filter
        if (this.currentFilter !== 'all') {
            filtered = filtered.filter(t => t.status === this.currentFilter);
        }
        
        // Apply category filter
        if (this.currentCategory) {
            filtered = filtered.filter(t => t.category === this.currentCategory);
        }
        
        // Apply search
        if (this.searchQuery) {
            filtered = filtered.filter(t => 
                t.title.toLowerCase().includes(this.searchQuery) ||
                (t.description && t.description.toLowerCase().includes(this.searchQuery)) ||
                (t.tags && t.tags.some(tag => tag.toLowerCase().includes(this.searchQuery)))
            );
        }
        
        // Apply sorting
        const sortValue = document.getElementById('sortSelect').value;
        filtered.sort((a, b) => {
            switch (sortValue) {
                case 'date-desc':
                    return (b.dueDate || '9999-12-31').localeCompare(a.dueDate || '9999-12-31');
                case 'date-asc':
                    return (a.dueDate || '9999-12-31').localeCompare(b.dueDate || '9999-12-31');
                case 'priority-high':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                case 'priority-low':
                    const priorityOrder2 = { high: 3, medium: 2, low: 1 };
                    return priorityOrder2[a.priority] - priorityOrder2[b.priority];
                case 'created-desc':
                    return new Date(b.createdAt) - new Date(a.createdAt);
                case 'created-asc':
                    return new Date(a.createdAt) - new Date(b.createdAt);
            }
        });
        
        return filtered;
    }

    renderTasks() {
        const taskList = document.getElementById('taskList');
        const emptyState = document.getElementById('emptyState');
        const filtered = this.getFilteredTasks();
        
        if (filtered.length === 0) {
            taskList.innerHTML = '';
            emptyState.classList.add('show');
            return;
        }
        
        emptyState.classList.remove('show');
        taskList.innerHTML = filtered.map(task => this.createTaskCard(task)).join('');
        
        // Add event listeners
        document.querySelectorAll('.task-card').forEach(card => {
            const taskId = card.dataset.taskId;
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.task-action-btn') && !e.target.closest('.subtask-checkbox')) {
                    this.openModal(taskId);
                }
            });
        });
        
        document.querySelectorAll('.task-action-btn.delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.deleteTask(btn.dataset.taskId);
            });
        });
        
        document.querySelectorAll('.task-action-btn.toggle').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.toggleTaskStatus(btn.dataset.taskId);
            });
        });
    }

    createTaskCard(task) {
        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'completed';
        const daysUntilDue = task.dueDate ? Math.ceil((new Date(task.dueDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
        const completedSubtasks = task.subtasks ? task.subtasks.filter(s => s.completed).length : 0;
        const totalSubtasks = task.subtasks ? task.subtasks.length : 0;
        
        return `
            <div class="task-card priority-${task.priority} ${task.status === 'completed' ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}" data-task-id="${task.id}">
                <div class="task-header">
                    <h3 class="task-title">${this.escapeHtml(task.title)}</h3>
                    <div class="task-actions">
                        <button class="task-action-btn toggle" data-task-id="${task.id}" title="${task.status === 'completed' ? 'Mark as pending' : 'Mark as complete'}">
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </button>
                        <button class="task-action-btn delete" data-task-id="${task.id}" title="Delete task">
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M3 6H5H21M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </button>
                    </div>
                </div>
                ${task.description ? `<p class="task-description">${this.escapeHtml(task.description)}</p>` : ''}
                ${task.tags && task.tags.length > 0 ? `
                    <div class="task-tags">
                        ${task.tags.map(tag => `<span class="task-tag">${this.escapeHtml(tag)}</span>`).join('')}
                    </div>
                ` : ''}
                <div class="task-meta">
                    <span class="task-badge status-${task.status}">${this.formatStatus(task.status)}</span>
                    <span class="task-badge priority">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority</span>
                    <span class="task-badge category">${task.category}</span>
                    ${task.recurring && task.recurring !== 'none' ? `
                        <span class="recurring-badge">
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1 4V10H7M23 20V14H17M20.49 9C19.9828 7.56678 19.1209 6.28536 17.9845 5.27542C16.8482 4.26548 15.4745 3.55976 13.9917 3.22426C12.5089 2.88875 10.9652 2.93434 9.50481 3.35677C8.04437 3.77921 6.71475 4.56471 5.64 5.64L1 10M23 14L18.36 18.36C17.2853 19.4353 15.9556 20.2208 14.4952 20.6432C13.0348 21.0657 11.4911 21.1112 10.0083 20.7757C8.52547 20.4402 7.1518 19.7345 6.01547 18.7246C4.87913 17.7146 4.01717 16.4332 3.51 15" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            ${task.recurring.charAt(0).toUpperCase() + task.recurring.slice(1)}
                        </span>
                    ` : ''}
                    ${task.dueDate ? `
                        <span class="task-due ${daysUntilDue !== null && daysUntilDue <= 2 && task.status !== 'completed' ? 'urgent' : ''}">
                            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                                <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                            ${this.formatDate(task.dueDate)}
                            ${isOverdue ? '(Overdue)' : daysUntilDue !== null && daysUntilDue <= 2 && task.status !== 'completed' ? `(${daysUntilDue} days)` : ''}
                        </span>
                    ` : ''}
                </div>
                ${totalSubtasks > 0 ? `
                    <div class="subtasks-progress">
                        <div class="progress-label">
                            <span>Subtasks</span>
                            <span>${completedSubtasks}/${totalSubtasks}</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${(completedSubtasks / totalSubtasks) * 100}%"></div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
    }

    updateCounts() {
        document.getElementById('countAll').textContent = this.tasks.length;
        document.getElementById('countPending').textContent = this.tasks.filter(t => t.status === 'pending').length;
        document.getElementById('countInProgress').textContent = this.tasks.filter(t => t.status === 'in-progress').length;
        document.getElementById('countCompleted').textContent = this.tasks.filter(t => t.status === 'completed').length;
    }

    showSummary() {
        const modal = document.getElementById('summaryModal');
        const content = document.getElementById('summaryContent');
        const stats = this.calculateStats();
        
        content.innerHTML = `
            <div class="summary-stats">
                <div class="stat-card">
                    <div class="stat-label">Total Tasks</div>
                    <div class="stat-value">${stats.total}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Completed</div>
                    <div class="stat-value" style="color: var(--success)">${stats.completed}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">In Progress</div>
                    <div class="stat-value" style="color: var(--warning)">${stats.inProgress}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Pending</div>
                    <div class="stat-value" style="color: var(--primary)">${stats.pending}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Overdue</div>
                    <div class="stat-value" style="color: var(--danger)">${stats.overdue}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-label">Completion Rate</div>
                    <div class="stat-value">${stats.completionRate}%</div>
                </div>
            </div>
            
            <div class="summary-section">
                <h3>Tasks by Category</h3>
                <div class="category-breakdown">
                    ${Object.entries(stats.byCategory).map(([cat, count]) => `
                        <div class="category-item">
                            <span>${cat}</span>
                            <strong>${count}</strong>
                        </div>
                    `).join('')}
                </div>
            </div>
            
            <div class="summary-section">
                <h3>Tasks by Priority</h3>
                <div class="category-breakdown">
                    ${Object.entries(stats.byPriority).map(([priority, count]) => `
                        <div class="category-item">
                            <span>${priority.charAt(0).toUpperCase() + priority.slice(1)} Priority</span>
                            <strong>${count}</strong>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
        
        modal.classList.add('show');
    }

    closeSummaryModal() {
        document.getElementById('summaryModal').classList.remove('show');
    }

    showInsights() {
        const modal = document.getElementById('insightsModal');
        const content = document.getElementById('insightsContent');
        const insights = this.generateInsights();
        
        content.innerHTML = insights.map(insight => `
            <div class="insight-card">
                <div class="insight-icon ${insight.type}">
                    ${insight.icon}
                </div>
                <div class="insight-content">
                    <h4>${insight.title}</h4>
                    <p>${insight.message}</p>
                </div>
            </div>
        `).join('');
        
        modal.classList.add('show');
    }

    closeInsightsModal() {
        document.getElementById('insightsModal').classList.remove('show');
    }

    generateInsights() {
        const insights = [];
        const stats = this.calculateStats();
        
        // Completion rate insight
        if (stats.completionRate >= 80) {
            insights.push({
                type: 'success',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                title: 'Excellent Progress!',
                message: `You're crushing it! ${stats.completionRate}% of your tasks are complete. Keep up the great work!`
            });
        } else if (stats.completionRate < 30) {
            insights.push({
                type: 'warning',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                title: 'Time to Focus',
                message: `Only ${stats.completionRate}% of tasks completed. Try breaking down large tasks into smaller, manageable subtasks.`
            });
        }
        
        // Overdue tasks
        if (stats.overdue > 0) {
            insights.push({
                type: 'warning',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                title: 'Overdue Tasks Alert',
                message: `You have ${stats.overdue} overdue task${stats.overdue > 1 ? 's' : ''}. Consider prioritizing these or adjusting their due dates.`
            });
        }
        
        // High priority tasks
        const highPriorityPending = this.tasks.filter(t => t.priority === 'high' && t.status !== 'completed').length;
        if (highPriorityPending > 0) {
            insights.push({
                type: 'info',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                title: 'High Priority Focus',
                message: `You have ${highPriorityPending} high-priority task${highPriorityPending > 1 ? 's' : ''} pending. These should be your top focus!`
            });
        }
        
        // Category distribution
        const topCategory = Object.entries(stats.byCategory).sort((a, b) => b[1] - a[1])[0];
        if (topCategory) {
            insights.push({
                type: 'info',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 19V6L3 12M15 13V6L21 12M15 13L21 19M15 13L9 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                title: 'Category Spotlight',
                message: `"${topCategory[0]}" is your most active category with ${topCategory[1]} tasks. Consider if you need to balance your workload.`
            });
        }
        
        // Productivity streak
        const recentCompletions = this.tasks.filter(t => {
            if (t.status !== 'completed') return false;
            const completedDate = new Date(t.createdAt);
            const daysSince = (new Date() - completedDate) / (1000 * 60 * 60 * 24);
            return daysSince <= 7;
        }).length;
        
        if (recentCompletions >= 5) {
            insights.push({
                type: 'success',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                title: 'On Fire! 🔥',
                message: `You've completed ${recentCompletions} tasks this week! You're on a productivity streak!`
            });
        }
        
        if (insights.length === 0) {
            insights.push({
                type: 'info',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13 2L3 14H12L11 22L21 10H12L13 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
                title: 'Ready to Start',
                message: 'Create some tasks and start tracking your productivity journey!'
            });
        }
        
        return insights;
    }

    showTemplates() {
        const modal = document.getElementById('templatesModal');
        const content = document.getElementById('templatesContent');
        
        const defaultTemplates = [
            {
                name: 'Daily Planning',
                description: 'Plan your day with morning routine, work blocks, and evening review',
                priority: 'medium',
                category: 'Personal',
                tags: ['planning', 'routine']
            },
            {
                name: 'Project Kickoff',
                description: 'Start a new project with research, planning, and initial setup',
                priority: 'high',
                category: 'Projects',
                tags: ['project', 'planning']
            },
            {
                name: 'Study Session',
                description: 'Focused study session with breaks and review',
                priority: 'high',
                category: 'Study',
                tags: ['learning', 'focus']
            },
            {
                name: 'Weekly Review',
                description: 'Review accomplishments, plan next week, and set goals',
                priority: 'medium',
                category: 'Personal',
                tags: ['review', 'planning']
            },
            {
                name: 'Health & Fitness',
                description: 'Track workout, meal prep, and wellness activities',
                priority: 'medium',
                category: 'Health',
                tags: ['fitness', 'wellness']
            },
            {
                name: 'Work Sprint',
                description: 'Focused work session with specific deliverables',
                priority: 'high',
                category: 'Work',
                tags: ['work', 'focus']
            }
        ];
        
        content.innerHTML = `
            <div class="template-grid">
                ${defaultTemplates.map((template, index) => `
                    <div class="template-card" onclick="taskManager.useTemplate(${index})">
                        <h4>${template.name}</h4>
                        <p>${template.description}</p>
                        <div class="template-meta">
                            <span class="template-badge">${template.category}</span>
                            <span class="template-badge">${template.priority} priority</span>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        modal.classList.add('show');
    }

    useTemplate(index) {
        const templates = [
            {
                name: 'Daily Planning',
                description: 'Plan your day with morning routine, work blocks, and evening review',
                priority: 'medium',
                category: 'Personal',
                tags: ['planning', 'routine']
            },
            {
                name: 'Project Kickoff',
                description: 'Start a new project with research, planning, and initial setup',
                priority: 'high',
                category: 'Projects',
                tags: ['project', 'planning']
            },
            {
                name: 'Study Session',
                description: 'Focused study session with breaks and review',
                priority: 'high',
                category: 'Study',
                tags: ['learning', 'focus']
            },
            {
                name: 'Weekly Review',
                description: 'Review accomplishments, plan next week, and set goals',
                priority: 'medium',
                category: 'Personal',
                tags: ['review', 'planning']
            },
            {
                name: 'Health & Fitness',
                description: 'Track workout, meal prep, and wellness activities',
                priority: 'medium',
                category: 'Health',
                tags: ['fitness', 'wellness']
            },
            {
                name: 'Work Sprint',
                description: 'Focused work session with specific deliverables',
                priority: 'high',
                category: 'Work',
                tags: ['work', 'focus']
            }
        ];
        
        const template = templates[index];
        this.closeTemplatesModal();
        
        // Pre-fill form with template
        document.getElementById('taskTitle').value = template.name;
        document.getElementById('taskDescription').value = template.description;
        document.getElementById('taskPriority').value = template.priority;
        document.getElementById('taskCategory').value = template.category;
        this.currentTags = [...template.tags];
        this.renderTags();
        
        this.openModal();
    }

    closeTemplatesModal() {
        document.getElementById('templatesModal').classList.remove('show');
    }

    exportData() {
        const data = {
            tasks: this.tasks,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };
        
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `taskflow-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    importData(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const data = JSON.parse(event.target.result);
                if (data.tasks && Array.isArray(data.tasks)) {
                    if (confirm(`Import ${data.tasks.length} tasks? This will replace your current tasks.`)) {
                        this.tasks = data.tasks;
                        this.saveTasks();
                        this.renderTasks();
                        this.updateCounts();
                        alert('Tasks imported successfully!');
                    }
                } else {
                    alert('Invalid file format');
                }
            } catch (error) {
                alert('Error reading file: ' + error.message);
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    }

    checkRecurringTasks() {
        const today = new Date().toDateString();
        this.tasks.forEach(task => {
            if (task.recurring && task.recurring !== 'none' && task.status === 'completed') {
                const completedDate = new Date(task.createdAt).toDateString();
                if (completedDate !== today) {
                    // Reset recurring task
                    const newTask = {
                        ...task,
                        id: Date.now().toString() + Math.random(),
                        status: 'pending',
                        createdAt: new Date().toISOString()
                    };
                    this.tasks.push(newTask);
                }
            }
        });
        this.saveTasks();
    }

    calculateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(t => t.status === 'completed').length;
        const inProgress = this.tasks.filter(t => t.status === 'in-progress').length;
        const pending = this.tasks.filter(t => t.status === 'pending').length;
        const overdue = this.tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed').length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        const byCategory = {};
        const byPriority = { high: 0, medium: 0, low: 0 };
        
        this.tasks.forEach(task => {
            byCategory[task.category] = (byCategory[task.category] || 0) + 1;
            byPriority[task.priority]++;
        });
        
        return { total, completed, inProgress, pending, overdue, completionRate, byCategory, byPriority };
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    loadTasks() {
        const saved = localStorage.getItem('tasks');
        return saved ? JSON.parse(saved) : [];
    }

    loadTemplates() {
        const saved = localStorage.getItem('templates');
        return saved ? JSON.parse(saved) : [];
    }

    formatStatus(status) {
        return status.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (date.toDateString() === today.toDateString()) return 'Today';
        if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
        
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
});
